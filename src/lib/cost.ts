import type { AllowanceResetMode, BillingCycle, CostMetrics, PlanRecord } from './types';

export function getCycleMonths(cycle: BillingCycle): number | null {
  switch (cycle) {
    case '月付':
      return 1;
    case '季付':
      return 3;
    case '半年付':
      return 6;
    case '年付':
      return 12;
    case '两年付':
      return 24;
    case '三年付':
      return 36;
    case '一次性':
    case '未知':
    default:
      return null;
  }
}

/**
 * Calculate unrounded & formatted cost metrics strictly per section 08 rules:
 * - 月均成本 = 整期价格 / 周期月数
 * - 按月重置且每月额度明确：理论每GB = 整期价格 / (月额度 × 周期月数)
 * - 整期总流量：理论每GB = 整期价 / 总额度
 * - 一次性包不显示折合月费，若总额度明确可算每GB
 * - 未知或冲突口径不计算
 */
export function calculatePlanCost(plan: Pick<
  PlanRecord,
  'periodPrice' | 'billingCycle' | 'cycleMonths' | 'allowanceGB' | 'resetMode' | 'isConflict'
>): CostMetrics {
  const { periodPrice, billingCycle, allowanceGB, resetMode, isConflict } = plan;
  const cycleMonths = plan.cycleMonths ?? getCycleMonths(billingCycle);

  if (periodPrice === null || !Number.isFinite(periodPrice) || periodPrice <= 0) {
    return {
      monthlyCostRaw: null,
      monthlyCostDisplay: '未知',
      costPerGBRaw: null,
      costPerGBDisplay: '不计算（价格未知）',
      totalPeriodGB: null,
      computable: false,
      reason: '价格未知',
    };
  }

  if (billingCycle === '一次性') {
    if (isConflict || resetMode === 'conflict' || resetMode === 'unknown' || allowanceGB === null || allowanceGB <= 0) {
      return {
        monthlyCostRaw: null,
        monthlyCostDisplay: '不适用',
        costPerGBRaw: null,
        costPerGBDisplay: '不计算（口径不明）',
        totalPeriodGB: null,
        computable: false,
        reason: isConflict ? '来源冲突' : '额度不明',
      };
    }
    const costPerGBRaw = periodPrice / allowanceGB;
    return {
      monthlyCostRaw: null,
      monthlyCostDisplay: '不适用',
      costPerGBRaw,
      costPerGBDisplay: `¥${costPerGBRaw.toFixed(3)}`,
      totalPeriodGB: allowanceGB,
      computable: true,
    };
  }

  if (cycleMonths === null || cycleMonths <= 0) {
    return {
      monthlyCostRaw: null,
      monthlyCostDisplay: '未知',
      costPerGBRaw: null,
      costPerGBDisplay: '不计算（周期未知）',
      totalPeriodGB: null,
      computable: false,
      reason: '周期未知',
    };
  }

  const monthlyCostRaw = periodPrice / cycleMonths;
  const monthlyCostDisplay = `¥${monthlyCostRaw.toFixed(2)}`;

  if (isConflict || resetMode === 'conflict' || resetMode === 'unknown' || allowanceGB === null || allowanceGB <= 0) {
    return {
      monthlyCostRaw,
      monthlyCostDisplay,
      costPerGBRaw: null,
      costPerGBDisplay: '不计算（口径不明）',
      totalPeriodGB: null,
      computable: false,
      reason: isConflict || resetMode === 'conflict' ? '口径冲突' : '额度不明',
    };
  }

  let totalPeriodGB: number;
  if (resetMode === 'monthly_reset') {
    totalPeriodGB = allowanceGB * cycleMonths;
  } else if (resetMode === 'period_total' || resetMode === 'one_time_total') {
    totalPeriodGB = allowanceGB;
  } else {
    return {
      monthlyCostRaw,
      monthlyCostDisplay,
      costPerGBRaw: null,
      costPerGBDisplay: '不计算（口径不明）',
      totalPeriodGB: null,
      computable: false,
      reason: '口径不明',
    };
  }

  const costPerGBRaw = periodPrice / totalPeriodGB;
  return {
    monthlyCostRaw,
    monthlyCostDisplay,
    costPerGBRaw,
    costPerGBDisplay: `¥${costPerGBRaw.toFixed(3)}`,
    totalPeriodGB,
    computable: true,
  };
}

/**
 * Compare two plans by unrounded numeric cost (nulls always sort last).
 */
export function compareByUnroundedCost(a: number | null, b: number | null, asc = true): number {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return asc ? a - b : b - a;
}

export interface EstimatorInput {
  activities: Array<{
    id: string;
    label: string;
    hoursPerDay: number;
    gbPerHour: number;
  }>;
  daysPerMonth: number;
  otherMonthlyGB: number;
  safetyMarginPercent: number;
}

export interface EstimatorResult {
  baseMonthlyGB: number;
  withMarginMonthlyGB: number;
  breakdown: Array<{ id: string; label: string; monthlyGB: number }>;
}

/**
 * 结果 = (各时长 × 用量 × 天数之和 + 其他用量) × (1 + 余量)
 */
export function calculateDataEstimate(input: EstimatorInput): EstimatorResult {
  const days = Math.max(0, Number.isFinite(input.daysPerMonth) ? input.daysPerMonth : 30);
  const other = Math.max(0, Number.isFinite(input.otherMonthlyGB) ? input.otherMonthlyGB : 0);
  const margin = Math.max(0, Number.isFinite(input.safetyMarginPercent) ? input.safetyMarginPercent : 0);

  const breakdown = input.activities.map((act) => {
    const h = Math.max(0, Number.isFinite(act.hoursPerDay) ? act.hoursPerDay : 0);
    const rate = Math.max(0, Number.isFinite(act.gbPerHour) ? act.gbPerHour : 0);
    return {
      id: act.id,
      label: act.label,
      monthlyGB: h * rate * days,
    };
  });

  const activitySum = breakdown.reduce((acc, item) => acc + item.monthlyGB, 0);
  const baseMonthlyGB = activitySum + other;
  const withMarginMonthlyGB = baseMonthlyGB * (1 + margin / 100);

  return {
    baseMonthlyGB,
    withMarginMonthlyGB,
    breakdown,
  };
}
