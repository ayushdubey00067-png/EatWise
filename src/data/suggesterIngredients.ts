import type {
  CuisineRegion,
  DishVisualKey,
  SuggesterIngredientGroup,
  SuggestedDish,
} from '../types/dishSuggester';
import { resolveAssetUrl } from '../utils/assetUrl';

export const CUISINE_REGIONS: Array<{ id: CuisineRegion; label: string }> = [
  { id: 'any', label: 'Any Region' },
  { id: 'north-indian', label: 'North Indian' },
  { id: 'south-indian', label: 'South Indian' },
  { id: 'coastal', label: 'Coastal' },
  { id: 'west-indian', label: 'West / Gujarati' },
  { id: 'east-indian', label: 'East / Bengali' },
  { id: 'asian', label: 'Asian' },
  { id: 'mediterranean', label: 'Mediterranean' },
  { id: 'continental', label: 'Healthy Café' },
];

export const INGREDIENT_GROUPS: SuggesterIngredientGroup[] = [
  {
    id: 'vegetables',
    label: 'Vegetables & Greens',
    shortLabel: 'Veggies',
    tone: 'veg',
    items: [
      'Spinach',
      'Tomato',
      'Onion',
      'Broccoli',
      'Bell Pepper',
      'Carrot',
      'Beetroot',
      'Cucumber',
      'Mushroom',
      'Potato',
      'Sweet Potato',
      'Cauliflower',
      'Green Peas',
      'Zucchini',
      'Corn',
      'Cabbage',
      'Avocado',
      'Bottle Gourd',
      'Bottle / Lauki',
      'Ginger',
      'Garlic',
      'Green Chilli',
      'Coriander',
    ],
  },
  {
    id: 'veg-proteins',
    label: 'Veg Proteins & Dairy',
    shortLabel: 'Veg Protein',
    tone: 'veg',
    items: [
      'Paneer',
      'Tofu',
      'Moong Dal',
      'Masoor Dal',
      'Chickpeas (Chana)',
      'Rajma',
      'Soya Chunks',
      'Sprouts',
      'Greek Yogurt',
      'Curd (Dahi)',
      'Milk',
      'Peanuts',
      'Almonds',
      'Walnuts',
      'Cashews',
      'Chia Seeds',
      'Pumpkin Seeds',
      'Flax Seeds',
      'Roasted Makhana',
      'Besan',
    ],
  },
  {
    id: 'non-veg-proteins',
    label: 'Non-Veg Proteins',
    shortLabel: 'Non-Veg',
    tone: 'non-veg',
    items: [
      'Chicken Breast',
      'Chicken Thigh',
      'Whole Eggs',
      'Egg Whites',
      'White Fish Fillet',
      'Salmon',
      'Prawns',
      'Tuna',
      'Lean Mutton',
      'Turkey',
      'Sardines',
      'Chicken Mince',
    ],
  },
  {
    id: 'drinks-fruits',
    label: 'Fruits & Drink Ingredients',
    shortLabel: 'Drinks & Fruits',
    tone: 'drink',
    items: [
      'Banana',
      'Mango',
      'Apple',
      'Orange',
      'Pomegranate',
      'Strawberry',
      'Blueberry',
      'Watermelon',
      'Pineapple',
      'Lemon / Lime',
      'Mint Leaves',
      'Coconut Water',
      'Almond Milk',
      'Oat Milk',
      'Coconut Milk',
      'Buttermilk (Chaas)',
      'Green Tea',
      'Coffee / Espresso',
      'Matcha',
      'Hibiscus Tea',
      'Dates',
      'Honey',
      'Jaggery',
      'Cocoa Powder',
      'Sabja (Basil Seeds)',
      'Rose Water',
      'Turmeric',
      'Cardamom',
      'Cinnamon',
      'Fennel (Saunf)',
    ],
  },
  {
    id: 'grains-pantry',
    label: 'Grains & Pantry Staples',
    shortLabel: 'Grains & Spices',
    tone: 'pantry',
    items: [
      'Oats',
      'Quinoa',
      'Brown Rice',
      'Basmati Rice',
      'Poha',
      'Dalia',
      'Ragi Flour',
      'Whole Wheat Atta',
      'Multigrain Bread',
      'Puffed Rice (Murmura)',
      'Millet (Bajra)',
      'Sattu',
      'Dark Chocolate',
      'Peanut Butter',
      'Olive Oil',
      'Desi Ghee',
      'Cumin (Jeera)',
      'Black Pepper',
      'Chaat Masala',
      'Garam Masala',
      'Sesame Seeds',
      'Tamarind',
      'Soy Sauce',
      'Mustard Seeds',
    ],
  },
];

// Clean up any accidental duplicate label from above ("Bottle Gourd" / "Bottle / Lauki")
INGREDIENT_GROUPS[0].items = INGREDIENT_GROUPS[0].items.filter((i) => i !== 'Bottle / Lauki');

// Verified local images inside /src/assets/images/
export const VISUAL_KEY_TO_IMAGE: Record<DishVisualKey, string> = {
  chicken_tikka: '/src/assets/images/recipe_grilled_chicken_tikka_1798535078589.jpg',
  chicken_soup: '/src/assets/images/recipe_chicken_veg_soup_1798535079273.jpg',
  steamed_fish: '/src/assets/images/recipe_steamed_fish_1798535079055.jpg',
  egg_chaat: '/src/assets/images/recipe_egg_chaat_1798535079032.jpg',
  khichdi_bowl: '/src/assets/images/recipe_moong_dal_khichdi_1798535043758.jpg',
  dalia_bowl: '/src/assets/images/recipe_vegetable_dalia_1798535042659.jpg',
  veg_boil_bowl: '/src/assets/images/recipe_veg_boil_bowl_1798534996448.jpg',
  bhel_chaat: '/src/assets/images/recipe_bhel_puri_1798534999639.jpg',
  beet_juice: '/src/assets/images/recipe_beetroot_pomegranate_1798534996975.jpg',
  orange_juice: '/src/assets/images/recipe_orange_carrot_ginger_1798534994601.jpg',
  almond_milk: '/src/assets/images/recipe_almond_dates_milk_1798534996273.jpg',
  banana_shake: '/src/assets/images/recipe_banana_peanut_shake_1798534998609.jpg',
  mango_icecream: '/src/assets/images/recipe_mango_banana_icecream_1798535041671.jpg',
  strawberry_icecream: '/src/assets/images/recipe_strawberry_yogurt_icecream_1798535043206.jpg',
  dark_choc_bites: '/src/assets/images/recipe_dark_choc_almond_bites_1798535044632.jpg',
  cocoa_date_balls: '/src/assets/images/recipe_cocoa_date_balls_1798535044815.jpg',
  veg_poha: '/src/assets/images/alt_veg_poha_1798388631691.jpg',
  veg_noodles: '/src/assets/images/alt_veg_noodles_1798388631413.jpg',
  coconut_drink: '/src/assets/images/alt_coconut_water_1798388632669.jpg',
  lemon_cooler: '/src/assets/images/alt_lemon_water_1798388631721.jpg',
  hibiscus_tea: '/src/assets/images/alt_iced_hibiscus_tea_1798455416073.jpg',
  roasted_makhana: '/src/assets/images/alt_roasted_makhana_1798388632721.jpg',
  roasted_chana: '/src/assets/images/alt_roasted_chana_1798388633420.jpg',
  nut_seed_mix: '/src/assets/images/alt_nut_seed_mix_1798455417645.jpg',
  apple_pb: '/src/assets/images/alt_apple_peanut_butter_1798455373611.jpg',
  baked_veg_sticks: '/src/assets/images/alt_baked_veg_sticks_1798455372875.jpg',
  healthy_kitchen_spread: '/src/assets/images/hero_recipes_kitchen_dark_1798551566112.jpg',
  nonveg_kitchen_spread: '/src/assets/images/hero_recipes_nonveg_editorial_1798535850897.jpg',
};

const NONVEG_POOL: DishVisualKey[] = [
  'chicken_tikka',
  'chicken_soup',
  'steamed_fish',
  'egg_chaat',
  'nonveg_kitchen_spread',
];

const DRINK_POOL: DishVisualKey[] = [
  'beet_juice',
  'orange_juice',
  'almond_milk',
  'banana_shake',
  'coconut_drink',
  'lemon_cooler',
  'hibiscus_tea',
];

const VEG_POOL: DishVisualKey[] = [
  'khichdi_bowl',
  'dalia_bowl',
  'veg_boil_bowl',
  'bhel_chaat',
  'veg_poha',
  'veg_noodles',
  'baked_veg_sticks',
  'roasted_makhana',
  'roasted_chana',
  'mango_icecream',
  'strawberry_icecream',
  'dark_choc_bites',
  'cocoa_date_balls',
  'nut_seed_mix',
  'apple_pb',
  'healthy_kitchen_spread',
];

/**
 * Picks a distinct real local food image for every suggested dish in a batch
 * so no two cards in the same response show the exact same photo.
 */
export function resolveDishImages(dishes: SuggestedDish[]): string[] {
  const used = new Set<string>();
  const nonVegSet = new Set<DishVisualKey>(NONVEG_POOL);
  const drinkSet = new Set<DishVisualKey>(DRINK_POOL);

  const isKeyAllowedForDish = (key: DishVisualKey, dish: SuggestedDish) => {
    if (dish.diet === 'veg' && nonVegSet.has(key)) return false;
    if (dish.type === 'Drink' && !drinkSet.has(key)) return false;
    return true;
  };

  return dishes.map((dish) => {
    const primaryPath =
      isKeyAllowedForDish(dish.visualKey, dish) ? resolveAssetUrl(VISUAL_KEY_TO_IMAGE[dish.visualKey]) ?? '' : '';
    if (primaryPath && !used.has(primaryPath)) {
      used.add(primaryPath);
      return primaryPath;
    }

    // Smart diet-safe keyword fallback before pool fallback
    const text = `${dish.name} ${dish.type} ${dish.tagline}`.toLowerCase();
    const keywordCandidates: Array<[RegExp, DishVisualKey]> = [
      [/fish|salmon|prawn|tuna|coastal|seafood/, 'steamed_fish'],
      [/soup|broth|stew|shorba/, 'chicken_soup'],
      [/egg|omelet|bhurji|boiled egg|frittata/, 'egg_chaat'],
      [/chicken|tikka|kebab|grill|skewers|turkey|mutton/, 'chicken_tikka'],
      [/beet|pomegranate|berry|hibiscus|rose/, 'beet_juice'],
      [/orange|carrot|citrus|mango.*juice|turmeric.*shot/, 'orange_juice'],
      [/almond.*milk|oat.*milk|latte|thandai|milk|kheer/, 'almond_milk'],
      [/shake|smoothie|banana|peanut.*milk/, 'banana_shake'],
      [/coconut|tender/, 'coconut_drink'],
      [/lemon|lime|chaas|cooler|mint|mojito|soda|infused/, 'lemon_cooler'],
      [/tea|matcha|coffee|brew|infusion|kadha/, 'hibiscus_tea'],
      [/noodle|pasta|ramen|stir.?fry/, 'veg_noodles'],
      [/poha|upma|millet/, 'veg_poha'],
      [/khichdi|dal|rice|curry/, 'khichdi_bowl'],
      [/dalia|oat|porridge|quinoa/, 'dalia_bowl'],
      [/bhel|chaat|sprout|salad/, 'bhel_chaat'],
      [/makhana|foxnut|pop/, 'roasted_makhana'],
      [/chana|chickpea|roasted/, 'roasted_chana'],
      [/strawberry|berry.*cream|yogurt.*bark|parfait/, 'strawberry_icecream'],
      [/mango.*cream|sorbet|nice cream|kulfi/, 'mango_icecream'],
      [/dark choc|chocolate|fudge|bark|brownie/, 'dark_choc_bites'],
      [/date|ladoo|energy|ball|truffle/, 'cocoa_date_balls'],
      [/apple|peanut butter/, 'apple_pb'],
    ];

    for (const [regex, key] of keywordCandidates) {
      if (regex.test(text) && isKeyAllowedForDish(key, dish)) {
        const candidate = resolveAssetUrl(VISUAL_KEY_TO_IMAGE[key]) ?? '';
        if (candidate && !used.has(candidate)) {
          used.add(candidate);
          return candidate;
        }
      }
    }

    const pool =
      dish.diet === 'non-veg'
        ? NONVEG_POOL
        : dish.type === 'Drink'
          ? DRINK_POOL
          : VEG_POOL;

    for (const key of pool) {
      const candidate = resolveAssetUrl(VISUAL_KEY_TO_IMAGE[key]) ?? '';
      if (candidate && !used.has(candidate)) {
        used.add(candidate);
        return candidate;
      }
    }

    const fallback = primaryPath || (resolveAssetUrl(VISUAL_KEY_TO_IMAGE[pool[0]]) ?? '');
    used.add(fallback);
    return fallback;
  });
}

export const QUICK_STARTER_PRESETS: Array<{
  label: string;
  mode: 'both' | 'veg' | 'non-veg' | 'drink';
  items: string[];
}> = [
  {
    label: 'High-Protein Veg Bowl',
    mode: 'veg',
    items: ['Paneer', 'Spinach', 'Quinoa', 'Chickpeas (Chana)', 'Lemon / Lime'],
  },
  {
    label: 'Lean Non-Veg Dinner',
    mode: 'non-veg',
    items: ['Chicken Breast', 'Broccoli', 'Garlic', 'Ginger', 'Greek Yogurt'],
  },
  {
    label: 'Fresh Energy Drink',
    mode: 'drink',
    items: ['Beetroot', 'Pomegranate', 'Mint Leaves', 'Lemon / Lime', 'Ginger'],
  },
  {
    label: 'Quick Egg & Oats Combo',
    mode: 'both',
    items: ['Whole Eggs', 'Oats', 'Spinach', 'Tomato', 'Black Pepper'],
  },
];
