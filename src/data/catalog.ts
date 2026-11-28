import brandsData from './brands.json';
import type { BrandProfile, PlanRecord } from '../lib/types';

export interface CatalogDataset {
  brands: BrandProfile[];
  totalBrands: number;
  totalPlans: number;
  researchDate: string;
}

const dataset = brandsData as CatalogDataset;

export function getAllBrands(): BrandProfile[] {
  return [...dataset.brands].sort((a, b) => a.displayOrder - b.displayOrder);
}

export function getBrandBySlug(slug: string): BrandProfile | undefined {
  return dataset.brands.find((b) => b.slug === slug);
}

export function getAllPlans(): PlanRecord[] {
  return getAllBrands().flatMap((b) => b.plans);
}

export function getCatalogMeta() {
  return {
    totalBrands: dataset.totalBrands,
    totalPlans: dataset.totalPlans,
    researchDate: dataset.researchDate,
  };
}
