import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useScroll,
  useTransform,
  useReducedMotion,
} from 'framer-motion';
import {
  ArrowRight,
  ChefHat,
  Clock,
  Flame,
  Repeat2,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import recipesData from '../data/recipes.json';
import type { Recipe, RecipeCategory, RecipeDiet } from '../types/recipe';
import DietBadge from '../components/DietBadge';
import { resolveAssetUrl } from '../utils/assetUrl';

const ALL_RECIPES = recipesData as Recipe[];

const VEG_HERO_IMAGE = resolveAssetUrl('/src/assets/images/hero_recipes_kitchen_dark_1798551566112.jpg');
const NONVEG_HERO_IMAGE = resolveAssetUrl('/src/assets/images/hero_recipes_nonveg_editorial_1798535850897.jpg');

const VEG_CATEGORIES: RecipeCategory[] = [
  'Drinks',
  'Snacks',
  'Satvik Food',
  'Ice Cream',
  'Chocolate',
];

const NONVEG_CATEGORIES: RecipeCategory[] = ['Non-Veg Snacks', 'Light Non-Veg Meals'];

export default function Recipes() {
  const [dietFilter, setDietFilter] = useState<RecipeDiet | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<RecipeCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement | null>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothMouseX = useSpring(mouseX, { stiffness: 70, damping: 22, mass: 0.6 });
  const smoothMouseY = useSpring(mouseY, { stiffness: 70, damping: 22, mass: 0.6 });

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroParallaxY = useTransform(scrollYProgress, [0, 1], [0, 48]);

  const handleHeroMouseMove = (event: React.MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx * -26);
    mouseY.set(ny * -14);
  };

  const handleHeroMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const isNonVegMode = dietFilter === 'non-veg';
  const isVegMode = dietFilter === 'veg';

  const handleToggleDiet = (diet: RecipeDiet) => {
    setDietFilter((prev) => (prev === diet ? null : diet));
    setSelectedCategory('All');
  };

  const handleShowAll = () => {
    setDietFilter(null);
    setSelectedCategory('All');
  };

  const availableCategories = useMemo<Array<RecipeCategory | 'All'>>(() => {
    if (dietFilter === 'veg') return ['All', ...VEG_CATEGORIES];
    if (dietFilter === 'non-veg') return ['All', ...NONVEG_CATEGORIES];
    return ['All', ...VEG_CATEGORIES, ...NONVEG_CATEGORIES];
  }, [dietFilter]);

  const dietScopedRecipes = useMemo(() => {
    if (!dietFilter) return ALL_RECIPES;
    return ALL_RECIPES.filter((r) => r.diet === dietFilter);
  }, [dietFilter]);

  const filteredRecipes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return dietScopedRecipes.filter((recipe) => {
      if (selectedCategory !== 'All' && recipe.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        recipe.name.toLowerCase().includes(q) ||
        recipe.category.toLowerCase().includes(q) ||
        recipe.tagline.toLowerCase().includes(q) ||
        recipe.ingredients.some((ing) => ing.toLowerCase().includes(q)) ||
        recipe.substitutes.some(
          (sub) =>
            sub.ingredient.toLowerCase().includes(q) ||
            sub.alternatives.some((alt) => alt.toLowerCase().includes(q))
        )
      );
    });
  }, [dietScopedRecipes, selectedCategory, searchQuery]);

  const vegCount = useMemo(() => ALL_RECIPES.filter((r) => r.diet === 'veg').length, []);
  const nonVegCount = useMemo(() => ALL_RECIPES.filter((r) => r.diet === 'non-veg').length, []);

  const getCategoryCount = (cat: RecipeCategory | 'All') => {
    if (cat === 'All') return dietScopedRecipes.length;
    return dietScopedRecipes.filter((r) => r.category === cat).length;
  };

  const heroLineOne = isNonVegMode
    ? 'Lean Non-Veg'
    : isVegMode
      ? 'Fresh Vegetarian'
      : 'Cook Fresh.';

  const heroLineTwo = isNonVegMode
    ? 'Kitchen.'
    : isVegMode
      ? 'Kitchen.'
      : 'Eat Better.';

  const heroSubtitle = isNonVegMode
    ? 'Grilled chicken tikka, egg chaat, chicken soup, and steamed coastal fish.'
    : isVegMode
      ? 'Juices, snacks, Satvik bowls, fruit ice creams, and smart ingredient swaps.'
      : '16 homemade Veg & Non-Veg recipes with smart ingredient substitutes.';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className={`min-h-screen transition-colors duration-500 ${
        isNonVegMode
          ? 'bg-gradient-to-b from-[#F2DFDA] via-[#F7E8E4] to-[#EEDAD4]'
          : 'bg-gradient-to-b from-[#E1ECE0] via-[#E8F1E6] to-[#DDE9DB]'
      }`}
    >
      {/* Signature EatWise Editorial Hero matching Home look */}
      <section
        ref={heroRef}
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={handleHeroMouseLeave}
        className={`relative overflow-hidden transition-colors duration-500 ${
          isNonVegMode ? 'bg-[#210D0B]' : 'bg-[#0F2117]'
        }`}
      >
        {/* Scroll + Interactive Mouse Parallax Layers */}
        <motion.div
          style={prefersReducedMotion ? undefined : { y: heroParallaxY }}
          className="absolute -inset-6 will-change-transform"
        >
          <motion.div
            style={prefersReducedMotion ? undefined : { x: smoothMouseX, y: smoothMouseY }}
            className="relative h-full w-full will-change-transform"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={isNonVegMode ? 'hero-nonveg-ed' : 'hero-veg-ed'}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0"
              >
                {/* One-shot smooth zoom-in with a subtle settle motion (no continuous loop) */}
                <motion.img
                  src={isNonVegMode ? NONVEG_HERO_IMAGE : VEG_HERO_IMAGE}
                  alt={
                    isNonVegMode
                      ? 'Grilled chicken tikka skewers, chicken vegetable soup, and steamed fish on dark wood'
                      : 'Golden moong dal khichdi, beetroot pomegranate juice, fresh mango, dates, and dark chocolate almonds on dark green slate'
                  }
                  referrerPolicy="no-referrer"
                  initial={
                    prefersReducedMotion
                      ? undefined
                      : {
                          scale: 1.12,
                          x: isNonVegMode ? '1.6%' : '-1.6%',
                          y: '1%',
                        }
                  }
                  animate={
                    prefersReducedMotion
                      ? undefined
                      : {
                          scale: [1.12, 1.05, 1.03],
                          x: isNonVegMode ? ['1.6%', '-0.5%', '0%'] : ['-1.6%', '0.5%', '0%'],
                          y: ['1%', '-0.4%', '0%'],
                        }
                  }
                  transition={{
                    duration: 2.2,
                    times: [0, 0.65, 1],
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="h-full w-full object-cover object-right will-change-transform"
                />
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </motion.div>

        {/* Measured horizontal scrim matching Home Hero */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 transition-all duration-500 ${
            isNonVegMode
              ? 'bg-gradient-to-r from-[#210C0A]/94 via-[#210C0A]/64 to-[#210C0A]/12 lg:via-[#210C0A]/46 lg:to-transparent'
              : 'bg-gradient-to-r from-[#0C1D14]/94 via-[#0C1D14]/60 to-[#0C1D14]/10 lg:via-[#0C1D14]/42 lg:to-transparent'
          }`}
        />

        <div className="relative mx-auto flex min-h-[380px] max-w-7xl items-center px-5 py-16 sm:px-6 lg:min-h-[430px] lg:px-10 lg:py-20">
          <div className="w-full max-w-xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={dietFilter ?? 'all'}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <h1
                  className="font-serif font-bold tracking-[-0.025em] text-white"
                  style={{
                    fontSize: 'clamp(2.5rem, 4.8vw, 4rem)',
                    lineHeight: 1.05,
                    textWrap: 'balance',
                  }}
                >
                  {heroLineOne}{' '}
                  <span className={isNonVegMode ? 'text-[#FCA5A5]' : 'text-[#86EFAC]'}>
                    {heroLineTwo}
                  </span>
                </h1>

                <p
                  className={`mt-4 text-base font-medium sm:text-lg ${
                    isNonVegMode ? 'text-[#F5E6E4]/90' : 'text-[#E6EFE8]/90'
                  }`}
                >
                  {heroSubtitle}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Clean Veg / Non-Veg Toggle Controls */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleToggleDiet('veg')}
                aria-pressed={isVegMode}
                className={`inline-flex items-center gap-2.5 whitespace-nowrap rounded-full px-6 py-3 text-sm font-semibold transition-all duration-150 ${
                  isVegMode
                    ? 'bg-[#16A34A] text-white shadow-[0_10px_24px_-12px_rgba(22,163,74,0.75)]'
                    : 'bg-white/95 text-[#142018] hover:bg-white'
                }`}
              >
                <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border-[1.75px] border-[#2E6B3E] bg-white">
                  <span className="h-2 w-2 rounded-full bg-[#2E6B3E]" />
                </span>
                <span>Vegetarian</span>
                <span className={`text-xs tabular-nums ${isVegMode ? 'text-white/85' : 'text-[#55665A]'}`}>
                  {vegCount}
                </span>
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleToggleDiet('non-veg')}
                aria-pressed={isNonVegMode}
                className={`inline-flex items-center gap-2.5 whitespace-nowrap rounded-full px-6 py-3 text-sm font-semibold transition-all duration-150 ${
                  isNonVegMode
                    ? 'bg-[#B9382C] text-white shadow-[0_10px_24px_-12px_rgba(185,56,44,0.75)]'
                    : 'bg-white/95 text-[#2E1916] hover:bg-white'
                }`}
              >
                <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border-[1.75px] border-[#A3362F] bg-white">
                  <span className="h-2 w-2 rounded-full bg-[#A3362F]" />
                </span>
                <span>Non-Vegetarian</span>
                <span className={`text-xs tabular-nums ${isNonVegMode ? 'text-white/85' : 'text-[#6D524E]'}`}>
                  {nonVegCount}
                </span>
              </motion.button>

              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/dish-suggester"
                  className={`group inline-flex items-center gap-2.5 whitespace-nowrap rounded-full border py-1.5 pl-2 pr-4 text-sm font-bold shadow-[0_12px_26px_-12px_rgba(0,0,0,0.55)] transition-all duration-200 ${
                    isNonVegMode
                      ? 'border-[#FCE7BD]/60 bg-gradient-to-r from-[#F6E4BC] via-[#EED08E] to-[#E5C072] text-[#2B1813] hover:brightness-105'
                      : 'border-[#FCE7BD]/55 bg-gradient-to-r from-[#F5E7C1] via-[#EBD293] to-[#E2C276] text-[#18291D] hover:brightness-105'
                  }`}
                >
                  <span
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full shadow-sm ${
                      isNonVegMode
                        ? 'bg-[#4B1D19] text-[#F7E6BE]'
                        : 'bg-[#193823] text-[#F7E6BE]'
                    }`}
                  >
                    <ChefHat className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>Dish Suggester</span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </motion.div>

              <AnimatePresence>
                {dietFilter !== null && (
                  <motion.button
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -6 }}
                    type="button"
                    onClick={handleShowAll}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>All ({ALL_RECIPES.length})</span>
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* Main Editorial Catalog Area */}
      <section className="mx-auto max-w-7xl px-5 pb-20 pt-9 sm:px-6 lg:px-10">
        {/* Clean White Filter & Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className={`overflow-hidden rounded-2xl border bg-white/94 shadow-[0_6px_22px_-10px_rgba(24,36,26,0.12)] backdrop-blur-sm transition-colors duration-300 ${
            isNonVegMode ? 'border-[#DFC2BB]' : 'border-[#C6DAC3]'
          }`}
        >
          {/* Subtle top editorial color strip matching active view */}
          <div
            aria-hidden="true"
            className={`h-[3.5px] w-full transition-colors duration-300 ${
              isNonVegMode
                ? 'bg-gradient-to-r from-[#8E322B] via-[#B44A40] to-[#8E322B]'
                : 'bg-gradient-to-r from-[#2D5E3A] via-[#3F7B4E] to-[#2D5E3A]'
            }`}
          />
          <div className="p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-sm">
              <Search
                className={`pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 ${
                  isNonVegMode ? 'text-[#8B322C]/70' : 'text-[#2F5238]/70'
                }`}
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search recipes, ingredients, or swaps..."
                className={`w-full rounded-xl border py-2.5 pl-10 pr-9 text-sm text-[#1E2620] placeholder:text-[#727F75] focus:outline-none focus:ring-2 transition-colors ${
                  isNonVegMode
                    ? 'border-[#E3CDC8] bg-[#FCF9F8] focus:border-[#8B322C] focus:ring-[#8B322C]/15'
                    : 'border-[#D4DFD1] bg-[#F8FAF7] focus:border-[#2F5238] focus:ring-[#2F5238]/15'
                }`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear recipe search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#6B7A70] hover:bg-[#EDF2EB] hover:text-[#1E2620]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={handleShowAll}
                className={`rounded-full border px-3.5 py-1.5 font-semibold transition-colors ${
                  dietFilter === null
                    ? 'border-[#253028] bg-[#253028] text-white'
                    : 'border-[#D5DDD3] bg-white text-[#4A584E] hover:border-[#253028]/50'
                }`}
              >
                All ({ALL_RECIPES.length})
              </button>
              <button
                type="button"
                onClick={() => handleToggleDiet('veg')}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-semibold transition-colors ${
                  isVegMode
                    ? 'border-[#2F5238] bg-[#2F5238] text-white'
                    : 'border-[#C7D7C5] bg-[#EFF4EE] text-[#26462F] hover:bg-[#E2ECE0]'
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-current" aria-hidden="true" />
                <span>Veg ({vegCount})</span>
              </button>
              <button
                type="button"
                onClick={() => handleToggleDiet('non-veg')}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-semibold transition-colors ${
                  isNonVegMode
                    ? 'border-[#8B322C] bg-[#8B322C] text-white'
                    : 'border-[#E6C8C2] bg-[#F8ECE9] text-[#7D2B25] hover:bg-[#F2DED9]'
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-current" aria-hidden="true" />
                <span>Non-Veg ({nonVegCount})</span>
              </button>
            </div>
          </div>

          {/* Sub-category Tabs with Sliding Pill */}
          <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-black/5 pt-4">
            {availableCategories.map((cat) => {
              const active = selectedCategory === cat;
              const isNonVegCat = cat !== 'All' && NONVEG_CATEGORIES.includes(cat);
              const useWarmAccent = isNonVegMode || (dietFilter === null && isNonVegCat);

              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'text-white'
                      : useWarmAccent
                        ? 'text-[#6F2D28] hover:bg-[#F5E7E3]'
                        : 'text-[#2D4734] hover:bg-[#EAF1E8]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="recipeCategoryPill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className={`absolute inset-0 rounded-full ${
                        useWarmAccent ? 'bg-[#8B322C]' : 'bg-[#2F5238]'
                      }`}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    <span>{cat}</span>
                    <span className={`tabular-nums text-[10.5px] ${active ? 'text-white/80' : 'opacity-60'}`}>
                      {getCategoryCount(cat)}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          </div>
        </motion.div>

        {/* Results Heading */}
        <div className="mb-6 mt-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              className={`text-xl font-bold tracking-tight sm:text-2xl ${
                isNonVegMode ? 'text-[#3A1B18]' : 'text-[#1B2B1F]'
              }`}
            >
              {selectedCategory === 'All'
                ? dietFilter === 'veg'
                  ? 'Vegetarian Recipes'
                  : dietFilter === 'non-veg'
                    ? 'Non-Vegetarian Recipes'
                    : 'All Veg & Non-Veg Recipes'
                : selectedCategory}
            </h2>
            <p className="mt-1 text-sm text-[#5C685F]">
              Every recipe includes auto-suggested swaps if you are missing an ingredient.
            </p>
          </div>
          <span className="text-sm font-medium text-[#5C685F] tabular-nums">
            Showing {filteredRecipes.length} {filteredRecipes.length === 1 ? 'dish' : 'dishes'}
          </span>
        </div>

        {/* Crisp Matte Editorial Recipe Grid */}
        {filteredRecipes.length > 0 ? (
          <motion.div
            layout
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            <AnimatePresence mode="popLayout">
              {filteredRecipes.map((recipe, index) => (
                <RecipeCard key={recipe.id} recipe={recipe} index={index} />
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-[#DCE3DA] bg-white px-6 py-16 text-center"
          >
            <h3 className="text-lg font-bold text-[#1E2620]">No recipes match that search</h3>
            <p className="mt-1 text-sm text-[#5C685F]">
              Try searching a different ingredient or reset filters to view all 16 dishes.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setDietFilter(null);
              }}
              className={`mt-5 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-colors ${
                isNonVegMode ? 'bg-[#8B322C] hover:bg-[#732722]' : 'bg-[#2F5238] hover:bg-[#24402B]'
              }`}
            >
              Reset Filters
            </button>
          </motion.div>
        )}
      </section>
    </motion.div>
  );
}

interface RecipeCardProps {
  recipe: Recipe;
  index: number;
}

function RecipeCard({ recipe, index }: RecipeCardProps) {
  const isVeg = recipe.diet === 'veg';

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{
        layout: { type: 'spring', stiffness: 320, damping: 32 },
        duration: 0.35,
        delay: Math.min(index * 0.035, 0.25),
      }}
      whileHover={{ y: -4 }}
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border transition-all duration-300 ${
        isVeg
          ? 'border-[#C9DBC6] bg-gradient-to-b from-white to-[#F4F9F2] shadow-[0_6px_22px_-12px_rgba(32,58,38,0.18)] hover:border-[#6E9E75] hover:shadow-[0_16px_32px_-14px_rgba(32,58,38,0.26)]'
          : 'border-[#E2C2BB] bg-gradient-to-b from-white to-[#FDF3F0] shadow-[0_6px_22px_-12px_rgba(130,42,36,0.18)] hover:border-[#C2786F] hover:shadow-[0_16px_32px_-14px_rgba(130,42,36,0.26)]'
      }`}
    >
      <Link to={`/recipes/${recipe.id}`} className="flex h-full flex-col">
        {/* Clean Natural Food Photo */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFEFE9]">
          <img
            src={resolveAssetUrl(recipe.image)}
            alt={recipe.name}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          />

          <div className="absolute left-3.5 top-3.5">
            <DietBadge diet={recipe.diet} size="sm" />
          </div>

          <span
            className={`absolute right-3.5 top-3.5 rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm ${
              isVeg
                ? 'bg-[#203626]/82 text-[#EBF3EA]'
                : 'bg-[#4E1E1A]/84 text-[#FBECE8]'
            }`}
          >
            {recipe.category}
          </span>
        </div>

        {/* Crisp Veg (green) / Non-Veg (red) Accent Strip */}
        <div
          aria-hidden="true"
          className={`h-[4px] w-full transition-opacity duration-300 ${
            isVeg
              ? 'bg-gradient-to-r from-[#2D623C] via-[#3F7F51] to-[#285634]'
              : 'bg-gradient-to-r from-[#99362F] via-[#BF4D43] to-[#872E28]'
          }`}
        />

        {/* Crisp Matte Card Body */}
        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-center gap-3 text-xs font-medium text-[#5E6A61]">
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {recipe.totalTime}
            </span>
            <span aria-hidden="true">•</span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              {recipe.nutrition.calories}
            </span>
          </div>

          <h3
            className={`mt-2 text-lg font-bold leading-snug tracking-tight transition-colors ${
              isVeg
                ? 'text-[#1B2A1F] group-hover:text-[#2F5238]'
                : 'text-[#361B18] group-hover:text-[#8B322C]'
            }`}
          >
            {recipe.name}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-[13.5px] leading-relaxed text-[#556159]">
            {recipe.tagline}
          </p>

          {/* Subtle nutrition line & swap hint */}
          <div className="mt-4 flex flex-wrap items-center gap-2 text-[11.5px] font-medium">
            <span
              className={`rounded-md px-2 py-1 tabular-nums ${
                isVeg ? 'bg-[#EEF3EC] text-[#2B4A33]' : 'bg-[#F8ECE8] text-[#7D2B25]'
              }`}
            >
              Protein {recipe.nutrition.protein}
            </span>
            <span
              className={`rounded-md px-2 py-1 tabular-nums ${
                isVeg ? 'bg-[#EEF3EC] text-[#2B4A33]' : 'bg-[#F8ECE8] text-[#7D2B25]'
              }`}
            >
              Sugar {recipe.nutrition.sugar}
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-[#F4F3EE] px-2 py-1 text-[#5A594F]">
              <Repeat2 className="h-3 w-3" aria-hidden="true" />
              {recipe.substitutes.length} swaps
            </span>
          </div>

          <div className="mt-auto pt-5">
            <div
              className={`flex items-center justify-between border-t pt-3.5 text-sm font-semibold ${
                isVeg
                  ? 'border-[#E2EAE0] text-[#2F5238]'
                  : 'border-[#EEDDD8] text-[#8B322C]'
              }`}
            >
              <span>View Recipe &amp; Swaps</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}
