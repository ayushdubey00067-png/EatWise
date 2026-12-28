import { motion } from 'framer-motion';
import { ArrowUpDown } from 'lucide-react';

interface CategoryFilterProps {
  categories: string[];
  activeCategory: string;
  onSelectCategory: (category: string) => void;
  sortOrder: 'default' | 'asc' | 'desc';
  onChangeSort: (sort: 'default' | 'asc' | 'desc') => void;
  totalCount: number;
  categoryCounts?: Record<string, number>;
}

export default function CategoryFilter({
  categories,
  activeCategory,
  onSelectCategory,
  sortOrder,
  onChangeSort,
  totalCount,
  categoryCounts,
}: CategoryFilterProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      {/* Animated sliding segmented filter control */}
      <div
        className="flex flex-wrap items-center gap-1 rounded-2xl border border-[#CFE0CC] bg-white/90 p-1.5 shadow-[0_12px_28px_-22px_rgba(15,36,24,0.3)] backdrop-blur-sm"
        role="group"
        aria-label="Filter products by category"
      >
        {categories.map((cat) => {
          const isActive = activeCategory === cat;
          const count = categoryCounts?.[cat];
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onSelectCategory(cat)}
              aria-pressed={isActive}
              className={`relative shrink-0 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition-colors duration-150 sm:text-sm ${
                isActive
                  ? 'text-white'
                  : 'text-[#3F5145] hover:text-[#0F2418]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="activeCategoryTab"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#0F2418] to-[#15803D] shadow-[0_6px_14px_-6px_rgba(21,128,61,0.55)]"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-1.5">
                <span>{cat}</span>
                {typeof count === 'number' && (
                  <span
                    className={`text-[11px] font-medium tabular-nums ${
                      isActive ? 'text-[#A7F3D0]' : 'text-[#738578]'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Count and sort selector */}
      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <p className="text-sm font-medium text-[#3F5145] tabular-nums">
          Showing <span className="font-semibold text-[#0F2418]">{totalCount}</span>{' '}
          {totalCount === 1 ? 'product' : 'products'}
        </p>

        <label className="inline-flex items-center gap-2 rounded-xl border border-[#CFE0CC] bg-white/95 px-3.5 py-2.5 text-xs font-semibold text-[#3F5145] shadow-[0_8px_20px_-16px_rgba(15,36,24,0.28)] transition-colors hover:border-[#86EFAC] sm:text-sm">
          <ArrowUpDown className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
          <span className="sr-only">Sort products</span>
          <select
            value={sortOrder}
            onChange={(e) => onChangeSort(e.target.value as 'default' | 'asc' | 'desc')}
            className="cursor-pointer bg-transparent pr-1 text-[#0F2418] focus:outline-none"
          >
            <option value="default">Featured order</option>
            <option value="asc">Name: A to Z</option>
            <option value="desc">Name: Z to A</option>
          </select>
        </label>
      </div>
    </div>
  );
}
