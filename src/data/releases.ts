export interface Download {
  platform: string;
  url?: string;
  size?: string;
  sha256?: string;
}

export interface Release {
  version: string;
  channel: string;
  date?: string;
  downloads: Download[];
  upcoming?: string;
  changes?: string[];
}

export function downloadURL(file: Download) {
  if (!file.url?.trim()) return undefined;
  const url = new URL(file.url);
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname === '/') {
    throw new Error('需要有效的 HTTPS 安装包地址');
  }
  if (file.sha256 && !/^[a-f0-9]{64}$/i.test(file.sha256)) throw new Error('SHA-256 格式错误');
  return url.href;
}

export const releases: Record<'moldesign', Release> = {
  moldesign: {
    version: '1.12.3',
    channel: 'Beta',
    downloads: [{
      platform: 'Windows x64',
      url: 'https://cdn.molscience.org/moldesign/releases/1.12.3/MolDesign-1.12.3-x64.exe',
    }],
  },
};
