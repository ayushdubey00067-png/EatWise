import { motion, AnimatePresence } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, Loader2, Minus } from 'lucide-react';
import type { AlternativeItem, Product } from '../types/product';
import { NUTRIENT_META } from '../utils/nutrition';
import ProductArtwork, { AlternativeArtwork } from './ProductArtwork';

interface ProductComparisonProps {
  product: Product;
  alternative: AlternativeItem;
  alternativeImageLoading?: boolean;
}

export default function ProductComparison({
  product,
  alternative,
  alternativeImageLoading = false,
}: ProductComparisonProps) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`${product.id}-${alternative.id}`}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="overflow-hidden rounded-2xl border border-[#DFE6DC] bg-white"
      >
        {/* Top split visual header */}
        <div className="grid grid-cols-1 divide-y divide-[#EDF2EB] border-b border-[#EDF2EB] md:grid-cols-2 md:divide-x md:divide-y-0">
          <div className="flex items-center gap-3 p-4 sm:gap-4 sm:p-6">
            <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-[#F4F6F3] sm:h-20 sm:w-24">
              <ProductArtwork
                image={product.image}
                artworkKey={product.artworkKey}
                alt={product.name}
                className="h-full w-full"
              />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#92400E]">Packaged food</p>
              <h3 className="truncate font-display text-lg font-semibold text-[#142018]">
                {product.name}
              </h3>
              <p className="text-xs text-[#6B7C70]">{product.servingSize}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-[#F6FAF6] p-4 sm:gap-4 sm:p-6">
            <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-[#F4F6F3] sm:h-20 sm:w-24">
              {alternativeImageLoading && !alternative.image ? (
                <div className="flex h-full w-full animate-pulse items-center justify-center bg-[#E7EFE5] text-[#15803D]">
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                </div>
              ) : (
                <AlternativeArtwork
                  type={alternative.artworkType}
                  image={alternative.image}
                  alt={alternative.name}
                />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#15803D]">Better alternative</p>
              <h3 className="truncate font-display text-lg font-semibold text-[#142018]">
                {alternative.name}
              </h3>
              <p className="text-xs text-[#6B7C70]">{alternative.servingSize}</p>
            </div>
          </div>
        </div>

        {/* Nutrient-by-nutrient comparison rows */}
        <div className="divide-y divide-[#F0F4EE] px-4 py-2 sm:px-6">
          {NUTRIENT_META.map((meta) => {
            const origVal = product.nutrition[meta.key];
            const altVal = alternative.nutrition[meta.key];
            const diff = Number((altVal - origVal).toFixed(1));
            const maxVal = Math.max(origVal, altVal, 1);

            const isImprovement =
              meta.direction === 'lower' ? diff < 0 : diff > 0;
            const isSame = diff === 0;

            return (
              <div
                key={meta.key}
                className="grid grid-cols-1 items-center gap-3 py-4 md:grid-cols-12 md:gap-5"
              >
                <div className="md:col-span-3">
                  <p className="text-sm font-medium text-[#142018]">{meta.label}</p>
                  <p className="text-xs text-[#6B7C70]">Unit: {meta.unit}</p>
                </div>

                {/* Visual bar comparison */}
                <div className="space-y-2 md:col-span-6">
                  <div className="flex items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#F1F3F0]">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: origVal / maxVal }}
                        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                        style={{ transformOrigin: '0% 50%' }}
                        className="h-full w-full rounded-full bg-[#C26D27]"
                      />
                    </div>
                    <span className="w-16 text-right font-mono text-xs text-[#4A5A4F] tabular-nums">
                      {origVal} {meta.unit}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#EBF2EB]">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: altVal / maxVal }}
                        transition={{ duration: 0.5, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                        style={{ transformOrigin: '0% 50%' }}
                        className="h-full w-full rounded-full bg-[#15803D]"
                      />
                    </div>
                    <span className="w-16 text-right font-mono text-xs font-semibold text-[#14532D] tabular-nums">
                      {altVal} {meta.unit}
                    </span>
                  </div>
                </div>

                {/* Difference summary */}
                <div className="flex items-center md:col-span-3 md:justify-end">
                  {isSame ? (
                    <span className="inline-flex items-center gap-1 font-mono text-xs text-[#6B7C70] tabular-nums">
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      No change
                    </span>
                  ) : (
                    <span
                      className={`inline-flex items-center gap-1 font-mono text-xs font-medium tabular-nums ${
                        isImprovement ? 'text-[#15803D]' : 'text-[#92400E]'
                      }`}
                    >
                      {diff < 0 ? (
                        <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {diff > 0 ? `+${diff}` : diff} {meta.unit}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary footer */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#EDF2EB] bg-[#F6F8F5] px-5 py-4 text-xs text-[#4A5A4F] sm:px-6">
          <div className="flex flex-wrap items-center gap-5">
            <span className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#C26D27]" aria-hidden="true" />
              Original packaged food
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#15803D]" aria-hidden="true" />
              Healthier alternative
            </span>
          </div>
          <span>Values reflect typical per-serving estimates.</span>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
