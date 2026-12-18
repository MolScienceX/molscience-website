import test from 'node:test';
import assert from 'node:assert/strict';
import { releases, downloadURL } from '../src/data/releases.ts';

test('missing installer does not generate a link', () => {
  for (const url of [undefined, '', '  ']) {
    assert.equal(downloadURL({ platform: 'Windows', url }), undefined);
  }
});
test('configured installer preserves its URL', () => {
  const url = 'https://example.test/build.exe';
  assert.equal(downloadURL({ platform: 'Windows', url, sha256: '0'.repeat(64) }), url);
});
test('reject unsafe addresses and malformed checksums', () => {
  for (const url of ['#', 'http://example.test/build', 'javascript:void(0)', 'https://example.test/']) {
    assert.throws(() => downloadURL({ platform: 'Windows', url }));
  }
  assert.throws(() => downloadURL({ platform: 'Windows', url: 'https://example.test/build.exe', sha256: 'abc' }));
});

test('MolDesign links to the matching Windows x64 installer', () => {
  const { version, downloads } = releases.moldesign;
  const file = downloads.find(item => item.platform === 'Windows x64');
  assert.ok(file);
  assert.equal(downloadURL(file),
    `https://cdn.molscience.org/moldesign/releases/${version}/MolDesign-${version}-x64.exe`);
});
