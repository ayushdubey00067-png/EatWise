import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChefHat,
  Clock,
  Flame,
  HeartPulse,
  Leaf,
  Lightbulb,
  Repeat2,
  RotateCcw,
  Search,
  Users,
  X,
} from 'lucide-react';
import recipesData from '../data/recipes.json';
import type { IngredientSubstitute, Recipe } from '../types/recipe';
import DietBadge from '../components/DietBadge';
import { resolveAssetUrl } from '../utils/assetUrl';

const ALL_RECIPES = recipesData as Recipe[];

function findSubstituteForIngredient(
  ingredientText: string,
  substitutes: IngredientSubstitute[]
): IngredientSubstitute | undefined {
  const lower = ingredientText.toLowerCase();
  return substitutes.find((sub) =>
    sub.keywords.some((kw) => lower.includes(kw.toLowerCase()))
  );
}

function parseNumeric(val: string): number {
  const cleaned = val.replace(/,/g, '');
  const match = cleaned.match(/(\d+(?:\.\d+)?)/);
  return match ? Number(match[1]) : 0;
}

function getNutrientBodyRole(label: string, numericVal: number, isVeg: boolean): string {
  switch (label) {
    case 'Protein':
      return numericVal >= 12
        ? 'Strong support for muscles, satiety, and steady daily energy'
        : 'Light plant protein supporting everyday tissue repair';
    case 'Carbs':
      return 'Natural fuel for brain focus and physical activity';
    case 'Fiber':
      return numericVal >= 4
        ? 'Aids smooth digestion, gut health, and lasting fullness'
        : 'Gentle digestive support paired with hydration';
    case 'Healthy Fat':
      return isVeg
        ? 'Helps absorb fat-soluble vitamins and keeps you satisfied'
        : 'Provides essential fatty acids and sustained fullness';
    case 'Sugar':
      return numericVal <= 8
        ? 'Naturally light in sugars for calmer blood-sugar balance'
        : 'Whole-food natural sugars paired with nutrients—not refined syrup';
    default:
      return 'Balanced everyday energy portion for home-cooked meals';
  }
}

export default function RecipeDetail() {
  const { id } = useParams<{ id: string }>();
  const recipe = useMemo(() => ALL_RECIPES.find((r) => r.id === id), [id]);

  const [checkedIngredients, setCheckedIngredients] = useState<number[]>([]);
  const [openSwapIndices, setOpenSwapIndices] = useState<number[]>([]);
  const [appliedSwaps, setAppliedSwaps] = useState<Record<number, string>>({});
  const [missingQuery, setMissingQuery] = useState('');

  useEffect(() => {
    setCheckedIngredients([]);
    setOpenSwapIndices([]);
    setAppliedSwaps({});
    setMissingQuery('');
  }, [id]);

  const relatedRecipes = useMemo(() => {
    if (!recipe) return [];
    const sameDietSameCat = ALL_RECIPES.filter(
      (r) => r.id !== recipe.id && r.category === recipe.category
    );
    const sameDietOther = ALL_RECIPES.filter(
      (r) => r.id !== recipe.id && r.diet === recipe.diet && r.category !== recipe.category
    );
    const otherDiet = ALL_RECIPES.filter((r) => r.id !== recipe.id && r.diet !== recipe.diet);
    return [...sameDietSameCat, ...sameDietOther, ...otherDiet].slice(0, 3);
  }, [recipe]);

  const matchingQuickSwaps = useMemo(() => {
    if (!recipe) return [];
    const q = missingQuery.trim().toLowerCase();
    if (!q) return [];
    return recipe.substitutes.filter(
      (sub) =>
        sub.ingredient.toLowerCase().includes(q) ||
        sub.keywords.some((kw) => kw.toLowerCase().includes(q)) ||
        sub.alternatives.some((alt) => alt.toLowerCase().includes(q))
    );
  }, [recipe, missingQuery]);

  if (!recipe) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-5 text-center">
        <ChefHat className="h-12 w-12 text-[#2F5238]/60" aria-hidden="true" />
        <h1 className="mt-4 font-serif text-3xl font-semibold text-[#1B2A1F]">Recipe not found</h1>
        <p className="mt-2 text-sm text-[#556159]">
          We couldn&apos;t find that recipe. Explore all 16 Veg and Non-Veg recipes instead.
        </p>
        <Link
          to="/recipes"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#2F5238] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#24402B]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Recipes</span>
        </Link>
      </div>
    );
  }

  const isVeg = recipe.diet === 'veg';

  const toggleIngredient = (idx: number) => {
    setCheckedIngredients((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
    );
  };

  const toggleSwapDrawer = (idx: number) => {
    setOpenSwapIndices((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
    );
  };

  const applySwap = (idx: number, alternative: string) => {
    setAppliedSwaps((prev) => ({ ...prev, [idx]: alternative }));
    setOpenSwapIndices((prev) => prev.filter((item) => item !== idx));
  };

  const removeSwap = (idx: number) => {
    setAppliedSwaps((prev) => {
      const next = { ...prev };
      delete next[idx];
      return next;
    });
  };

  const nutritionTiles = [
    { label: 'Calories', value: recipe.nutrition.calories },
    { label: 'Protein', value: recipe.nutrition.protein },
    { label: 'Carbs', value: recipe.nutrition.carbs },
    { label: 'Sugar', value: recipe.nutrition.sugar },
    { label: 'Healthy Fat', value: recipe.nutrition.fat },
    { label: 'Fiber', value: recipe.nutrition.fiber },
  ];

  const detailedMacroBars = [
    {
      label: 'Protein',
      value: recipe.nutrition.protein,
      num: parseNumeric(recipe.nutrition.protein),
      max: 35,
      bar: isVeg ? 'bg-[#2E6B3E]' : 'bg-[#A3362F]',
    },
    {
      label: 'Carbs',
      value: recipe.nutrition.carbs,
      num: parseNumeric(recipe.nutrition.carbs),
      max: 65,
      bar: 'bg-[#3D6E70]',
    },
    {
      label: 'Fiber',
      value: recipe.nutrition.fiber,
      num: parseNumeric(recipe.nutrition.fiber),
      max: 12,
      bar: 'bg-[#5A7A3A]',
    },
    {
      label: 'Healthy Fat',
      value: recipe.nutrition.fat,
      num: parseNumeric(recipe.nutrition.fat),
      max: 25,
      bar: 'bg-[#B07A3A]',
    },
    {
      label: 'Sugar',
      value: recipe.nutrition.sugar,
      num: parseNumeric(recipe.nutrition.sugar),
      max: 30,
      bar: 'bg-[#8F5B63]',
    },
  ];

  const swappedCount = Object.keys(appliedSwaps).length;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className={`min-h-screen ${
        isVeg
          ? 'bg-gradient-to-b from-[#E1ECE0] via-[#E8F1E6] to-[#DDE9DB]'
          : 'bg-gradient-to-b from-[#F2DFDA] via-[#F7E8E4] to-[#EEDAD4]'
      }`}
    >
      {/* Natural Editorial Header Banner */}
      <section className={`relative overflow-hidden ${isVeg ? 'bg-[#1D2F22]' : 'bg-[#3A1B18]'}`}>
        <div className="mx-auto max-w-7xl px-5 pb-14 pt-10 sm:px-6 lg:px-10 lg:pb-16 lg:pt-12">
          <Link
            to="/recipes"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>All Recipes</span>
          </Link>

          <div className="mt-7 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-7"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <DietBadge diet={recipe.diet} variant="dark" size="md" />
                <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white/90">
                  {recipe.category}
                </span>
                <span className="rounded-full border border-white/15 px-3 py-1 text-xs font-medium text-white/75">
                  {recipe.difficulty}
                </span>
              </div>

              <h1 className="mt-5 font-serif text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:leading-[1.08]">
                {recipe.name}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/82">
                {recipe.summary}
              </p>

              {/* Clean Time / Servings Strip */}
              <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { icon: Clock, label: 'Prep', value: recipe.prepTime },
                  { icon: Flame, label: 'Cook', value: recipe.cookTime },
                  { icon: Users, label: 'Servings', value: recipe.servings },
                  { icon: ChefHat, label: 'Total', value: recipe.totalTime },
                ].map(({ icon: Icon, label, value }) => (
                  <div
                    key={label}
                    className="rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-3"
                  >
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-white/65">
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{label}</span>
                    </div>
                    <div className="mt-1 text-sm font-bold text-white tabular-nums">{value}</div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Right Clean Unobstructed Food Photo */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5"
            >
              <div className="overflow-hidden rounded-2xl border border-white/15 shadow-[0_24px_50px_-24px_rgba(0,0,0,0.6)]">
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <motion.img
                    src={resolveAssetUrl(recipe.image)}
                    alt={recipe.name}
                    referrerPolicy="no-referrer"
                    whileHover={{ scale: 1.04 }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-7xl px-5 pb-20 pt-9 sm:px-6 lg:px-10">
        {/* Nutrition Strip — Rich Warm Editorial Tint */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.06 }}
          className={`rounded-2xl border p-5 sm:p-6 ${
            isVeg
              ? 'border-[#B9D0BC] bg-gradient-to-r from-[#EEF5EE] via-[#F4F8F2] to-[#EAF3F0]'
              : 'border-[#DFBCB4] bg-gradient-to-r from-[#FAF0ED] via-[#FCF4F1] to-[#F7ECE6]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              className={`text-xs font-bold uppercase tracking-[0.12em] ${
                isVeg ? 'text-[#23472D]' : 'text-[#7F2A24]'
              }`}
            >
              Estimated Nutrition Per Serving
            </h2>
            <span className="text-xs font-medium text-[#5A675D]">
              Illustrative home-cooked values
            </span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {nutritionTiles.map((tile, i) => {
              const tileStyles = isVeg
                ? [
                    'border-[#C4DAC4] bg-[#E5F0E4]',
                    'border-[#B9D4CA] bg-[#E3F0EC]',
                    'border-[#DED5B9] bg-[#F7F1E2]',
                    'border-[#DFC9CC] bg-[#F6ECEE]',
                    'border-[#D9CEB8] bg-[#F5EFE3]',
                    'border-[#C2D7C0] bg-[#E7F2E5]',
                  ]
                : [
                    'border-[#E0BDB5] bg-[#F6E6E2]',
                    'border-[#D9B8B2] bg-[#F4E2DE]',
                    'border-[#DECBB5] bg-[#F7EDE2]',
                    'border-[#DFC4C8] bg-[#F6E8EA]',
                    'border-[#DDD0BC] bg-[#F5EFE5]',
                    'border-[#C9D2C1] bg-[#EDF2E8]',
                  ];
              return (
                <div
                  key={tile.label}
                  className={`rounded-xl border px-3.5 py-3 text-center ${tileStyles[i % tileStyles.length]}`}
                >
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-[#505D54]">
                    {tile.label}
                  </div>
                  <div className="mt-1 text-lg font-bold text-[#18241C] tabular-nums">
                    {tile.value}
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Ingredients (with Auto-Suggest Swaps) + Instructions */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Ingredients + Smart Substitute Helper */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div
              className={`rounded-2xl border p-5 sm:p-6 ${
                isVeg
                  ? 'border-[#C5D8C3] bg-[#F3F8F1]'
                  : 'border-[#E3C1BA] bg-[#FBF3F0]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2
                    className={`text-xl font-bold tracking-tight ${
                      isVeg ? 'text-[#1B2A1F]' : 'text-[#3A1B18]'
                    }`}
                  >
                    Ingredients
                  </h2>
                  <p className="mt-0.5 text-xs text-[#5C685F]">
                    Check what you have ({checkedIngredients.length}/{recipe.ingredients.length})
                    {swappedCount > 0 ? ` • ${swappedCount} swapped` : ''}
                  </p>
                </div>
                {(checkedIngredients.length > 0 || swappedCount > 0) && (
                  <button
                    type="button"
                    onClick={() => {
                      setCheckedIngredients([]);
                      setAppliedSwaps({});
                      setOpenSwapIndices([]);
                    }}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      isVeg
                        ? 'bg-[#EAF1E8] text-[#2F5238] hover:bg-[#DCE7DA]'
                        : 'bg-[#F5E7E3] text-[#8B322C] hover:bg-[#ECD6D0]'
                    }`}
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset</span>
                  </button>
                )}
              </div>

              {/* Smart Missing Ingredient Finder — Warm Honey-Cream Accent */}
              <div
                className={`mt-4 rounded-xl border p-3.5 ${
                  isVeg
                    ? 'border-[#E3D4AE] bg-[#FCF7E9]'
                    : 'border-[#E6CEB5] bg-[#FBF3E8]'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#2D3830]">
                  <Repeat2
                    className={`h-3.5 w-3.5 ${isVeg ? 'text-[#2F5238]' : 'text-[#8B322C]'}`}
                    aria-hidden="true"
                  />
                  <span>Missing an ingredient? Get an instant swap</span>
                </div>
                <div className="relative mt-2.5">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#717D74]"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={missingQuery}
                    onChange={(e) => setMissingQuery(e.target.value)}
                    placeholder={`Type e.g. ${recipe.substitutes[0]?.ingredient.toLowerCase() || 'milk'}...`}
                    className="w-full rounded-lg border border-[#D4DCD2] bg-white py-2 pl-8 pr-8 text-xs text-[#1B261E] placeholder:text-[#7D8880] focus:border-[#2F5238] focus:outline-none"
                  />
                  {missingQuery && (
                    <button
                      type="button"
                      onClick={() => setMissingQuery('')}
                      aria-label="Clear missing ingredient search"
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[#717D74] hover:text-[#1B261E]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Quick-tap chips for all available substitutes */}
                {!missingQuery && recipe.substitutes.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {recipe.substitutes.map((sub) => (
                      <button
                        key={sub.ingredient}
                        type="button"
                        onClick={() => setMissingQuery(sub.ingredient)}
                        className="rounded-full border border-[#D3DCD1] bg-white px-2.5 py-1 text-[11px] font-medium text-[#3E4C42] transition-colors hover:border-[#2F5238] hover:text-[#1B2A1F]"
                      >
                        No {sub.ingredient}?
                      </button>
                    ))}
                  </div>
                )}

                <AnimatePresence>
                  {missingQuery.trim() && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-3 space-y-2 border-t border-black/5 pt-3">
                        {matchingQuickSwaps.length > 0 ? (
                          matchingQuickSwaps.map((sub) => (
                            <div
                              key={sub.ingredient}
                              className="rounded-lg border border-[#DCE4D9] bg-white p-3 text-xs"
                            >
                              <p className="font-semibold text-[#1B261E]">
                                Instead of <span className="underline decoration-[#9AB59A]">{sub.ingredient}</span>, use:
                              </p>
                              <ul className="mt-1.5 space-y-1 text-[#3E4C42]">
                                {sub.alternatives.map((alt) => (
                                  <li key={alt} className="flex items-start gap-1.5">
                                    <span
                                      className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                                        isVeg ? 'bg-[#2F5238]' : 'bg-[#8B322C]'
                                      }`}
                                    />
                                    <span>{alt}</span>
                                  </li>
                                ))}
                              </ul>
                              <p className="mt-1.5 text-[11px] text-[#647067]">{sub.note}</p>
                            </div>
                          ))
                        ) : (
                          <p className="text-xs text-[#647067]">
                            No exact swap listed for &ldquo;{missingQuery}&rdquo;. Try tapping one of the ingredient chips above or leave it optional.
                          </p>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Ingredient Checklist with Per-Row Swap Drawer */}
              <ul className="mt-5 space-y-2.5">
                {recipe.ingredients.map((item, idx) => {
                  const checked = checkedIngredients.includes(idx);
                  const subMatch = findSubstituteForIngredient(item, recipe.substitutes);
                  const isOpen = openSwapIndices.includes(idx);
                  const appliedAlt = appliedSwaps[idx];

                  return (
                    <li
                      key={item}
                      className={`rounded-xl border transition-colors ${
                        checked
                          ? isVeg
                            ? 'border-[#C5D8C3] bg-[#F1F6F0]'
                            : 'border-[#E6C8C2] bg-[#FAF0ED]'
                          : appliedAlt
                            ? 'border-[#D9C29B] bg-[#FCF8EE]'
                            : isVeg
                              ? 'border-[#DFE6DD] bg-white'
                              : 'border-[#EEDDD8] bg-white'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 p-3">
                        <button
                          type="button"
                          onClick={() => toggleIngredient(idx)}
                          className="flex flex-1 items-start gap-3 text-left text-sm"
                        >
                          <span
                            className={`mt-0.5 inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded border transition-colors ${
                              checked
                                ? isVeg
                                  ? 'border-[#2F5238] bg-[#2F5238] text-white'
                                  : 'border-[#8B322C] bg-[#8B322C] text-white'
                                : isVeg
                                  ? 'border-[#AFC0AC] bg-white'
                                  : 'border-[#D3B3AC] bg-white'
                            }`}
                          >
                            {checked && <Check className="h-3 w-3 stroke-[2.6]" />}
                          </span>
                          <div className="min-w-0">
                            <span
                              className={`leading-relaxed ${
                                checked ? 'text-[#5E6D61] line-through' : 'text-[#1E2821]'
                              }`}
                            >
                              {appliedAlt ? appliedAlt : item}
                            </span>
                            {appliedAlt && (
                              <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#7D5B20]">
                                <span>Swapped for: {item.split(',')[0]}</span>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    removeSwap(idx);
                                  }}
                                  className="font-semibold underline hover:text-[#573E12]"
                                >
                                  Undo
                                </button>
                              </div>
                            )}
                          </div>
                        </button>

                        {subMatch && (
                          <button
                            type="button"
                            onClick={() => toggleSwapDrawer(idx)}
                            className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                              isOpen
                                ? isVeg
                                  ? 'border-[#2F5238] bg-[#2F5238] text-white'
                                  : 'border-[#8B322C] bg-[#8B322C] text-white'
                                : isVeg
                                  ? 'border-[#CFDCCE] bg-[#F2F6F1] text-[#2F5238] hover:bg-[#E4EDE2]'
                                  : 'border-[#E6CECA] bg-[#FAF1EE] text-[#8B322C] hover:bg-[#F1DFDA]'
                            }`}
                          >
                            <Repeat2 className="h-3 w-3" aria-hidden="true" />
                            <span>Swap</span>
                          </button>
                        )}
                      </div>

                      <AnimatePresence>
                        {isOpen && subMatch && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <div
                              className={`border-t px-3.5 py-3 text-xs ${
                                isVeg
                                  ? 'border-[#DCE6DA] bg-[#F7FAF6]'
                                  : 'border-[#EEDDD8] bg-[#FCF7F5]'
                              }`}
                            >
                              <p className="font-semibold text-[#2A352D]">
                                Don&apos;t have {subMatch.ingredient.toLowerCase()}? Tap a substitute to use it:
                              </p>
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {subMatch.alternatives.map((alt) => (
                                  <button
                                    key={alt}
                                    type="button"
                                    onClick={() => applySwap(idx, alt)}
                                    className={`rounded-lg border px-2.5 py-1.5 text-left text-[11.5px] font-medium transition-colors ${
                                      isVeg
                                        ? 'border-[#CBDAC8] bg-white text-[#1E3324] hover:border-[#2F5238] hover:bg-[#EAF1E8]'
                                        : 'border-[#E5CBC5] bg-white text-[#47201C] hover:border-[#8B322C] hover:bg-[#F5E7E3]'
                                    }`}
                                  >
                                    {alt}
                                  </button>
                                ))}
                              </div>
                              <p className="mt-2 text-[11px] leading-relaxed text-[#5F6B62]">
                                {subMatch.note}
                              </p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Why It's Healthy — Deep Editorial Botanical / Terracotta Card */}
            <div
              className={`mt-6 rounded-2xl border p-6 shadow-[0_10px_28px_-14px_rgba(20,38,25,0.35)] ${
                isVeg
                  ? 'border-[#254A31] bg-gradient-to-br from-[#1C3B27] to-[#244A31] text-white'
                  : 'border-[#5E241E] bg-gradient-to-br from-[#471C18] to-[#5D2520] text-white'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-bold text-[#F5EFE0]">
                <HeartPulse
                  className={`h-4 w-4 ${isVeg ? 'text-[#86EFAC]' : 'text-[#FCA5A5]'}`}
                  aria-hidden="true"
                />
                <span>Why EatWise Recommends This</span>
              </div>
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-white/90">
                {recipe.benefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-2.5">
                    <span
                      className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${
                        isVeg ? 'bg-[#86EFAC]' : 'bg-[#FCA5A5]'
                      }`}
                    />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>

          {/* Right: Instructions + Kitchen Tip + Nutrition Breakdown Card */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.16 }}
            className="flex flex-col gap-6 lg:col-span-7"
          >
            <div
              className={`rounded-2xl border p-6 sm:p-7 ${
                isVeg
                  ? 'border-[#DFD8C8] bg-[#FCFBF6]'
                  : 'border-[#E5CFC8] bg-[#FDF8F5]'
              }`}
            >
              <h2
                className={`text-xl font-bold tracking-tight ${
                  isVeg ? 'text-[#1B2A1F]' : 'text-[#3A1B18]'
                }`}
              >
                Step-by-Step Instructions
              </h2>
              <p className="mt-1 text-sm text-[#5C685F]">
                Simple home-kitchen steps designed for real flavor and balanced nutrition.
              </p>

              <ol className="mt-6 space-y-3.5">
                {recipe.steps.map((step, idx) => (
                  <motion.li
                    key={step}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.18 + idx * 0.05 }}
                    className={`flex gap-4 rounded-xl border p-4 ${
                      isVeg
                        ? 'border-[#E5E1D6] bg-white/90'
                        : 'border-[#EBD9D2] bg-white/90'
                    }`}
                  >
                    <span
                      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white tabular-nums ${
                        isVeg ? 'bg-[#2F5238]' : 'bg-[#8B322C]'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <p className="pt-0.5 text-[15px] leading-relaxed text-[#253028]">{step}</p>
                  </motion.li>
                ))}
              </ol>

              {/* Kitchen Tip — Warm Amber-Honey Card */}
              <div className="mt-6 rounded-xl border border-[#E2CFA0] bg-[#FAF2DE] p-5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#805E1F]">
                  <Lightbulb className="h-4 w-4 text-[#9B7326]" aria-hidden="true" />
                  <span>Kitchen Tip</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#3F3319]">{recipe.tip}</p>
              </div>
            </div>

            {/* New Nutrition & Body Nourishment Card filling empty right-column space */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.24 }}
              className={`rounded-2xl border p-6 sm:p-7 ${
                isVeg
                  ? 'border-[#C1D8D1] bg-gradient-to-br from-[#ECF4F2] to-[#F4F9F7]'
                  : 'border-[#DEC4B8] bg-gradient-to-br from-[#F8ECE6] to-[#FCF5F1]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Leaf
                    className={`h-4 w-4 ${isVeg ? 'text-[#285E50]' : 'text-[#8B322C]'}`}
                    aria-hidden="true"
                  />
                  <h3
                    className={`text-lg font-bold tracking-tight ${
                      isVeg ? 'text-[#183830]' : 'text-[#3D1E1B]'
                    }`}
                  >
                    What Nutrition You Get
                  </h3>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                    isVeg
                      ? 'bg-[#D7EBE4] text-[#1D4C40]'
                      : 'bg-[#F0DBD2] text-[#7D2B25]'
                  }`}
                >
                  {recipe.nutrition.calories} / serving
                </span>
              </div>

              <div className="mt-5 space-y-3.5">
                {detailedMacroBars.map((item, idx) => {
                  const pct = Math.min(100, Math.max(8, (item.num / item.max) * 100));
                  return (
                    <div key={item.label} className="rounded-xl bg-white/75 p-3">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-[#213028]">{item.label}</span>
                        <span className="tabular-nums text-[#15211B]">{item.value}</span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-black/8">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{
                            duration: 0.75,
                            delay: 0.25 + idx * 0.06,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className={`h-full rounded-full ${item.bar}`}
                        />
                      </div>
                      <p className="mt-1.5 text-[11.5px] leading-snug text-[#536258]">
                        {getNutrientBodyRole(item.label, item.num, isVeg)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Related Recipes */}
        <div className="mt-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-[#1B261E]">
                More Recipes to Cook
              </h2>
              <p className="mt-1 text-sm text-[#5C685F]">
                Explore more homemade Vegetarian and Non-Vegetarian dishes.
              </p>
            </div>
            <Link
              to="/recipes"
              className={`inline-flex items-center gap-1.5 text-sm font-semibold ${
                isVeg ? 'text-[#2F5238] hover:text-[#1D3523]' : 'text-[#8B322C] hover:text-[#68221E]'
              }`}
            >
              <span>View all 16 recipes</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedRecipes.map((rel) => {
              const relVeg = rel.diet === 'veg';
              return (
                <Link
                  key={rel.id}
                  to={`/recipes/${rel.id}`}
                  className={`group overflow-hidden rounded-2xl border transition-all duration-300 hover:-translate-y-1 ${
                    relVeg
                      ? 'border-[#C9DBC6] bg-gradient-to-b from-white to-[#F4F9F2] hover:border-[#6E9E75]'
                      : 'border-[#E2C2BB] bg-gradient-to-b from-white to-[#FDF3F0] hover:border-[#C2786F]'
                  }`}
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <img
                      src={resolveAssetUrl(rel.image)}
                      alt={rel.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute left-3 top-3">
                      <DietBadge diet={rel.diet} size="sm" />
                    </div>
                  </div>
                  <div
                    aria-hidden="true"
                    className={`h-[3.5px] w-full ${
                      relVeg
                        ? 'bg-gradient-to-r from-[#2D623C] via-[#3F7F51] to-[#285634]'
                        : 'bg-gradient-to-r from-[#99362F] via-[#BF4D43] to-[#872E28]'
                    }`}
                  />
                  <div className="p-4">
                    <div
                      className={`text-[11px] font-bold uppercase tracking-wide ${
                        relVeg ? 'text-[#2F5238]' : 'text-[#8B322C]'
                      }`}
                    >
                      {rel.category}
                    </div>
                    <h3 className="mt-1 text-base font-bold text-[#1B261E]">{rel.name}</h3>
                    <div className="mt-2 flex items-center gap-3 text-xs font-medium text-[#5C685F]">
                      <span className="tabular-nums">{rel.totalTime}</span>
                      <span>•</span>
                      <span className="tabular-nums">{rel.nutrition.calories}</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </motion.div>
  );
}
