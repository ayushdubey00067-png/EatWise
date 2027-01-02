export type IntakeTier = 'everyday' | 'someday' | 'never';

export type HealthConditionKey =
  | 'general'
  | 'diabetes'
  | 'highBp'
  | 'cholesterol'
  | 'thyroid'
  | 'pcos'
  | 'kidney'
  | 'acidity'
  | 'uricAcid'
  | 'anemia'
  | 'weightLoss';

export interface BilingualText {
  en: string;
  hi: string;
}

export interface NaturalNutrient {
  name: BilingualText;
  amount: string;
  dailyValue: string;
  role: BilingualText;
  highlight?: boolean;
}

export interface ConditionIntakeGuidance {
  tier: IntakeTier;
  howOften: BilingualText;
  reason: BilingualText;
  riskIfTaken: BilingualText;
}

export interface NaturalFood {
  id: string;
  name: string;
  nameHi: string;
  category: 'Vegetables' | 'Fruits';
  image: string;
  servingSize: BilingualText;
  shortDescription: BilingualText;
  defaultTier: IntakeTier;
  defaultHowOften: BilingualText;
  whyToTake: BilingualText;
  cautionIfOverdone: BilingualText;
  quickNutrients: {
    calories: number;
    carbs: number;
    sugar: number;
    fiber: number;
    protein: number;
    sodium: number;
    potassium: number;
  };
  keyNutrients: NaturalNutrient[];
  helpsWith: Array<{
    problem: BilingualText;
    explanation: BilingualText;
  }>;
  whoShouldTake: BilingualText[];
  whoShouldBeCareful: BilingualText[];
  conditionGuide: Partial<Record<Exclude<HealthConditionKey, 'general'>, ConditionIntakeGuidance>>;
}

export interface UnifiedIntakeItem {
  id: string;
  source: 'packaged' | 'natural';
  name: string;
  nameHi: string;
  category: string;
  categoryHi: string;
  image: string | null;
  linkTo: string;
  tier: IntakeTier;
  whyToTake: string;
  howOften: string;
  riskIfTaken: string;
  saferSwap: string;
  metaLine: string;
}
