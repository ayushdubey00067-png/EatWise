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
      <div className="rounded-2xl border border-[#DFE6DC] bg-white px-6 py-16 text-center">
        <p className="font-display text-lg font-semibold text-[#142018]">No matching products</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#4A5A4F]">{emptyMessage}</p>
        {onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 rounded-lg bg-[#15803D] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#14532D]"
          >
            Show all products
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product, index) => (
        <ProductCard key={product.id} product={product} index={index} />
      ))}
    </div>
  );
}
