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
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.25), ease: [0.16, 1, 0.3, 1] }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#DFE6DC] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-22px_rgba(20,40,26,0.24)]"
    >
      <Link
        to={`/product/${product.id}`}
        className="block aspect-[4/3] overflow-hidden bg-[#F4F6F3]"
        aria-label={`Inspect ${product.name}`}
      >
        <ProductArtwork
          image={product.image}
          artworkKey={product.artworkKey}
          alt={product.name}
          className="h-full w-full group-hover:scale-[1.03] transition-transform duration-500"
        />
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#6B7C70]">
          <span className="truncate">{product.brand} · {product.category}</span>
          <span className="shrink-0 tabular-nums text-[#334439]">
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

        <p className="mt-1.5 line-clamp-2 text-[13.5px] leading-relaxed text-[#526257]">
          {product.shortDescription}
        </p>

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between border-t border-[#EDF2EB] pt-3.5">
            <span className="truncate pr-2 text-xs font-semibold text-[#9A5212]">
              {product.bodySafety.level}
            </span>
            <Link
              to={`/product/${product.id}`}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[13px] font-semibold text-[#15803D] transition-colors hover:text-[#14532D]"
            >
              <span>View Analysis</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
