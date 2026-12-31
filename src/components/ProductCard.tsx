import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { Product } from '../types/product';
import ProductArtwork from './ProductArtwork';

interface ProductCardProps {
  product: Product;
  index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.16 } }}
      whileHover={{ y: -5 }}
      transition={{
        layout: { type: 'spring', stiffness: 360, damping: 32 },
        opacity: { duration: 0.3, delay: Math.min(index * 0.035, 0.18) },
        y: { duration: 0.25, ease: [0.16, 1, 0.3, 1] },
        scale: { duration: 0.25, ease: [0.16, 1, 0.3, 1] },
      }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#D4E1D1] bg-white shadow-[0_14px_30px_-24px_rgba(15,36,24,0.28)] transition-colors duration-200 hover:border-[#86EFAC] hover:shadow-[0_24px_44px_-22px_rgba(21,128,61,0.3)]"
    >
      <Link
        to={`/product/${product.id}`}
        className="relative block aspect-[4/3] overflow-hidden bg-[#E8EFE6]"
        aria-label={`Inspect ${product.name}`}
      >
        <ProductArtwork
          image={product.image}
          artworkKey={product.artworkKey}
          alt={product.name}
          className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.05]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0F2418]/25 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs font-medium text-[#5D6F63]">
          <span className="min-w-0 truncate">{product.brand} · {product.category}</span>
          <span className="shrink-0 font-semibold text-[#14532D] tabular-nums">
            {product.bodySafety.ratingOutOf10.toFixed(1)}/10 · {product.nutrition.calories} kcal
          </span>
        </div>

        <h3 className="mt-2 font-display text-[17px] font-semibold leading-snug tracking-[-0.015em] text-[#142018]">
          <Link
            to={`/product/${product.id}`}
            className="transition-colors hover:text-[#15803D]"
          >
            {product.name}
          </Link>
        </h3>

        <p className="mt-1.5 line-clamp-2 text-[13.5px] leading-relaxed text-[#4F6055]">
          {product.shortDescription}
        </p>

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between border-t border-[#E4EDE2] pt-3.5 transition-colors group-hover:border-[#CBE0C6]">
            <span className="truncate pr-2 text-xs font-semibold text-[#9A5212]">
              {product.bodySafety.level}
            </span>
            <Link
              to={`/product/${product.id}`}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[13px] font-semibold text-[#15803D] transition-colors hover:text-[#0F2418]"
            >
              <span>View Analysis</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
