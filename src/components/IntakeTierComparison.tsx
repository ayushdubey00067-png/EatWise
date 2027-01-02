import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CalendarCheck,
  Clock,
  ShieldAlert,
  ArrowRight,
  Layers,
  Leaf,
  Package,
  AlertTriangle,
  CheckCircle2,
  Scale,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { resolveAssetUrl } from '../utils/assetUrl';
import {
  buildUnifiedIntakeItems,
  HEALTH_CONDITION_OPTIONS,
} from '../utils/intakeGuidance';
import type { HealthConditionKey, IntakeTier, UnifiedIntakeItem } from '../types/naturalFood';

interface IntakeTierComparisonProps {
  defaultSource: 'packaged' | 'natural';
  sectionId?: string;
}

type ScopeMode = 'packaged' | 'natural' | 'combined';

const TIER_META: Record<
  IntakeTier,
  {
    en: string;
    hi: string;
    subEn: string;
    subHi: string;
    cardBg: string;
    headerBg: string;
    border: string;
    text: string;
    badge: string;
    icon: typeof CalendarCheck;
    focusLabelEn: string;
    focusLabelHi: string;
  }
> = {
  everyday: {
    en: 'Everyday',
    hi: 'रोज़ लें',
    subEn: 'Why to take daily & steady benefits',
    subHi: 'रोज़ क्यों लें और इसके फ़ायदे',
    cardBg: 'bg-gradient-to-b from-[#F0FDF4] to-[#E6F7EC]',
    headerBg: 'bg-[#15803D]',
    border: 'border-[#86EFAC]',
    text: 'text-[#14532D]',
    badge: 'bg-[#DCFCE7] text-[#14532D]',
    icon: CalendarCheck,
    focusLabelEn: 'Why to take',
    focusLabelHi: 'क्यों लें',
  },
  someday: {
    en: 'Someday',
    hi: 'कभी-कभी',
    subEn: 'How much per week & gentle balance',
    subHi: 'हफ्ते में कितना लें और कैसे संतुलित रखें',
    cardBg: 'bg-gradient-to-b from-[#FFFBEB] to-[#FEF3C7]/60',
    headerBg: 'bg-[#B45309]',
    border: 'border-[#FCD34D]',
    text: 'text-[#78350F]',
    badge: 'bg-[#FEF3C7] text-[#92400E]',
    icon: Clock,
    focusLabelEn: 'Weekly limit',
    focusLabelHi: 'हफ्ते में कितनी बार',
  },
  never: {
    en: 'Never / Avoid',
    hi: 'बचें / न लें',
    subEn: 'What issue happens if you take it',
    subHi: 'लेने पर क्या समस्या हो सकती है',
    cardBg: 'bg-gradient-to-b from-[#FFF1F2] to-[#FFE4E6]/75',
    headerBg: 'bg-[#BE123C]',
    border: 'border-[#FDA4AF]',
    text: 'text-[#881337]',
    badge: 'bg-[#FFE4E6] text-[#9F1239]',
    icon: ShieldAlert,
    focusLabelEn: 'Risk if taken',
    focusLabelHi: 'लेने पर जोखिम',
  },
};

function TierItemRow({
  item,
  tier,
  isHindi,
  index,
}: {
  item: UnifiedIntakeItem;
  tier: IntakeTier;
  isHindi: boolean;
  index: number;
}) {
  const { t } = useLanguage();

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.035, 0.28) }}
    >
      <Link
        to={item.linkTo}
        className="group block rounded-2xl border border-white/90 bg-white/95 p-3.5 shadow-[0_8px_22px_-16px_rgba(15,36,24,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-14px_rgba(15,36,24,0.35)]"
      >
        <div className="flex items-start gap-3">
          {item.image && (
            <img
              src={resolveAssetUrl(item.image)}
              alt={isHindi ? item.nameHi : item.name}
              referrerPolicy="no-referrer"
              className="h-14 w-14 shrink-0 rounded-xl object-cover bg-[#F1F5EF]"
            />
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  item.source === 'natural'
                    ? 'bg-[#DCFCE7] text-[#14532D]'
                    : 'bg-[#E5ECE6] text-[#33463A]'
                }`}
              >
                {item.source === 'natural' ? (
                  <Leaf className="h-2.5 w-2.5" aria-hidden="true" />
                ) : (
                  <Package className="h-2.5 w-2.5" aria-hidden="true" />
                )}
                <span>
                  {item.source === 'natural'
                    ? t('Natural', 'प्राकृतिक')
                    : t('Packaged', 'पैकेट')}
                </span>
              </span>
              <ArrowRight
                className="h-3.5 w-3.5 shrink-0 text-[#6B7C70] transition-transform group-hover:translate-x-0.5 group-hover:text-[#15803D]"
                aria-hidden="true"
              />
            </div>

            <h4 className="mt-1 truncate font-display text-sm font-bold text-[#0F2418]">
              {isHindi ? item.nameHi : item.name}
            </h4>
            <p className="text-[11px] font-medium text-[#5B6E61] tabular-nums">{item.metaLine}</p>
          </div>
        </div>

        <div className="mt-3 space-y-1.5 border-t border-[#EDF2EC] pt-2.5 text-xs leading-relaxed">
          {tier === 'everyday' && (
            <>
              <p className="flex items-start gap-1.5 text-[#14532D]">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#15803D]" aria-hidden="true" />
                <span>
                  <strong>{t('Why: ', 'क्यों: ')}</strong>
                  {item.whyToTake}
                </span>
              </p>
              <p className="text-[11px] font-semibold text-[#15803D]">
                {t('Daily: ', 'रोज़: ')}
                {item.howOften}
              </p>
            </>
          )}

          {tier === 'someday' && (
            <>
              <p className="flex items-center gap-1.5 font-semibold text-[#92400E]">
                <Clock className="h-3.5 w-3.5 shrink-0 text-[#B45309]" aria-hidden="true" />
                <span>{item.howOften}</span>
              </p>
              <p className="text-[#4D422C]">{item.whyToTake}</p>
              <p className="text-[11px] text-[#78350F]">
                <strong>{t('Note: ', 'ध्यान दें: ')}</strong>
                {item.riskIfTaken}
              </p>
            </>
          )}

          {tier === 'never' && (
            <>
              <p className="flex items-start gap-1.5 text-[#881337]">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#BE123C]" aria-hidden="true" />
                <span>
                  <strong>{t('Issue if taken: ', 'लेने पर जोखिम: ')}</strong>
                  {item.riskIfTaken}
                </span>
              </p>
              {item.saferSwap && (
                <p className="text-[11px] font-semibold text-[#15803D]">
                  {item.saferSwap}
                </p>
              )}
            </>
          )}
        </div>
      </Link>
    </motion.div>
  );
}

export default function IntakeTierComparison({
  defaultSource,
  sectionId = 'intake-comparison',
}: IntakeTierComparisonProps) {
  const { isHindi, t } = useLanguage();
  const [scope, setScope] = useState<ScopeMode>('combined');
  const [condition, setCondition] = useState<HealthConditionKey>('general');
  const [activeTierFocus, setActiveTierFocus] = useState<'all' | IntakeTier>('all');

  const items = useMemo(
    () => buildUnifiedIntakeItems(scope, condition, isHindi),
    [scope, condition, isHindi]
  );

  const grouped = useMemo(() => {
    return {
      everyday: items.filter((i) => i.tier === 'everyday'),
      someday: items.filter((i) => i.tier === 'someday'),
      never: items.filter((i) => i.tier === 'never'),
    };
  }, [items]);

  const activeConditionMeta =
    HEALTH_CONDITION_OPTIONS.find((c) => c.key === condition) ?? HEALTH_CONDITION_OPTIONS[0];

  const visibleTiers: IntakeTier[] =
    activeTierFocus === 'all' ? ['everyday', 'someday', 'never'] : [activeTierFocus];

  const scopeOptions: Array<{ key: ScopeMode; en: string; hi: string }> = [
    { key: 'combined', en: 'Combined (Both)', hi: 'दोनों साथ (कॉम्बो)' },
    {
      key: defaultSource,
      en: defaultSource === 'natural' ? 'Natural Only' : 'Packaged Only',
      hi: defaultSource === 'natural' ? 'सिर्फ़ प्राकृतिक' : 'सिर्फ़ पैकेट',
    },
    {
      key: defaultSource === 'natural' ? 'packaged' : 'natural',
      en: defaultSource === 'natural' ? 'Packaged / Handmade' : 'Natural (Veg & Fruit)',
      hi: defaultSource === 'natural' ? 'पैकेट / हैंडमेड' : 'फल व सब्ज़ियाँ',
    },
  ];

  return (
    <section
      id={sectionId}
      className="relative mt-14 scroll-mt-24 overflow-hidden rounded-[32px] border border-[#CFE2CC] bg-gradient-to-br from-[#0F2418] via-[#132E1E] to-[#0A1C12] p-6 text-white shadow-[0_28px_60px_-28px_rgba(10,28,18,0.65)] sm:p-8 lg:p-10"
    >
      {/* Subtle animated ambient glows */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.16, 0.3, 0.16], scale: [1, 1.08, 1] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#22C55E]/25 blur-3xl"
      />
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.12, 0.24, 0.12], scale: [1, 1.1, 1] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
        className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-[#FBBF24]/18 blur-3xl"
      />

      <div className="relative">
        {/* Section Header */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#86EFAC]">
              <Scale className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('Smart Intake Planner · Both Tabs Combined', 'स्मार्ट सेवन गाइड · दोनों टैब का कॉम्बो')}</span>
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
              {t('Everyday · Someday · Never', 'रोज़ लें · कभी-कभी · बचें')}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#D8E9DC] sm:text-base">
              {t(
                'Daily benefits, weekly limits, and what to skip — by health issue.',
                'स्वास्थ्य समस्या के हिसाब से रोज़, हफ्ते की सीमा और बचें गाइड।'
              )}
            </p>
          </div>

          {/* Scope switcher (Combined / Natural / Packaged) */}
          <div className="grid w-full grid-cols-3 items-stretch gap-1 rounded-2xl border border-white/15 bg-black/35 p-1 backdrop-blur-md sm:inline-flex sm:w-auto sm:items-center sm:bg-black/30">
            {scopeOptions.map((opt) => {
              const active = scope === opt.key;
              const shortLabel =
                opt.key === 'combined'
                  ? t('Both', 'दोनों')
                  : opt.key === 'natural'
                    ? t('Natural', 'प्राकृतिक')
                    : t('Packaged', 'पैकेट');
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setScope(opt.key)}
                  className={`relative flex items-center justify-center rounded-xl px-2 py-2.5 text-[11.5px] font-semibold transition-colors sm:px-3.5 sm:py-2 sm:text-xs ${
                    active ? 'text-[#0F2418]' : 'text-[#DCECE1] hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={`intake-scope-${sectionId}`}
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-[#86EFAC]"
                    />
                  )}
                  <span className="relative z-10 inline-flex flex-col items-center justify-center gap-1 whitespace-nowrap sm:flex-row sm:gap-1.5">
                    {opt.key === 'combined' && <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                    {opt.key === 'natural' && <Leaf className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                    {opt.key === 'packaged' && <Package className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                    <span className="leading-none sm:hidden">{shortLabel}</span>
                    <span className="hidden sm:inline">{t(opt.en, opt.hi)}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Health Problem Filter Pills */}
        <div className="mt-6">
          <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-[#9FC9A8]">
            {t('Filter by health problem', 'स्वास्थ्य समस्या चुनें')}
          </p>
          <div className="flex flex-wrap gap-2">
            {HEALTH_CONDITION_OPTIONS.map((opt) => {
              const active = condition === opt.key;
              return (
                <motion.button
                  key={opt.key}
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setCondition(opt.key)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? 'border-[#FCD34D] bg-[#FCD34D] text-[#0F2418] shadow-sm'
                      : 'border-white/20 bg-white/8 text-[#E4F0E7] hover:border-[#86EFAC]/60 hover:bg-white/15'
                  }`}
                >
                  {t(opt.en, opt.hi)}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Crisp 3-Tier Quick Comparison Summary Row (click any to focus!) */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {(['everyday', 'someday', 'never'] as IntakeTier[]).map((tier) => {
            const meta = TIER_META[tier];
            const Icon = meta.icon;
            const focused = activeTierFocus === tier;
            return (
              <motion.button
                key={tier}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveTierFocus(focused ? 'all' : tier)}
                className={`flex items-center justify-between rounded-2xl border p-4 text-left transition-all ${
                  focused
                    ? 'border-[#86EFAC] bg-white/18 ring-2 ring-[#86EFAC]/40'
                    : 'border-white/14 bg-white/8 hover:bg-white/14'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl text-white ${meta.headerBg}`}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-display text-base font-bold text-white">
                      {t(meta.en, meta.hi)}
                    </p>
                    <p className="text-[11px] text-[#CFE4D4]">
                      {t(meta.focusLabelEn, meta.focusLabelHi)}
                    </p>
                  </div>
                </div>
                <span className="font-display text-2xl font-bold text-[#FCD34D] tabular-nums">
                  {grouped[tier].length}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Active condition context banner */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#C6DFCB]">
          <span>
            {t('Showing guidance for: ', 'यह सलाह इस स्थिति के लिए है: ')}
            <strong className="font-semibold text-[#FCD34D]">
              {t(activeConditionMeta.en, activeConditionMeta.hi)}
            </strong>
          </span>
          {activeTierFocus !== 'all' && (
            <button
              type="button"
              onClick={() => setActiveTierFocus('all')}
              className="font-semibold text-[#86EFAC] underline underline-offset-4 hover:text-white"
            >
              {t('Show all 3 columns', 'तीनों कॉलम साथ देखें')}
            </button>
          )}
        </div>

        {/* Side-by-Side 3-Column Comparison Board */}
        <div
          className={`mt-4 grid grid-cols-1 gap-5 ${
            visibleTiers.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-1'
          }`}
        >
          <AnimatePresence mode="popLayout">
            {visibleTiers.map((tier) => {
              const meta = TIER_META[tier];
              const Icon = meta.icon;
              const list = grouped[tier];

              return (
                <motion.div
                  key={`${tier}-${condition}-${scope}`}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className={`flex flex-col rounded-3xl border ${meta.border} ${meta.cardBg} p-4 text-[#0F2418] sm:p-5`}
                >
                  <div className="flex items-start justify-between gap-3 border-b border-black/10 pb-3">
                    <div className="flex items-center gap-2.5">
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white ${meta.headerBg}`}>
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className={`font-display text-lg font-bold leading-tight ${meta.text}`}>
                          {t(meta.en, meta.hi)}
                        </h3>
                        <p className="text-[11px] text-[#3F5145]">
                          {t(meta.subEn, meta.subHi)}
                        </p>
                      </div>
                    </div>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums ${meta.badge}`}>
                      {list.length}
                    </span>
                  </div>

                  <div
                    className={`mt-4 grid gap-3 ${
                      visibleTiers.length === 1 ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'
                    } max-h-[540px] overflow-y-auto pr-1`}
                  >
                    {list.length === 0 ? (
                      <p className="rounded-2xl border border-dashed border-black/15 bg-white/60 px-4 py-8 text-center text-xs text-[#4A5A4F]">
                        {t(
                          'No items fall into this column for the selected filter.',
                          'इस फ़िल्टर के लिए इस श्रेणी में कोई आइटम नहीं है।'
                        )}
                      </p>
                    ) : (
                      list.map((item, idx) => (
                        <TierItemRow
                          key={item.id}
                          item={item}
                          tier={tier}
                          isHindi={isHindi}
                          index={idx}
                        />
                      ))
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        <p className="mt-5 text-center text-[11px] text-[#A8C9B0]">
          {t(
            'General nutrition comparison — not medical advice. Individual tolerances vary; always consult your doctor for chronic conditions.',
            'यह सामान्य पोषण जानकारी है — चिकित्सकीय सलाह नहीं। गंभीर बीमारी के लिए अपने डॉक्टर से सलाह लें।'
          )}
        </p>
      </div>
    </section>
  );
}
