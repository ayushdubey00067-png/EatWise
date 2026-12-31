import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Loader2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { AlternativeItem, NutritionFacts } from '../types/product';
import { AlternativeArtwork } from './ProductArtwork';

interface AlternativeCardProps {
  productId: string;
  alternative: AlternativeItem;
  originalNutrition: NutritionFacts;
  selected?: boolean;
  imageLoading?: boolean;
  onSelect?: () => void;
  index?: number;
}

export default function AlternativeCard({
  productId,
  alternative,
  originalNutrition,
  selected = false,
  imageLoading = false,
  onSelect,
  index = 0,
}: AlternativeCardProps) {
  const { t } = useLanguage();
  const calDiff = alternative.nutrition.calories - originalNutrition.calories;
  const sugarDiff = Number((alternative.nutrition.sugar - originalNutrition.sugar).toFixed(1));
  const sodiumDiff = alternative.nutrition.sodium - originalNutrition.sodium;

  const metricHighlight =
    Math.abs(sugarDiff) >= 6
      ? { label: 'Sugar', delta: sugarDiff, unit: 'g' }
      : Math.abs(sodiumDiff) >= 100
        ? { label: 'Sodium', delta: sodiumDiff, unit: 'mg' }
        : { label: 'Calories', delta: calDiff, unit: 'kcal' };

  const compareUrl = `/compare/${productId}/${alternative.id}`;

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.4, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
      onClick={() => onSelect?.()}
      className={`flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-22px_rgba(20,40,26,0.22)] ${
        selected ? 'border-[#15803D] ring-1 ring-[#15803D]/30' : 'border-[#DFE6DC] hover:border-[#B9CCB8]'
      }`}
    >
      <Link to={compareUrl} className="relative block aspect-[4/3] overflow-hidden bg-[#F4F6F3]">
        {imageLoading && !alternative.image ? (
          <div className="flex h-full w-full animate-pulse flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#E7EFE5] via-[#EFF5EC] to-[#E2ECDF] text-[#15803D]">
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            <span className="text-xs font-medium">
              {t('Generating photo…', 'फ़ोटो बन रही है…')}
            </span>
          </div>
        ) : (
          <AlternativeArtwork
            type={alternative.artworkType}
            image={alternative.image}
            alt={alternative.name}
          />
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#6B7C70]">
          <span>{alternative.category} · {alternative.servingSize}</span>
          <span className="shrink-0 font-medium text-[#15803D] tabular-nums">
            {alternative.nutrition.calories} kcal
          </span>
        </div>

        <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-[#142018]">
          <Link to={compareUrl} className="transition-colors hover:text-[#15803D]">
            {alternative.name}
          </Link>
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-[#4A5A4F]">
          {alternative.shortDescription}
        </p>

        {/* Key nutritional delta strip */}
        <div className="mt-4 flex items-center justify-between rounded-lg bg-[#F6F8F5] px-3.5 py-2.5 text-xs">
          <span className="text-[#4A5A4F]">{metricHighlight.label} change</span>
          <span className="font-semibold text-[#15803D] tabular-nums">
            {metricHighlight.delta > 0 ? `+${metricHighlight.delta}` : metricHighlight.delta} {metricHighlight.unit}
          </span>
        </div>

        <ul className="mt-4 space-y-2 text-xs leading-relaxed text-[#4A5A4F]">
          {alternative.whyBetter.map((reason) => (
            <li key={reason} className="flex items-start gap-2">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#15803D]" aria-hidden="true" />
              <span>{reason}</span>
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-5">
          {alternative.recipe && (
            <p className="mb-2.5 text-xs text-[#6B7C70]">
              Recipe included · {alternative.recipe.prepTime} prep
              {!/^0\s*(min|mins|minute|minutes|मिनट)/i.test(alternative.recipe.cookTime.trim())
                ? ` · ${alternative.recipe.cookTime} cook`
                : ' · No cooking'}
            </p>
          )}
          <Link
            to={compareUrl}
            className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#14532D] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#15803D]"
          >
            <span>Compare &amp; Recipe</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
