export type AllergyKey =
  | 'milk'
  | 'gluten'
  | 'peanut'
  | 'tree nuts'
  | 'soy'
  | 'egg'
  | 'fish'
  | 'shellfish'
  | 'sesame';

export type ExtraHealthIssueKey =
  | 'cholesterol'
  | 'thyroid'
  | 'pcos'
  | 'kidney'
  | 'acidity'
  | 'uricAcid'
  | 'anemia'
  | 'weightLoss';

export type DietPreference = 'none' | 'veg' | 'non-veg';

export interface HealthProfile {
  diabetes: boolean;
  highBp: boolean;
  healthIssues?: ExtraHealthIssueKey[];
  allergies: AllergyKey[];
  diet: DietPreference;
}

export interface LabelMetricsForProfile {
  readable: boolean;
  extractedText: string;
  productGuess?: string;
  allergens?: string[];
  ingredients?: Array<{ name: string }>;
  sugarPer100?: number | null;
  sodiumPer100?: number | null;
  productKind?: 'food' | 'drink' | null;
  mayContain?: string | null;
}

export type VerdictStatus = 'avoid' | 'occasionally' | 'no-concern' | 'cannot-judge';

export interface ForYouFinding {
  id: string;
  label: string;
  status: VerdictStatus;
  reason: string;
}

export interface ForYouEvaluation {
  overall: VerdictStatus;
  headline: string;
  summary: string;
  findings: ForYouFinding[];
}
