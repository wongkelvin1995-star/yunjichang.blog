import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { calculateDataEstimate, calculatePlanCost, compareByUnroundedCost } from '../src/lib/cost';
import { getAllBrands, getAllPlans } from '../src/data/catalog';

describe('Cost calculation model (Section 08)', () => {
  it('calculates monthly reset monthly plan correctly', () => {
    const res = calculatePlanCost({
      periodPrice: 20,
      billingCycle: '月付',
      cycleMonths: 1,
      allowanceGB: 100,
      resetMode: 'monthly_reset',
      isConflict: false,
    });
    expect(res.computable).toBe(true);
    expect(res.monthlyCostRaw).toBe(20);
    expect(res.monthlyCostDisplay).toBe('¥20.00');
    expect(res.costPerGBRaw).toBeCloseTo(0.2, 6);
    expect(res.costPerGBDisplay).toBe('¥0.200');
  });

  it('calculates annual monthly-reset plan correctly', () => {
    const res = calculatePlanCost({
      periodPrice: 96,
      billingCycle: '年付',
      cycleMonths: 12,
      allowanceGB: 60,
      resetMode: 'monthly_reset',
      isConflict: false,
    });
    expect(res.computable).toBe(true);
    expect(res.monthlyCostRaw).toBe(8);
    expect(res.monthlyCostDisplay).toBe('¥8.00');
    expect(res.totalPeriodGB).toBe(720);
    expect(res.costPerGBRaw).toBeCloseTo(96 / 720, 6);
    expect(res.costPerGBDisplay).toBe('¥0.133');
  });

  it('calculates period-total plan correctly', () => {
    const res = calculatePlanCost({
      periodPrice: 120,
      billingCycle: '年付',
      cycleMonths: 12,
      allowanceGB: 600,
      resetMode: 'period_total',
      isConflict: false,
    });
    expect(res.computable).toBe(true);
    expect(res.monthlyCostRaw).toBe(10);
    expect(res.totalPeriodGB).toBe(600);
    expect(res.costPerGBRaw).toBeCloseTo(0.2, 6);
  });

  it('handles one-time package without monthly average', () => {
    const res = calculatePlanCost({
      periodPrice: 199,
      billingCycle: '一次性',
      cycleMonths: null,
      allowanceGB: 150,
      resetMode: 'one_time_total',
      isConflict: false,
    });
    expect(res.computable).toBe(true);
    expect(res.monthlyCostRaw).toBeNull();
    expect(res.monthlyCostDisplay).toBe('不适用');
    expect(res.costPerGBRaw).toBeCloseTo(199 / 150, 6);
    expect(res.costPerGBDisplay).toBe('¥1.327');
  });

  it('refuses to compute cost per GB for unknown cycle or missing price', () => {
    const res = calculatePlanCost({
      periodPrice: null,
      billingCycle: '未知',
      cycleMonths: null,
      allowanceGB: 100,
      resetMode: 'unknown',
      isConflict: false,
    });
    expect(res.computable).toBe(false);
    expect(res.costPerGBRaw).toBeNull();
  });

  it('refuses to compute cost per GB when source conflict exists', () => {
    const res = calculatePlanCost({
      periodPrice: 99,
      billingCycle: '年付',
      cycleMonths: 12,
      allowanceGB: 70,
      resetMode: 'conflict',
      isConflict: true,
    });
    expect(res.computable).toBe(false);
    expect(res.monthlyCostDisplay).toBe('¥8.25');
    expect(res.costPerGBRaw).toBeNull();
    expect(res.costPerGBDisplay).toContain('不计算');
  });

  it('sorts using unrounded values with nulls last', () => {
    const vals = [null, 0.1334, 0.1331, 0.2];
    const sorted = [...vals].sort((a, b) => compareByUnroundedCost(a, b, true));
    expect(sorted).toEqual([0.1331, 0.1334, 0.2, null]);
  });

  it('calculates monthly data estimate with safety margin', () => {
    const est = calculateDataEstimate({
      activities: [
        { id: 'web', label: 'Web', hoursPerDay: 2, gbPerHour: 0.15 },
        { id: 'hd', label: 'HD', hoursPerDay: 1, gbPerHour: 2.0 },
      ],
      daysPerMonth: 30,
      otherMonthlyGB: 15,
      safetyMarginPercent: 20,
    });
    // (0.3 + 2.0) * 30 + 15 = 69 + 15 = 84; * 1.2 = 100.8
    expect(est.baseMonthlyGB).toBeCloseTo(84, 5);
    expect(est.withMarginMonthlyGB).toBeCloseTo(100.8, 5);
  });
});

describe('Brand dataset & AFF integrity (34 brands, 491 plans)', () => {
  it('contains exact 34 brands and 491 plan records', () => {
    const brands = getAllBrands();
    const plans = getAllPlans();
    expect(brands).toHaveLength(34);
    expect(plans).toHaveLength(491);
  });

  it('preserves all 34 AFF URLs including hash and code parameter', () => {
    const brands = getAllBrands();
    const affPath = 'C:\\Users\\USERR\\Desktop\\MD\\00_全部机场推广链接汇总.md';
    const affContent = fs.existsSync(affPath) ? fs.readFileSync(affPath, 'utf-8') : '';
    const seen = new Set<string>();
    for (const b of brands) {
      expect(b.affiliateUrl).toMatch(/^https:\/\/.+\/#\/\?code=[A-Za-z0-9]+$/);
      expect(seen.has(b.affiliateUrl)).toBe(false);
      seen.add(b.affiliateUrl);
      if (affContent) {
        expect(affContent).toContain(b.affiliateUrl);
      }
    }
  });
});
