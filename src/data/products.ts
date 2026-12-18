import { site } from './site';

export const products = {
  moldata: {
    name: 'MolData',
    path: '/moldata/',
    status: 'available',
    description: '面向化学研究的分子数据基础设施',
    summary: '围绕分子结构，组织分子数据的存储、管理与检索，为探索智能化学应用提供数据基础。',
    links: { database: 'https://db.molscience.org/', docs: site.docs },
  },
  moldesign: {
    name: 'MolDesign',
    path: '/moldesign/',
    status: '内测版',
    description: '分子绘图软件',
    summary: '用二维结构式描绘分子，表达原子之间的连接与键级。',
    links: {},
  },
} as const;
