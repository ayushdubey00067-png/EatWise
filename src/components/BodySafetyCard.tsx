import { motion } from 'framer-motion';
import { ShieldAlert, ShieldCheck, Shield, Clock, Lightbulb, Users } from 'lucide-react';
import type { BodySafety } from '../types/product';
import { useLanguage } from '../context/LanguageContext';
import { SAFETY_LEVEL_HI } from '../data/translations/productsHi';

interface BodySafetyCardProps {
  safety: BodySafety;
  localized?: {
    level?: string;
    summary?: string;
    recommendedFrequency?: string;
    whoShouldLimit?: string[];
    saferWayToEat?: string;
  };
}

export default function BodySafetyCard({ safety, localized }: BodySafetyCardProps) {
  const { isHindi, t } = useLanguage();
  const isLimit = safety.level === 'Limit Frequent Use';
  const isOccasional = safety.level === 'Occasional Treat';

  const Icon = isLimit ? ShieldAlert : isOccasional ? Shield : ShieldCheck;
  const badgeStyle = isLimit
    ? 'bg-gradient-to-r from-[#D97706] to-[#B45309] text-white shadow-[0_10px_22px_-10px_rgba(180,83,9,0.65)]'
    : isOccasional
      ? 'bg-gradient-to-r from-[#EAB308] to-[#CA8A04] text-[#142018] shadow-[0_10px_22px_-10px_rgba(202,138,4,0.6)]'
      : 'bg-gradient-to-r from-[#16A34A] to-[#14532D] text-white shadow-[0_10px_22px_-10px_rgba(21,128,61,0.6)]';

  const barGradient = isLimit
    ? 'from-[#F59E0B] via-[#D97706] to-[#B45309]'
    : isOccasional
      ? 'from-[#FACC15] via-[#EAB308] to-[#15803D]'
      : 'from-[#22C55E] via-[#16A34A] to-[#14532D]';

  const glowTint = isLimit
    ? 'bg-[#F59E0B]/18'
    : isOccasional
      ? 'bg-[#EAB308]/16'
      : 'bg-[#16A34A]/18';

  const pct = Math.max(4, Math.min(100, safety.ratingOutOf10 * 10));

  const levelLabel = isHindi
    ? localized?.level || SAFETY_LEVEL_HI[safety.level] || safety.level
    : safety.level;
  const summaryText = isHindi && localized?.summary ? localized.summary : safety.summary;
  const freqText =
    isHindi && localized?.recommendedFrequency
      ? localized.recommendedFrequency
      : safety.recommendedFrequency;
  const whoList =
    isHindi && localized?.whoShouldLimit?.length
      ? localized.whoShouldLimit
      : safety.whoShouldLimit;
  const saferText =
    isHindi && localized?.saferWayToEat ? localized.saferWayToEat : safety.saferWayToEat;

  return (
    <motion.section
      id="body-safety"
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="relative scroll-mt-24 overflow-hidden rounded-3xl border border-white/85 bg-white/82 p-6 shadow-[0_24px_56px_-26px_rgba(15,36,24,0.32)] backdrop-blur-xl sm:p-8"
    >
      {/* Glossy top sheen and ambient tone glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent"
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full blur-3xl ${glowTint}`}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-[#16A34A]/12 blur-3xl"
      />

      <div className="relative">
        <div className="flex flex-col gap-4 border-b border-[#DCE7DA]/90 pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight text-[#0F2418] sm:text-2xl">
              {t('How Safe Is This for Your Body?', 'यह शरीर के लिए कितना ठीक है?')}
            </h2>
            <p className="mt-1 text-sm text-[#4F6055]">
              {t(
                'Simple guide based on sugar, salt, oil, and fiber in one normal serving.',
                'एक बार खाने में मौजूद चीनी, नमक, तेल और फाइबर पर आधारित आसान गाइड।'
              )}
            </p>
          </div>

          <motion.div
            whileHover={{ scale: 1.03 }}
            className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 ${badgeStyle}`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap text-sm font-semibold">{levelLabel}</span>
          </motion.div>
        </div>

        {/* Glossy animated balance meter */}
        <div className="mt-6 rounded-2xl border border-[#DCE8D9] bg-gradient-to-br from-[#F3F8F2] to-[#E9F3E7]/85 p-5 shadow-inner">
          <div className="flex items-baseline justify-between gap-4">
            <p className="text-sm font-semibold text-[#0F2418]">
              {t('Everyday eating score', 'रोज़ खाने का स्कोर')}
            </p>
            <p className="font-display text-3xl font-bold text-[#0F2418] tabular-nums">
              {safety.ratingOutOf10.toFixed(1)}
              <span className="ml-1 text-sm font-medium text-[#5A6D60]">/ 10</span>
            </p>
          </div>

          <div className="relative mt-4 h-3.5 w-full overflow-hidden rounded-full bg-[#D8E4D5]/90 p-[2px] shadow-inner">
            <motion.div
              initial={{ width: '0%' }}
              whileInView={{ width: `${pct}%` }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className={`relative h-full overflow-hidden rounded-full bg-gradient-to-r ${barGradient} shadow-[0_2px_10px_rgba(21,128,61,0.3)]`}
            />
          </div>

          <div className="mt-2.5 flex items-center justify-between text-[11px] font-medium text-[#536559]">
            <span>{t('Eat rarely', 'बहुत कम खाएं')}</span>
            <span>{t('Once in a while', 'कभी-कभी ठीक')}</span>
            <span>{t('Okay daily', 'रोज़ के लिए ठीक')}</span>
          </div>
        </div>

        <p className="mt-6 max-w-3xl text-[15px] leading-relaxed text-[#38493E]">
          {summaryText}
        </p>

        {/* Elevated glossy advice tiles */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <motion.div
            whileHover={{ y: -4 }}
            transition={{ type: 'spring', stiffness: 360, damping: 26 }}
            className="rounded-2xl border border-[#DCE8D9] bg-gradient-to-br from-white to-[#F2F7F1] p-5 shadow-[0_12px_26px_-18px_rgba(15,36,24,0.22)]"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F2418] to-[#15803D] text-white shadow-sm">
                <Clock className="h-4 w-4" aria-hidden="true" />
              </span>
              <p className="text-xs font-bold uppercase tracking-wide text-[#0F2418]">
                {t('How often is okay', 'कितनी बार खाना ठीक')}
              </p>
            </div>
            <p className="mt-3 text-sm font-medium leading-relaxed text-[#38493E]">
              {freqText}
            </p>
          </motion.div>

          <motion.div
            whileHover={{ y: -4 }}
            transition={{ type: 'spring', stiffness: 360, damping: 26 }}
            className="rounded-2xl border border-[#ECDDC4] bg-gradient-to-br from-[#FFFBF4] to-[#FDF3E3] p-5 shadow-[0_12px_26px_-18px_rgba(180,83,9,0.22)]"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#D97706] to-[#B45309] text-white shadow-sm">
                <Users className="h-4 w-4" aria-hidden="true" />
              </span>
              <p className="text-xs font-bold uppercase tracking-wide text-[#7C2D12]">
                {t('Who should be careful', 'किन्हें ध्यान रखना चाहिए')}
              </p>
            </div>
            <ul className="mt-3 space-y-1.5 text-sm leading-snug text-[#5C3A16]">
              {whoList.map((group) => (
                <li key={group} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D97706]" />
                  <span>{group}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            whileHover={{ y: -4 }}
            transition={{ type: 'spring', stiffness: 360, damping: 26 }}
            className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0F2418] to-[#155E34] p-5 text-white shadow-[0_18px_36px_-18px_rgba(15,36,24,0.55)]"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-[#4ADE80]/20 blur-2xl"
            />
            <div className="relative flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#4ADE80]/20 text-[#86EFAC] backdrop-blur-sm">
                <Lightbulb className="h-4 w-4" aria-hidden="true" />
              </span>
              <p className="text-xs font-bold uppercase tracking-wide text-[#86EFAC]">
                {t('Better way to eat it', 'खाने का बेहतर तरीका')}
              </p>
            </div>
            <p className="relative mt-3 text-sm leading-relaxed text-[#E3F2E7]">
              {saferText}
            </p>
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
}
