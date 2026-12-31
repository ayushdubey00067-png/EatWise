import { motion } from 'framer-motion';
import {
  ArrowLeftRight,
  Award,
  ShieldAlert,
  Shield,
  ShieldCheck,
  HelpCircle,
  MinusCircle,
  AlertTriangle,
  Info,
  Lock,
  Upload,
  X,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import type { LabelMetricsForProfile } from '../types/healthProfile';
import type { FamilyMember, MemberVerdictStatus } from '../types/familyProfiles';
import { comparePacketsForMembers } from '../utils/compareLabels';

interface ComparePacketInfo {
  scan: LabelMetricsForProfile;
  label: string;
  previewUrl?: string;
}

interface ComparePacketsPanelProps {
  packetA: ComparePacketInfo;
  packetB: ComparePacketInfo;
  selectedMembers: FamilyMember[];
  totalMemberCount: number;
  onReplaceSecond: () => void;
  onClose: () => void;
}

const VERDICT_META: Record<
  MemberVerdictStatus,
  {
    en: string;
    hi: string;
    pill: string;
    box: string;
    Icon: typeof ShieldAlert;
  }
> = {
  avoid: {
    en: 'Avoid',
    hi: 'बचें',
    pill: 'bg-[#DC2626] text-white',
    box: 'border-[#E5B3AC] bg-gradient-to-br from-[#F9DFDA]/90 to-[#FCEAE5]/82',
    Icon: ShieldAlert,
  },
  occasionally: {
    en: 'Occasionally',
    hi: 'कभी-कभार',
    pill: 'bg-[#D97706] text-white',
    box: 'border-[#E4C98B] bg-gradient-to-br from-[#FBF0D3]/90 to-[#FDF5E0]/82',
    Icon: Shield,
  },
  'no-concern': {
    en: 'No concern found',
    hi: 'कोई चिंता नहीं मिली',
    pill: 'bg-[#15803D] text-white',
    box: 'border-[#A7D3B1] bg-gradient-to-br from-[#D7EEDF]/90 to-[#E5F4E8]/82',
    Icon: ShieldCheck,
  },
  'cannot-judge': {
    en: 'Cannot judge',
    hi: 'अंदाज़ा नहीं',
    pill: 'bg-[#334155] text-white',
    box: 'border-[#B8CCD4] bg-gradient-to-br from-[#DCE8EC]/90 to-[#E8F1F4]/82',
    Icon: HelpCircle,
  },
  'no-checks': {
    en: 'No checks selected',
    hi: 'कोई जांच नहीं चुनी गई',
    pill: 'bg-[#DCE3DC] text-[#354639]',
    box: 'border-[#C9D2C8] bg-gradient-to-br from-[#EDF1EC]/90 to-[#F4F6F3]/82',
    Icon: MinusCircle,
  },
};

function formatKindLabel(kind: LabelMetricsForProfile['productKind'], isHindi: boolean): string {
  if (kind === 'food') return isHindi ? 'खाद्य पदार्थ' : 'Food';
  if (kind === 'drink') return isHindi ? 'पेय पदार्थ' : 'Drink';
  return isHindi ? 'प्रकार अस्पष्ट' : 'Type unclear';
}

function formatUnit(kind: LabelMetricsForProfile['productKind'], isHindi: boolean): string {
  if (kind === 'drink') return isHindi ? '100 मि.ली.' : '100 ml';
  if (kind === 'food') return isHindi ? '100 ग्रा.' : '100 g';
  return isHindi ? '100 ग्रा./मि.ली.' : '100 g/ml';
}

function formatMetric(
  value: number | null | undefined,
  suffix: string,
  readable: boolean,
  isHindi: boolean
): string {
  if (!readable || typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return isHindi ? 'स्पष्ट नहीं' : 'Not readable';
  }
  return `${value} ${suffix}`;
}

export default function ComparePacketsPanel({
  packetA,
  packetB,
  selectedMembers,
  totalMemberCount,
  onReplaceSecond,
  onClose,
}: ComparePacketsPanelProps) {
  const { language, isHindi, t } = useLanguage();
  const comparison = comparePacketsForMembers(
    packetA.scan,
    packetB.scan,
    selectedMembers,
    language
  );

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="relative overflow-hidden rounded-3xl border border-[#A2C6BA] bg-gradient-to-br from-[#CFE6DD] via-[#E2F0E8] to-[#F4ECD7] p-6 shadow-[0_24px_56px_-26px_rgba(15,48,38,0.32)] backdrop-blur-xl sm:p-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/90 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-[#22C55E]/16 blur-3xl"
      />

      {/* Header */}
      <div className="relative flex flex-wrap items-start justify-between gap-4 border-b border-[#A8C9BC]/70 pb-5">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F2418] to-[#0F766E] text-white shadow-sm">
            <ArrowLeftRight className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold text-[#0F2418] sm:text-2xl">
              {t('Side-by-Side Comparison', 'दोनों पैकेट की तुलना')}
            </h2>
            <p className="mt-0.5 text-xs text-[#315443] sm:text-sm">
              {t(
                'Sugar, sodium, and each selected member’s verdict side by side.',
                'चीनी, सोडियम और हर चुने गए सदस्य का परिणाम आमने-सामने देखें।'
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onReplaceSecond}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#92BAAB] bg-[#ECF5F1]/90 px-4 py-2 text-xs font-semibold text-[#113628] transition-colors hover:border-[#0F766E] hover:bg-white"
          >
            <Upload className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
            <span>{t('Scan different 2nd packet', 'दूसरा पैकेट बदलें')}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('Close comparison', 'तुलना बंद करें')}
            className="inline-flex items-center gap-1 rounded-full border border-[#A5C6B8] bg-white/75 px-3 py-2 text-xs font-semibold text-[#2E4A3D] hover:bg-white"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('Close', 'बंद करें')}</span>
          </button>
        </div>
      </div>

      {/* Packet A vs Packet B Header & Metrics */}
      <div className="relative mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        {[
          { info: packetA, badge: t('Packet 1', 'पैकेट 1') },
          { info: packetB, badge: t('Packet 2', 'पैकेट 2') },
        ].map(({ info, badge }) => {
          const unit = formatUnit(info.scan.productKind, isHindi);
          const name = info.scan.productGuess?.trim() || info.label;
          return (
            <div
              key={badge}
              className="rounded-2xl border border-[#A8C9B8] bg-gradient-to-br from-[#ECF5EE]/92 via-[#F4F8F2]/88 to-[#F8F1DE]/80 p-4 shadow-sm"
            >
              <div className="flex items-start gap-3">
                {info.previewUrl && (
                  <img
                    src={info.previewUrl}
                    alt={name}
                    className="h-14 w-14 shrink-0 rounded-xl border border-[#BBD4C1] object-cover"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#14532D]">
                      {badge}
                    </span>
                    <span className="text-[11px] font-medium text-[#4B6353]">
                      · {formatKindLabel(info.scan.productKind, isHindi)}
                    </span>
                  </div>
                  <h3 className="mt-0.5 truncate font-display text-base font-bold text-[#0F2418]">
                    {name}
                  </h3>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-[#B8D2C0] bg-[#D9ECE0]/70 px-3 py-2.5">
                  <p className="text-[11px] font-semibold text-[#2A4E37]">
                    {t(`Sugar / ${unit}`, `चीनी / ${unit}`)}
                  </p>
                  <p className="mt-0.5 font-display text-base font-bold text-[#0F2418] tabular-nums">
                    {formatMetric(info.scan.sugarPer100, 'g', info.scan.readable, isHindi)}
                  </p>
                </div>
                <div className="rounded-xl border border-[#DEC99A] bg-[#F5E8CB]/75 px-3 py-2.5">
                  <p className="text-[11px] font-semibold text-[#694815]">
                    {t(`Sodium / ${unit}`, `सोडियम / ${unit}`)}
                  </p>
                  <p className="mt-0.5 font-display text-base font-bold text-[#2D1F0B] tabular-nums">
                    {formatMetric(info.scan.sodiumPer100, 'mg', info.scan.readable, isHindi)}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <p className="relative mt-2.5 text-center text-[11.5px] font-medium text-[#3C5845]">
        {t('Please match these with your packet.', 'कृपया इन अंकों को अपने पैकेट से ज़रूर मिलाएं।')}
      </p>

      {/* Food vs Drink Blocked Warning */}
      {!comparison.canCompare && comparison.blockedReason === 'food-vs-drink' ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative mt-6 flex flex-col items-start gap-3 rounded-2xl border border-[#DFAA96] bg-gradient-to-br from-[#FADCD2]/92 to-[#FCEAE0]/88 p-5 text-[#5D2414] sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#C2410C]" aria-hidden="true" />
            <div>
              <h3 className="font-display text-base font-bold text-[#44180C]">
                {t('Cannot compare a food with a drink', 'खाद्य और पेय की तुलना नहीं हो सकती')}
              </h3>
              <p className="mt-0.5 text-sm leading-relaxed text-[#632D1B]">
                {t(
                  'One packet is a food (per 100 g) and the other is a drink (per 100 ml). Their limits are different, so please scan two foods or two drinks to compare.',
                  'एक पैकेट खाद्य पदार्थ (प्रति 100 ग्रा.) है और दूसरा पेय पदार्थ (प्रति 100 मि.ली.)। दोनों के नियम अलग हैं, इसलिए तुलना के लिए दो खाद्य या दो पेय स्कैन करें।'
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onReplaceSecond}
            className="shrink-0 rounded-full bg-[#C2410C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#9A3412]"
          >
            {t('Scan another packet', 'दूसरा पैकेट स्कैन करें')}
          </button>
        </motion.div>
      ) : totalMemberCount === 0 ? (
        <div className="relative mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#BBD4C0] bg-[#ECF5EC]/85 px-5 py-4 text-sm text-[#24462F]">
          <span className="inline-flex items-center gap-2">
            <Users className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
            <span>
              {t(
                'Add a family member to see side-by-side verdicts and “Better of the two”.',
                'हर सदस्य का परिणाम और “दोनों में बेहतर” देखने के लिए प्रोफ़ाइल जोड़ें।'
              )}
            </span>
          </span>
          <Link
            to="/profile"
            className="rounded-full bg-[#15803D] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#14532D]"
          >
            {t('Add profile', 'प्रोफ़ाइल जोड़ें')}
          </Link>
        </div>
      ) : selectedMembers.length === 0 ? (
        <div className="relative mt-6 rounded-2xl border border-[#BBD4C0] bg-[#ECF5EC]/85 px-5 py-4 text-sm text-[#2C4E37]">
          {t(
            'Select one or more members above to compare their verdicts side by side.',
            'उनके परिणामों की तुलना देखने के लिए ऊपर एक या अधिक सदस्य चुनें।'
          )}
        </div>
      ) : (
        <div className="relative mt-6 space-y-4">
          {comparison.members.map((row, idx) => {
            const metaA = VERDICT_META[row.evalA.status];
            const metaB = VERDICT_META[row.evalB.status];
            const IconA = metaA.Icon;
            const IconB = metaB.Icon;
            const initial = row.member.nickname.charAt(0).toUpperCase();
            return (
              <motion.div
                key={row.member.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: idx * 0.05 }}
                className="rounded-2xl border border-[#A8C9B8] bg-gradient-to-br from-[#EDF5EE]/88 to-[#F5F2E4]/82 p-4 sm:p-5"
              >
                {/* Member header + winner status */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#B8D2C0]/70 pb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#16A34A] to-[#14532D] font-display text-sm font-bold text-white">
                      {initial}
                    </span>
                    <h3 className="font-display text-base font-bold text-[#0F2418]">
                      {row.member.nickname}
                    </h3>
                  </div>

                  {row.winner === 'none' ? (
                    <span className="rounded-full border border-[#C2CEC3] bg-[#E5ECE6] px-3 py-1 text-xs font-semibold text-[#314437]">
                      {t('No clear winner', 'कोई स्पष्ट विजेता नहीं')}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#16A34A] to-[#15803D] px-3.5 py-1 text-xs font-semibold text-white shadow-sm">
                      <Award className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {t('Better of the two:', 'दोनों में बेहतर:')}{' '}
                        {row.winner === 'a'
                          ? t('Packet 1', 'पैकेट 1')
                          : t('Packet 2', 'पैकेट 2')}
                      </span>
                    </span>
                  )}
                </div>

                <p className="mt-2.5 text-xs font-medium text-[#3B5544]">{row.summary}</p>

                {/* Two side-by-side verdicts */}
                <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                  {[
                    {
                      key: 'a' as const,
                      label: t('Packet 1', 'पैकेट 1'),
                      ev: row.evalA,
                      meta: metaA,
                      Icon: IconA,
                      isWinner: row.winner === 'a',
                    },
                    {
                      key: 'b' as const,
                      label: t('Packet 2', 'पैकेट 2'),
                      ev: row.evalB,
                      meta: metaB,
                      Icon: IconB,
                      isWinner: row.winner === 'b',
                    },
                  ].map((side) => (
                    <div
                      key={side.key}
                      className={`rounded-xl border p-3.5 ${side.meta.box} ${
                        side.isWinner ? 'ring-2 ring-[#16A34A]/55' : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-bold uppercase tracking-wide text-[#2B4333]">
                            {side.label}
                          </span>
                          {side.isWinner && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#15803D] px-2 py-0.5 text-[10px] font-bold text-white">
                              <Award className="h-3 w-3" aria-hidden="true" />
                              {t('Better of the two', 'दोनों में बेहतर')}
                            </span>
                          )}
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${side.meta.pill}`}
                        >
                          <side.Icon className="h-3 w-3" aria-hidden="true" />
                          <span>{isHindi ? side.meta.hi : side.meta.en}</span>
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#24372B]">
                        {side.ev.reason}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Privacy & Disclaimer footer */}
      <div className="relative mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#A8C9BC]/65 pt-4 text-[11.5px] text-[#355342]">
        <span className="inline-flex items-center gap-1.5">
          <Lock className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
          <span>
            {t(
              'Comparison runs locally in your browser. Profiles are never sent to the server or AI.',
              'तुलना सिर्फ़ आपके ब्राउज़र में होती है। प्रोफ़ाइल कभी सर्वर या AI को नहीं भेजी जाती।'
            )}
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5 font-medium">
          <Info className="h-3.5 w-3.5 text-[#694815]" aria-hidden="true" />
          <span>{t('This is not medical advice.', 'यह चिकित्सीय सलाह नहीं है।')}</span>
        </span>
      </div>
    </motion.section>
  );
}
