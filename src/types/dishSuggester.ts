export type SuggesterDietMode = 'both' | 'veg' | 'non-veg' | 'drink' | 'by-name';

export type CuisineRegion =
  | 'any'
  | 'north-indian'
  | 'south-indian'
  | 'coastal'
  | 'west-indian'
  | 'east-indian'
  | 'asian'
  | 'mediterranean'
  | 'continental';

export type IngredientGroupKey =
  | 'veg-proteins'
  | 'non-veg-proteins'
  | 'vegetables'
  | 'drinks-fruits'
  | 'grains-pantry';

export interface SuggesterIngredientGroup {
  id: IngredientGroupKey;
  label: string;
  shortLabel: string;
  tone: 'veg' | 'non-veg' | 'drink' | 'pantry';
  items: string[];
}

export type DishVisualKey =
  | 'chicken_tikka'
  | 'chicken_soup'
  | 'steamed_fish'
  | 'egg_chaat'
  | 'khichdi_bowl'
  | 'dalia_bowl'
  | 'veg_boil_bowl'
  | 'bhel_chaat'
  | 'beet_juice'
  | 'orange_juice'
  | 'almond_milk'
  | 'banana_shake'
  | 'mango_icecream'
  | 'strawberry_icecream'
  | 'dark_choc_bites'
  | 'cocoa_date_balls'
  | 'veg_poha'
  | 'veg_noodles'
  | 'coconut_drink'
  | 'lemon_cooler'
  | 'hibiscus_tea'
  | 'roasted_makhana'
  | 'roasted_chana'
  | 'nut_seed_mix'
  | 'apple_pb'
  | 'baked_veg_sticks'
  | 'healthy_kitchen_spread'
  | 'nonveg_kitchen_spread';

export interface RecipeIngredientLine {
  item: string;
  amount: string;
  note?: string;
}

export interface SuggestedDishNutrition {
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  fiberGrams: number;
  sugarGrams: number;
  keyMicronutrients: string[];
}

export interface DishHealthContext {
  healthIssues: string[];
  allergies: string[];
  diet: 'none' | 'veg' | 'non-veg';
}

export interface HealthierSwap {
  unhealthy: string;
  healthyAlternative: string;
  reason: string;
}

export interface SuggestedDish {
  name: string;
  diet: 'veg' | 'non-veg';
  type: 'Meal' | 'Snack' | 'Drink' | 'Dessert';
  cuisineStyle: string;
  tagline: string;
  prepTime: string;
  cookTime: string;
  totalTime: string;
  difficulty: 'Easy' | 'Moderate';
  servings: string;
  visualKey: DishVisualKey;
  matchedIngredients: string[];
  extraIngredients: string[];
  fullIngredients: RecipeIngredientLine[];
  steps: string[];
  nutrition: SuggestedDishNutrition;
  healthBenefits: string[];
  servingSuggestion: string;
  smartSwapTip: string;
  isHealthyMakeover?: boolean;
  healthierSwaps?: HealthierSwap[];
  tailoredNote?: string;
  watchOutNote?: string;
}

export interface SuggestDishesResponse {
  dishes: SuggestedDish[];
  styleNote: string;
  modelUsed?: string;
  language?: 'en' | 'hi';
}
