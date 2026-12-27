import { ArrowUpDown } from 'lucide-react';

interface CategoryFilterProps {
  categories: string[];
  activeCategory: string;
  onSelectCategory: (category: string) => void;
  sortOrder: 'default' | 'asc' | 'desc';
  onChangeSort: (sort: 'default' | 'asc' | 'desc') => void;
  totalCount: number;
}

export default function CategoryFilter({
  categories,
  activeCategory,
  onSelectCategory,
  sortOrder,
  onChangeSort,
  totalCount,
}: CategoryFilterProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      {/* Interactive filter segmented buttons */}
      <div
        className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#EDF2EB] p-1.5"
        role="group"
        aria-label="Filter products by category"
      >
        {categories.map((cat) => {
          const isActive = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onSelectCategory(cat)}
              aria-pressed={isActive}
              className={`whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-xs font-medium transition-all duration-150 sm:text-sm ${
                isActive
                  ? 'bg-white text-[#14532D] shadow-sm'
                  : 'text-[#4A5A4F] hover:text-[#142018]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Count and alphabetical sort control */}
      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <p className="text-sm text-[#6B7C70] tabular-nums">
          {totalCount} {totalCount === 1 ? 'product' : 'products'}
        </p>

        <label className="inline-flex items-center gap-2 rounded-lg border border-[#D7E0D4] bg-white px-3 py-2 text-xs font-medium text-[#4A5A4F] sm:text-sm">
          <ArrowUpDown className="h-3.5 w-3.5 text-[#6B7C70]" aria-hidden="true" />
          <span className="sr-only">Sort products</span>
          <select
            value={sortOrder}
            onChange={(e) => onChangeSort(e.target.value as 'default' | 'asc' | 'desc')}
            className="cursor-pointer bg-transparent pr-1 text-[#142018] focus:outline-none"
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
