import { useMemo, useState, useEffect, useRef } from 'react';
import { Link, useSearchParams, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  CupSoda,
  Cookie,
  Candy,
  Utensils,
  Flame,
  LayoutGrid,
  CalendarRange,
  Sprout,
  Scale,
  RotateCcw,
  Cherry,
  Milk,
  HeartPulse,
  Leaf,
  Package,
  Apple,
} from 'lucide-react';
import SearchBar from '../components/SearchBar';
import CategoryFilter from '../components/CategoryFilter';
import ProductGrid from '../components/ProductGrid';
import NaturalFoodCard from '../components/NaturalFoodCard';
import IntakeTierComparison from '../components/IntakeTierComparison';
import { NATURAL_FOODS } from '../data/naturalFoods';
import { useLanguage } from '../context/LanguageContext';
import productsData from '../data/products.json';
import type { Product } from '../types/product';
import { resolveAssetUrl } from '../utils/assetUrl';

const allProducts = productsData as Product[];

const CATEGORY_META: Record<
  string,
  {
    icon: typeof Utensils;
    tagline: string;
    accent: string;
    overlay: string;
  }
> = {
  'Instant Noodles': {
    icon: Utensils,
    tagline: 'Quick fried cakes & seasoning mixes',
    accent: 'from-[#F59E0B] to-[#D97706]',
    overlay: 'from-[#18120A]/90 via-[#18120A]/50 to-[#18120A]/15',
  },
  Beverages: {
    icon: CupSoda,
    tagline: 'Carbonated colas & caffeinated drinks',
    accent: 'from-[#EF4444] to-[#B91C1C]',
    overlay: 'from-[#220B0D]/90 via-[#220B0D]/50 to-[#220B0D]/15',
  },
  'Packaged Snacks': {
    icon: Flame,
    tagline: 'Crisps, puffs & savory namkeen',
    accent: 'from-[#EA580C] to-[#C2410C]',
    overlay: 'from-[#1F1208]/90 via-[#1F1208]/50 to-[#1F1208]/15',
  },
  Biscuits: {
    icon: Cookie,
    tagline: 'Sandwich cookies, glucose & choco-chip',
    accent: 'from-[#16A34A] to-[#15803D]',
    overlay: 'from-[#0D1E14]/90 via-[#0D1E14]/50 to-[#0D1E14]/15',
  },
  Chocolates: {
    icon: Candy,
    tagline: 'Milk chocolate bars & sweet treats',
    accent: 'from-[#7C3AED] to-[#5B21B6]',
    overlay: 'from-[#160F24]/90 via-[#160F24]/50 to-[#160F24]/15',
  },
  'Spreads & Jams': {
    icon: Cherry,
    tagline: 'Fruit jams, sweet spreads & preserves',
    accent: 'from-[#E11D48] to-[#9F1239]',
    overlay: 'from-[#230B13]/90 via-[#230B13]/50 to-[#230B13]/15',
  },
  'Dairy & Cheese': {
    icon: Milk,
    tagline: 'Processed cheese cubes, slices & dairy',
    accent: 'from-[#D97706] to-[#B45309]',
    overlay: 'from-[#1F1507]/90 via-[#1F1507]/50 to-[#1F1507]/15',
  },
  'Health & Immunity': {
    icon: HeartPulse,
    tagline: 'Ayurvedic pastes & daily wellness tonics',
    accent: 'from-[#0F766E] to-[#115E59]',
    overlay: 'from-[#071D1B]/90 via-[#071D1B]/50 to-[#071D1B]/15',
  },
};

export default function ExploreProducts() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const { isHindi, t } = useLanguage();
  const initialSearch = searchParams.get('search') || '';
  const initialCategory = searchParams.get('category') || 'All';
  const showCategoriesView = searchParams.get('view') === 'categories';
  const isNaturalView = !showCategoriesView && searchParams.get('source') === 'natural';
  const resultsRef = useRef<HTMLElement | null>(null);

  const [query, setQuery] = useState(initialSearch);
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [naturalFilter, setNaturalFilter] = useState<'All' | 'Vegetables' | 'Fruits'>('All');
  const [sortOrder, setSortOrder] = useState<'default' | 'asc' | 'desc'>('default');

  useEffect(() => {
    const paramCat = searchParams.get('category');
    const paramSearch = searchParams.get('search');
    setActiveCategory(paramCat || 'All');
    setQuery(paramSearch ?? '');
  }, [searchParams]);

  useEffect(() => {
    if (location.hash === '#intake-comparison') {
      setTimeout(() => {
        document.getElementById('intake-comparison')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 180);
    }
  }, [location.hash, isNaturalView]);

  const filteredNaturalFoods = useMemo(() => {
    const q = query.trim().toLowerCase();
    return NATURAL_FOODS.filter((food) => {
      const matchesCat = naturalFilter === 'All' || food.category === naturalFilter;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        food.name.toLowerCase().includes(q) ||
        food.nameHi.toLowerCase().includes(q) ||
        food.category.toLowerCase().includes(q) ||
        food.shortDescription.en.toLowerCase().includes(q) ||
        food.shortDescription.hi.toLowerCase().includes(q) ||
        food.keyNutrients.some((n) => n.name.en.toLowerCase().includes(q) || n.name.hi.toLowerCase().includes(q)) ||
        food.helpsWith.some((h) => h.problem.en.toLowerCase().includes(q) || h.problem.hi.toLowerCase().includes(q))
      );
    });
  }, [query, naturalFilter]);

  const categories = useMemo(() => {
    const set = new Set(allProducts.map((p) => p.category));
    return ['All', ...Array.from(set)];
  }, []);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: allProducts.length };
    allProducts.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, []);

  const categorySummaries = useMemo(() => {
    return categories
      .filter((cat) => cat !== 'All')
      .map((cat) => {
        const items = allProducts.filter((p) => p.category === cat);
        const avgRating =
          items.reduce((acc, item) => acc + item.bodySafety.ratingOutOf10, 0) /
          Math.max(items.length, 1);
        const minCal = Math.min(...items.map((i) => i.nutrition.calories));
        const maxCal = Math.max(...items.map((i) => i.nutrition.calories));
        return {
          name: cat,
          count: items.length,
          image: items[0]?.image,
          avgRating: avgRating.toFixed(1),
          calRange: minCal === maxCal ? `${minCal} kcal` : `${minCal}–${maxCal} kcal`,
          examples: items.map((i) => i.brand.replace('The ', '').replace(' Company', '')).slice(0, 2).join(', '),
          meta: CATEGORY_META[cat] ?? {
            icon: LayoutGrid,
            tagline: 'Packaged everyday aisle',
            accent: 'from-[#16A34A] to-[#14532D]',
            overlay: 'from-[#0F2418]/90 via-[#0F2418]/50 to-[#0F2418]/15',
          },
        };
      });
  }, [categories]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = allProducts.filter((item) => {
      const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.shortDescription.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });

    if (sortOrder === 'asc') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortOrder === 'desc') {
      list = [...list].sort((a, b) => b.name.localeCompare(a.name));
    }
    return list;
  }, [query, activeCategory, sortOrder]);

  const handleSelectCategory = (cat: string, scrollToResults = false) => {
    setActiveCategory(cat);
    const next = new URLSearchParams(searchParams);
    if (cat === 'All') {
      next.delete('category');
    } else {
      next.set('category', cat);
    }
    setSearchParams(next, { replace: true });

    if (scrollToResults && resultsRef.current) {
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  };

  const handleSwitchMode = (mode: 'packaged' | 'natural' | 'categories') => {
    const next = new URLSearchParams(searchParams);
    if (mode === 'categories') {
      next.set('view', 'categories');
      next.delete('source');
    } else if (mode === 'natural') {
      next.delete('view');
      next.delete('category');
      next.set('source', 'natural');
    } else {
      next.delete('view');
      next.set('source', 'packaged');
    }
    setSearchParams(next, { replace: true });
  };

  const handleReset = () => {
    setQuery('');
    setActiveCategory('All');
    setNaturalFilter('All');
    setSortOrder('default');
    const next = new URLSearchParams();
    if (showCategoriesView) next.set('view', 'categories');
    if (isNaturalView) next.set('source', 'natural');
    setSearchParams(next, { replace: true });
  };

  const hasActiveFilter = isNaturalView
    ? query.trim().length > 0 || naturalFilter !== 'All'
    : query.trim().length > 0 || activeCategory !== 'All';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      {/* Rich Dark Botanical Emerald Hero with Distinct Animated Tab Backgrounds */}
      <section className="relative overflow-hidden bg-[#08170F] text-white">
        {/* Crossfading Ken Burns animated background photograph */}
        <AnimatePresence initial={false}>
          <motion.div
            key={
              showCategoriesView
                ? 'hero-categories'
                : isNaturalView
                  ? 'hero-natural'
                  : 'hero-packaged'
            }
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1.02 }}
            exit={{ opacity: 0, scale: 1 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-0"
          >
            <motion.img
              src={resolveAssetUrl(
                showCategoriesView
                  ? '/src/assets/images/hero_categories_aisles_v2_1798455871533.jpg'
                  : isNaturalView
                    ? '/src/assets/images/hero_natural_dark_1798874417381.jpg'
                    : '/src/assets/images/hero_packaged_dark_1798874418035.jpg'
              )}
              alt={
                showCategoriesView
                  ? 'Fresh noodles, hibiscus iced tea, dark chocolate, and seeded crackers on dark wood'
                  : isNaturalView
                    ? 'Fresh dragon fruit, avocado, broccoli, beetroot, apple, spinach, and berries on dark slate'
                    : 'Instant noodles, chips, cookies, iced cola, cheese cubes, and coffee on dark slate'
              }
              referrerPolicy="no-referrer"
              animate={{
                scale: [1, 1.06, 1],
                x: [0, -14, 0],
                y: [0, -6, 0],
              }}
              transition={{
                duration: 20,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="h-full w-full object-cover object-right"
            />
          </motion.div>
        </AnimatePresence>

        {/* Directional dark-emerald scrim for effortless text contrast while showcasing right-side photography */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#07160E]/92 via-[#0C2015]/68 to-[#0C2015]/18"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07160E]/70 via-transparent to-[#07160E]/25"
        />

        {/* Subtle breathing ambient glows */}
        <motion.div
          aria-hidden="true"
          animate={{ opacity: [0.18, 0.32, 0.18], scale: [1, 1.08, 1] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#16A34A]/30 blur-3xl"
        />
        <motion.div
          aria-hidden="true"
          animate={{ opacity: [0.12, 0.24, 0.12], scale: [1, 1.1, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
          className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-[#FBBF24]/20 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-5 py-14 sm:px-6 lg:px-10 lg:py-20">
          <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7"
            >
              {/* Clean animated view switcher: sleek 3-column segmented bar on mobile, floating pill on desktop */}
              <div className="grid w-full grid-cols-3 items-stretch gap-1 rounded-2xl border border-white/20 bg-black/40 p-1 backdrop-blur-md sm:inline-flex sm:w-auto sm:items-center sm:rounded-full sm:bg-black/35">
                {(
                  [
                    {
                      key: 'packaged',
                      label: t('Handmade & Packaged', 'पैकेट व हैंडमेड'),
                      shortLabel: t('Packaged', 'पैकेट'),
                      icon: Package,
                    },
                    {
                      key: 'natural',
                      label: t('Natural (Veg & Fruits)', 'प्राकृतिक (सब्ज़ी व फल)'),
                      shortLabel: t('Natural', 'प्राकृतिक'),
                      icon: Leaf,
                    },
                    {
                      key: 'categories',
                      label: t('Categories', 'श्रेणियाँ'),
                      shortLabel: t('Categories', 'श्रेणियाँ'),
                      icon: LayoutGrid,
                    },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active =
                    tab.key === 'categories'
                      ? showCategoriesView
                      : tab.key === 'natural'
                        ? isNaturalView
                        : !showCategoriesView && !isNaturalView;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => handleSwitchMode(tab.key)}
                      className={`relative flex items-center justify-center rounded-xl px-2 py-2.5 text-[11.5px] font-semibold transition-colors sm:rounded-full sm:px-3.5 sm:py-1.5 sm:text-xs ${
                        active ? 'text-[#0F2418]' : 'text-[#DCECE1] hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="exploreModePill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-xl bg-[#86EFAC] shadow-[0_6px_16px_-8px_rgba(134,239,172,0.7)] sm:rounded-full"
                        />
                      )}
                      <span className="relative z-10 inline-flex flex-col items-center justify-center gap-1 whitespace-nowrap sm:flex-row sm:gap-1.5">
                        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="sm:hidden leading-none">{tab.shortLabel}</span>
                        <span className="hidden sm:inline">{tab.label}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={showCategoriesView ? 'copy-categories' : isNaturalView ? 'copy-natural' : 'copy-explore'}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                >
                  <h1
                    className="mt-4 font-serif text-3xl font-bold tracking-[-0.025em] text-white sm:text-5xl"
                    style={{ lineHeight: 1.08 }}
                  >
                    {showCategoriesView ? (
                      <>
                        {t('Browse by', 'श्रेणी अनुसार')}{' '}
                        <span className="text-[#86EFAC]">{t('Food Category', 'देखें')}</span>
                      </>
                    ) : isNaturalView ? (
                      <>
                        {t('Natural', 'प्राकृतिक')}{' '}
                        <span className="text-[#86EFAC]">{t('Vegetables & Fruits', 'सब्ज़ियाँ व फल')}</span>
                      </>
                    ) : (
                      <>
                        {t('Handmade &', 'हैंडमेड व')}{' '}
                        <span className="text-[#86EFAC]">{t('Packaged Products', 'पैकेट प्रोडक्ट्स')}</span>
                      </>
                    )}
                  </h1>

                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#E2EFE6] sm:text-base">
                    {showCategoriesView
                      ? t(
                          'Pick an aisle for nutrition & healthier swaps.',
                          'पोषण व बेहतर विकल्प के लिए श्रेणी चुनें।'
                        )
                      : isNaturalView
                        ? t(
                            'Real nutrients, health fits & Everyday · Someday · Never picks.',
                            'असली पोषण, स्वास्थ्य फ़ायदे और रोज़ · कभी-कभी · बचें गाइड।'
                          )
                        : t(
                            'Compare labels, safety scores & smart intake picks.',
                            'लेबल, सेफ्टी स्कोर और स्मार्ट सेवन गाइड देखें।'
                          )}
                  </p>
                </motion.div>
              </AnimatePresence>

              {/* Embedded search directly inside the dark hero */}
              <div className="mt-6 max-w-xl">
                <SearchBar
                  value={query}
                  onChange={setQuery}
                  size="compact"
                  showSuggestions={false}
                  onSubmitSearch={(val) => {
                    setQuery(val);
                    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  placeholder={
                    isNaturalView
                      ? t('Search Palak, Avocado, Dragon Fruit, Broccoli, Purple Cabbage...', 'पालक, एवोकाडो, ड्रैगन फ्रूट, ब्रोकली, बैंगनी पत्तागोभी खोजें...')
                      : t('Search Maggi, Sting, Kissan Jam, Amul Cheese, Nescafé...', 'मैगी, स्टिंग, किसान जैम, अमूल चीज़, नेस्कैफे खोजें...')
                  }
                />
                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#C7DEC9]">
                  <button
                    type="button"
                    onClick={() =>
                      document.getElementById('intake-comparison')?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start',
                      })
                    }
                    className="inline-flex items-center gap-1.5 font-semibold text-[#FCD34D] underline decoration-[#FCD34D]/50 underline-offset-4 transition-colors hover:text-white"
                  >
                    <CalendarRange className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('Jump to Everyday · Someday · Never', 'रोज़ लें · कभी-कभी · बचें तुलना देखें')}</span>
                  </button>
                  {!isNaturalView && (
                    <Link
                      to="/scan"
                      className="inline-flex items-center gap-1 font-semibold text-[#86EFAC] underline decoration-[#86EFAC]/50 underline-offset-4 transition-colors hover:text-white"
                    >
                      <span>{t('Scan a label photo', 'लेबल फ़ोटो स्कैन करें')}</span>
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>
            </motion.div>

            {/* Right-side compact glass stat cards */}
            <div className="grid grid-cols-3 gap-3 lg:col-span-5">
              {(isNaturalView
                ? [
                    { value: `${NATURAL_FOODS.length}`, label: t('Natural Foods', 'प्राकृतिक फूड') },
                    { value: `${NATURAL_FOODS.filter((f) => f.category === 'Vegetables').length}`, label: t('Vegetables', 'सब्ज़ियाँ') },
                    { value: `${NATURAL_FOODS.filter((f) => f.category === 'Fruits').length}`, label: t('Fruits', 'फल') },
                  ]
                : [
                    { value: `${allProducts.length}`, label: t('Products', 'प्रोडक्ट्स') },
                    { value: `${categorySummaries.length}`, label: t('Categories', 'श्रेणियाँ') },
                    { value: `${allProducts.length * 3}`, label: t('Healthy Swaps', 'स्वस्थ विकल्प') },
                  ]
              ).map((stat, idx) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.35, delay: 0.08 + idx * 0.07 }}
                  className="rounded-2xl border border-white/18 bg-[#08170F]/55 p-4 text-center shadow-[0_14px_30px_-18px_rgba(0,0,0,0.55)] backdrop-blur-md transition-colors hover:border-[#86EFAC]/45"
                >
                  <p className="font-display text-2xl font-bold text-[#FCD34D] tabular-nums sm:text-3xl">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-[#E2EFE6] sm:text-xs">
                    {stat.label}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Rich Visual Photo-Backed Categories Showcase */}
      <AnimatePresence initial={false}>
        {showCategoriesView && (
          <motion.section
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="border-b border-[#D2E2CE] bg-gradient-to-br from-[#DFEEE0] via-[#EBF4EA] to-[#D9EADA]"
          >
            <div className="mx-auto max-w-7xl px-5 py-12 sm:px-6 lg:px-10 lg:py-14">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
                    <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Pick an aisle</span>
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0F2418] sm:text-3xl">
                    {categorySummaries.length} Packaged Food Aisles
                  </h2>
                </div>
                {activeCategory !== 'All' && (
                  <button
                    type="button"
                    onClick={() => handleSelectCategory('All')}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] transition-colors hover:text-[#0F2418]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Clear category filter</span>
                  </button>
                )}
              </div>

              <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {categorySummaries.map((cat, idx) => {
                  const active = activeCategory === cat.name;
                  const Icon = cat.meta.icon;
                  return (
                    <motion.button
                      key={cat.name}
                      type="button"
                      onClick={() =>
                        handleSelectCategory(active ? 'All' : cat.name, !active)
                      }
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      whileHover={{ y: -6 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{
                        duration: 0.35,
                        delay: idx * 0.055,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className={`group relative flex h-64 flex-col justify-between overflow-hidden rounded-3xl p-5 text-left transition-all duration-200 ${
                        active
                          ? 'ring-3 ring-[#16A34A] ring-offset-2 ring-offset-[#E5F1E4] shadow-[0_22px_40px_-18px_rgba(21,128,61,0.55)]'
                          : 'shadow-[0_18px_36px_-22px_rgba(15,36,24,0.45)] hover:shadow-[0_24px_46px_-18px_rgba(15,36,24,0.55)]'
                      }`}
                    >
                      {/* Real studio product photography backdrop */}
                      {cat.image && (
                        <img
                          src={resolveAssetUrl(cat.image)}
                          alt={cat.name}
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                        />
                      )}
                      <div
                        aria-hidden="true"
                        className={`absolute inset-0 bg-gradient-to-t ${cat.meta.overlay} transition-opacity duration-300`}
                      />

                      {/* Top icon & count */}
                      <div className="relative z-10 flex items-center justify-between gap-2">
                        <span
                          className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${cat.meta.accent} text-white shadow-lg transition-transform duration-200 group-hover:scale-105`}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="rounded-full bg-black/40 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm tabular-nums">
                          {cat.count} {cat.count === 1 ? 'item' : 'items'}
                        </span>
                      </div>

                      {/* Bottom copy */}
                      <div className="relative z-10">
                        <p className="text-[11px] font-medium text-[#D1FAE5] tabular-nums">
                          Avg {cat.avgRating}/10 · {cat.calRange}
                        </p>
                        <h3 className="mt-1 font-display text-lg font-bold leading-tight text-white">
                          {cat.name}
                        </h3>
                        <p className="mt-1 line-clamp-1 text-xs text-white/80">
                          {cat.meta.tagline}
                        </p>
                        <div className="mt-3 flex items-center gap-1 text-xs font-semibold text-[#FCD34D]">
                          <span>{active ? 'Selected' : 'View aisle'}</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Main Sage-Tinted Explore Directory Band (No Stark White Feel) */}
      <section
        ref={resultsRef}
        className="relative scroll-mt-20 bg-gradient-to-b from-[#EBF3E9] via-[#F2F7F0] to-[#E9F2E7] py-12 lg:py-16"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
          <AnimatePresence mode="wait">
            {isNaturalView ? (
              <motion.div
                key="natural-tab"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              >
                {/* Natural Foods filter chips */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {(
                      [
                        { key: 'All', en: 'All Natural Foods', hi: 'सभी फल व सब्ज़ियाँ', icon: Sprout },
                        { key: 'Vegetables', en: 'Vegetables', hi: 'सब्ज़ियाँ', icon: Leaf },
                        { key: 'Fruits', en: 'Fruits', hi: 'फल', icon: Apple },
                      ] as const
                    ).map((chip) => {
                      const Icon = chip.icon;
                      const active = naturalFilter === chip.key;
                      return (
                        <motion.button
                          key={chip.key}
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() => setNaturalFilter(chip.key)}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                            active
                              ? 'border-[#14532D] bg-[#14532D] text-white shadow-sm'
                              : 'border-[#C9DAC5] bg-white/85 text-[#2C4233] hover:border-[#15803D] hover:bg-white'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{isHindi ? chip.hi : chip.en}</span>
                        </motion.button>
                      );
                    })}
                  </div>

                  <p className="text-sm font-medium text-[#3F5145]">
                    {filteredNaturalFoods.length}{' '}
                    {t(
                      filteredNaturalFoods.length === 1 ? 'natural item' : 'natural items',
                      'प्राकृतिक आइटम'
                    )}
                  </p>
                </div>

                {hasActiveFilter && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 flex flex-wrap items-center gap-3 text-sm text-[#3F5145]"
                  >
                    <span>
                      {t('Active filter: ', 'सक्रिय फ़िल्टर: ')}
                      <strong className="font-semibold text-[#0F2418]">
                        {naturalFilter}
                        {query.trim() ? ` · “${query.trim()}”` : ''}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center gap-1 font-semibold text-[#15803D] hover:text-[#0F2418]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t('Reset', 'रीसेट')}</span>
                    </button>
                  </motion.div>
                )}

                {filteredNaturalFoods.length === 0 ? (
                  <div className="mt-8 rounded-3xl border border-[#D4E2D0] bg-white/80 p-12 text-center">
                    <p className="text-sm font-medium text-[#3F5145]">
                      {t(
                        'No vegetables or fruits matched your search.',
                        'आपकी खोज से मेल खाने वाली कोई सब्ज़ी या फल नहीं मिला।'
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="mt-4 rounded-full bg-[#15803D] px-5 py-2 text-sm font-semibold text-white hover:bg-[#14532D]"
                    >
                      {t('Reset filters', 'फ़िल्टर रीसेट करें')}
                    </button>
                  </div>
                ) : (
                  <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredNaturalFoods.map((food, idx) => (
                      <NaturalFoodCard key={food.id} food={food} index={idx} />
                    ))}
                  </div>
                )}

                {/* Combined Everyday / Someday / Never Comparison inside Natural Tab */}
                <IntakeTierComparison defaultSource="natural" sectionId="intake-comparison" />
              </motion.div>
            ) : (
              <motion.div
                key="packaged-tab"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              >
                {/* Interactive animated filter bar */}
                <CategoryFilter
                  categories={categories}
                  activeCategory={activeCategory}
                  onSelectCategory={(cat) => handleSelectCategory(cat, false)}
                  sortOrder={sortOrder}
                  onChangeSort={setSortOrder}
                  totalCount={filteredProducts.length}
                  categoryCounts={categoryCounts}
                />

                {hasActiveFilter && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 flex flex-wrap items-center gap-3 text-sm text-[#3F5145]"
                  >
                    <span>
                      Active filter:{' '}
                      <strong className="font-semibold text-[#0F2418]">
                        {activeCategory !== 'All' ? activeCategory : 'All categories'}
                        {query.trim() ? ` · “${query.trim()}”` : ''}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center gap-1 font-semibold text-[#15803D] transition-colors hover:text-[#0F2418]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reset</span>
                    </button>
                  </motion.div>
                )}

                {/* Product Grid */}
                <div className="mt-8">
                  <ProductGrid
                    products={filteredProducts}
                    onResetFilters={handleReset}
                  />
                </div>

                {/* Combined Everyday / Someday / Never Comparison inside Packaged/Handmade Tab */}
                <IntakeTierComparison defaultSource="packaged" sectionId="intake-comparison" />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Warm Emerald Comparison Callout */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="mt-14 overflow-hidden rounded-3xl bg-[#0F2418] p-7 text-white shadow-[0_24px_48px_-26px_rgba(15,36,24,0.6)] sm:p-10"
          >
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-xl">
                <p className="text-xs font-semibold text-[#86EFAC]">
                  Side-by-side swaps & recipes
                </p>
                <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Ready to Compare Packaged Foods Against Homemade Swaps?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#CFE0D4]">
                  Jump straight into nutrition comparisons paired with step-by-step kitchen recipes you can make in under 20 minutes.
                </p>
              </div>
              <Link
                to="/alternatives"
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#FBBF24] px-6 py-3.5 text-sm font-semibold text-[#142018] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#F59E0B]"
              >
                <Scale className="h-4 w-4" aria-hidden="true" />
                <span>Compare Foods</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </motion.div>
  );
}
