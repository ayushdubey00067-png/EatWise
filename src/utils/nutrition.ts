import type { NutritionFacts } from '../types/product';

export const DAILY_REFERENCE = {
  calories: 2000,
  totalFat: 65,
  saturatedFat: 20,
  carbohydrates: 275,
  sugar: 50,
  protein: 50,
  sodium: 2000,
} as const;

export type NutrientKey = keyof NutritionFacts;

export interface NutrientMeta {
  key: NutrientKey;
  label: string;
  unit: string;
  dailyValue: number;
  direction: 'lower' | 'higher';
  description: string;
}

export const NUTRIENT_META: NutrientMeta[] = [
  {
    key: 'calories',
    label: 'Calories',
    unit: 'kcal',
    dailyValue: DAILY_REFERENCE.calories,
    direction: 'lower',
    description: 'Energy provided per listed serving size.',
  },
  {
    key: 'totalFat',
    label: 'Total Fat',
    unit: 'g',
    dailyValue: DAILY_REFERENCE.totalFat,
    direction: 'lower',
    description: 'Combined unsaturated and saturated fats.',
  },
  {
    key: 'saturatedFat',
    label: 'Saturated Fat',
    unit: 'g',
    dailyValue: DAILY_REFERENCE.saturatedFat,
    direction: 'lower',
    description: 'Best kept modest in everyday meals.',
  },
  {
    key: 'carbohydrates',
    label: 'Carbohydrates',
    unit: 'g',
    dailyValue: DAILY_REFERENCE.carbohydrates,
    direction: 'lower',
    description: 'Primary source of quick energy.',
  },
  {
    key: 'sugar',
    label: 'Sugar',
    unit: 'g',
    dailyValue: DAILY_REFERENCE.sugar,
    direction: 'lower',
    description: 'Free sugars best limited under 50 g/day.',
  },
  {
    key: 'protein',
    label: 'Protein',
    unit: 'g',
    dailyValue: DAILY_REFERENCE.protein,
    direction: 'higher',
    description: 'Supports fullness and muscle maintenance.',
  },
  {
    key: 'sodium',
    label: 'Sodium',
    unit: 'mg',
    dailyValue: DAILY_REFERENCE.sodium,
    direction: 'lower',
    description: 'WHO benchmark is below 2,000 mg/day.',
  },
];

export function getDailyPercent(key: NutrientKey, value: number): number {
  const dv = DAILY_REFERENCE[key];
  if (!dv) return 0;
  return Math.round((value / dv) * 100);
}

export function getNutrientRating(
  key: NutrientKey,
  value: number
): { label: 'High' | 'Moderate' | 'Low' | 'Good Source'; tone: 'high' | 'moderate' | 'balanced' } {
  const pct = getDailyPercent(key, value);
  if (key === 'protein') {
    if (pct >= 14) return { label: 'Good Source', tone: 'balanced' };
    if (pct >= 6) return { label: 'Moderate', tone: 'moderate' };
    return { label: 'Low', tone: 'high' };
  }
  if (pct >= 20) return { label: 'High', tone: 'high' };
  if (pct >= 10) return { label: 'Moderate', tone: 'moderate' };
  return { label: 'Low', tone: 'balanced' };
}
