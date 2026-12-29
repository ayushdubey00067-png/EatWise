export type RecipeDiet = 'veg' | 'non-veg';

export type RecipeCategory =
  | 'Drinks'
  | 'Snacks'
  | 'Satvik Food'
  | 'Ice Cream'
  | 'Chocolate'
  | 'Non-Veg Snacks'
  | 'Light Non-Veg Meals';

export interface RecipeNutrition {
  calories: string;
  protein: string;
  carbs: string;
  sugar: string;
  fat: string;
  fiber: string;
}

export interface IngredientSubstitute {
  ingredient: string;
  keywords: string[];
  alternatives: string[];
  note: string;
}

export interface Recipe {
  id: string;
  name: string;
  diet: RecipeDiet;
  category: RecipeCategory;
  image: string;
  prepTime: string;
  cookTime: string;
  totalTime: string;
  servings: string;
  difficulty: 'Easy' | 'Quick' | 'Moderate';
  tagline: string;
  summary: string;
  benefits: string[];
  ingredients: string[];
  substitutes: IngredientSubstitute[];
  steps: string[];
  tip: string;
  nutrition: RecipeNutrition;
}
