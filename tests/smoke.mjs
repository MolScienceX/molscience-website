import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { releases, downloadURL } from '../src/data/releases.ts';

const base = 'http://127.0.0.1:8787';
const worker = spawn(process.execPath, ['node_modules/wrangler/bin/wrangler.js', 'dev', '--local', '--port', '8787', '--ip', '127.0.0.1'], {stdio:'inherit'});
let browser;
try {
  for (let i = 0; i < 60; i++) {
    if (await fetch(base).then(r => r.ok).catch(() => false)) break;
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  await mkdir('test-results', {recursive:true});
  const routes = ['/', '/moldata/', '/moldesign/'];
  for (const path of routes.slice(1)) {
    const response = await fetch(base + path.slice(0,-1));
    assert.equal(response.url, base + path);
  }
  for (const path of ['/robots.txt','/icon_molscience.png','/sitemap-index.xml']) {
    assert.equal((await fetch(base + path)).status, 200);
  }
  const external = new Set();
  browser = await chromium.launch();
  for (const [width,height] of [[1440,900],[768,1024],[390,844],[320,640]]) {
    const page = await browser.newPage({viewport:{width,height}});
    for (const path of [...routes, '/missing/']) {
      const status = routes.includes(path) ? 200 : 404;
      assert.equal((await page.goto(base + path)).status(), status);
      assert.equal((await page.reload()).status(), status);
      await page.screenshot({path:'test-results/' + (path.split('/')[1] || 'home') + '-' + width + '.png', fullPage:true});
      assert.equal(await page.locator('h1').count(), 1);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      for (const href of await page.locator('a').evaluateAll(links => links.map(a => a.href))) {
        const url = new URL(href);
        if (url.origin === base) assert.ok(routes.includes(url.pathname));
        else external.add(href);
      }
      assert.equal(await page.locator('header, footer').count(), 0);
      assert.equal(await page.locator('link[rel="icon"]').getAttribute('href'), '/icon_molscience.png');
      const brand = page.locator('.brand');
      assert.equal(await brand.innerText(), 'MolScience');
      assert.equal(await brand.getAttribute('href'), '/');
      assert.ok(await brand.locator('img').evaluate(img => img.naturalWidth > 0 && img.src.endsWith('/icon_molscience.png')));
      const box = await brand.boundingBox();
      assert.ok(box && box.x < width / 4 && box.y < 32);
      if (path === '/') {
        assert.equal(await page.innerText('.headline'), '为化学的未来而构建');
        assert.match(await page.innerText('main'), /官网正在开发中/);
        assert.deepEqual(await page.locator('main a').evaluateAll(links => links.map(a => a.pathname)), routes.slice(1));
      }
      if (path === '/moldata/') {
        assert.equal(await page.locator('main a').getAttribute('href'), 'https://db.molscience.org/');
      }
      if (path === '/moldesign/') {
        assert.equal(await page.innerText('.headline'), 'MolScience 开发的分子绘图软件');
        assert.match(await page.innerText('main'), /公测开放中/);
        assert.match(await page.innerText('main'), /其他系统版本正在开发中/);
        for (const [i,file] of releases.moldesign.downloads.entries()) {
          const action = page.locator('.download .button').nth(i);
          const url = downloadURL(file);
          assert.ok(url);
          assert.equal(await action.getAttribute('href'), url);
        }
      }
    }
    await page.close();
  }
  for (const url of external) {
    const response = await fetch(url, {method:'HEAD',signal:AbortSignal.timeout(15000)}).catch(() => null);
    console.log(url, response?.status ?? 'unreachable');
    if (!response?.ok) console.warn('::warning::Check external link ' + url);
  }
} finally {
  await browser?.close();
  worker.kill();
}
