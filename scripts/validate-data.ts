import fs from 'node:fs';
import path from 'node:path';
import type { CatalogDataset } from '../src/data/catalog';

const DATA_PATH = path.resolve(process.cwd(), 'src/data/brands.json');
const AFF_MD = 'C:\\Users\\USERR\\Desktop\\MD\\00_全部机场推广链接汇总.md';

function main() {
  if (!fs.existsSync(DATA_PATH)) {
    console.error('FAIL: src/data/brands.json does not exist.');
    process.exit(1);
  }
  const dataset = JSON.parse(fs.readFileSync(DATA_PATH, 'utf-8')) as CatalogDataset;

  if (dataset.brands.length !== 34) {
    console.error(`FAIL: Expected 34 brands, got ${dataset.brands.length}`);
    process.exit(1);
  }

  const totalPlans = dataset.brands.reduce((acc, b) => acc + b.plans.length, 0);
  if (totalPlans !== 491) {
    console.error(`FAIL: Expected 491 plans, got ${totalPlans}`);
    process.exit(1);
  }

  const affContent = fs.existsSync(AFF_MD) ? fs.readFileSync(AFF_MD, 'utf-8') : '';
  const seenSlugs = new Set<string>();
  const seenOrders = new Set<number>();
  const seenRanks = new Set<number>();
  const seenIntros = new Set<string>();

  for (const b of dataset.brands) {
    if (!b.slug || !b.h1 || !b.affiliateUrl) {
      console.error(`FAIL: Brand #${b.displayOrder} (${b.name}) missing required fields.`);
      process.exit(1);
    }
    if (seenSlugs.has(b.slug)) {
      console.error(`FAIL: Duplicate brand slug "${b.slug}"`);
      process.exit(1);
    }
    seenSlugs.add(b.slug);

    if (seenOrders.has(b.displayOrder)) {
      console.error(`FAIL: Duplicate displayOrder ${b.displayOrder}`);
      process.exit(1);
    }
    seenOrders.add(b.displayOrder);

    if (seenRanks.has(b.editorRank)) {
      console.error(`FAIL: Duplicate editorRank ${b.editorRank}`);
      process.exit(1);
    }
    seenRanks.add(b.editorRank);

    if (!b.cardIntro || seenIntros.has(b.cardIntro)) {
      console.error(`FAIL: Missing or duplicate cardIntro for ${b.name}`);
      process.exit(1);
    }
    seenIntros.add(b.cardIntro);

    if (!Array.isArray(b.coreAdvantages) || b.coreAdvantages.length !== 4) {
      console.error(`FAIL: Brand ${b.name} must have 4 coreAdvantages.`);
      process.exit(1);
    }

    if (b.minAnnual) {
      const m = b.minAnnual.monthlyEquivalentFormatted;
      if (!m || m.includes('NaN') || m.includes('undefined') || m.includes('null')) {
        console.error(`FAIL: Brand ${b.name} invalid minAnnual monthlyEquivalent: ${m}`);
        process.exit(1);
      }
    }

    if (!b.affiliateUrl.includes('#/?code=')) {
      console.error(`FAIL: Brand ${b.name} AFF URL missing #/?code=: ${b.affiliateUrl}`);
      process.exit(1);
    }
    if (affContent && !affContent.includes(b.affiliateUrl)) {
      console.error(`FAIL: Brand ${b.name} AFF URL not found verbatim in 00_全部机场推广链接汇总.md: ${b.affiliateUrl}`);
      process.exit(1);
    }
    if (b.plans.length !== b.recordCount) {
      console.error(`FAIL: Brand ${b.name} recordCount (${b.recordCount}) != plans.length (${b.plans.length})`);
      process.exit(1);
    }
  }

  const flyv = dataset.brands.find((b) => b.brandId === 'flyv');
  const wavenet = dataset.brands.find((b) => b.brandId === 'wavenet');
  if (!flyv || flyv.displayOrder !== 6 || flyv.editorRank !== 6) {
    console.error('FAIL: 飞V must be #6.');
    process.exit(1);
  }
  if (!wavenet || wavenet.displayOrder !== 7 || wavenet.editorRank !== 7) {
    console.error('FAIL: 浪网 must be #7.');
    process.exit(1);
  }

  // Enforce Requirement 7 & 08: Lingdong Cloud Clash guidance & annual price / promo code
  const lingdong = dataset.brands.find((b) => b.brandId === 'lingdong');
  if (!lingdong || !lingdong.clientCompatSummary.includes('官方客服')) {
    console.error('FAIL: Lingdong Cloud clientCompatSummary must guide users to official customer service.');
    process.exit(1);
  }
  if (
    !lingdong.minAnnual ||
    lingdong.minAnnual.planName !== '穿云' ||
    lingdong.minAnnual.annualPrice !== 99 ||
    lingdong.minAnnual.monthlyEquivalentFormatted !== '8.25' ||
    lingdong.promoInfo.code !== 'ld888'
  ) {
    console.error('FAIL: Lingdong Cloud minAnnual or promoInfo does not match Section 08 specification.');
    process.exit(1);
  }

  console.log(`PASS: validate-data verified ${dataset.brands.length} brands and ${totalPlans} plan records.`);
}

main();
