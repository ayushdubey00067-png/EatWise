import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw, SearchX } from 'lucide-react';
import type { Product } from '../types/product';
import ProductCard from './ProductCard';

interface ProductGridProps {
  products: Product[];
  emptyMessage?: string;
  onResetFilters?: () => void;
}

export default function ProductGrid({
  products,
  emptyMessage = 'No products match your current search or category filter.',
  onResetFilters,
}: ProductGridProps) {
  if (products.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl border border-[#CFE0CC] bg-white/95 px-6 py-16 text-center shadow-[0_16px_34px_-24px_rgba(15,36,24,0.22)]"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EDF5EC] text-[#15803D]">
          <SearchX className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="mt-4 font-display text-lg font-semibold text-[#142018]">
          No matching products
        </p>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#4A5A4F]">{emptyMessage}</p>
        {onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#0F2418] px-5 py-2.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-[#15803D]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Show all products</span>
          </button>
        )}
      </motion.div>
    );
  }

  return (
    <motion.div layout className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <AnimatePresence mode="popLayout">
        {products.map((product, index) => (
          <ProductCard key={product.id} product={product} index={index} />
        ))}
      </AnimatePresence>
    </motion.div>
  );
}
