import type { APIRoute } from 'astro';
import { getAllBrands } from '../data/catalog';
import { SITE_ARTICLES } from '../data/articles';

export const GET: APIRoute = () => {
  const brands = getAllBrands();
  const items = [
    ...brands.map((b) => ({
      title: b.name,
      aliases: b.aliases,
      url: `/brands/${b.slug}/`,
      category: '品牌档案',
      summary: `编辑顺序 #${b.editorRank} · ${b.recordCount}条历史套餐 · ${b.researchDate}`,
    })),
    ...SITE_ARTICLES.map((a) => ({
      title: a.h1,
      aliases: [a.slug],
      url: a.url,
      category: a.categoryLabel,
      summary: a.summary,
    })),
    {
      title: '491条历史套餐对比表',
      aliases: ['套餐', '价格', '月付', '年付', '一次性'],
      url: '/plans/',
      category: '核心栏目',
      summary: '按付款周期、预算与容量筛选并对比34家品牌491条历史套餐记录。',
    },
    {
      title: '全球节点与地区网络研究',
      aliases: ['香港', '日本', '新加坡', '美国', '地区'],
      url: '/regions/',
      category: '核心栏目',
      summary: '节点地区知识、出口IP归属说明与品牌历史节点记录边界。',
    },
    {
      title: '云机场流量估算与套餐容量计算器',
      aliases: ['计算器', '流量估算', 'GB', '预算'],
      url: '/tools/data-estimator/',
      category: '决策工具',
      summary: '根据每日活动时长、估算码率与安全余量计算每月流量需求并匹配历史候选套餐。',
    },
    {
      title: '资料来源、品牌展示与评估方法',
      aliases: ['方法', '来源', '排名', '证据'],
      url: '/methodology/',
      category: '透明与治理',
      summary: '说明编辑展示顺序、168条历史记录整理口径、成本公式与证据等级。',
    },
    {
      title: '推广关系与利益披露',
      aliases: ['AFF', '佣金', '推广', '披露'],
      url: '/disclosure/',
      category: '透明与治理',
      summary: '披露18家品牌推广链接的佣金关系及与编辑内容的独立性边界。',
    },
  ];

  return new Response(JSON.stringify(items), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
