import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Lock, Settings2, Sparkles, UserPlus, Users } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { FamilyMember } from '../types/familyProfiles';
import { ALLERGY_OPTIONS, getExtraHealthIssueLabel } from '../utils/healthProfile';

interface DishAudienceSelectorProps {
  members: FamilyMember[];
  selectedMemberIds: string[];
  onSelectGeneral: () => void;
  onToggleMember: (id: string) => void;
  isNonVegTheme?: boolean;
}

export function getMemberSummaryLabels(
  member: FamilyMember,
  isHindi: boolean
): string[] {
  const tags: string[] = [];
  if (member.diabetes) tags.push(isHindi ? 'डायबिटीज' : 'Diabetes');
  if (member.highBp) tags.push(isHindi ? 'हाई बीपी' : 'High BP');
  for (const issue of member.healthIssues ?? []) {
    tags.push(getExtraHealthIssueLabel(issue, isHindi ? 'hi' : 'en'));
  }
  for (const allergy of member.allergies) {
    const found = ALLERGY_OPTIONS.find((a) => a.key === allergy);
    const label = found ? (isHindi ? found.hi : found.label) : allergy;
    tags.push(isHindi ? `एलर्जी: ${label}` : `No ${label}`);
  }
  if (member.diet === 'veg') tags.push(isHindi ? 'शाकाहारी' : 'Veg');
  return tags;
}

export default function DishAudienceSelector({
  members,
  selectedMemberIds,
  onSelectGeneral,
  onToggleMember,
  isNonVegTheme = false,
}: DishAudienceSelectorProps) {
  const { isHindi, t } = useLanguage();
  const isGeneral = selectedMemberIds.length === 0;
  const selectedMembers = members.filter((m) => selectedMemberIds.includes(m.id));
  const combinedTags = Array.from(
    new Set(selectedMembers.flatMap((m) => getMemberSummaryLabels(m, isHindi)))
  );

  return (
    <div
      className={`mt-5 rounded-2xl border p-4 transition-colors ${
        isNonVegTheme
          ? 'border-[#E6CBC5] bg-[#FDF6F4]'
          : 'border-[#CFE0CC] bg-gradient-to-br from-[#F3F8F2] via-[#EEF6EC] to-[#F8F3E4]'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Users
            className={`h-4 w-4 shrink-0 ${isNonVegTheme ? 'text-[#8C3129]' : 'text-[#265031]'}`}
            aria-hidden="true"
          />
          <p
            className={`text-xs font-bold uppercase tracking-wider ${
              isNonVegTheme ? 'text-[#7D2B25]' : 'text-[#26462F]'
            }`}
          >
            {t('Who is this dish for?', 'यह डिश किसके लिए बनानी है?')}
          </p>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
              isGeneral
                ? 'bg-white/85 text-[#495B4E] border border-[#CBDAC9]'
                : isNonVegTheme
                  ? 'bg-[#9C352D]/14 text-[#7D2B25]'
                  : 'bg-[#16A34A]/15 text-[#14532D]'
            }`}
          >
            {isGeneral
              ? t('General Recipe', 'सामान्य रेसिपी')
              : t(
                  `Tailored (${selectedMembers.length})`,
                  `प्रोफ़ाइल अनुसार (${selectedMembers.length})`
                )}
          </span>
        </div>

        <Link
          to="/profile"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#BBD0B8] bg-white/85 px-3 py-1 text-[11.5px] font-semibold text-[#1D4729] transition-colors hover:border-[#2F5238] hover:bg-white"
        >
          {members.length === 0 ? (
            <>
              <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('Add Profile', 'प्रोफ़ाइल जोड़ें')}</span>
            </>
          ) : (
            <>
              <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('Edit Profiles', 'प्रोफ़ाइल बदलें')}</span>
            </>
          )}
        </Link>
      </div>

      {/* General (Default) + Family Member Chips */}
      <div className="mt-3 flex flex-wrap gap-2">
        <motion.button
          whileTap={{ scale: 0.96 }}
          type="button"
          aria-pressed={isGeneral}
          onClick={onSelectGeneral}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all ${
            isGeneral
              ? isNonVegTheme
                ? 'border-[#9C352D] bg-[#9C352D] text-white shadow-sm'
                : 'border-[#2F5238] bg-[#2F5238] text-white shadow-sm'
              : 'border-[#CBDAC8] bg-white/85 text-[#26462F] hover:border-[#5D8A65] hover:bg-white'
          }`}
        >
          {isGeneral ? (
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Sparkles className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
          )}
          <span>{t('General (Anyone)', 'सामान्य (सबके लिए)')}</span>
        </motion.button>

        {members.map((member) => {
          const active = selectedMemberIds.includes(member.id);
          const initial = member.nickname.charAt(0).toUpperCase();
          const count = getMemberSummaryLabels(member, isHindi).length;

          return (
            <motion.button
              key={member.id}
              whileTap={{ scale: 0.96 }}
              type="button"
              aria-pressed={active}
              onClick={() => onToggleMember(member.id)}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all ${
                active
                  ? 'border-[#15803D] bg-gradient-to-r from-[#16A34A] to-[#14532D] text-white shadow-[0_8px_18px_-10px_rgba(21,128,61,0.65)]'
                  : 'border-[#C4D7C1] bg-white/85 text-[#1B4229] hover:border-[#4E9665] hover:bg-white'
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
              {count > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                    active ? 'bg-white/20 text-white' : 'bg-[#FEF3C7] text-[#92400E]'
                  }`}
                >
                  {count}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Live Summary of Active Health Adjustments */}
      {isGeneral ? (
        <p className="mt-2.5 text-[11.5px] font-medium text-[#526557]">
          {t(
            'Showing balanced general recipes first. Tap a saved family member above to tailor recipes to their health issues & allergies.',
            'पहले सबके लिए सामान्य संतुलित रेसिपी दिखेंगी। किसी परिवार के सदस्य की स्वास्थ्य समस्या व एलर्जी के हिसाब से रेसिपी पाने के लिए ऊपर उसका नाम चुनें।'
          )}
        </p>
      ) : (
        <div className="mt-3 space-y-2 border-t border-black/8 pt-2.5">
          {combinedTags.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-[#3C5643]">
                {t('Considering:', 'ध्यान में रखा जाएगा:')}
              </span>
              {combinedTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-[#D97706]/30 bg-[#FEF3C7]/90 px-2.5 py-0.5 text-[11px] font-semibold text-[#8A4D08]"
                >
                  {tag}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-[11.5px] font-medium text-[#55665A]">
              {t(
                'No health issues or allergies are set for the selected member — a balanced general recipe will be suggested.',
                'चुने गए सदस्य के लिए कोई स्वास्थ्य समस्या या एलर्जी सेव नहीं है — सामान्य संतुलित रेसिपी सुझाई जाएगी।'
              )}
            </p>
          )}
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#47604E]">
            <Lock className="h-3 w-3 shrink-0 text-[#15803D]" aria-hidden="true" />
            <span>
              {t(
                'Member names stay only in your browser — only health tags tailor the recipe.',
                'सदस्यों के नाम सिर्फ़ आपके ब्राउज़र में रहते हैं — रेसिपी बनाने में केवल स्वास्थ्य टैग इस्तेमाल होते हैं।'
              )}
            </span>
          </p>
        </div>
      )}
    </div>
  );
}
