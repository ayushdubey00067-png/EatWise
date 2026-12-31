import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { resolveAssetUrl } from '../utils/assetUrl';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  UserPlus,
  Pencil,
  Trash2,
  Check,
  Leaf,
  UtensilsCrossed,
  ShieldAlert,
  Lock,
  ScanText,
  X,
  AlertTriangle,
  Info,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { AllergyKey, DietPreference, ExtraHealthIssueKey } from '../types/healthProfile';
import type { FamilyMember } from '../types/familyProfiles';
import {
  ALLERGY_OPTIONS,
  EXTRA_HEALTH_ISSUE_OPTIONS,
  getExtraHealthIssueLabel,
} from '../utils/healthProfile';
import {
  MAX_FAMILY_MEMBERS,
  createMemberId,
  hasMemberRuleChecks,
  loadFamilyProfiles,
  normalizeNickname,
  saveFamilyProfiles,
} from '../utils/familyProfiles';

interface FormState {
  nickname: string;
  diabetes: boolean;
  highBp: boolean;
  healthIssues: ExtraHealthIssueKey[];
  allergies: AllergyKey[];
  diet: DietPreference;
}

const EMPTY_FORM: FormState = {
  nickname: '',
  diabetes: false,
  highBp: false,
  healthIssues: [],
  allergies: [],
  diet: 'none',
};

export default function MyProfile() {
  const { isHindi, t } = useLanguage();
  const formRef = useRef<HTMLDivElement | null>(null);

  const [members, setMembers] = useState<FamilyMember[]>(() => loadFamilyProfiles());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  // In-page delete confirmation states (never window.confirm)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);

  const canAddMore = members.length < MAX_FAMILY_MEMBERS;
  const isEditing = editingId !== null;

  const flashNotice = (msg: string) => {
    setSavedNotice(msg);
    window.setTimeout(() => setSavedNotice(''), 2200);
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
  };

  const toggleAllergy = (key: AllergyKey) => {
    setForm((prev) => ({
      ...prev,
      allergies: prev.allergies.includes(key)
        ? prev.allergies.filter((a) => a !== key)
        : [...prev.allergies, key],
    }));
  };

  const toggleHealthIssue = (key: ExtraHealthIssueKey) => {
    setForm((prev) => ({
      ...prev,
      healthIssues: prev.healthIssues.includes(key)
        ? prev.healthIssues.filter((item) => item !== key)
        : [...prev.healthIssues, key],
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanName = form.nickname.trim().replace(/\s+/g, ' ');
    if (!cleanName) {
      setFormError(t('Please enter a nickname.', 'कृपया एक नाम (निकनेम) लिखें।'));
      return;
    }

    if (!isEditing && members.length >= MAX_FAMILY_MEMBERS) {
      setFormError(
        t(
          `You can save up to ${MAX_FAMILY_MEMBERS} family members.`,
          `आप अधिकतम ${MAX_FAMILY_MEMBERS} सदस्य सेव कर सकते हैं।`
        )
      );
      return;
    }

    const norm = normalizeNickname(cleanName);
    const duplicate = members.some(
      (m) => m.id !== editingId && normalizeNickname(m.nickname) === norm
    );
    if (duplicate) {
      setFormError(
        t(
          'That nickname is already used. Please choose a unique nickname.',
          'यह नाम पहले से मौजूद है। कृपया दूसरा नाम चुनें।'
        )
      );
      return;
    }

    let next: FamilyMember[];
    if (isEditing) {
      next = members.map((m) =>
        m.id === editingId
          ? {
              ...m,
              nickname: cleanName,
              diabetes: form.diabetes,
              highBp: form.highBp,
              healthIssues: [...form.healthIssues],
              allergies: [...form.allergies],
              diet: form.diet,
            }
          : m
      );
      flashNotice(t(`Updated “${cleanName}”`, `“${cleanName}” अपडेट हो गया`));
    } else {
      const created: FamilyMember = {
        id: createMemberId(),
        nickname: cleanName,
        diabetes: form.diabetes,
        highBp: form.highBp,
        healthIssues: [...form.healthIssues],
        allergies: [...form.allergies],
        diet: form.diet,
      };
      next = [...members, created];
      flashNotice(t(`Added “${cleanName}”`, `“${cleanName}” जुड़ गया`));
    }

    setMembers(next);
    saveFamilyProfiles(next);
    resetForm();
  };

  const handleEdit = (member: FamilyMember) => {
    setConfirmDeleteId(null);
    setConfirmDeleteAll(false);
    setEditingId(member.id);
    setForm({
      nickname: member.nickname,
      diabetes: member.diabetes,
      highBp: member.highBp,
      healthIssues: Array.isArray(member.healthIssues) ? [...member.healthIssues] : [],
      allergies: [...member.allergies],
      diet: member.diet,
    });
    setFormError('');
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const handleConfirmDeleteOne = (id: string) => {
    const target = members.find((m) => m.id === id);
    const next = members.filter((m) => m.id !== id);
    setMembers(next);
    saveFamilyProfiles(next);
    setConfirmDeleteId(null);
    if (editingId === id) {
      resetForm();
    }
    if (target) {
      flashNotice(t(`Deleted “${target.nickname}”`, `“${target.nickname}” हटाया गया`));
    }
  };

  const handleConfirmDeleteAll = () => {
    setMembers([]);
    saveFamilyProfiles([]);
    setConfirmDeleteAll(false);
    setConfirmDeleteId(null);
    resetForm();
    flashNotice(t('All profiles deleted', 'सभी प्रोफ़ाइल हटा दी गईं'));
  };

  const getAllergyLabel = (key: AllergyKey) => {
    const found = ALLERGY_OPTIONS.find((a) => a.key === key);
    if (!found) return key;
    return isHindi ? found.hi : found.label;
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      {/* Signature Dark Botanical Hero with Editorial Food Backdrop */}
      <section className="relative overflow-hidden bg-[#0A1C12] text-white">
        <motion.img
          src={resolveAssetUrl('/src/assets/images/hero_my_profile_dark_1798702364744.jpg')}
          alt="Wooden board with ceramic bowls of almonds, walnuts, fresh berries, whole oats, avocado halves, basil, and mint on dark slate beside a sunlit window"
          referrerPolicy="no-referrer"
          initial={{ scale: 1.07, opacity: 0.72 }}
          animate={{ scale: 1.01, opacity: 1 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 h-full w-full object-cover object-right"
        />

        {/* Balanced horizontal scrim keeping text crisp and food photo visible */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#081910]/94 via-[#0A1E13]/68 to-[#0A1C12]/22 lg:via-[#0A1E13]/48 lg:to-transparent"
        />
        <motion.div
          aria-hidden="true"
          animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -bottom-24 left-8 h-72 w-72 rounded-full bg-[#FBBF24]/18 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#86EFAC]/35 to-transparent"
        />

        <div className="relative mx-auto max-w-7xl px-5 py-12 sm:px-6 lg:px-10 lg:py-16">
          <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12 lg:gap-10">
            {/* Left: Editorial headline & primary action */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="md:col-span-7"
            >
              <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#86EFAC]">
                <Users className="h-4 w-4" aria-hidden="true" />
                <span>{t('Family Health Profiles', 'फ़ैमिली हेल्थ प्रोफ़ाइल')}</span>
              </p>
              <h1
                className="mt-3 font-serif text-4xl font-bold tracking-[-0.025em] text-white sm:text-5xl lg:text-[54px]"
                style={{ lineHeight: 1.06 }}
              >
                {t('Health', 'हेल्थ')}{' '}
                <span className="bg-gradient-to-r from-[#86EFAC] via-[#4ADE80] to-[#FDE68A] bg-clip-text text-transparent">
                  {t('Circle', 'सर्कल')}
                </span>
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#E4EFE7] sm:text-lg">
                {t(
                  'Tailored label checks & recipes for up to 5 loved ones.',
                  '5 अपनों के लिए स्मार्ट लेबल जांच और पर्सनलाइज़्ड रेसिपी।'
                )}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link
                  to="/scan"
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-[#22C55E] to-[#15803D] px-6 py-3 text-sm font-semibold text-white shadow-[0_14px_30px_-10px_rgba(34,197,94,0.6)] transition-all hover:-translate-y-0.5 hover:brightness-110"
                >
                  <ScanText className="h-4 w-4" aria-hidden="true" />
                  <span>{t('Go to Label Reader', 'लेबल रीडर खोलें')}</span>
                </Link>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D5EBD9]">
                  <Lock className="h-3.5 w-3.5 text-[#86EFAC]" aria-hidden="true" />
                  <span>
                    {t('Stored locally · Never sent to AI', 'सिर्फ़ ब्राउज़र में सेव · AI को नहीं जाता')}
                  </span>
                </span>
              </div>
            </motion.div>

            {/* Right: Airy translucent dark-emerald glass Family Slots card letting backdrop show through */}
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="md:col-span-5"
            >
              <div className="relative overflow-hidden rounded-3xl border border-[#86EFAC]/28 bg-[#0B2014]/65 p-5 shadow-[0_24px_56px_-18px_rgba(0,0,0,0.6)] backdrop-blur-md sm:p-6">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#86EFAC]/60 to-transparent"
                />

                <div className="relative flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#FCD34D]">
                      {t('Family Slots', 'फ़ैमिली स्लॉट')}
                    </p>
                    <p className="mt-1 font-display text-3xl font-bold text-white tabular-nums">
                      {members.length}{' '}
                      <span className="text-base font-medium text-[#C0DAC6]">
                        / {MAX_FAMILY_MEMBERS}
                      </span>
                    </p>
                  </div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-[#86EFAC]/30 bg-[#22C55E]/20 text-[#86EFAC]">
                    <Users className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>

                {/* Live progress fill bar */}
                <div className="relative mt-4 h-2 w-full overflow-hidden rounded-full bg-white/15">
                  <motion.div
                    initial={{ width: '0%' }}
                    animate={{ width: `${(members.length / MAX_FAMILY_MEMBERS) * 100}%` }}
                    transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full rounded-full bg-gradient-to-r from-[#4ADE80] via-[#22C55E] to-[#FBBF24]"
                  />
                </div>

                {/* 5 visual member slots */}
                <div className="relative mt-5 grid grid-cols-5 gap-2">
                  {Array.from({ length: MAX_FAMILY_MEMBERS }).map((_, i) => {
                    const member = members[i];
                    if (member) {
                      const initial = member.nickname.charAt(0).toUpperCase();
                      const activeChecks =
                        (member.diabetes ? 1 : 0) +
                        (member.highBp ? 1 : 0) +
                        (member.healthIssues?.length ?? 0) +
                        (member.diet === 'veg' ? 1 : 0) +
                        member.allergies.length;
                      return (
                        <motion.button
                          key={member.id}
                          type="button"
                          onClick={() => handleEdit(member)}
                          initial={{ opacity: 0, scale: 0.85 }}
                          animate={{ opacity: 1, scale: 1 }}
                          whileHover={{ y: -3, scale: 1.04 }}
                          transition={{ duration: 0.25, delay: 0.14 + i * 0.05 }}
                          title={`${member.nickname} (${activeChecks} ${t('checks', 'जांच')})`}
                          className="group flex flex-col items-center gap-1.5 text-center focus:outline-none"
                        >
                          <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#86EFAC]/50 bg-gradient-to-br from-[#22C55E] to-[#15803D] font-display text-base font-bold text-white shadow-[0_10px_20px_-8px_rgba(34,197,94,0.55)] transition-shadow group-hover:shadow-[0_12px_24px_-6px_rgba(74,222,128,0.65)]">
                            {initial}
                          </span>
                          <span className="w-full truncate text-[11px] font-medium text-[#DCFCE7]">
                            {member.nickname}
                          </span>
                        </motion.button>
                      );
                    }
                    return (
                      <motion.button
                        key={`empty-${i}`}
                        type="button"
                        onClick={() =>
                          formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                        }
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        whileHover={{ y: -2 }}
                        transition={{ duration: 0.25, delay: 0.14 + i * 0.05 }}
                        aria-label={t('Add member in open slot', 'खाली स्लॉट में सदस्य जोड़ें')}
                        className="group flex flex-col items-center gap-1.5 text-center focus:outline-none"
                      >
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-dashed border-white/35 bg-white/10 text-white/60 transition-colors group-hover:border-[#86EFAC]/70 group-hover:bg-[#22C55E]/15 group-hover:text-[#86EFAC]">
                          <UserPlus className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="text-[11px] font-medium text-[#C0DAC6]">
                          {t('Open', 'खाली')}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>

                {/* Compact summary footer inside card */}
                <div className="relative mt-4 flex items-center justify-between gap-3 border-t border-white/15 pt-3.5 text-xs text-[#D4E8D9]">
                  <span className="tabular-nums">
                    {members.filter((m) => hasMemberRuleChecks(m)).length} / {members.length}{' '}
                    {t('with active health checks', 'सक्रिय जांच के साथ')}
                  </span>
                  <span className="font-semibold text-[#86EFAC]">
                    {members.length < MAX_FAMILY_MEMBERS
                      ? `${MAX_FAMILY_MEMBERS - members.length} ${t('left', 'बाकी')}`
                      : t('Full', 'पूरा')}
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Soft Sage Ambient Workspace */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#DFEEDE] via-[#ECF4EA] to-[#DDECDF] py-10 lg:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-24 h-96 w-96 rounded-full bg-[#4ADE80]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 bottom-16 h-96 w-96 rounded-full bg-[#FBBF24]/16 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl space-y-8 px-5 sm:px-6 lg:px-10">
          {/* Mandatory browser-only privacy note */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#BBD4BC] bg-gradient-to-r from-[#E0F0E4]/90 to-[#F3ECD9]/80 px-5 py-3.5 text-xs font-medium text-[#1F402A] shadow-sm backdrop-blur-md sm:text-sm"
          >
            <span className="inline-flex items-center gap-2">
              <Lock className="h-4 w-4 shrink-0 text-[#15803D]" aria-hidden="true" />
              <span>
                {t(
                  'Saved only in this browser. Clearing browser data removes it.',
                  'यह जानकारी सिर्फ़ इसी ब्राउज़र में सेव है। ब्राउज़र डेटा साफ़ करने पर यह हट जाएगी।'
                )}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-[#3C5C46]">
              <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t('This is not medical advice.', 'यह चिकित्सीय सलाह नहीं है।')}</span>
            </span>
          </motion.div>

          {/* Saved Toast Notice */}
          <AnimatePresence>
            {savedNotice && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="flex items-center gap-2 rounded-2xl border border-[#86EFAC] bg-[#DCFCE7]/90 px-4 py-3 text-sm font-semibold text-[#166534] shadow-sm"
              >
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{savedNotice}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Left / Top: Add or Edit Member Form */}
            <div ref={formRef} className="lg:col-span-5">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                className="relative overflow-hidden rounded-3xl border border-[#BBD4BC] bg-gradient-to-br from-[#D6EADF] via-[#E4F0E5] to-[#F3ECD9] p-6 text-[#14251B] shadow-[0_22px_50px_-24px_rgba(20,60,36,0.22)] backdrop-blur-xl"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/90 to-transparent"
                />

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#16A34A] to-[#14532D] text-white shadow-sm">
                      {isEditing ? (
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <UserPlus className="h-4 w-4" aria-hidden="true" />
                      )}
                    </span>
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#102618]">
                        {isEditing
                          ? t('Edit Member', 'सदस्य बदलें')
                          : t('Add Family Member', 'नया सदस्य जोड़ें')}
                      </h2>
                      <p className="text-xs text-[#35553E]">
                        {t(
                          `Up to ${MAX_FAMILY_MEMBERS} unique nicknames`,
                          `अधिकतम ${MAX_FAMILY_MEMBERS} अलग नाम`
                        )}
                      </p>
                    </div>
                  </div>
                  {isEditing && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="rounded-full border border-[#A5C6A8] bg-white/70 p-2 text-[#1D4029] hover:bg-white"
                      aria-label={t('Cancel edit', 'बदलाव रद्द करें')}
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {!isEditing && !canAddMore ? (
                  <div className="mt-5 rounded-2xl border border-[#DEC99A] bg-[#FBF4E1]/85 p-4 text-sm text-[#614210]">
                    {t(
                      `Maximum limit of ${MAX_FAMILY_MEMBERS} members reached. Edit or delete a member to add someone new.`,
                      `अधिकतम ${MAX_FAMILY_MEMBERS} सदस्य हो चुके हैं। नया सदस्य जोड़ने के लिए किसी एक को बदलें या हटाएं।`
                    )}
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                    {/* Nickname */}
                    <div>
                      <label
                        htmlFor="member-nickname"
                        className="block text-[11px] font-bold uppercase tracking-wider text-[#1C452A]"
                      >
                        {t('Nickname (required)', 'नाम / निकनेम (ज़रूरी)')}
                      </label>
                      <input
                        id="member-nickname"
                        type="text"
                        maxLength={28}
                        value={form.nickname}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, nickname: e.target.value }));
                          if (formError) setFormError('');
                        }}
                        placeholder={t('e.g. Me, Mom, Dad, Aarav', 'जैसे: मैं, मम्मी, पापा, आरव')}
                        className="mt-1.5 w-full rounded-2xl border border-[#A9C9AC] bg-white/85 px-4 py-2.5 text-sm font-medium text-[#102618] placeholder-[#6B8071] outline-none backdrop-blur-sm transition-all focus:border-[#15803D] focus:ring-2 focus:ring-[#22C55E]/25"
                      />
                    </div>

                    {/* Health Checks */}
                    <div className="rounded-2xl border border-[#DEC99A]/75 bg-gradient-to-br from-[#FBF4E1]/85 to-[#F4E8CC]/70 p-4 backdrop-blur-md">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#7A5212]">
                          {t('Health Checks', 'हेल्थ जांच')}
                        </p>
                        {(form.diabetes || form.highBp || form.healthIssues.length > 0) && (
                          <span className="rounded-full bg-[#D97706]/15 px-2 py-0.5 text-[10.5px] font-bold text-[#92400E] tabular-nums">
                            {(form.diabetes ? 1 : 0) +
                              (form.highBp ? 1 : 0) +
                              form.healthIssues.length}{' '}
                            {t('active', 'चुनी गईं')}
                          </span>
                        )}
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        <motion.button
                          whileTap={{ scale: 0.96 }}
                          type="button"
                          aria-pressed={form.diabetes}
                          onClick={() => setForm((p) => ({ ...p, diabetes: !p.diabetes }))}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all ${
                            form.diabetes
                              ? 'border-[#D97706] bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-white shadow-[0_8px_18px_-8px_rgba(217,119,6,0.65)]'
                              : 'border-[#D6C39A] bg-white/80 text-[#4E3814] hover:bg-white'
                          }`}
                        >
                          {form.diabetes && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                          <span>{t('Diabetes', 'डायबिटीज (शुगर)')}</span>
                        </motion.button>

                        <motion.button
                          whileTap={{ scale: 0.96 }}
                          type="button"
                          aria-pressed={form.highBp}
                          onClick={() => setForm((p) => ({ ...p, highBp: !p.highBp }))}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all ${
                            form.highBp
                              ? 'border-[#D97706] bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-white shadow-[0_8px_18px_-8px_rgba(217,119,6,0.65)]'
                              : 'border-[#D6C39A] bg-white/80 text-[#4E3814] hover:bg-white'
                          }`}
                        >
                          {form.highBp && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                          <span>{t('High BP', 'हाई बीपी (नमक)')}</span>
                        </motion.button>

                        {EXTRA_HEALTH_ISSUE_OPTIONS.map((issue) => {
                          const selected = form.healthIssues.includes(issue.key);
                          return (
                            <motion.button
                              key={issue.key}
                              whileTap={{ scale: 0.96 }}
                              type="button"
                              aria-pressed={selected}
                              title={isHindi ? issue.shortDescHi : issue.shortDesc}
                              onClick={() => toggleHealthIssue(issue.key)}
                              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all ${
                                selected
                                  ? 'border-[#D97706] bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-white shadow-[0_8px_18px_-8px_rgba(217,119,6,0.65)]'
                                  : 'border-[#D6C39A] bg-white/80 text-[#4E3814] hover:bg-white'
                              }`}
                            >
                              {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                              <span>{isHindi ? issue.hi : issue.label}</span>
                            </motion.button>
                          );
                        })}
                      </div>
                      <p className="mt-2.5 text-[11px] font-medium text-[#7A5E2B]">
                        {t(
                          'Selected health issues also tailor Dish Suggester & By Dish Name recipes.',
                          'चुनी गई स्वास्थ्य समस्याएं डिश सजेस्टर व नाम से खोजने वाली रेसिपी को भी आपके अनुसार बदलती हैं।'
                        )}
                      </p>
                    </div>

                    {/* Diet Preference */}
                    <div className="rounded-2xl border border-[#A9CDB2]/80 bg-gradient-to-br from-[#E2F2E6]/85 to-[#D2E9D9]/70 p-4 backdrop-blur-md">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#1C5430]">
                        {t('Diet Preference', 'खान-पान की पसंद')}
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        <motion.button
                          whileTap={{ scale: 0.96 }}
                          type="button"
                          aria-pressed={form.diet === 'veg'}
                          onClick={() =>
                            setForm((p) => ({ ...p, diet: p.diet === 'veg' ? 'none' : 'veg' }))
                          }
                          className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-all ${
                            form.diet === 'veg'
                              ? 'border-[#15803D] bg-gradient-to-r from-[#16A34A] to-[#15803D] text-white shadow-[0_8px_18px_-8px_rgba(21,128,61,0.6)]'
                              : 'border-[#A7C8AF] bg-white/75 text-[#1B4229] hover:bg-white'
                          }`}
                        >
                          <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t('Veg', 'शाकाहारी')}</span>
                        </motion.button>

                        <motion.button
                          whileTap={{ scale: 0.96 }}
                          type="button"
                          aria-pressed={form.diet === 'non-veg'}
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              diet: p.diet === 'non-veg' ? 'none' : 'non-veg',
                            }))
                          }
                          className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-all ${
                            form.diet === 'non-veg'
                              ? 'border-[#B91C1C] bg-gradient-to-r from-[#DC2626] to-[#B91C1C] text-white shadow-[0_8px_18px_-8px_rgba(185,28,28,0.55)]'
                              : 'border-[#D9B6B2] bg-white/75 text-[#6E2722] hover:bg-white'
                          }`}
                        >
                          <UtensilsCrossed className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t('Non-Veg', 'मांसाहारी')}</span>
                        </motion.button>
                      </div>
                    </div>

                    {/* Allergies */}
                    <div className="rounded-2xl border border-[#DFC0B9]/80 bg-gradient-to-br from-[#F9ECE8]/82 to-[#F2DFDA]/68 p-4 backdrop-blur-md">
                      <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#882D26]">
                        <ShieldAlert className="h-3.5 w-3.5 text-[#B91C1C]" aria-hidden="true" />
                        <span>{t('Allergies', 'एलर्जी')}</span>
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {ALLERGY_OPTIONS.map((item) => {
                          const selected = form.allergies.includes(item.key);
                          return (
                            <motion.button
                              key={item.key}
                              whileTap={{ scale: 0.95 }}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => toggleAllergy(item.key)}
                              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                                selected
                                  ? 'border-[#B91C1C] bg-gradient-to-r from-[#DC2626] to-[#B91C1C] text-white shadow-[0_6px_14px_-6px_rgba(185,28,28,0.55)]'
                                  : 'border-[#D7BCB6] bg-white/75 text-[#4E2A26] hover:bg-white'
                              }`}
                            >
                              {selected && <Check className="h-3 w-3" aria-hidden="true" />}
                              <span>{isHindi ? item.hi : item.label}</span>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>

                    <AnimatePresence>
                      {formError && (
                        <motion.p
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          role="alert"
                          className="rounded-xl border border-[#E5B3AC] bg-[#FEE2E2]/80 px-3.5 py-2 text-xs font-semibold text-[#991B1B]"
                        >
                          {formError}
                        </motion.p>
                      )}
                    </AnimatePresence>

                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <button
                        type="submit"
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#16A34A] to-[#14532D] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_12px_24px_-10px_rgba(21,128,61,0.55)] transition-all hover:-translate-y-0.5 hover:brightness-110"
                      >
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {isEditing
                            ? t('Save Changes', 'बदलाव सेव करें')
                            : t('Save Member', 'सदस्य सेव करें')}
                        </span>
                      </button>
                      {isEditing && (
                        <button
                          type="button"
                          onClick={resetForm}
                          className="rounded-full border border-[#A5C6A8] bg-white/75 px-4 py-2.5 text-sm font-semibold text-[#1E442A] hover:bg-white"
                        >
                          {t('Cancel', 'रद्द करें')}
                        </button>
                      )}
                    </div>
                  </form>
                )}
              </motion.div>
            </div>

            {/* Right: Saved Family Members List */}
            <div className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-xl font-bold text-[#0F2418]">
                  {t('Saved Family Members', 'सेव किए गए सदस्य')} ({members.length}/
                  {MAX_FAMILY_MEMBERS})
                </h2>

                {members.length > 0 && !confirmDeleteAll && (
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmDeleteAll(true);
                      setConfirmDeleteId(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#D8A8A3] bg-white/75 px-4 py-2 text-xs font-semibold text-[#991B1B] backdrop-blur-sm transition-all hover:border-[#B91C1C] hover:bg-[#FEE2E2]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('Delete All', 'सभी हटाएं')}</span>
                  </button>
                )}
              </div>

              {/* In-page confirmation for Delete All */}
              <AnimatePresence>
                {confirmDeleteAll && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5B3AC] bg-gradient-to-r from-[#FDE8E5] to-[#FCEEE5] p-4 shadow-sm"
                  >
                    <div className="flex items-center gap-2.5 text-sm font-semibold text-[#7F1D1D]">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-[#DC2626]" aria-hidden="true" />
                      <span>
                        {t(
                          `Delete all ${members.length} saved profiles from this browser?`,
                          `क्या इस ब्राउज़र से सभी ${members.length} प्रोफ़ाइल हटा दें?`
                        )}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleConfirmDeleteAll}
                        className="rounded-full bg-[#DC2626] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#B91C1C]"
                      >
                        {t('Yes, Delete All', 'हाँ, सभी हटाएं')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteAll(false)}
                        className="rounded-full border border-[#D8B4AF] bg-white px-4 py-1.5 text-xs font-semibold text-[#4E2A26] hover:bg-[#FAF5F4]"
                      >
                        {t('Cancel', 'रद्द करें')}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {members.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-[#A8C9AC] bg-white/55 px-6 py-12 text-center backdrop-blur-md">
                  <Users className="mx-auto h-9 w-9 text-[#4A7A57]" aria-hidden="true" />
                  <h3 className="mt-3 font-display text-lg font-bold text-[#142D1E]">
                    {t('No members added yet', 'अभी कोई सदस्य नहीं जोड़ा गया')}
                  </h3>
                  <p className="mx-auto mt-1.5 max-w-sm text-sm text-[#496351]">
                    {t(
                      'Use the form to add yourself or family members. Once saved, you can pick who to check on the Label Reader page.',
                      'फॉर्म का उपयोग करके अपना या परिवार के सदस्यों का नाम जोड़ें। सेव होने के बाद आप लेबल रीडर पेज पर चुन सकते हैं कि किसके लिए जांचना है।'
                    )}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  <AnimatePresence>
                    {members.map((member, idx) => {
                      const hasChecks = hasMemberRuleChecks(member);
                      const isConfirming = confirmDeleteId === member.id;
                      const initial = member.nickname.charAt(0).toUpperCase();
                      return (
                        <motion.div
                          key={member.id}
                          layout
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.96 }}
                          transition={{ duration: 0.28, delay: Math.min(idx * 0.04, 0.16) }}
                          className={`relative overflow-hidden rounded-3xl border bg-gradient-to-br from-[#F4F9F3]/90 via-white/80 to-[#F3ECD9]/65 p-5 shadow-[0_18px_40px_-24px_rgba(20,60,36,0.22)] backdrop-blur-xl ${
                            editingId === member.id
                              ? 'border-[#16A34A] ring-2 ring-[#22C55E]/25'
                              : 'border-[#BDD5BF]'
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="flex items-center gap-3.5">
                              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#16A34A] to-[#14532D] font-display text-lg font-bold text-white shadow-sm">
                                {initial}
                              </span>
                              <div>
                                <h3 className="font-display text-lg font-bold text-[#102618]">
                                  {member.nickname}
                                </h3>
                                {!hasChecks && (
                                  <p className="text-xs font-medium text-[#6B5A3A]">
                                    {t('No checks selected', 'कोई जांच नहीं चुनी गई')}
                                    {member.diet === 'non-veg'
                                      ? ` · ${t('Non-Veg', 'मांसाहारी')}`
                                      : ''}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleEdit(member)}
                                className="inline-flex items-center gap-1.5 rounded-full border border-[#A5C6A8] bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-[#184027] transition-colors hover:border-[#15803D] hover:bg-white"
                              >
                                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{t('Edit', 'बदलें')}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setConfirmDeleteId(member.id);
                                  setConfirmDeleteAll(false);
                                }}
                                className="inline-flex items-center gap-1.5 rounded-full border border-[#DFB5AE] bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-[#991B1B] transition-colors hover:border-[#DC2626] hover:bg-[#FEE2E2]"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{t('Delete', 'हटाएं')}</span>
                              </button>
                            </div>
                          </div>

                          {/* Tags */}
                          <div className="mt-4 flex flex-wrap gap-2">
                            {member.diabetes && (
                              <span className="rounded-full border border-[#D97706]/30 bg-[#FEF3C7] px-3 py-1 text-xs font-semibold text-[#92400E]">
                                {t('Diabetes', 'डायबिटीज')}
                              </span>
                            )}
                            {member.highBp && (
                              <span className="rounded-full border border-[#D97706]/30 bg-[#FEF3C7] px-3 py-1 text-xs font-semibold text-[#92400E]">
                                {t('High BP', 'हाई बीपी')}
                              </span>
                            )}
                            {(member.healthIssues ?? []).map((issueKey) => (
                              <span
                                key={issueKey}
                                className="rounded-full border border-[#D97706]/30 bg-[#FEF3C7] px-3 py-1 text-xs font-semibold text-[#92400E]"
                              >
                                {getExtraHealthIssueLabel(issueKey, isHindi ? 'hi' : 'en')}
                              </span>
                            ))}
                            {member.diet === 'veg' && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-[#16A34A]/30 bg-[#DCFCE7] px-3 py-1 text-xs font-semibold text-[#166534]">
                                <Leaf className="h-3 w-3" aria-hidden="true" />
                                <span>{t('Veg', 'शाकाहारी')}</span>
                              </span>
                            )}
                            {member.diet === 'non-veg' && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-[#B91C1C]/25 bg-[#FEE2E2] px-3 py-1 text-xs font-semibold text-[#991B1B]">
                                <UtensilsCrossed className="h-3 w-3" aria-hidden="true" />
                                <span>{t('Non-Veg', 'मांसाहारी')}</span>
                              </span>
                            )}
                            {member.allergies.map((a) => (
                              <span
                                key={a}
                                className="rounded-full border border-[#DC2626]/25 bg-[#FEE2E2] px-3 py-1 text-xs font-semibold text-[#991B1B]"
                              >
                                {t('Allergy:', 'एलर्जी:')} {getAllergyLabel(a)}
                              </span>
                            ))}
                          </div>

                          {/* In-page single member delete confirmation */}
                          <AnimatePresence>
                            {isConfirming && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="overflow-hidden"
                              >
                                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E5B3AC] bg-[#FEE2E2]/80 px-4 py-3">
                                  <span className="text-xs font-semibold text-[#7F1D1D]">
                                    {t(
                                      `Remove “${member.nickname}” from saved profiles?`,
                                      `क्या “${member.nickname}” को सेव प्रोफ़ाइल से हटाएं?`
                                    )}
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => handleConfirmDeleteOne(member.id)}
                                      className="rounded-full bg-[#DC2626] px-3.5 py-1 text-xs font-semibold text-white hover:bg-[#B91C1C]"
                                    >
                                      {t('Confirm Delete', 'हाँ, हटाएं')}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteId(null)}
                                      className="rounded-full border border-[#D8B4AF] bg-white px-3.5 py-1 text-xs font-semibold text-[#4E2A26] hover:bg-[#FAF5F4]"
                                    >
                                      {t('Cancel', 'रद्द करें')}
                                    </button>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
