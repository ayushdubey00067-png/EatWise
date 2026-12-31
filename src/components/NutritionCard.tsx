import { motion } from 'framer-motion';
import { BarChart3 } from 'lucide-react';
import type { NutritionFacts } from '../types/product';
import {
  NUTRIENT_META,
  getDailyPercent,
  getNutrientRating,
} from '../utils/nutrition';
import { useLanguage } from '../context/LanguageContext';
import { NUTRIENT_LABEL_HI, RATING_LABEL_HI } from '../data/translations/productsHi';

interface NutritionCardProps {
  nutrition: NutritionFacts;
  servingSize: string;
}

export default function NutritionCard({ nutrition, servingSize }: NutritionCardProps) {
  const { isHindi, t } = useLanguage();

  return (
    <motion.section
      id="nutrition"
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="relative scroll-mt-24 overflow-hidden rounded-3xl border border-white/85 bg-white/82 p-6 shadow-[0_24px_56px_-26px_rgba(15,36,24,0.3)] backdrop-blur-xl sm:p-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full bg-[#16A34A]/14 blur-3xl"
      />

      <div className="relative">
        <div className="flex items-start gap-3.5 border-b border-[#DCE7DA]/90 pb-5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F2418] to-[#15803D] text-white shadow-[0_12px_24px_-12px_rgba(15,36,24,0.55)]">
            <BarChart3 className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight text-[#0F2418] sm:text-2xl">
              {t('Nutrition Facts', 'पोषण जानकारी')}
            </h2>
            <p className="mt-1 text-sm text-[#4F6055]">
              {t(
                `Per serving (${servingSize}) · % of a normal adult day`,
                `एक बार की मात्रा (${servingSize}) · पूरे दिन की तुलना में %`
              )}
            </p>
          </div>
        </div>

        {/* Rich dark emerald glossy macro summary cards */}
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: t('Calories', 'कैलोरी'), value: nutrition.calories, unit: 'kcal', accent: 'text-[#FCD34D]' },
            { label: t('Sugar', 'चीनी'), value: nutrition.sugar, unit: 'g', accent: 'text-[#FDBA74]' },
            { label: t('Salt (Sodium)', 'नमक (सोडियम)'), value: nutrition.sodium, unit: 'mg', accent: 'text-[#FDE68A]' },
            { label: t('Protein', 'प्रोटीन'), value: nutrition.protein, unit: 'g', accent: 'text-[#86EFAC]' },
          ].map((item, idx) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0F2418] to-[#183B28] px-5 py-4 text-white shadow-[0_16px_32px_-18px_rgba(15,36,24,0.65)]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
              />
              <p className="text-xs font-medium text-[#B8D4C0]">{item.label}</p>
              <p className={`mt-1.5 font-display text-2xl font-bold tabular-nums sm:text-3xl ${item.accent}`}>
                {item.value}
                <span className="ml-1 text-xs font-medium text-[#CFE0D4]">{item.unit}</span>
              </p>
            </motion.div>
          ))}
        </div>

        {/* Glossy animated daily reference progress bars */}
        <div className="mt-8 space-y-4">
          {NUTRIENT_META.map((meta, idx) => {
            const val = nutrition[meta.key];
            const pct = getDailyPercent(meta.key, val);
            const barWidth = Math.min(pct, 100);
            const rating = getNutrientRating(meta.key, val);
            const hiMeta = NUTRIENT_LABEL_HI[meta.key];

            const barGradient =
              rating.tone === 'high'
                ? 'from-[#F59E0B] to-[#B45309]'
                : rating.tone === 'moderate'
                  ? 'from-[#FACC15] to-[#CA8A04]'
                  : 'from-[#22C55E] to-[#15803D]';

            const textColor =
              rating.tone === 'high'
                ? 'text-[#9A5212]'
                : rating.tone === 'moderate'
                  ? 'text-[#854D0E]'
                  : 'text-[#15803D]';

            return (
              <motion.div
                key={meta.key}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.3, delay: idx * 0.04 }}
                className="rounded-2xl border border-[#DCE8D9]/80 bg-gradient-to-r from-[#F6FAF5] to-white px-4 py-3.5 transition-colors hover:border-[#86EFAC]"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <span className="text-sm font-semibold text-[#0F2418]">
                      {isHindi && hiMeta ? hiMeta.label : meta.label}
                    </span>
                    <span className="text-xs text-[#5A6D60]">
                      {isHindi && hiMeta ? hiMeta.description : meta.description}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <span className={`text-xs font-semibold ${textColor}`}>
                      {isHindi ? RATING_LABEL_HI[rating.label] || rating.label : rating.label}
                    </span>
                    <span className="font-semibold text-[#0F2418] tabular-nums">
                      {val} {meta.unit}
                    </span>
                    <span className="w-10 text-right text-xs font-medium text-[#5A6D60] tabular-nums">
                      {pct}%
                    </span>
                  </div>
                </div>

                <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#DCE8D9]/85 p-[1.5px]">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: barWidth / 100 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.7, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                    style={{ transformOrigin: '0% 50%' }}
                    className={`h-full w-full rounded-full bg-gradient-to-r ${barGradient}`}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}
