import { motion } from 'framer-motion';
import {
  ShieldAlert,
  Shield,
  ShieldCheck,
  HelpCircle,
  MinusCircle,
  Lock,
  Info,
  Users,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { LabelMetricsForProfile } from '../types/healthProfile';
import type { MemberEvaluation, MemberVerdictStatus } from '../types/familyProfiles';

interface ForYouCardProps {
  evaluations: MemberEvaluation[];
  scan: LabelMetricsForProfile;
}

const STATUS_STYLE: Record<
  MemberVerdictStatus,
  {
    text: string;
    hi: string;
    card: string;
    pill: string;
    avatar: string;
    heading: string;
    body: string;
    Icon: typeof ShieldAlert;
  }
> = {
  avoid: {
    text: 'Avoid',
    hi: 'बचें',
    card: 'border-[#E5B3AC] bg-gradient-to-br from-[#F9DFDA]/92 via-[#FCEAE5]/88 to-[#F7E8D8]/82',
    pill: 'bg-gradient-to-r from-[#DC2626] to-[#B91C1C] text-white shadow-[0_6px_16px_-6px_rgba(185,28,28,0.5)]',
    avatar: 'bg-gradient-to-br from-[#DC2626] to-[#991B1B] text-white',
    heading: 'text-[#3A1512]',
    body: 'text-[#552D28]',
    Icon: ShieldAlert,
  },
  occasionally: {
    text: 'Occasionally',
    hi: 'कभी-कभार',
    card: 'border-[#E4C98B] bg-gradient-to-br from-[#FBF0D3]/92 via-[#FDF5E0]/88 to-[#ECF4E6]/82',
    pill: 'bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-white shadow-[0_6px_16px_-6px_rgba(217,119,6,0.5)]',
    avatar: 'bg-gradient-to-br from-[#F59E0B] to-[#B45309] text-white',
    heading: 'text-[#3A2708]',
    body: 'text-[#574018]',
    Icon: Shield,
  },
  'no-concern': {
    text: 'No concern found',
    hi: 'कोई चिंता नहीं मिली',
    card: 'border-[#A7D3B1] bg-gradient-to-br from-[#D7EEDF]/92 via-[#E5F4E8]/88 to-[#F1F0DF]/82',
    pill: 'bg-gradient-to-r from-[#16A34A] to-[#15803D] text-white shadow-[0_6px_16px_-6px_rgba(21,128,61,0.5)]',
    avatar: 'bg-gradient-to-br from-[#16A34A] to-[#14532D] text-white',
    heading: 'text-[#102919]',
    body: 'text-[#2D4B37]',
    Icon: ShieldCheck,
  },
  'cannot-judge': {
    text: 'Cannot judge',
    hi: 'अंदाज़ा नहीं',
    card: 'border-[#B8CCD4] bg-gradient-to-br from-[#DCE8EC]/92 via-[#E8F1F4]/88 to-[#EDF1E8]/82',
    pill: 'bg-gradient-to-r from-[#334155] to-[#1E293B] text-white shadow-[0_6px_16px_-6px_rgba(30,41,59,0.45)]',
    avatar: 'bg-gradient-to-br from-[#475569] to-[#1E293B] text-white',
    heading: 'text-[#172830]',
    body: 'text-[#364A54]',
    Icon: HelpCircle,
  },
  'no-checks': {
    text: 'No checks selected',
    hi: 'कोई जांच नहीं चुनी गई',
    card: 'border-[#C9D2C8] bg-gradient-to-br from-[#EDF1EC]/92 via-[#F5F7F4]/88 to-[#F1EDE2]/82',
    pill: 'bg-[#E2E8E2] text-[#3B4C40] border border-[#BDC9BC]',
    avatar: 'bg-[#CBD6CB] text-[#283B2E]',
    heading: 'text-[#1F3025]',
    body: 'text-[#4B5D51]',
    Icon: MinusCircle,
  },
};

export default function ForYouCard({ evaluations, scan }: ForYouCardProps) {
  const { isHindi, t } = useLanguage();

  if (evaluations.length === 0) return null;

  const unit =
    scan.productKind === 'drink'
      ? isHindi
        ? '100 मि.ली.'
        : '100 ml'
      : scan.productKind === 'food'
        ? isHindi
          ? '100 ग्रा.'
          : '100 g'
        : isHindi
          ? '100 ग्रा./मि.ली.'
          : '100 g/ml';

  const typeLabel =
    scan.productKind === 'food'
      ? t('Food', 'खाद्य पदार्थ')
      : scan.productKind === 'drink'
        ? t('Drink', 'पेय पदार्थ')
        : t('Not readable', 'पढ़ा नहीं गया');

  const cleanedMayContain = scan.mayContain
    ? scan.mayContain.replace(/^may\s+contain\s*:?\s*/i, '').trim()
    : '';

  return (
    <motion.section
      aria-label={t('For You family check', 'आपके और परिवार के लिए जांच')}
      initial={{ opacity: 0, y: 18, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="relative overflow-hidden rounded-3xl border border-[#BBD4BC] bg-gradient-to-br from-[#DCECE1] via-[#E8F1E7] to-[#F3ECD9] p-6 text-[#13261A] shadow-[0_24px_56px_-26px_rgba(20,50,32,0.24)] backdrop-blur-xl sm:p-8"
    >
      {/* Ambient glows */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.3, 0.5, 0.3], scale: [1, 1.07, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#34D399]/24 blur-3xl"
      />
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.22, 0.38, 0.22], scale: [1, 1.08, 1] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        className="pointer-events-none absolute -bottom-20 left-10 h-56 w-56 rounded-full bg-[#FBBF24]/22 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/90 to-transparent"
      />

      <div className="relative">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#B7D1B9]/70 pb-5">
          <div className="flex items-start gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#16A34A] to-[#14532D] text-white shadow-[0_10px_22px_-10px_rgba(21,128,61,0.55)]">
              <Users className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#157239]">
                {t('For You · Family Check', 'आपके लिए · फ़ैमिली जांच')}
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#102919]">
                {t(
                  `Results for ${evaluations.length} ${evaluations.length === 1 ? 'member' : 'members'}`,
                  `${evaluations.length} ${evaluations.length === 1 ? 'सदस्य' : 'सदस्यों'} के नतीजे`
                )}
              </h2>
              <p className="mt-1 text-xs font-medium text-[#35553E] sm:text-sm">
                {t(
                  'Calculated locally with fixed rules from your saved browser profiles.',
                  'आपकी ब्राउज़र प्रोफ़ाइल और तय नियमों के आधार पर लोकल रूप से जांचा गया।'
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Sugar & Sodium Snapshot + Mandatory Packet Match Note */}
        <div className="mt-5 rounded-2xl border border-[#C1D6C3] bg-white/60 p-4 backdrop-blur-sm">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full border border-[#B2CCB4] bg-white/80 px-3 py-1 font-semibold text-[#183823] tabular-nums">
              {t('Sugar:', 'चीनी:')}{' '}
              {scan.sugarPer100 !== null && scan.sugarPer100 !== undefined
                ? `${scan.sugarPer100} g/${unit}`
                : t('Not readable', 'पढ़ा नहीं गया')}
            </span>
            <span className="rounded-full border border-[#B2CCB4] bg-white/80 px-3 py-1 font-semibold text-[#183823] tabular-nums">
              {t('Sodium:', 'सोडियम:')}{' '}
              {scan.sodiumPer100 !== null && scan.sodiumPer100 !== undefined
                ? `${scan.sodiumPer100} mg/${unit}`
                : t('Not readable', 'पढ़ा नहीं गया')}
            </span>
            <span className="rounded-full border border-[#B2CCB4] bg-white/80 px-3 py-1 font-semibold text-[#183823]">
              {t('Type:', 'प्रकार:')} {typeLabel}
            </span>
            {cleanedMayContain && (
              <span className="rounded-xl border border-[#D99B26]/40 bg-[#FEF3C7]/85 px-3 py-1 font-medium leading-snug text-[#7C4A0B]">
                <strong className="font-bold">{t('May contain:', 'शामिल हो सकता है:')}</strong>{' '}
                {cleanedMayContain}
              </span>
            )}
          </div>
          <p className="mt-2.5 text-xs font-medium text-[#3D5946]">
            {t(
              'Please match these with your packet.',
              'कृपया इन आंकड़ों को अपने पैकेट से मिलान करें।'
            )}
          </p>
        </div>

        {/* One Verdict Card Per Selected Member */}
        <div className="mt-5 grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {evaluations.map((item, idx) => {
            const style = STATUS_STYLE[item.status];
            const Icon = style.Icon;
            const isOddLast = evaluations.length % 2 === 1 && idx === evaluations.length - 1;
            const initial = item.member.nickname.charAt(0).toUpperCase();

            return (
              <motion.div
                key={item.member.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: Math.min(idx * 0.05, 0.2), ease: [0.22, 1, 0.36, 1] }}
                className={`rounded-2xl border p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] backdrop-blur-md sm:p-5 ${style.card} ${
                  isOddLast ? 'md:col-span-2' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-display text-sm font-bold shadow-sm ${style.avatar}`}
                    >
                      {initial}
                    </span>
                    <h3 className={`font-display text-base font-bold ${style.heading}`}>
                      {item.member.nickname}
                    </h3>
                  </div>

                  <span
                    className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-bold ${style.pill}`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isHindi ? style.hi : style.text}</span>
                  </span>
                </div>

                <p className={`mt-2.5 text-sm leading-snug ${style.body}`}>{item.reason}</p>

                {/* Show compact per-check chips when multiple findings exist */}
                {item.evaluation && item.evaluation.findings.length > 1 && (
                  <div className="mt-3 flex flex-wrap gap-1.5 border-t border-black/10 pt-2.5">
                    {item.evaluation.findings.map((f) => {
                      const fs = STATUS_STYLE[f.status];
                      return (
                        <span
                          key={f.id}
                          className="inline-flex items-center gap-1 rounded-full bg-white/70 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#1F3025]"
                        >
                          <span>{f.label}:</span>
                          <span className="font-bold">{isHindi ? fs.hi : fs.text}</span>
                        </span>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Privacy + Disclaimer Footer */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#B7D1B9]/70 pt-4 text-xs font-medium text-[#3C5845]">
          <span className="inline-flex items-center gap-1.5">
            <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {t(
                'This is not medical advice. Always verify the physical packet before eating.',
                'यह चिकित्सीय सलाह नहीं है। खाने से पहले हमेशा असली पैकेट की जांच करें।'
              )}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{t('Checked locally on your device', 'आपके डिवाइस पर लोकल जांच की गई')}</span>
          </span>
        </div>
      </div>
    </motion.section>
  );
}
