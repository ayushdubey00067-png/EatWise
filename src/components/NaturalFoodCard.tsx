import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Leaf, Apple, CalendarCheck, Clock, ShieldAlert } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { resolveAssetUrl } from '../utils/assetUrl';
import type { NaturalFood } from '../types/naturalFood';

interface NaturalFoodCardProps {
  food: NaturalFood;
  index?: number;
}

const TIER_STYLES = {
  everyday: {
    labelEn: 'Everyday',
    labelHi: 'रोज़ लें',
    badge: 'bg-[#DCFCE7] text-[#14532D] border-[#86EFAC]',
    icon: CalendarCheck,
  },
  someday: {
    labelEn: 'Someday',
    labelHi: 'कभी-कभी',
    badge: 'bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]',
    icon: Clock,
  },
  never: {
    labelEn: 'Avoid / Never',
    labelHi: 'बचें',
    badge: 'bg-[#FFE4E6] text-[#9F1239] border-[#FDA4AF]',
    icon: ShieldAlert,
  },
};

export default function NaturalFoodCard({ food, index = 0 }: NaturalFoodCardProps) {
  const { isHindi, t } = useLanguage();
  const tierInfo = TIER_STYLES[food.defaultTier];
  const TierIcon = tierInfo.icon;
  const CatIcon = food.category === 'Vegetables' ? Leaf : Apple;

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.35, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-white/85 bg-white/90 shadow-[0_18px_40px_-24px_rgba(15,36,24,0.28)] backdrop-blur-sm transition-shadow duration-200 hover:border-[#86EFAC] hover:shadow-[0_24px_48px_-20px_rgba(21,128,61,0.3)]"
    >
      <Link to={`/natural/${food.id}`} className="relative block aspect-[4/3] overflow-hidden bg-[#F1F5EF]">
        <img
          src={resolveAssetUrl(food.image)}
          alt={isHindi ? food.nameHi : food.name}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <span
          className={`absolute left-3.5 top-3.5 inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold shadow-sm backdrop-blur-sm ${tierInfo.badge}`}
        >
          <TierIcon className="h-3 w-3" aria-hidden="true" />
          <span>{isHindi ? tierInfo.labelHi : tierInfo.labelEn}</span>
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#5B6E61]">
          <span className="inline-flex items-center gap-1 font-medium">
            <CatIcon className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
            <span>{food.category === 'Vegetables' ? t('Vegetable', 'सब्ज़ी') : t('Fruit', 'फल')}</span>
          </span>
          <span className="font-semibold text-[#15803D] tabular-nums">
            {food.quickNutrients.calories} kcal / 100g
          </span>
        </div>

        <h3 className="mt-2 font-display text-xl font-bold leading-snug text-[#0F2418]">
          <Link to={`/natural/${food.id}`} className="transition-colors hover:text-[#15803D]">
            {isHindi ? food.nameHi : food.name}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#4A5A4F]">
          {isHindi ? food.shortDescription.hi : food.shortDescription.en}
        </p>

        {/* Top 2 nutrients highlight */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          {food.keyNutrients.slice(0, 2).map((nut) => (
            <div key={nut.name.en} className="rounded-xl border border-[#E4EDE2] bg-[#F4F9F3] px-3 py-2">
              <p className="truncate text-[11px] font-medium text-[#4D6354]">
                {isHindi ? nut.name.hi : nut.name.en}
              </p>
              <p className="text-xs font-bold text-[#0F2418] tabular-nums">{nut.amount}</p>
            </div>
          ))}
        </div>

        {/* Top health support snippet */}
        <p className="mt-3 text-xs leading-relaxed text-[#3F5145]">
          <span className="font-semibold text-[#15803D]">{t('Helps with: ', 'मदद: ')}</span>
          {isHindi ? food.helpsWith[0].problem.hi : food.helpsWith[0].problem.en}
        </p>

        <div className="mt-auto pt-4">
          <Link
            to={`/natural/${food.id}`}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#14532D] px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-[#15803D]"
          >
            <span>{t('Nutrients & Health Guide', 'पोषण व सेहत गाइड')}</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
