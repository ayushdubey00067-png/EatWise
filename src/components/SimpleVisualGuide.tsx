import { motion } from 'framer-motion';
import { Footprints, Droplets, Scale } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { NutritionFacts } from '../types/product';

interface SimpleVisualGuideProps {
  nutrition: NutritionFacts;
  servingSize: string;
  productName: string;
  category?: string;
}

/** Crisp custom spoon icon so elders & parents instantly read teaspoons of sugar or salt. */
function SpoonIcon({ filled, tone }: { filled: boolean; tone: 'sugar' | 'salt' | 'oil' }) {
  const fillClass = !filled
    ? 'text-[#D6E0D5]'
    : tone === 'sugar'
      ? 'text-[#D97706]'
      : tone === 'salt'
        ? 'text-[#475569]'
        : 'text-[#B45309]';

  return (
    <svg
      viewBox="0 0 24 24"
      className={`h-5 w-5 shrink-0 ${fillClass}`}
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={filled ? 1.4 : 1.7}
      aria-hidden="true"
    >
      <path d="M12 2.5c-2.6 0-4.5 2.4-4.5 5.2 0 2.3 1.2 4.1 3.1 4.8L10.3 20c0 1 .7 1.7 1.7 1.7s1.7-.7 1.7-1.7l-.3-7.5c1.9-.7 3.1-2.5 3.1-4.8 0-2.8-1.9-5.2-4.5-5.2Z" />
    </svg>
  );
}

function getContainerLabel(
  servingSize: string,
  category: string | undefined,
  lang: 'en' | 'hi'
): string {
  const lower = servingSize.toLowerCase();
  if (lower.includes('can')) return lang === 'hi' ? 'इस कैन' : 'this can';
  if (lower.includes('bottle')) return lang === 'hi' ? 'इस बोतल' : 'this bottle';
  if (lower.includes('pack') || lower.includes('pouch') || lower.includes('bag'))
    return lang === 'hi' ? 'इस पैकेट' : 'this pack';
  if (lower.includes('bar')) return lang === 'hi' ? 'इस चॉकलेट बार' : 'this bar';
  if (lower.includes('biscuit') || lower.includes('cookie'))
    return lang === 'hi' ? 'इतने बिस्किट' : 'these cookies';
  if (lower.includes('bowl')) return lang === 'hi' ? 'इस कटोरी' : 'this bowl';
  if (category === 'Beverages') return lang === 'hi' ? 'इस ड्रिंक' : 'this drink';
  return lang === 'hi' ? 'एक बार की मात्रा' : 'this serving';
}

function formatFractionHi(val: number): string {
  if (val < 0.2) return 'बहुत कम';
  if (val < 0.35) return 'लगभग एक चौथाई';
  if (val < 0.65) return 'लगभग आधा';
  if (val < 0.85) return 'लगभग तीन चौथाई';
  return `लगभग ${Math.round(val)}`;
}

function formatFractionEn(val: number): string {
  if (val < 0.2) return 'Very little';
  if (val < 0.35) return 'About ¼';
  if (val < 0.65) return 'About ½';
  if (val < 0.85) return 'About ¾';
  return `About ${Math.round(val)}`;
}

export default function SimpleVisualGuide({
  nutrition,
  servingSize,
  category,
}: SimpleVisualGuideProps) {
  const { language, isHindi, t } = useLanguage();

  // Simple everyday conversions (WHO/USDA standard kitchen estimates)
  const sugarSpoonsExact = nutrition.sugar / 4; // 4g sugar ≈ 1 level teaspoon
  const sugarSpoonsRounded = Math.round(sugarSpoonsExact);
  const sugarDisplayCount = Math.min(12, Math.max(0, sugarSpoonsRounded));

  const oilSpoonsExact = nutrition.totalFat / 4.5; // ~4.5g oil/fat ≈ 1 teaspoon
  const oilSpoonsRounded = Math.round(oilSpoonsExact);
  const oilDisplayCount = Math.min(8, Math.max(0, oilSpoonsRounded));

  const saltPctOfDay = Math.round((nutrition.sodium / 2000) * 100);
  const saltPinches = Math.max(0, Math.round(nutrition.sodium / 150)); // 1 pinch salt ≈ 150 mg sodium
  const walkMinutes = Math.max(5, Math.round(nutrition.calories / 5)); // brisk walk ~5 kcal/min

  const container = getContainerLabel(servingSize, category, language);

  const sugarHeadline = isHindi
    ? sugarSpoonsRounded <= 0
      ? `${container} में चीनी बहुत कम है`
      : `${container} में लगभग ${sugarSpoonsRounded} चम्मच चीनी है`
    : sugarSpoonsRounded <= 0
      ? `Almost no sugar in ${container}`
      : `About ${sugarSpoonsRounded} ${sugarSpoonsRounded === 1 ? 'teaspoon' : 'teaspoons'} of sugar in ${container}`;

  const sugarNote = isHindi
    ? sugarSpoonsRounded >= 6
      ? 'यह एक वयस्क के पूरे दिन की सीमित मात्रा के काफी करीब है।'
      : sugarSpoonsRounded >= 3
        ? 'मध्यम मात्रा है — दिन में बाकी मीठा कम रखें।'
        : 'मीठा कम है — रोज़ के लिए यह हिस्सा बेहतर है।'
    : sugarSpoonsRounded >= 6
      ? 'That is close to a full day’s added-sugar limit for most adults.'
      : sugarSpoonsRounded >= 3
        ? 'A moderate amount — try to keep other sweets light today.'
        : 'Low in sugar — much easier on daily blood sugar balance.';

  const saltHeadline = isHindi
    ? saltPinches <= 0
      ? `${container} में नमक न के बराबर है`
      : `पूरे दिन के नमक का लगभग ${saltPctOfDay}%`
    : saltPinches <= 0
      ? `Very low salt in ${container}`
      : `About ${saltPctOfDay}% of a whole day’s salt`;

  const saltSub = isHindi
    ? `${formatFractionHi(nutrition.sodium / 2300)} छोटा चम्मच नमक (~${saltPinches} चुटकी)`
    : `${formatFractionEn(nutrition.sodium / 2300)} teaspoon of salt (~${saltPinches} ${saltPinches === 1 ? 'pinch' : 'pinches'})`;

  const oilHeadline = isHindi
    ? oilSpoonsRounded <= 0
      ? `${container} में तेल या फैट नहीं है`
      : `लगभग ${oilSpoonsRounded} चम्मच तेल के बराबर`
    : oilSpoonsRounded <= 0
      ? `No added fat or oil in ${container}`
      : `Like about ${oilSpoonsRounded} ${oilSpoonsRounded === 1 ? 'teaspoon' : 'teaspoons'} of oil`;

  const walkHeadline = isHindi
    ? `लगभग ${walkMinutes} मिनट तेज़ चलना`
    : `About ${walkMinutes} min brisk walk`;

  const walkSub = isHindi
    ? `${nutrition.calories} कैलोरी खर्च करने के लिए (अनुमानित)`
    : `To use up ${nutrition.calories} calories (rough guide)`;

  return (
    <motion.section
      id="easy-visual-guide"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="relative overflow-hidden rounded-3xl border border-[#E5D7B2] bg-gradient-to-br from-[#FFFDF7] via-[#FCF7E8] to-[#F4F9F2] p-6 shadow-[0_22px_50px_-28px_rgba(120,76,12,0.22)] sm:p-8"
    >
      <div className="flex flex-col gap-3 border-b border-[#E7DEC3] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#9A6314]">
            {t('Easy Visual Guide for Family', 'परिवार के लिए आसान समझ')}
          </p>
          <h2 className="mt-1 font-display text-xl font-bold tracking-tight text-[#1A261E] sm:text-2xl">
            {t(
              'What Is Inside — In Everyday Kitchen Spoons',
              'अंदर क्या है — घर के चम्मच से समझें'
            )}
          </h2>
          <p className="mt-1 text-sm text-[#546257]">
            {t(
              'No heavy nutrition terms. Simple pictures so parents and elders can understand right away.',
              'कोई मुश्किल अंग्रेज़ी शब्द नहीं — माता-पिता और बुजुर्ग भी एक नज़र में समझ सकते हैं।'
            )}
          </p>
        </div>
      </div>

      {/* 4 Big Plain-Language Visual Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Card 1: Sugar Spoons */}
        <div className="rounded-2xl border border-[#EBD6AE] bg-white p-5 shadow-[0_10px_24px_-18px_rgba(180,83,9,0.25)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-[#9A5212]">
                {t('Sugar', 'चीनी (शुगर)')}
              </p>
              <p className="mt-1.5 text-lg font-bold leading-snug text-[#1E261F]">
                {sugarHeadline}
              </p>
            </div>
            <span className="shrink-0 rounded-xl bg-[#FEF3C7] px-3 py-1.5 text-sm font-bold text-[#9A5212] tabular-nums">
              {nutrition.sugar}g
            </span>
          </div>

          <div
            className="mt-4 flex flex-wrap items-center gap-1 rounded-xl bg-[#FFFBEB] p-3"
            aria-label={sugarHeadline}
          >
            {sugarSpoonsRounded === 0 ? (
              <span className="text-xs font-semibold text-[#15803D]">
                {t('Minimal sugar — less than half a teaspoon', 'बहुत कम चीनी — आधे चम्मच से भी कम')}
              </span>
            ) : (
              Array.from({ length: Math.max(sugarDisplayCount, 5) }).map((_, i) => (
                <SpoonIcon key={i} filled={i < sugarDisplayCount} tone="sugar" />
              ))
            )}
            {sugarSpoonsRounded > 12 && (
              <span className="ml-1 text-xs font-bold text-[#B45309]">
                +{sugarSpoonsRounded - 12}
              </span>
            )}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-[#5C665E]">
            {sugarNote}
          </p>
        </div>

        {/* Card 2: Salt / Sodium */}
        <div className="rounded-2xl border border-[#CBD5E1] bg-white p-5 shadow-[0_10px_24px_-18px_rgba(51,65,85,0.2)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-[#334155]">
                {t('Salt (Sodium)', 'नमक (सोडियम)')}
              </p>
              <p className="mt-1.5 text-lg font-bold leading-snug text-[#1E261F]">
                {saltHeadline}
              </p>
            </div>
            <span className="shrink-0 rounded-xl bg-[#F1F5F9] px-3 py-1.5 text-sm font-bold text-[#334155] tabular-nums">
              {nutrition.sodium} mg
            </span>
          </div>

          <div className="mt-4 rounded-xl bg-[#F8FAFC] p-3">
            <div className="flex items-center justify-between text-xs font-semibold text-[#475569]">
              <span className="inline-flex items-center gap-1.5">
                <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                {saltSub}
              </span>
              <span className="tabular-nums">{saltPctOfDay}%</span>
            </div>
            <div className="mt-2.5 h-3 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${Math.min(100, Math.max(4, saltPctOfDay))}%` }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className={`h-full rounded-full ${
                  saltPctOfDay >= 25
                    ? 'bg-[#DC2626]'
                    : saltPctOfDay >= 12
                      ? 'bg-[#D97706]'
                      : 'bg-[#16A34A]'
                }`}
              />
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-[#5C665E]">
            {saltPctOfDay >= 25
              ? t(
                  'Pretty salty — important to watch for blood pressure.',
                  'नमक काफी ज़्यादा है — ब्लड प्रेशर वाले लोग विशेष ध्यान दें।'
                )
              : t(
                  'Moderate or low salt compared to a whole day.',
                  'पूरे दिन की तुलना में नमक ठीक या कम है।'
                )}
          </p>
        </div>

        {/* Card 3: Oil / Fat */}
        <div className="rounded-2xl border border-[#E5D7B9] bg-white p-5 shadow-[0_10px_24px_-18px_rgba(146,64,14,0.2)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-[#92400E]">
                {t('Fat & Oil', 'तेल और फैट')}
              </p>
              <p className="mt-1.5 text-lg font-bold leading-snug text-[#1E261F]">
                {oilHeadline}
              </p>
            </div>
            <span className="shrink-0 rounded-xl bg-[#FEF3C7] px-3 py-1.5 text-sm font-bold text-[#92400E] tabular-nums">
              {nutrition.totalFat}g
            </span>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-1.5 rounded-xl bg-[#FFFDF5] p-3">
            {oilSpoonsRounded === 0 ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
                <Droplets className="h-4 w-4" aria-hidden="true" />
                {t('Zero oil in this item', 'इसमें तेल बिल्कुल नहीं है')}
              </span>
            ) : (
              Array.from({ length: Math.max(oilDisplayCount, 4) }).map((_, i) => (
                <SpoonIcon key={i} filled={i < oilDisplayCount} tone="oil" />
              ))
            )}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-[#5C665E]">
            {t(
              `1 level teaspoon of oil is about 4.5g of fat.`,
              `1 छोटा चम्मच तेल लगभग 4.5 ग्राम फैट के बराबर होता है।`
            )}
          </p>
        </div>

        {/* Card 4: Walking time to burn calories */}
        <div className="rounded-2xl border border-[#C6DFC6] bg-white p-5 shadow-[0_10px_24px_-18px_rgba(21,128,61,0.22)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-[#15803D]">
                {t('Energy Check', 'चलने से कैलोरी खर्च')}
              </p>
              <p className="mt-1.5 text-lg font-bold leading-snug text-[#1E261F]">
                {walkHeadline}
              </p>
            </div>
            <span className="shrink-0 rounded-xl bg-[#DCFCE7] px-3 py-1.5 text-sm font-bold text-[#14532D] tabular-nums">
              {nutrition.calories} kcal
            </span>
          </div>

          <div className="mt-4 flex items-center gap-3 rounded-xl bg-[#F0FDF4] p-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#15803D] text-white">
              <Footprints className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="text-xs font-medium leading-relaxed text-[#1E442A]">
              {walkSub}
            </p>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-[#5C665E]">
            {t(
              'Rough guide only — actual energy depends on age, weight, and pace.',
              'यह केवल एक आसान अंदाज़ा है — उम्र और चाल के हिसाब से थोड़ा अलग हो सकता है।'
            )}
          </p>
        </div>
      </div>

      <p className="mt-4 text-[11px] leading-relaxed text-[#677368]">
        {t(
          'Kitchen spoon rule used: 1 level teaspoon sugar = 4 g · 1 teaspoon oil ≈ 4.5 g fat · 1 teaspoon salt ≈ 2,300 mg sodium.',
          'सरल माप: 1 छोटा चम्मच चीनी = 4 ग्राम · 1 छोटा चम्मच तेल ≈ 4.5 ग्राम फैट · 1 छोटा चम्मच नमक ≈ 2,300 mg सोडियम।'
        )}
      </p>
    </motion.section>
  );
}
