import { motion } from 'framer-motion';
import type { NutritionFacts } from '../types/product';
import {
  NUTRIENT_META,
  getDailyPercent,
  getNutrientRating,
} from '../utils/nutrition';

interface NutritionCardProps {
  nutrition: NutritionFacts;
  servingSize: string;
}

export default function NutritionCard({ nutrition, servingSize }: NutritionCardProps) {
  return (
    <div className="rounded-2xl border border-[#DFE6DC] bg-white p-6 sm:p-8">
      <div className="flex flex-col gap-1 border-b border-[#EDF2EB] pb-5 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#142018]">
            Nutritional Information
          </h2>
          <p className="mt-1 text-sm text-[#6B7C70]">
            Per serving ({servingSize}) · % of 2,000 kcal daily reference
          </p>
        </div>
      </div>

      {/* Headline macro summary row */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Calories', value: nutrition.calories, unit: 'kcal' },
          { label: 'Sugar', value: nutrition.sugar, unit: 'g' },
          { label: 'Sodium', value: nutrition.sodium, unit: 'mg' },
          { label: 'Protein', value: nutrition.protein, unit: 'g' },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl bg-[#F6F8F5] px-4 py-3.5"
          >
            <p className="text-xs text-[#6B7C70]">{item.label}</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-[#142018] tabular-nums">
              {item.value}
              <span className="ml-1 text-xs font-normal text-[#6B7C70]">{item.unit}</span>
            </p>
          </div>
        ))}
      </div>

      {/* Animated daily reference progress bars */}
      <div className="mt-8 divide-y divide-[#F0F4EE]">
        {NUTRIENT_META.map((meta, idx) => {
          const val = nutrition[meta.key];
          const pct = getDailyPercent(meta.key, val);
          const barWidth = Math.min(pct, 100);
          const rating = getNutrientRating(meta.key, val);

          const barColor =
            rating.tone === 'high'
              ? 'bg-[#B45309]'
              : rating.tone === 'moderate'
                ? 'bg-[#CA8A04]'
                : 'bg-[#15803D]';

          const textColor =
            rating.tone === 'high'
              ? 'text-[#92400E]'
              : rating.tone === 'moderate'
                ? 'text-[#854D0E]'
                : 'text-[#166534]';

          return (
            <div key={meta.key} className="py-4 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-2.5">
                  <span className="text-sm font-medium text-[#142018]">{meta.label}</span>
                  <span className="text-xs text-[#6B7C70]">{meta.description}</span>
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <span className={`text-xs font-medium ${textColor}`}>
                    {rating.label}
                  </span>
                  <span className="font-mono font-medium text-[#142018] tabular-nums">
                    {val} {meta.unit}
                  </span>
                  <span className="w-10 text-right font-mono text-xs text-[#6B7C70] tabular-nums">
                    {pct}%
                  </span>
                </div>
              </div>

              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#EDF2EB]">
                <motion.div
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: barWidth / 100 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.65, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  style={{ transformOrigin: '0% 50%' }}
                  className={`h-full w-full rounded-full ${barColor}`}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
