import fs from 'node:fs';
import path from 'node:path';
import type {
  AllowanceResetMode,
  BillingCycle,
  BrandFaq,
  BrandFilterMeta,
  BrandProfile,
  EvidenceStatus,
  MinAnnualSummary,
  PlanRecord,
  PromoInfo,
  SourceRef,
  SpeedtestInfo,
} from '../src/lib/types';
import { getCycleMonths } from '../src/lib/cost';

const MD_BASE_DIR = 'C:\\Users\\USERR\\Desktop\\MD';
const ARCHIVE_DIR = path.join(MD_BASE_DIR, '品牌档案');
const OUT_FILE = path.resolve(process.cwd(), 'src/data/brands.json');

interface BrandMeta {
  order: number;
  editorRank: number;
  name: string;
  slug: string;
  brandId: string;
  h1: string;
}

const BRAND_META: BrandMeta[] = [
  { order: 1, editorRank: 1, name: '灵动云', slug: 'lingdong', brandId: 'lingdong', h1: '灵动云云机场服务档案：月付容量梯度与年付流量口径' },
  { order: 2, editorRank: 2, name: '暮光加速', slug: 'twilight', brandId: 'twilight', h1: '暮光加速云机场服务档案：基础至至尊方案的容量差异与年付记录' },
  { order: 3, editorRank: 3, name: '微风网络', slug: 'breezenet', brandId: 'breezenet', h1: '微风网络云机场服务档案：200–1200GB历史月付容量与年付折算' },
  { order: 4, editorRank: 4, name: '飞猫云', slug: 'flycat', brandId: 'flycat', h1: '飞猫云云机场服务档案：学生年付与常规月付的容量差异' },
  { order: 5, editorRank: 5, name: '大佬云', slug: 'dalaoyun', brandId: 'dalaoyun', h1: '大佬云云机场服务档案：轻量年付与常规容量的成本结构' },
  { order: 6, editorRank: 6, name: '飞V', slug: 'flyv', brandId: 'flyv', h1: '飞V云机场服务档案：入门至商业方案的流量预算' },
  { order: 7, editorRank: 7, name: '浪网', slug: 'wavenet', brandId: 'wavenet', h1: '浪网云机场服务档案：150–2000GB历史月付记录与高用量选择' },
  { order: 8, editorRank: 8, name: '隐形人', slug: 'invisible', brandId: 'invisible', h1: '隐形人云机场服务档案：144–1600GB容量梯度与年付口径冲突' },
  { order: 9, editorRank: 9, name: '梯子云', slug: 'laddercloud', brandId: 'laddercloud', h1: '梯子云云机场服务档案：月付分层与年度保活套餐口径' },
  { order: 10, editorRank: 10, name: '无忧', slug: 'worryfree', brandId: 'worryfree', h1: '无忧云机场服务档案：MINI年付与常规月付的区别' },
  { order: 11, editorRank: 11, name: '飞为（Firefly）', slug: 'firefly', brandId: 'firefly', h1: '飞为（Firefly）云机场服务档案：Lite至Nova的容量分层与年付成本' },
  { order: 12, editorRank: 12, name: '全球云', slug: 'globalcloud', brandId: 'globalcloud', h1: '全球云云机场服务档案：轻量年付与商业方案容量比较' },
  { order: 13, editorRank: 13, name: '灵猫', slug: 'civet', brandId: 'civet', h1: '灵猫云机场服务档案：Small与Big不同付款周期的对比' },
  { order: 14, editorRank: 14, name: '闪跃', slug: 'flashleap', brandId: 'flashleap', h1: '闪跃云机场服务档案：多版本价目与历史优惠差异' },
  { order: 15, editorRank: 15, name: '跨界', slug: 'kuajie', brandId: 'kuajie', h1: '跨界云机场服务档案：轻云至无界容量分层及年付口径' },
  { order: 16, editorRank: 16, name: 'Sogo云', slug: 'sogo', brandId: 'sogo', h1: 'Sogo云机场服务档案：历史入门多版本与价格冲突' },
  { order: 17, editorRank: 17, name: 'U1S1（有一说一）', slug: 'u1s1', brandId: 'u1s1', h1: 'U1S1（有一说一）云机场服务档案：基础与尊享大户版的容量及年付口径' },
  { order: 18, editorRank: 18, name: '唯兔云（V2云）', slug: 'v2yun', brandId: 'v2yun', h1: '唯兔云（V2云）云机场服务档案：限时价与历史常规价如何区分' },
  { order: 19, editorRank: 19, name: '星岛梦', slug: 'xingdaomeng', brandId: 'xingdaomeng', h1: '星岛梦云机场服务档案：年付小包与多周期容量梯度' },
  { order: 20, editorRank: 20, name: '光速云', slug: 'guangsuyun', brandId: 'guangsuyun', h1: '光速云云机场服务档案：10月与11月多版本历史价目差异' },
  { order: 21, editorRank: 21, name: '极连云', slug: 'jilianyun', brandId: 'jilianyun', h1: '极连云云机场服务档案：多周期套餐梯度与不限时容量对比' },
  { order: 22, editorRank: 22, name: '光年梯', slug: 'guangnianti', brandId: 'guangnianti', h1: '光年梯云机场服务档案：入门至至尊周期价目与年付口径' },
  { order: 23, editorRank: 23, name: '宇宙云', slug: 'yuzhouyun', brandId: 'yuzhouyun', h1: '宇宙云云机场服务档案：行星至寰宇多周期与三年付记录' },
  { order: 24, editorRank: 24, name: '二猫云', slug: 'ermaoyun', brandId: 'ermaoyun', h1: '二猫云云机场服务档案：130–850GB周期容量与历史版本差异' },
  { order: 25, editorRank: 25, name: '一翻云', slug: 'yifanyun', brandId: 'yifanyun', h1: '一翻云云机场服务档案：旧版VIP1–VIP4与刷新口径说明' },
  { order: 26, editorRank: 26, name: '边缘节点', slug: 'edgenova', brandId: 'edgenova', h1: '边缘节点云机场服务档案：极界系列周期梯度与限时方案' },
  { order: 27, editorRank: 27, name: '可信云', slug: 'kosing', brandId: 'kosing', h1: '可信云云机场服务档案：45–1200GB历史记录与轻量不限时包' },
  { order: 28, editorRank: 28, name: '速界', slug: 'speedworld', brandId: 'speedworld', h1: '速界云机场服务档案：多周期历史报价与两年/三年付记录' },
  { order: 29, editorRank: 29, name: '快狸', slug: 'kuaili', brandId: 'kuaili', h1: '快狸云机场服务档案：森狸年付至天狸顶配的容量分层' },
  { order: 30, editorRank: 30, name: '榴莲云', slug: 'liulianyun', brandId: 'liulianyun', h1: '榴莲云云机场服务档案：周期梯度与防腐不限时容量包' },
  { order: 31, editorRank: 31, name: '闪电云', slug: 'shandianyun', brandId: 'shandianyun', h1: '闪电云云机场服务档案：性价版至雷霆版月付与年付小包' },
  { order: 32, editorRank: 32, name: '环球云', slug: 'huanqiuyun', brandId: 'huanqiuyun', h1: '环球云云机场服务档案：月付梯度与365天随行容量包' },
  { order: 33, editorRank: 33, name: '神行云', slug: 'shenxingyun', brandId: 'shenxingyun', h1: '神行云云机场服务档案：10月与11月多版本周期报价差异' },
  { order: 34, editorRank: 34, name: '云界云', slug: 'yunjieyun', brandId: 'yunjieyun', h1: '云界云云机场服务档案：轻云至御云月付梯度与随心容量包' },
];

function findFileByOrder(files: string[], order: number): string {
  const prefix = String(order).padStart(2, '0') + '_';
  const match = files.find((f) => f.startsWith(prefix) && f.endsWith('.md'));
  if (!match) {
    throw new Error(`Missing MD file for order ${order} (prefix ${prefix})`);
  }
  return match;
}

function parseFrontmatter(content: string): { fm: Record<string, string>; body: string } {
  const m = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!m) return { fm: {}, body: content };
  const fm: Record<string, string> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const val = line.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
    fm[key] = val;
  }
  return { fm, body: m[2] };
}

function parseAffSummary(): Map<number, string> {
  const affPath = path.join(MD_BASE_DIR, '00_全部机场推广链接汇总.md');
  const content = fs.readFileSync(affPath, 'utf-8');
  const map = new Map<number, string>();
  for (const line of content.split(/\r?\n/)) {
    const m = line.match(/^(\d{2})\.\s+.+?：(https?:\/\/\S+)$/);
    if (m) {
      map.set(Number(m[1]), m[2].trim());
    }
  }
  if (map.size !== 34) {
    throw new Error(`Expected 34 AFF URLs in 00_全部机场推广链接汇总.md, got ${map.size}`);
  }
  return map;
}

function parseIndexCounts(): Map<number, number> {
  const idxPath = path.join(MD_BASE_DIR, '00_机场品牌总索引.md');
  const content = fs.readFileSync(idxPath, 'utf-8');
  const map = new Map<number, number>();
  for (const line of content.split(/\r?\n/)) {
    if (!line.startsWith('|')) continue;
    const cells = line.split('|').map((c) => c.trim());
    if (cells.length < 6) continue;
    const order = Number(cells[1]);
    const count = Number(cells[4]);
    if (Number.isInteger(order) && Number.isInteger(count)) {
      map.set(order, count);
    }
  }
  if (map.size !== 34) {
    throw new Error(`Expected 34 rows in 00_机场品牌总索引.md, got ${map.size}`);
  }
  return map;
}

function splitChapters(md: string): Map<number, string> {
  const chapters = new Map<number, string>();
  const lines = md.split(/\r?\n/);
  let currentNum: number | null = null;
  let buffer: string[] = [];

  for (const line of lines) {
    const m = line.match(/^##\s+(\d{2})\.\s+(.+)$/);
    if (m) {
      if (currentNum !== null) {
        chapters.set(currentNum, buffer.join('\n').trim());
      }
      currentNum = Number(m[1]);
      buffer = [];
    } else if (currentNum !== null) {
      buffer.push(line);
    }
  }
  if (currentNum !== null) {
    chapters.set(currentNum, buffer.join('\n').trim());
  }
  return chapters;
}

function parseBillingCycle(raw: string): BillingCycle {
  const s = raw.trim();
  if (s.includes('月付')) return '月付';
  if (s.includes('季付')) return '季付';
  if (s.includes('半年付')) return '半年付';
  if (s.includes('两年付')) return '两年付';
  if (s.includes('三年付')) return '三年付';
  if (s.includes('年付')) return '年付';
  if (s.includes('一次性') || s.includes('不限时')) return '一次性';
  return '未知';
}

function parsePrice(raw: string): number | null {
  const cleaned = raw.replace(/[¥￥,\s]/g, '');
  const m = cleaned.match(/^\d+(?:\.\d+)?$/);
  if (m) return Number(m[0]);
  const numMatch = cleaned.match(/(\d+(?:\.\d+)?)/);
  return numMatch ? Number(numMatch[1]) : null;
}

function parseAllowance(
  rawAllowance: string,
  billingCycle: BillingCycle,
  rawCostPerGB: string
): { allowanceGB: number | null; resetMode: AllowanceResetMode; isConflict: boolean } {
  const text = rawAllowance.trim();
  const hasConflict =
    text.includes('冲突') ||
    text.includes('口径不明') ||
    text.includes('未公开') ||
    text.includes('有差异') ||
    rawCostPerGB.includes('不计算') ||
    rawCostPerGB.includes('见第') ||
    rawCostPerGB.includes('冲突') ||
    rawCostPerGB.includes('口径不明');

  const gbMatch = text.match(/(\d+(?:\.\d+)?)\s*GB/i);
  const tbMatch = text.match(/(\d+(?:\.\d+)?)\s*TB/i);
  const plainNumMatch = text.match(/^(\d+(?:\.\d+)?)$/);
  let allowanceGB: number | null = null;
  if (gbMatch) allowanceGB = Number(gbMatch[1]);
  else if (tbMatch) allowanceGB = Number(tbMatch[1]) * 1024;
  else if (plainNumMatch) allowanceGB = Number(plainNumMatch[1]);

  if (hasConflict) {
    return { allowanceGB, resetMode: 'conflict', isConflict: true };
  }
  if (billingCycle === '一次性') {
    return {
      allowanceGB,
      resetMode: allowanceGB ? 'one_time_total' : 'unknown',
      isConflict: false,
    };
  }
  if (text.includes('周期月') || text.includes('/月') || text.includes('每月') || text.includes('每30天') || plainNumMatch) {
    return { allowanceGB, resetMode: 'monthly_reset', isConflict: false };
  }
  if (text.includes('总量') || text.includes('全年')) {
    return { allowanceGB, resetMode: 'period_total', isConflict: false };
  }
  if (allowanceGB && billingCycle === '月付') {
    return { allowanceGB, resetMode: 'monthly_reset', isConflict: false };
  }
  return { allowanceGB, resetMode: 'unknown', isConflict: false };
}

function parsePlans(
  ch03: string,
  meta: BrandMeta & { sourceFile: string; updatedAt: string }
): { plans: PlanRecord[]; diffAndLimits: string } {
  const lines = ch03.split(/\r?\n/);
  const plans: PlanRecord[] = [];
  let diffAndLimits = '';

  for (const line of lines) {
    if (line.startsWith('**差异') || line.startsWith('**差异与限制：**')) {
      diffAndLimits = line.replace(/\*\*差异[^*]*\*\*/, '').trim();
    }
    if (!line.startsWith('|')) continue;
    const cells = line.split('|').map((c) => c.trim());
    // |套餐|周期|整期原价（¥）|每月额度（GB）|月均（¥）|理论元/GB|...|
    if (cells.length < 7) continue;
    const name = cells[1];
    if (!name || name === '套餐' || name.startsWith('---')) continue;

    const rawCycle = cells[2];
    const rawPriceNum = cells[3];
    const rawPrice = rawPriceNum.startsWith('¥') ? rawPriceNum : `¥${rawPriceNum}`;
    const rawAllowanceCell = cells[4];
    const rawMonthlyEquivalent = cells[5];
    const rawCostPerGB = cells[6];

    const billingCycle = parseBillingCycle(rawCycle);
    const periodPrice = parsePrice(rawPriceNum);
    const cycleMonths = getCycleMonths(billingCycle);
    const { allowanceGB, resetMode, isConflict } = parseAllowance(
      rawAllowanceCell,
      billingCycle,
      rawCostPerGB
    );

    const rawAllowance = /^\d+(?:\.\d+)?$/.test(rawAllowanceCell.trim())
      ? `${rawAllowanceCell.trim()}GB/周期月`
      : rawAllowanceCell;

    const isHistoricalVariant =
      name.includes('历史') ||
      name.includes('旧') ||
      name.includes('另一') ||
      rawCycle.includes('历史') ||
      rawAllowanceCell.includes('历史') ||
      isConflict;

    const evidenceStatus: EvidenceStatus = isConflict ? '资料冲突' : '历史公开记录';

    plans.push({
      id: `${meta.brandId}-plan-${plans.length + 1}`,
      brandId: meta.brandId,
      brandName: meta.name,
      brandSlug: meta.slug,
      name,
      currency: 'CNY',
      periodPrice,
      rawPrice,
      billingCycle,
      cycleMonths,
      rawAllowance,
      allowanceGB,
      resetMode,
      isConflict,
      isHistoricalVariant,
      conflictNote: isConflict ? (diffAndLimits || rawAllowance) : '',
      rawMonthlyEquivalent,
      rawCostPerGB,
      source: `品牌档案 ${meta.sourceFile} 第03章`,
      researchDate: meta.updatedAt,
      evidenceStatus,
    });
  }

  return { plans, diffAndLimits };
}

function parseFaqs(ch32: string): BrandFaq[] {
  const faqs: BrandFaq[] = [];
  // Support **Q01：...** \n\n A：... format (V2.0/V2.2)
  const qBlocks = ch32.split(/^\*\*Q\d+[：:]/m).slice(1);
  if (qBlocks.length > 0) {
    for (const block of qBlocks) {
      const endQ = block.indexOf('**');
      if (endQ === -1) continue;
      const question = block.slice(0, endQ).trim();
      const rest = block.slice(endQ + 2).trim();
      const answer = rest.replace(/^A[：:]\s*/, '').trim();
      if (question && answer) {
        faqs.push({ question, answer });
      }
    }
    return faqs;
  }

  const mdBlocks = ch32.split(/^###\s+/m).slice(1);
  for (const block of mdBlocks) {
    const lines = block.split(/\r?\n/);
    const qLine = lines[0]?.replace(/^\d+\.\s*/, '').trim() ?? '';
    const answer = lines.slice(1).join('\n').trim();
    if (qLine && answer) {
      faqs.push({ question: qLine, answer });
    }
  }
  return faqs;
}

function parseSourceRefs(ch36: string): SourceRef[] {
  const refs: SourceRef[] = [];
  const lines = ch36.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('|')) {
      const cells = trimmed.split('|').map((c) => c.trim());
      if (cells.length >= 4 && /^S\d+$/i.test(cells[1])) {
        const refId = cells[1].toUpperCase();
        const srcCell = cells[2];
        const dateNote = cells[3] || '';
        const factNote = cells[4] || '';
        const note = [dateNote, factNote].filter(Boolean).join('；');
        const m = srcCell.match(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/);
        if (m) {
          refs.push({ label: `[${refId}] ${m[1].trim()}`, url: m[2].trim(), note });
        } else {
          refs.push({ label: `[${refId}] ${srcCell}`, url: '', note });
        }
      }
      continue;
    }
    if (!trimmed.startsWith('- ') && !trimmed.startsWith('[S')) continue;
    const m = trimmed.match(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)(.*)/);
    if (m) {
      refs.push({
        label: m[1].trim(),
        url: m[2].trim(),
        note: m[3].replace(/^[；;：:\s]+/, '').trim(),
      });
    } else {
      const bareUrl = trimmed.match(/(https?:\/\/\S+)/);
      if (bareUrl) {
        refs.push({
          label: trimmed.replace(bareUrl[1], '').replace(/[:：\s]+$/, '') || bareUrl[1],
          url: bareUrl[1],
          note: '',
        });
      }
    }
  }
  return refs;
}

function extractPromoCode(ch06: string): string {
  const m1 = ch06.match(/`([^`]+)`/);
  if (m1) return m1[1].trim();
  const m2 = ch06.match(/\|([A-Za-z0-9_-]{2,20})\|/);
  if (m2 && m2[1] !== '优惠码' && m2[1] !== '---') return m2[1].trim();
  return '';
}

function extractAccessObservation(ch01: string): string {
  const m = ch01.match(/入口访问状态：([^。\n]+)/) ?? ch01.match(/本轮结果为：([^。\n]+)/);
  return m ? m[1].trim() : '仅历史公开资料整理，未登录结算后台';
}

interface SummaryPromoRow {
  code: string;
  note: string;
}

function parsePromoSummaryFile(): Map<string, SummaryPromoRow> {
  const promoPath = path.join(MD_BASE_DIR, '00_全部机场优惠码汇总.md');
  const map = new Map<string, SummaryPromoRow>();
  if (!fs.existsSync(promoPath)) return map;
  const content = fs.readFileSync(promoPath, 'utf-8');
  for (const line of content.split(/\r?\n/)) {
    if (!line.startsWith('|')) continue;
    const cells = line.split('|').map((c) => c.trim());
    if (cells.length < 4) continue;
    const brand = cells[1];
    const code = cells[2];
    const note = cells[3];
    if (!brand || brand === '品牌' || brand.startsWith('---')) continue;
    map.set(brand, { code: code === '无可靠记录' ? '' : code, note });
  }
  return map;
}

function buildPromoInfo(
  meta: BrandMeta,
  ch06: string,
  summaryRow?: SummaryPromoRow
): PromoInfo {
  if (meta.order === 1) {
    return {
      code: 'ld888',
      discountText: '8折（历史活动记录）',
      applicablePlans: '拂风、驭浪、破晓、凌霄（不得默认应用于穿云套餐）',
      validPeriod: '11月报道提及至2027-07-23（未试券）',
      statusLabel: '历史活动参考',
      note: '另有历史故障补偿券 bc888（7折）记录，适用范围与有效性请以灵动云官网结算页及客服为准。',
    };
  }

  const chCode = extractPromoCode(ch06);
  const summaryCode = summaryRow?.code ?? '';
  const code = summaryCode || chCode;

  if (!code) {
    return {
      code: '',
      discountText: '优惠活动请咨询品牌客服',
      applicablePlans: '暂无可靠适用套餐记录',
      validPeriod: '未收录公开活动日期',
      statusLabel: '暂无公开记录',
      note: '未检索到可归属的公开优惠码记录，请勿借用其他品牌券码，下单前请咨询品牌客服。',
    };
  }

  const discountMatch = ch06.match(/(\d+(?:\.\d+)?折|立减\s*\d+元|减免\s*\d+%)/);
  const discountText = discountMatch
    ? `${discountMatch[1]}（历史活动参考）`
    : summaryRow?.note?.includes('8折')
    ? '8折（历史活动参考）'
    : '历史活动优惠码（折扣以结算页为准）';

  const dateMatch = ch06.match(/(20\d{2}-\d{2}-\d{2})/);
  const validPeriod = dateMatch ? `历史记录提及至 ${dateMatch[1]}` : '未标注固定截止日（以结算页为准）';

  const applicableMatch = ch06.match(/(?:适用于|排除)[^。\n]+/);
  const applicablePlans = applicableMatch
    ? applicableMatch[0].trim()
    : '适用套餐、新老客及叠加规则以结算页为准';

  return {
    code,
    discountText,
    applicablePlans,
    validPeriod,
    statusLabel: '历史活动参考',
    note: '未登录后台试券，不保证当前有效，请以服务商当期结算结果为准。',
  };
}

function computeMinAnnual(plans: PlanRecord[]): MinAnnualSummary | null {
  const annualPlans = plans.filter(
    (p) => p.billingCycle === '年付' && p.periodPrice !== null && p.periodPrice > 0
  );
  if (annualPlans.length === 0) return null;

  const minPlan = annualPlans.reduce((best, cur) =>
    (cur.periodPrice ?? Infinity) < (best.periodPrice ?? Infinity) ? cur : best
  );
  const annualPrice = minPlan.periodPrice!;
  const monthlyEquivalent = Number((annualPrice / 12).toFixed(2));
  const monthlyEquivalentFormatted = monthlyEquivalent.toFixed(2);

  let resetRuleLabel = '按资料标注周期规则';
  if (minPlan.resetMode === 'monthly_reset') resetRuleLabel = '每月重置流量';
  else if (minPlan.resetMode === 'period_total') resetRuleLabel = '整年总量累计';
  else if (minPlan.isConflict) resetRuleLabel = '刷新口径存在差异，以账户显示为准';

  return {
    planName: minPlan.name,
    annualPrice,
    monthlyEquivalent,
    monthlyEquivalentFormatted,
    rawAllowance: minPlan.rawAllowance,
    resetRuleLabel,
    isConflict: minPlan.isConflict,
    isHistorical: true,
  };
}

function stripGenericDisclaimers(text: string): string {
  return text
    .replace(/没有可(?:靠|确认)的现行[^。\n]*[。\n]?/g, '')
    .replace(/第\d+章保留已发现的[^。\n]*[。\n]?/g, '')
    .replace(/未列地区不表示不存在[^。\n]*[。\n]?/g, '')
    .replace(/若无明确线路记录[^。\n]*[。\n]?/g, '')
    .replace(/IEPL\/IPLC等名称不是线路认证[^。\n]*[。\n]?/g, '')
    .replace(/无配置文件证据时不增加[^。\n]*[。\n]?/g, '')
    .replace(/没有实测不标为已解锁[^。\n]*[。\n]?/g, '')
    .replace(/没有本次[^。\n]*[。\n]?/g, '');
}

const REGION_CANDIDATES = ['香港', '日本', '新加坡', '台湾', '美国', '韩国', '欧洲'] as const;

function extractFilterMeta(
  plans: PlanRecord[],
  hasPromo: boolean,
  ch02: string,
  ch08: string,
  ch09: string,
  ch14: string,
  ch15: string,
  ch22: string
): BrandFilterMeta {
  const cleanNetworkText = stripGenericDisclaimers(`${ch02}\n${ch08}\n${ch09}`);
  const regions = REGION_CANDIDATES.filter((r) => cleanNetworkText.includes(r));

  const lineTypes: string[] = [];
  if (/\bIEPL\b/i.test(cleanNetworkText)) lineTypes.push('IEPL');
  if (/\bIPLC\b/i.test(cleanNetworkText)) lineTypes.push('IPLC');
  if (cleanNetworkText.includes('专线')) lineTypes.push('专线');
  if (cleanNetworkText.includes('中转')) lineTypes.push('中转');
  if (cleanNetworkText.includes('隧道')) lineTypes.push('隧道');

  const cleanScenarioText = stripGenericDisclaimers(`${ch02}\n${ch14}\n${ch15}\n${ch22}`);
  const scenarios: string[] = [];
  if (
    cleanScenarioText.includes('Netflix') ||
    cleanScenarioText.includes('Disney+') ||
    cleanScenarioText.includes('YouTube') ||
    cleanScenarioText.includes('流媒体')
  ) {
    scenarios.push('流媒体');
  }
  if (
    cleanScenarioText.includes('ChatGPT') ||
    cleanScenarioText.includes('Claude') ||
    cleanScenarioText.includes('Gemini') ||
    cleanScenarioText.includes('AI')
  ) {
    scenarios.push('AI工具');
  }
  if (
    cleanScenarioText.includes('不限设备') ||
    cleanScenarioText.includes('设备不限') ||
    cleanScenarioText.includes('多设备')
  ) {
    scenarios.push('多设备');
  }
  const monthlyPlans = plans.filter(
    (p) => p.resetMode === 'monthly_reset' && p.allowanceGB !== null && p.billingCycle !== '一次性'
  );
  const monthlyGBs = monthlyPlans.map((p) => p.allowanceGB!);
  const minMonthlyGB = monthlyGBs.length > 0 ? Math.min(...monthlyGBs) : null;
  const maxMonthlyGB = monthlyGBs.length > 0 ? Math.max(...monthlyGBs) : null;

  if (maxMonthlyGB !== null && maxMonthlyGB >= 1000) scenarios.push('大流量');
  if (plans.some((p) => p.billingCycle === '年付' && (p.periodPrice ?? 999) <= 120)) {
    scenarios.push('轻量保活');
  }

  const cycles = Array.from(new Set(plans.map((p) => p.billingCycle)));
  const hasOneTime = cycles.includes('一次性');

  return {
    regions,
    lineTypes,
    scenarios,
    minMonthlyGB,
    maxMonthlyGB,
    hasOneTime,
    hasPromo,
    hasRealSpeedtest: false,
    cycles,
  };
}

function extractBrandSpecialNote(ch02: string): string {
  const m = ch02.match(/\*\*品牌专项资料[^*]*\*\*\s*([^\n]+)/);
  if (m) return m[1].replace(/\[S\d+\]/g, '').trim();
  const lines = ch02
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('**编辑定位'));
  return (lines[0] ?? '').replace(/\[S\d+\]/g, '').trim();
}

function buildCardInsights(
  meta: BrandMeta,
  plans: PlanRecord[],
  minAnnual: MinAnnualSummary | null,
  filterMeta: BrandFilterMeta,
  promoInfo: PromoInfo,
  ch02: string,
  ch08: string,
  ch22: string
): {
  cardPositioning: string;
  cardIntro: string;
  coreAdvantages: string[];
  monthlyTrafficRange: string;
  serviceFeatureTag: string;
} {
  const trafficRange =
    filterMeta.minMonthlyGB !== null && filterMeta.maxMonthlyGB !== null
      ? filterMeta.minMonthlyGB === filterMeta.maxMonthlyGB
        ? `${filterMeta.minMonthlyGB}GB/月`
        : `${filterMeta.minMonthlyGB}GB - ${filterMeta.maxMonthlyGB}GB/月`
      : '以档位说明为准';

  const cyclesText = filterMeta.cycles.filter((c) => c !== '未知').slice(0, 4).join(' / ');
  const serviceFeatureTag = filterMeta.hasOneTime
    ? `${cyclesText || '多周期'} · 含一次性包`
    : cyclesText || '多周期订阅';

  // Exact Section 08 copy for Lingdong Cloud
  if (meta.order === 1) {
    return {
      cardPositioning: '综合网络订阅与多层次套餐服务',
      cardIntro:
        '灵动云提供从入门级到高阶私人定制的网络订阅服务，拥有多种流量配置、付款周期及一次性流量方案。用户可根据日常网络使用、长期订阅及大流量需求选择适合自身预算的套餐。',
      coreAdvantages: [
        '100GB至1500GB常规月度流量选择',
        '多种付款周期及长期订阅方案',
        '一次性流量套餐',
        '高阶私人定制服务',
      ],
      monthlyTrafficRange: '100GB - 1500GB/月',
      serviceFeatureTag: '月/季/半年/年/2年/3年 · 含一次性及定制',
    };
  }

  const specialNote = extractBrandSpecialNote(ch02);
  const cleanLine = stripGenericDisclaimers(`${ch02}\n${ch08}`);
  const hasIEPL = filterMeta.lineTypes.includes('IEPL');
  const hasIPLC = filterMeta.lineTypes.includes('IPLC');
  const lineLabel = hasIEPL && hasIPLC ? 'IEPL/IPLC专线' : hasIEPL ? 'IEPL专线' : hasIPLC ? 'IPLC专线' : filterMeta.lineTypes[0] ?? '';

  const nonConflictMonthly = plans.filter(
    (p) => p.billingCycle === '月付' && p.periodPrice !== null
  );
  const minMonthlyPlan = nonConflictMonthly.sort(
    (a, b) => (a.periodPrice ?? 9999) - (b.periodPrice ?? 9999)
  )[0];
  const oneTimePlans = plans.filter((p) => p.billingCycle === '一次性');
  const unlimitedDevice = ch02.includes('不限设备') || ch02.includes('设备不限') || ch22.includes('不限');

  // Construct unique positioning
  const posParts: string[] = [];
  if (lineLabel) posParts.push(`${lineLabel}架构`);
  if (filterMeta.hasOneTime) posParts.push('周期订阅与不限时容量包');
  else if (filterMeta.cycles.includes('年付') && minAnnual && minAnnual.annualPrice <= 100) {
    posParts.push('高性价比年付小包与多档流量');
  } else {
    posParts.push('多梯度月度流量与周期订阅');
  }
  const cardPositioning = `${posParts.join(' · ')}网络服务`;

  // Construct unique 80-120 char intro from brand's actual data
  const sampleNames = Array.from(new Set(plans.map((p) => p.name))).slice(0, 3).join('、');
  const regionPhrase =
    filterMeta.regions.length > 0
      ? `资料提及覆盖${filterMeta.regions.slice(0, 4).join('、')}等地区，`
      : '';
  const annualPhrase = minAnnual
    ? `年付历史参考「${minAnnual.planName}」¥${minAnnual.annualPrice}起（折合¥${minAnnual.monthlyEquivalentFormatted}/月），`
    : '';
  const oneTimePhrase =
    oneTimePlans.length > 0 ? `并配有${oneTimePlans.length}档一次性不限时流量包，` : '';
  const promoPhrase = promoInfo.code ? `历史记录含优惠码${promoInfo.code}，` : '';
  const devicePhrase = unlimitedDevice ? '公开资料标注不限同时在线设备数，' : '';

  let rawIntro = `${meta.name}收录${plans.length}条历史套餐记录（含${sampleNames}等档位），常规月度流量覆盖${trafficRange}。${regionPhrase}${annualPhrase}${oneTimePhrase}${devicePhrase}${promoPhrase}适合结合自身流量与预算对比选择。`;
  if (specialNote && rawIntro.length < 95) {
    rawIntro = `${meta.name}主打${trafficRange}梯度配置，包含${sampleNames}等方案。${regionPhrase}${annualPhrase}${oneTimePhrase}支持${cyclesText}灵活周期，适合关注长期成本与多场景连接的用户参考。`;
  }
  // Ensure clean 80-120 char window
  if (rawIntro.length > 122) {
    rawIntro = rawIntro.slice(0, 118).replace(/[，、；]$/, '') + '。';
  }

  // 4 distinct core advantages grounded in real brand data
  const adv: string[] = [];
  adv.push(`常规月度流量覆盖 ${trafficRange}`);
  if (minAnnual) {
    adv.push(`历史年付参考「${minAnnual.planName}」¥${minAnnual.annualPrice}/年`);
  } else if (minMonthlyPlan) {
    adv.push(`历史月付「${minMonthlyPlan.name}」¥${minMonthlyPlan.periodPrice}/月起`);
  } else {
    adv.push(`收录 ${plans.length} 条历史周期方案`);
  }
  if (filterMeta.hasOneTime) {
    const otNames = oneTimePlans.slice(0, 2).map((p) => p.name).join('/');
    adv.push(`提供一次性不限时流量包（${otNames}）`);
  } else if (lineLabel) {
    adv.push(`历史资料标注采用 ${lineLabel} 架构`);
  } else {
    adv.push(`支持 ${cyclesText || '多周期'} 灵活订阅`);
  }
  if (filterMeta.regions.length > 0) {
    adv.push(`资料涉及 ${filterMeta.regions.slice(0, 4).join('、')} 等节点地区`);
  } else if (unlimitedDevice) {
    adv.push('公开资料标注支持多设备/不限设备数');
  } else if (promoInfo.code) {
    adv.push(`历史活动记录含优惠标识 ${promoInfo.code}`);
  } else {
    adv.push(`共整理 ${plans.length} 条公开报价供横评`);
  }

  return {
    cardPositioning,
    cardIntro: rawIntro,
    coreAdvantages: adv.slice(0, 4),
    monthlyTrafficRange: trafficRange,
    serviceFeatureTag,
  };
}

function buildSpeedtestInfo(regions: string[]): SpeedtestInfo {
  return {
    hasRealTest: false,
    nodeLabel: regions.length > 0 ? `${regions[0]}节点（待接入实测）` : '暂无实测节点',
    downloadMbps: null,
    latencyMs: null,
    statusText: '暂无实测记录',
    testedAt: '未接入 Nekospeed 实测',
    candidateRegions: regions,
    note: '本站未接入真实 Nekospeed 实测样本，不展示估算速率与延迟。',
  };
}

function main() {
  const files = fs.readdirSync(ARCHIVE_DIR);
  const indexAffs = parseAffSummary();
  const indexCounts = parseIndexCounts();
  const promoSummaryMap = parsePromoSummaryFile();

  const brands: BrandProfile[] = [];
  let totalPlans = 0;

  for (const meta of BRAND_META) {
    const filename = findFileByOrder(files, meta.order);
    const fullPath = path.join(ARCHIVE_DIR, filename);
    const rawContent = fs.readFileSync(fullPath, 'utf-8');
    const { fm, body } = parseFrontmatter(rawContent);
    const chapters = splitChapters(body);

    const fmAff = (fm.affiliate_url ?? '').trim();
    const indexAff = indexAffs.get(meta.order) ?? '';
    if (!fmAff || fmAff !== indexAff) {
      throw new Error(
        `AFF mismatch for #${meta.order} ${meta.name}: index="${indexAff}" vs frontmatter="${fmAff}"`
      );
    }

    const updatedAt = fm.updated_at || '2026-11-28';
    const reviewStatus = fm.review_status || '公开资料已整理（未独立复核）';
    const ch01 = chapters.get(1) ?? '';
    const ch02 = chapters.get(2) ?? '';
    const ch03 = chapters.get(3) ?? '';
    const ch04 = chapters.get(4) ?? '';
    const ch05 = chapters.get(5) ?? '';
    const ch06 = chapters.get(6) ?? '';
    const ch07 = chapters.get(7) ?? '';

    const { plans, diffAndLimits } = parsePlans(ch03, {
      ...meta,
      sourceFile: filename,
      updatedAt,
    });

    const expectedCount = indexCounts.get(meta.order);
    if (expectedCount !== undefined && plans.length !== expectedCount) {
      throw new Error(
        `Plan count mismatch for #${meta.order} ${meta.name}: index=${expectedCount}, parsed=${plans.length}`
      );
    }
    totalPlans += plans.length;

    const urlObj = new URL(indexAff);
    const faqs = parseFaqs(chapters.get(32) ?? '');
    const sourceRefs = parseSourceRefs(chapters.get(36) ?? '');
    const hasConflict = plans.some((p) => p.isConflict);
    const aliases = fm.brand_name_en ? [fm.brand_name_en] : [];

    // Enforce Requirement 7 for Lingdong Cloud Clash & third-party subscription
    const isLingdong = meta.order === 1;
    const ch21Text = chapters.get(21) ?? '';
    const clashSafeText = isLingdong
      ? '关于 Clash、Clash Meta 及第三方订阅的最新服务情报（含适用套餐、申请条件与配置格式），请通过灵动云官方客服渠道咨询。'
      : ch21Text;

    const ch08 = chapters.get(8) ?? '';
    const ch09 = chapters.get(9) ?? '';
    const ch14 = chapters.get(14) ?? '';
    const ch15 = chapters.get(15) ?? '';
    const ch22 = chapters.get(22) ?? '';

    const promoInfo = buildPromoInfo(meta, ch06, promoSummaryMap.get(meta.name));
    const minAnnual = computeMinAnnual(plans);
    const filterMeta = extractFilterMeta(
      plans,
      Boolean(promoInfo.code),
      ch02,
      ch08,
      ch09,
      ch14,
      ch15,
      ch22
    );
    const cardInsights = buildCardInsights(
      meta,
      plans,
      minAnnual,
      filterMeta,
      promoInfo,
      ch02,
      ch08,
      ch22
    );
    const speedtestInfo = buildSpeedtestInfo(filterMeta.regions);

    brands.push({
      brandId: meta.brandId,
      slug: meta.slug,
      name: meta.name,
      aliases,
      displayOrder: meta.order,
      editorRank: meta.editorRank,
      reviewStatus,
      affiliateUrl: indexAff,
      affiliateDomain: urlObj.hostname,
      sourceFile: filename,
      researchDate: updatedAt,
      recordCount: plans.length,
      h1: meta.h1,
      cardPositioning: cardInsights.cardPositioning,
      cardIntro: cardInsights.cardIntro,
      coreAdvantages: cardInsights.coreAdvantages,
      monthlyTrafficRange: cardInsights.monthlyTrafficRange,
      serviceFeatureTag: cardInsights.serviceFeatureTag,
      minAnnual,
      promoInfo,
      speedtestInfo,
      filterMeta,
      summary: ch02,
      positioning: ch02.split('\n')[0] ?? ch02,
      foundedAndOps: ch01,
      accessObservation: extractAccessObservation(ch01),
      diffAndLimits,
      oneTimeSummary: ch04,
      planAnalysis: `${ch04}\n${ch05}`.trim(),
      costEfficiencySummary: ch07,
      regionsSummary: ch09,
      architectureSummary: ch08,
      protocolsSummary: chapters.get(10) ?? '',
      performanceSummary: `${chapters.get(11) ?? ''}\n${chapters.get(12) ?? ''}`.trim(),
      peakHoursSummary: chapters.get(13) ?? '',
      streamingSummary: ch14,
      aiSummary: ch15,
      gamingSummary: chapters.get(16) ?? '',
      clientCompatSummary: clashSafeText,
      officialClientSummary: `${chapters.get(17) ?? ''}\n${chapters.get(18) ?? ''}\n${chapters.get(19) ?? ''}\n${chapters.get(20) ?? ''}`.trim(),
      thirdPartySubSummary: clashSafeText,
      deviceLimitSummary: ch22,
      paymentSummary: chapters.get(23) ?? '',
      promoCode: promoInfo.code,
      promoSummary: ch06,
      strengths: chapters.get(26) ?? '',
      weaknesses: chapters.get(27) ?? '',
      suitableFor: chapters.get(28) ?? '',
      notSuitableFor: chapters.get(29) ?? '',
      reviewsNote: chapters.get(30) ?? '',
      refundPolicy: chapters.get(25) ?? '',
      supportNote: chapters.get(24) ?? '',
      overallAdvice: chapters.get(31) ?? '',
      evidenceStatus: hasConflict ? '资料冲突' : '历史公开记录',
      plans,
      faqs,
      sourceRefs,
    });
  }

  if (brands.length !== 34) {
    throw new Error(`Expected 34 brands, got ${brands.length}`);
  }

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(
    OUT_FILE,
    JSON.stringify(
      { brands, totalBrands: brands.length, totalPlans, researchDate: '2026-11-28' },
      null,
      2
    ),
    'utf-8'
  );
  console.log(`Successfully imported ${brands.length} brands and ${totalPlans} plan records to ${OUT_FILE}`);
}

main();
