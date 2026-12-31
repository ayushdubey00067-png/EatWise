export interface NutritionFacts {
  calories: number;
  totalFat: number;
  saturatedFat: number;
  carbohydrates: number;
  sugar: number;
  protein: number;
  sodium: number;
}

export interface IngredientItem {
  name: string;
  purpose: string;
  note: string;
  level: 'neutral' | 'moderate' | 'limit';
}

export interface HealthPoint {
  label: string;
  level: 'high' | 'moderate' | 'balanced';
  explanation: string;
}

export interface HealthConsiderations {
  summary: string;
  points: HealthPoint[];
  disclaimer: string;
}

export interface AlternativeItem {
  id: string;
  name: string;
  category: string;
  servingSize: string;
  shortDescription: string;
  whyBetter: string[];
  artworkType:
    | 'veg-noodles'
    | 'whole-wheat-noodles'
    | 'veg-poha'
    | 'lemon-water'
    | 'coconut-water'
    | 'sparkling-water'
    | 'roasted-makhana'
    | 'roasted-chana'
    | 'baked-chips'
    | 'chickpea-snacks'
    | 'veg-sticks'
    | 'oats-cookies'
    | 'banana-peanut'
    | 'dark-chocolate'
    | 'dates-almonds'
    | 'trail-mix'
    | 'multigrain-crackers'
    | 'herbal-iced-tea';
  nutrition: NutritionFacts;
  image?: string | null;
  recipe: AlternativeRecipe;
}

export interface AlternativeRecipe {
  prepTime: string;
  cookTime: string;
  servings: string;
  ingredients: string[];
  steps: string[];
  tip: string;
}

export interface CountryRestrictionEntry {
  country: string;
  status: string;
  year: string;
  reason: string;
}

export interface CountryRestrictions {
  status: 'past-ban' | 'restricted' | 'import-alerts' | 'no-blanket-ban';
  headline: string;
  summary: string;
  countries: CountryRestrictionEntry[];
}

export interface BodySafety {
  level: 'Occasional Treat' | 'Moderate Caution' | 'Limit Frequent Use';
  ratingOutOf10: number;
  summary: string;
  recommendedFrequency: string;
  whoShouldLimit: string[];
  saferWayToEat: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category:
    | 'Instant Noodles'
    | 'Beverages'
    | 'Packaged Snacks'
    | 'Biscuits'
    | 'Chocolates'
    | 'Spreads & Jams'
    | 'Dairy & Cheese'
    | 'Health & Immunity';
  shortDescription: string;
  image: string | null;
  artworkKey: string;
  servingSize: string;
  servingGrams: number;
  isPopular?: boolean;
  sampleDataNote: string;
  primaryLabels: string[];
  nutrition: NutritionFacts;
  ingredients: IngredientItem[];
  healthConsiderations: HealthConsiderations;
  bodySafety: BodySafety;
  countryRestrictions: CountryRestrictions;
  alternatives: AlternativeItem[];
}
