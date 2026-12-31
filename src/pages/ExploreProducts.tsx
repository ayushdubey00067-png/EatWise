import { useMemo, useState, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  CupSoda,
  Cookie,
  Candy,
  Utensils,
  Flame,
  LayoutGrid,
  Sparkles,
  Scale,
  RotateCcw,
  Cherry,
  Milk,
  HeartPulse,
} from 'lucide-react';
import SearchBar from '../components/SearchBar';
import CategoryFilter from '../components/CategoryFilter';
import ProductGrid from '../components/ProductGrid';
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
  const initialSearch = searchParams.get('search') || '';
  const initialCategory = searchParams.get('category') || 'All';
  const showCategoriesView = searchParams.get('view') === 'categories';
  const resultsRef = useRef<HTMLElement | null>(null);

  const [query, setQuery] = useState(initialSearch);
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [sortOrder, setSortOrder] = useState<'default' | 'asc' | 'desc'>('default');

  useEffect(() => {
    const paramCat = searchParams.get('category');
    const paramSearch = searchParams.get('search');
    setActiveCategory(paramCat || 'All');
    setQuery(paramSearch ?? '');
  }, [searchParams]);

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

  const handleSwitchMode = (mode: 'explore' | 'categories') => {
    const next = new URLSearchParams(searchParams);
    if (mode === 'categories') {
      next.set('view', 'categories');
    } else {
      next.delete('view');
    }
    setSearchParams(next, { replace: true });
  };

  const handleReset = () => {
    setQuery('');
    setActiveCategory('All');
    setSortOrder('default');
    const next = new URLSearchParams();
    if (showCategoriesView) next.set('view', 'categories');
    setSearchParams(next, { replace: true });
  };

  const hasActiveFilter = query.trim().length > 0 || activeCategory !== 'All';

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
            key={showCategoriesView ? 'hero-categories' : 'hero-explore'}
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
                  : '/src/assets/images/hero_explore_products_1798455832098.jpg'
              )}
              alt={
                showCategoriesView
                  ? 'Fresh noodles, hibiscus iced tea, dark chocolate, and seeded crackers on dark wood'
                  : 'Roasted almonds, makhana, oats, sliced kiwi, and sparkling lime water on dark slate'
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
              {/* Clean animated view switcher */}
              <div className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/35 p-1 backdrop-blur-md">
                {(
                  [
                    { key: 'explore', label: 'All Products' },
                    { key: 'categories', label: 'Categories' },
                  ] as const
                ).map((tab) => {
                  const active =
                    tab.key === 'categories' ? showCategoriesView : !showCategoriesView;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => handleSwitchMode(tab.key)}
                      className={`relative rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                        active ? 'text-[#0F2418]' : 'text-[#DCECE1] hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="exploreModePill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-[#86EFAC]"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={showCategoriesView ? 'copy-categories' : 'copy-explore'}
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
                        Browse by{' '}
                        <span className="text-[#86EFAC]">Food Category</span>
                      </>
                    ) : (
                      <>
                        Explore{' '}
                        <span className="text-[#86EFAC]">Packaged Products</span>
                      </>
                    )}
                  </h1>

                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#E2EFE6] sm:text-base">
                    {showCategoriesView
                      ? 'Pick an aisle below to inspect nutrition profiles, ingredient roles, and healthier homemade swaps.'
                      : 'Search by brand, product name, or category to compare labels, body safety scores, and better everyday swaps.'}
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
                  placeholder="Search Maggi, Sting, Kissan Jam, Amul Cheese, Nescafé..."
                />
                <p className="mt-3 text-xs text-[#C7DEC9]">
                  Product not listed here?{' '}
                  <Link
                    to="/scan"
                    className="inline-flex items-center gap-1 font-semibold text-[#86EFAC] underline decoration-[#86EFAC]/50 underline-offset-4 transition-colors hover:text-white"
                  >
                    <span>Scan its ingredients label photo</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </p>
              </div>
            </motion.div>

            {/* Right-side compact glass stat cards */}
            <div className="grid grid-cols-3 gap-3 lg:col-span-5">
              {[
                { value: `${allProducts.length}`, label: 'Products' },
                { value: `${categorySummaries.length}`, label: 'Categories' },
                { value: `${allProducts.length * 3}`, label: 'Healthy Swaps' },
              ].map((stat, idx) => (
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
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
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
