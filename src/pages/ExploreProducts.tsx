import { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import SearchBar from '../components/SearchBar';
import CategoryFilter from '../components/CategoryFilter';
import ProductGrid from '../components/ProductGrid';
import productsData from '../data/products.json';
import type { Product } from '../types/product';

const allProducts = productsData as Product[];

export default function ExploreProducts() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';
  const initialCategory = searchParams.get('category') || 'All';
  const showCategoriesView = searchParams.get('view') === 'categories';

  const [query, setQuery] = useState(initialSearch);
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [sortOrder, setSortOrder] = useState<'default' | 'asc' | 'desc'>('default');

  useEffect(() => {
    const paramCat = searchParams.get('category');
    const paramSearch = searchParams.get('search');
    if (paramCat) setActiveCategory(paramCat);
    if (paramSearch !== null) setQuery(paramSearch);
  }, [searchParams]);

  const categories = useMemo(() => {
    const set = new Set(allProducts.map((p) => p.category));
    return ['All', ...Array.from(set)];
  }, []);

  const categorySummaries = useMemo(() => {
    return categories
      .filter((cat) => cat !== 'All')
      .map((cat) => {
        const items = allProducts.filter((p) => p.category === cat);
        return {
          name: cat,
          count: items.length,
          examples: items.slice(0, 2).map((i) => i.name.split(' ')[0]).join(', '),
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

  const handleSelectCategory = (cat: string) => {
    setActiveCategory(cat);
    const next = new URLSearchParams(searchParams);
    if (cat === 'All') {
      next.delete('category');
    } else {
      next.set('category', cat);
    }
    setSearchParams(next, { replace: true });
  };

  const handleReset = () => {
    setQuery('');
    setActiveCategory('All');
    setSortOrder('default');
    setSearchParams({}, { replace: true });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="mx-auto max-w-7xl px-5 py-12 sm:px-6 lg:px-10 lg:py-16"
    >
      <div className="max-w-2xl">
        <p className="text-sm font-medium text-[#15803D]">
          {showCategoriesView ? 'Browse by aisle' : 'Product directory'}
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#142018] sm:text-4xl">
          {showCategoriesView ? 'Food Categories' : 'Explore Packaged Products'}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#4A5A4F]">
          Search by brand, product name, or category to inspect nutrition breakdowns, ingredient roles, and healthier swaps.
        </p>
      </div>

      {/* Category summary strip when browsing categories */}
      {showCategoriesView && (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {categorySummaries.map((cat) => {
            const active = activeCategory === cat.name;
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => handleSelectCategory(active ? 'All' : cat.name)}
                className={`rounded-2xl border p-5 text-left transition-all ${
                  active
                    ? 'border-[#15803D] bg-[#EDF5EE]'
                    : 'border-[#DFE6DC] bg-white hover:border-[#B9CCB8]'
                }`}
              >
                <p className="font-mono text-xs text-[#15803D] tabular-nums">
                  {cat.count} {cat.count === 1 ? 'item' : 'items'}
                </p>
                <p className="mt-2 font-display text-base font-semibold text-[#142018]">
                  {cat.name}
                </p>
                <p className="mt-1 truncate text-xs text-[#6B7C70]">{cat.examples}</p>
              </button>
            );
          })}
        </div>
      )}

      {/* Search & filter controls */}
      <div className="mt-8 space-y-5">
        <div className="max-w-xl">
          <SearchBar
            value={query}
            onChange={setQuery}
            size="compact"
            showSuggestions={false}
            onSubmitSearch={(val) => setQuery(val)}
            placeholder="Filter by name, brand, or category..."
          />
        </div>

        <CategoryFilter
          categories={categories}
          activeCategory={activeCategory}
          onSelectCategory={handleSelectCategory}
          sortOrder={sortOrder}
          onChangeSort={setSortOrder}
          totalCount={filteredProducts.length}
        />
      </div>

      <div className="mt-8">
        <ProductGrid
          products={filteredProducts}
          onResetFilters={handleReset}
        />
      </div>
    </motion.div>
  );
}
