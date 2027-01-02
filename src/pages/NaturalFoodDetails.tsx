import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CalendarCheck,
  Clock,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Leaf,
  Apple,
  HeartPulse,
  BarChart3,
} from 'lucide-react';
import { NATURAL_FOODS } from '../data/naturalFoods';
import { HEALTH_CONDITION_OPTIONS } from '../utils/intakeGuidance';
import IntakeTierComparison from '../components/IntakeTierComparison';
import { useLanguage } from '../context/LanguageContext';
import { resolveAssetUrl } from '../utils/assetUrl';
import type { IntakeTier } from '../types/naturalFood';

const TIER_UI: Record<
  IntakeTier,
  {
    en: string;
    hi: string;
    pill: string;
    icon: typeof CalendarCheck;
    cardBorder: string;
    cardBg: string;
  }
> = {
  everyday: {
    en: 'Everyday',
    hi: 'रोज़ लें',
    pill: 'bg-[#DCFCE7] text-[#14532D] border-[#86EFAC]',
    icon: CalendarCheck,
    cardBorder: 'border-[#BBF7D0]',
    cardBg: 'bg-[#F0FDF4]/85',
  },
  someday: {
    en: 'Someday',
    hi: 'कभी-कभी',
    pill: 'bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]',
    icon: Clock,
    cardBorder: 'border-[#FDE68A]',
    cardBg: 'bg-[#FFFBEB]/85',
  },
  never: {
    en: 'Never / Avoid',
    hi: 'बचें / न लें',
    pill: 'bg-[#FFE4E6] text-[#9F1239] border-[#FDA4AF]',
    icon: ShieldAlert,
    cardBorder: 'border-[#FECDD3]',
    cardBg: 'bg-[#FFF1F2]/85',
  },
};

export default function NaturalFoodDetails() {
  const { id } = useParams<{ id: string }>();
  const { isHindi, t } = useLanguage();
  const food = NATURAL_FOODS.find((item) => item.id === id);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  if (!food) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-bold text-[#142018]">
          {t('Natural food not found', 'यह प्राकृतिक आहार नहीं मिला')}
        </h1>
        <Link
          to="/explore?source=natural"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#15803D] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#14532D]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t('Back to Natural Foods', 'फल व सब्ज़ियों पर वापस')}</span>
        </Link>
      </div>
    );
  }

  const defaultUi = TIER_UI[food.defaultTier];
  const DefaultIcon = defaultUi.icon;
  const CatIcon = food.category === 'Vegetables' ? Leaf : Apple;
  const conditionEntries = HEALTH_CONDITION_OPTIONS.filter(
    (c): c is { key: Exclude<typeof c.key, 'general'>; en: string; hi: string } =>
      c.key !== 'general' && Boolean(food.conditionGuide[c.key])
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      {/* Signature Dark Botanical Hero matching ProductDetails */}
      <section className="relative overflow-hidden bg-[#0A1C12] text-white">
        <motion.div
          aria-hidden="true"
          animate={{ opacity: [0.2, 0.35, 0.2], scale: [1, 1.08, 1] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#16A34A]/35 blur-3xl"
        />
        <motion.div
          aria-hidden="true"
          animate={{ opacity: [0.14, 0.26, 0.14], scale: [1, 1.1, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          className="pointer-events-none absolute -bottom-24 right-10 h-72 w-72 rounded-full bg-[#FBBF24]/20 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-5 py-10 sm:px-6 lg:px-10 lg:py-14">
          <Link
            to="/explore?source=natural"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#86EFAC] transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t('Back to Natural Foods', 'फल व सब्ज़ियों पर वापस')}</span>
          </Link>

          <div className="mt-6 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-[#D1FAE5]">
                  <CatIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{food.category === 'Vegetables' ? t('Natural Vegetable', 'ताज़ी सब्ज़ी') : t('Natural Fruit', 'ताज़ा फल')}</span>
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${defaultUi.pill}`}
                >
                  <DefaultIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isHindi ? defaultUi.hi : defaultUi.en}</span>
                </span>
              </div>

              <h1 className="mt-4 font-serif text-3xl font-bold tracking-[-0.025em] text-white sm:text-5xl">
                {isHindi ? food.nameHi : food.name}
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#E2EFE6] sm:text-base">
                {isHindi ? food.shortDescription.hi : food.shortDescription.en}
              </p>

              {/* Quick macro strip */}
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: t('Calories', 'कैलोरी'), value: `${food.quickNutrients.calories} kcal` },
                  { label: t('Fiber', 'फाइबर'), value: `${food.quickNutrients.fiber} g` },
                  { label: t('Sugar', 'प्राकृतिक शुगर'), value: `${food.quickNutrients.sugar} g` },
                  { label: t('Potassium', 'पोटैशियम'), value: `${food.quickNutrients.potassium} mg` },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-white/15 bg-black/30 px-3.5 py-3 backdrop-blur-md"
                  >
                    <p className="text-[11px] font-medium text-[#B7DFC0]">{stat.label}</p>
                    <p className="mt-0.5 font-display text-lg font-bold text-[#FCD34D] tabular-nums">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              <p className="mt-4 text-xs text-[#C8DFCC]">
                <strong className="font-semibold text-[#86EFAC]">
                  {t('Recommended serving: ', 'सुझाई गई मात्रा: ')}
                </strong>
                {isHindi ? food.defaultHowOften.hi : food.defaultHowOften.en} ·{' '}
                {isHindi ? food.servingSize.hi : food.servingSize.en}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5"
            >
              <div className="overflow-hidden rounded-3xl border border-white/20 bg-white/10 p-2 shadow-[0_24px_56px_-20px_rgba(0,0,0,0.65)] backdrop-blur-md">
                <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-[#F4F6F3]">
                  <img
                    src={resolveAssetUrl(food.image)}
                    alt={isHindi ? food.nameHi : food.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Main Content Band matching ProductDetails sage canvas */}
      <div className="bg-gradient-to-b from-[#EBF3E9] via-[#F2F7F0] to-[#E9F2E7] py-12 lg:py-16">
        <div className="mx-auto max-w-7xl space-y-8 px-5 sm:px-6 lg:px-10">
          {/* Why to take vs Caution */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              className="rounded-3xl border border-[#BBF7D0] bg-gradient-to-br from-[#F0FDF4] to-white p-6 shadow-sm sm:p-7"
            >
              <div className="flex items-center gap-2.5 text-[#14532D]">
                <CheckCircle2 className="h-5 w-5 text-[#15803D]" aria-hidden="true" />
                <h2 className="font-display text-xl font-bold">
                  {t('Why to Take It', 'इसे क्यों लेना चाहिए')}
                </h2>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#2C4233]">
                {isHindi ? food.whyToTake.hi : food.whyToTake.en}
              </p>
              <ul className="mt-4 space-y-2 text-sm text-[#1F3A28]">
                {food.whoShouldTake.map((item) => (
                  <li key={item.en} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" aria-hidden="true" />
                    <span>{isHindi ? item.hi : item.en}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: 0.06 }}
              className="rounded-3xl border border-[#FDE68A] bg-gradient-to-br from-[#FFFBEB] to-white p-6 shadow-sm sm:p-7"
            >
              <div className="flex items-center gap-2.5 text-[#92400E]">
                <AlertTriangle className="h-5 w-5 text-[#B45309]" aria-hidden="true" />
                <h2 className="font-display text-xl font-bold">
                  {t('Who Should Be Careful / Limit', 'किसे सावधानी रखनी चाहिए')}
                </h2>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#5C441A]">
                {isHindi ? food.cautionIfOverdone.hi : food.cautionIfOverdone.en}
              </p>
              <ul className="mt-4 space-y-2 text-sm text-[#5C441A]">
                {food.whoShouldBeCareful.map((item) => (
                  <li key={item.en} className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" aria-hidden="true" />
                    <span>{isHindi ? item.hi : item.en}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>

          {/* Key Nutrients Grid */}
          <section className="rounded-3xl border border-white/85 bg-white/90 p-6 shadow-[0_20px_48px_-24px_rgba(15,36,24,0.22)] backdrop-blur-sm sm:p-8">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#14532D] text-white">
                <BarChart3 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-2xl font-bold text-[#0F2418]">
                  {t('Key Nutrients (per 100 g)', 'मुख्य पोषक तत्व (प्रति 100 ग्राम)')}
                </h2>
                <p className="text-xs text-[#5B6E61]">
                  {t('Natural vitamins, minerals & fiber packed inside', 'प्राकृतिक विटामिन, मिनरल और फाइबर')}
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {food.keyNutrients.map((nut) => (
                <div
                  key={nut.name.en}
                  className={`rounded-2xl border p-4 ${
                    nut.highlight
                      ? 'border-[#86EFAC] bg-[#F0FDF4]'
                      : 'border-[#E2EBE0] bg-[#FAFBF9]'
                  }`}
                >
                  <p className="text-xs font-semibold text-[#15803D]">{nut.dailyValue}</p>
                  <p className="mt-1 font-display text-2xl font-bold text-[#0F2418] tabular-nums">
                    {nut.amount}
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-[#142018]">
                    {isHindi ? nut.name.hi : nut.name.en}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4A5A4F]">
                    {isHindi ? nut.role.hi : nut.role.en}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Health Problems It Helps Support */}
          <section className="rounded-3xl border border-white/85 bg-white/90 p-6 shadow-[0_20px_48px_-24px_rgba(15,36,24,0.22)] backdrop-blur-sm sm:p-8">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F766E] text-white">
                <HeartPulse className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-2xl font-bold text-[#0F2418]">
                  {t('Health Problems It Helps Support', 'किन स्वास्थ्य समस्याओं में मददगार')}
                </h2>
                <p className="text-xs text-[#5B6E61]">
                  {t('Evidence-aware everyday benefits (not a cure or medicine)', 'सामान्य आहार सहायता — दवा का विकल्प नहीं')}
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {food.helpsWith.map((item) => (
                <div
                  key={item.problem.en}
                  className="rounded-2xl border border-[#DCE8DA] bg-[#F5FAF4] p-5"
                >
                  <h3 className="font-display text-base font-bold text-[#14532D]">
                    {isHindi ? item.problem.hi : item.problem.en}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#3F5145]">
                    {isHindi ? item.explanation.hi : item.explanation.en}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Condition-by-Condition Intake Guide */}
          <section className="rounded-3xl border border-white/85 bg-white/90 p-6 shadow-[0_20px_48px_-24px_rgba(15,36,24,0.22)] backdrop-blur-sm sm:p-8">
            <h2 className="font-display text-2xl font-bold text-[#0F2418]">
              {t(
                `Should You Eat ${food.name}? (By Health Issue)`,
                `क्या आपको ${food.nameHi} खाना चाहिए? (बीमारी अनुसार)`
              )}
            </h2>
            <p className="mt-1 text-sm text-[#4A5A4F]">
              {t(
                'Clear Everyday, Someday (weekly limit), or Never / Avoid verdict for each health condition.',
                'हर स्वास्थ्य समस्या के लिए स्पष्ट सलाह — रोज़ लें, कभी-कभी (हफ्ते की सीमा), या बचें।'
              )}
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              {conditionEntries.map((cond) => {
                const entry = food.conditionGuide[cond.key]!;
                const ui = TIER_UI[entry.tier];
                const Icon = ui.icon;
                return (
                  <motion.div
                    key={cond.key}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    className={`rounded-2xl border p-4 ${ui.cardBorder} ${ui.cardBg}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-[#0F2418]">
                        {isHindi ? cond.hi : cond.en}
                      </h3>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${ui.pill}`}
                      >
                        <Icon className="h-3 w-3" aria-hidden="true" />
                        <span>{isHindi ? ui.hi : ui.en}</span>
                      </span>
                    </div>
                    <p className="mt-2 text-xs font-semibold text-[#142018]">
                      {t('Frequency: ', 'मात्रा / समय: ')}
                      {isHindi ? entry.howOften.hi : entry.howOften.en}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#3F5145]">
                      {isHindi ? entry.reason.hi : entry.reason.en}
                    </p>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-[#5B4938]">
                      <strong>{t('Watch out: ', 'ध्यान दें: ')}</strong>
                      {isHindi ? entry.riskIfTaken.hi : entry.riskIfTaken.en}
                    </p>
                  </motion.div>
                );
              })}
            </div>

            <p className="mt-5 text-xs text-[#6B7C70]">
              {t('This is not medical advice.', 'यह चिकित्सकीय सलाह नहीं है।')}
            </p>
          </section>

          {/* Combined Everyday / Someday / Never Comparison */}
          <IntakeTierComparison defaultSource="natural" sectionId="natural-detail-comparison" />
        </div>
      </div>
    </motion.div>
  );
}
