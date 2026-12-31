import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, Check, Lock, UserPlus, Settings2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { FamilyMember } from '../types/familyProfiles';

interface FamilyMemberSelectorProps {
  members: FamilyMember[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  onSelectAll: () => void;
  onClearAll: () => void;
}

export default function FamilyMemberSelector({
  members,
  selectedIds,
  onToggle,
  onSelectAll,
  onClearAll,
}: FamilyMemberSelectorProps) {
  const { t } = useLanguage();
  const allSelected = members.length > 0 && selectedIds.length === members.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="relative mb-6 overflow-hidden rounded-3xl border border-[#BBD4BC] bg-gradient-to-br from-[#D6EADF] via-[#E4F0E5] to-[#F3ECD9] p-5 text-[#14251B] shadow-[0_22px_50px_-24px_rgba(20,60,36,0.22)] backdrop-blur-xl sm:p-6"
    >
      {/* Ambient glows */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.32, 0.52, 0.32], scale: [1, 1.07, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -right-14 -top-14 h-52 w-52 rounded-full bg-[#34D399]/30 blur-3xl"
      />
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.25, 0.42, 0.25], scale: [1, 1.08, 1] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
        className="pointer-events-none absolute -bottom-16 left-8 h-48 w-48 rounded-full bg-[#FBBF24]/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/90 to-transparent"
      />

      {members.length === 0 ? (
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#16A34A] to-[#14532D] text-white shadow-[0_10px_22px_-8px_rgba(21,128,61,0.55)]">
              <Users className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold text-[#102618] sm:text-lg">
                {t('No family profiles yet', 'अभी कोई फ़ैमिली प्रोफ़ाइल नहीं है')}
              </h2>
              <p className="mt-0.5 text-xs font-medium text-[#35553E]">
                {t(
                  'Add up to 5 members to check every label for your family — saved only in this browser.',
                  'परिवार के 5 सदस्यों तक की प्रोफ़ाइल जोड़ें — यह सिर्फ़ इसी ब्राउज़र में सेव रहती है।'
                )}
              </p>
            </div>
          </div>

          <Link
            to="/profile"
            className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-[#16A34A] to-[#14532D] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_10px_22px_-10px_rgba(21,128,61,0.55)] transition-all hover:-translate-y-0.5 hover:brightness-110"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            <span>{t('Add profile', 'प्रोफ़ाइल जोड़ें')}</span>
          </Link>
        </div>
      ) : (
        <div className="relative">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#16A34A] to-[#14532D] text-white shadow-[0_10px_22px_-8px_rgba(21,128,61,0.55)]">
                <Users className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-base font-bold tracking-tight text-[#102618]">
                    {t('Check For', 'किसके लिए जांचें')}
                  </h2>
                  <span className="rounded-full bg-[#15803D]/14 px-2.5 py-0.5 text-[11px] font-bold text-[#14532D] tabular-nums">
                    {t(
                      `${selectedIds.length} / ${members.length} selected`,
                      `${selectedIds.length} / ${members.length} चुने गए`
                    )}
                  </span>
                </div>
                <p className="mt-0.5 flex items-center gap-1.5 text-[11.5px] font-medium text-[#35553E]">
                  <Lock className="h-3 w-3 shrink-0 text-[#15803D]" aria-hidden="true" />
                  <span>
                    {t(
                      'Saved only in this browser · Never sent to the server or AI',
                      'सिर्फ़ इसी ब्राउज़र में सुरक्षित · सर्वर या AI को कभी नहीं भेजा जाता'
                    )}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {members.length > 1 && (
                <button
                  type="button"
                  onClick={allSelected ? onClearAll : onSelectAll}
                  className="rounded-full border border-[#A5C6A8] bg-white/65 px-3 py-1.5 text-[11.5px] font-semibold text-[#1A4329] backdrop-blur-sm transition-colors hover:bg-white"
                >
                  {allSelected
                    ? t('Clear selection', 'चयन हटाएं')
                    : t('Select all', 'सभी चुनें')}
                </button>
              )}

              <Link
                to="/profile"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#8EB893] bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-[#14532D] shadow-sm backdrop-blur-sm transition-all hover:border-[#15803D] hover:bg-white"
              >
                <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('My Profile', 'मेरी प्रोफ़ाइल')}</span>
              </Link>
            </div>
          </div>

          {/* Interactive Member Chips */}
          <div className="mt-4 flex flex-wrap gap-2">
            {members.map((member) => {
              const active = selectedIds.includes(member.id);
              const initial = member.nickname.charAt(0).toUpperCase();
              return (
                <motion.button
                  key={member.id}
                  whileTap={{ scale: 0.95 }}
                  whileHover={{ y: -1 }}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onToggle(member.id)}
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all ${
                    active
                      ? 'border-[#15803D] bg-gradient-to-r from-[#16A34A] to-[#14532D] text-white shadow-[0_8px_18px_-8px_rgba(21,128,61,0.6)]'
                      : 'border-[#A7C8AF] bg-white/75 text-[#1B4229] hover:border-[#4E9665] hover:bg-white'
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                      active ? 'bg-white/25 text-white' : 'bg-[#D6EADF] text-[#14532D]'
                    }`}
                  >
                    {active ? <Check className="h-3 w-3" aria-hidden="true" /> : initial}
                  </span>
                  <span>{member.nickname}</span>
                </motion.button>
              );
            })}
          </div>

          {selectedIds.length === 0 && (
            <p className="mt-3 text-xs font-medium text-[#4F6355]">
              {t(
                'Select one or more members above to see personalized results.',
                'व्यक्तिगत नतीजे देखने के लिए ऊपर से एक या अधिक सदस्य चुनें।'
              )}
            </p>
          )}
        </div>
      )}
    </motion.div>
  );
}
