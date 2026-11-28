export type BillingCycle =
  | '月付'
  | '季付'
  | '半年付'
  | '年付'
  | '两年付'
  | '三年付'
  | '一次性'
  | '未知';

export type AllowanceResetMode =
  | 'monthly_reset'
  | 'period_total'
  | 'one_time_total'
  | 'conflict'
  | 'unknown';

export type EvidenceStatus =
  | '历史公开记录'
  | '资料冲突'
  | '来源未提供'
  | '方法说明'
  | '经独立验证';

export interface PlanRecord {
  id: string;
  brandId: string;
  brandName: string;
  brandSlug: string;
  name: string;
  currency: 'CNY';
  periodPrice: number | null;
  rawPrice: string;
  billingCycle: BillingCycle;
  cycleMonths: number | null;
  rawAllowance: string;
  allowanceGB: number | null;
  resetMode: AllowanceResetMode;
  isConflict: boolean;
  isHistoricalVariant: boolean;
  conflictNote: string;
  rawMonthlyEquivalent: string;
  rawCostPerGB: string;
  source: string;
  researchDate: string;
  evidenceStatus: EvidenceStatus;
}

export interface BrandFaq {
  question: string;
  answer: string;
}

export interface SourceRef {
  label: string;
  url: string;
  note: string;
}

export interface MinAnnualSummary {
  planName: string;
  annualPrice: number;
  monthlyEquivalent: number;
  monthlyEquivalentFormatted: string;
  rawAllowance: string;
  resetRuleLabel: string;
  isConflict: boolean;
  isHistorical: boolean;
}

export interface PromoInfo {
  code: string;
  discountText: string;
  applicablePlans: string;
  validPeriod: string;
  statusLabel: string;
  note: string;
}

export interface SpeedtestInfo {
  hasRealTest: boolean;
  nodeLabel: string;
  downloadMbps: number | null;
  latencyMs: number | null;
  statusText: string;
  testedAt: string;
  candidateRegions: string[];
  note: string;
}

export interface BrandFilterMeta {
  regions: string[];
  lineTypes: string[];
  scenarios: string[];
  minMonthlyGB: number | null;
  maxMonthlyGB: number | null;
  hasOneTime: boolean;
  hasPromo: boolean;
  hasRealSpeedtest: boolean;
  cycles: BillingCycle[];
}

export interface BrandProfile {
  brandId: string;
  slug: string;
  name: string;
  aliases: string[];
  displayOrder: number;
  editorRank: number;
  reviewStatus: string;
  affiliateUrl: string;
  affiliateDomain: string;
  sourceFile: string;
  researchDate: string;
  recordCount: number;
  h1: string;
  cardPositioning: string;
  cardIntro: string;
  coreAdvantages: string[];
  monthlyTrafficRange: string;
  serviceFeatureTag: string;
  minAnnual: MinAnnualSummary | null;
  promoInfo: PromoInfo;
  speedtestInfo: SpeedtestInfo;
  filterMeta: BrandFilterMeta;
  summary: string;
  positioning: string;
  foundedAndOps: string;
  accessObservation: string;
  diffAndLimits: string;
  oneTimeSummary: string;
  planAnalysis: string;
  costEfficiencySummary: string;
  regionsSummary: string;
  architectureSummary: string;
  protocolsSummary: string;
  performanceSummary: string;
  peakHoursSummary: string;
  streamingSummary: string;
  aiSummary: string;
  gamingSummary: string;
  clientCompatSummary: string;
  officialClientSummary: string;
  thirdPartySubSummary: string;
  deviceLimitSummary: string;
  paymentSummary: string;
  promoCode: string;
  promoSummary: string;
  strengths: string;
  weaknesses: string;
  suitableFor: string;
  notSuitableFor: string;
  reviewsNote: string;
  refundPolicy: string;
  supportNote: string;
  overallAdvice: string;
  evidenceStatus: EvidenceStatus;
  plans: PlanRecord[];
  faqs: BrandFaq[];
  sourceRefs: SourceRef[];
}

export interface CostMetrics {
  monthlyCostRaw: number | null;
  monthlyCostDisplay: string;
  costPerGBRaw: number | null;
  costPerGBDisplay: string;
  totalPeriodGB: number | null;
  computable: boolean;
  reason?: string;
}
