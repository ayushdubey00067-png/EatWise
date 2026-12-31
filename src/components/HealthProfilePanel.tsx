import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  HeartPulse,
  Lock,
  Trash2,
  Check,
  Leaf,
  UtensilsCrossed,
  ShieldAlert,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { AllergyKey, DietPreference, HealthProfile } from '../types/healthProfile';
import {
  ALLERGY_OPTIONS,
  countActiveProfileItems,
  hasActiveHealthProfile,
} from '../utils/healthProfile';

interface HealthProfilePanelProps {
  profile: HealthProfile;
  onChange: (next: HealthProfile) => void;
  onDelete: () => void;
}

export default function HealthProfilePanel({
  profile,
  onChange,
  onDelete,
}: HealthProfilePanelProps) {
  const { isHindi, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  const activeCount = countActiveProfileItems(profile);
  const isActive = hasActiveHealthProfile(profile);

  const flashSaved = () => {
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1400);
  };

  const toggleFlag = (key: 'diabetes' | 'highBp') => {
    onChange({ ...profile, [key]: !profile[key] });
    flashSaved();
  };

  const toggleAllergy = (key: AllergyKey) => {
    const exists = profile.allergies.includes(key);
    const nextAllergies = exists
      ? profile.allergies.filter((a) => a !== key)
      : [...profile.allergies, key];
    onChange({ ...profile, allergies: nextAllergies });
    flashSaved();
  };

  const setDiet = (diet: DietPreference) => {
    onChange({ ...profile, diet: profile.diet === diet ? 'none' : diet });
    flashSaved();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="relative mb-6 overflow-hidden rounded-3xl border border-[#BBD4BC] bg-gradient-to-br from-[#D6EADF] via-[#E4F0E5] to-[#F3ECD9] text-[#14251B] shadow-[0_22px_50px_-24px_rgba(20,60,36,0.22)] backdrop-blur-xl"
    >
      {/* Soft ambient botanical & warm honey glow orbs */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.35, 0.55, 0.35], scale: [1, 1.07, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-[#34D399]/30 blur-3xl"
      />
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.28, 0.45, 0.28], scale: [1, 1.08, 1] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
        className="pointer-events-none absolute -bottom-20 left-8 h-52 w-52 rounded-full bg-[#FBBF24]/28 blur-3xl"
      />
      {/* Specular top glass edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/90 to-transparent"
      />

      {/* Collapsible Header Trigger */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="relative flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-white/25 sm:px-7 sm:py-5"
      >
        <div className="flex min-w-0 items-center gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#16A34A] to-[#14532D] text-white shadow-[0_10px_22px_-8px_rgba(21,128,61,0.55)]">
            <HeartPulse className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-base font-bold tracking-tight text-[#102618] sm:text-lg">
                {t('My Health Profile', 'मेरी हेल्थ प्रोफ़ाइल')}
              </h2>
              <span className="rounded-full border border-[#9EC3A3] bg-white/60 px-2.5 py-0.5 text-[11px] font-semibold text-[#2B4E35] backdrop-blur-sm">
                {t('Optional', 'वैकल्पिक')}
              </span>
              {isActive && (
                <span className="rounded-full bg-[#15803D] px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm">
                  {t(`${activeCount} selected`, `${activeCount} चुने गए`)}
                </span>
              )}
            </div>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-[#35553E]">
              <Lock className="h-3 w-3 shrink-0 text-[#15803D]" aria-hidden="true" />
              <span className="truncate">
                {t(
                  'Saved only on this device · Never sent to the server or AI',
                  'सिर्फ़ इसी डिवाइस पर सुरक्षित · सर्वर या AI को कभी नहीं भेजा जाता'
                )}
              </span>
            </p>
          </div>
        </div>

        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#A5C6A8] bg-white/70 text-[#173522] shadow-sm backdrop-blur-sm"
        >
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        </motion.span>
      </button>

      {/* Expandable Glassy Controls */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="health-profile-body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="relative space-y-4 border-t border-[#B6D1B8]/70 px-5 pb-6 pt-5 sm:px-7">
              {/* Row 1: Conditions + Diet */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Conditions — warm amber-tinted glass */}
                <div className="rounded-2xl border border-[#DEC99A]/75 bg-gradient-to-br from-[#FBF4E1]/85 to-[#F4E8CC]/70 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] backdrop-blur-md">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#7A5212]">
                    {t('Health Checks', 'हेल्थ जांच')}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      type="button"
                      aria-pressed={profile.diabetes}
                      onClick={() => toggleFlag('diabetes')}
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all ${
                        profile.diabetes
                          ? 'border-[#D97706] bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-white shadow-[0_8px_18px_-8px_rgba(217,119,6,0.65)]'
                          : 'border-[#D6C39A] bg-white/75 text-[#4E3814] hover:border-[#C59B4B] hover:bg-white'
                      }`}
                    >
                      {profile.diabetes && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      <span>{t('Diabetes', 'डायबिटीज (शुगर)')}</span>
                    </motion.button>

                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      type="button"
                      aria-pressed={profile.highBp}
                      onClick={() => toggleFlag('highBp')}
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all ${
                        profile.highBp
                          ? 'border-[#D97706] bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-white shadow-[0_8px_18px_-8px_rgba(217,119,6,0.65)]'
                          : 'border-[#D6C39A] bg-white/75 text-[#4E3814] hover:border-[#C59B4B] hover:bg-white'
                      }`}
                    >
                      {profile.highBp && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      <span>{t('High BP', 'हाई बीपी (नमक)')}</span>
                    </motion.button>
                  </div>
                </div>

                {/* Veg / Non-Veg — soft mint-sage glass */}
                <div className="rounded-2xl border border-[#A9CDB2]/80 bg-gradient-to-br from-[#E2F2E6]/85 to-[#D2E9D9]/70 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] backdrop-blur-md">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#1C5430]">
                    {t('Diet Preference', 'खान-पान की पसंद')}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      type="button"
                      aria-pressed={profile.diet === 'veg'}
                      onClick={() => setDiet('veg')}
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all ${
                        profile.diet === 'veg'
                          ? 'border-[#15803D] bg-gradient-to-r from-[#16A34A] to-[#15803D] text-white shadow-[0_8px_18px_-8px_rgba(21,128,61,0.6)]'
                          : 'border-[#A7C8AF] bg-white/75 text-[#1B4229] hover:border-[#4E9665] hover:bg-white'
                      }`}
                    >
                      <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t('Veg', 'शाकाहारी')}</span>
                    </motion.button>

                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      type="button"
                      aria-pressed={profile.diet === 'non-veg'}
                      onClick={() => setDiet('non-veg')}
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all ${
                        profile.diet === 'non-veg'
                          ? 'border-[#B91C1C] bg-gradient-to-r from-[#DC2626] to-[#B91C1C] text-white shadow-[0_8px_18px_-8px_rgba(185,28,28,0.55)]'
                          : 'border-[#D9B6B2] bg-white/75 text-[#6E2722] hover:border-[#C2786F] hover:bg-white'
                      }`}
                    >
                      <UtensilsCrossed className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t('Non-Veg', 'मांसाहारी')}</span>
                    </motion.button>
                  </div>
                </div>
              </div>

              {/* Row 2: Allergies — soft rose-terracotta tinted glass */}
              <div className="rounded-2xl border border-[#DFC0B9]/80 bg-gradient-to-br from-[#F9ECE8]/82 to-[#F2DFDA]/68 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] backdrop-blur-md">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#882D26]">
                    <ShieldAlert className="h-3.5 w-3.5 text-[#B91C1C]" aria-hidden="true" />
                    <span>{t('Allergies', 'एलर्जी')}</span>
                  </p>
                  {profile.allergies.length > 0 && (
                    <span className="rounded-full bg-[#B91C1C]/12 px-2.5 py-0.5 text-[11px] font-bold text-[#991B1B]">
                      {t(`${profile.allergies.length} active`, `${profile.allergies.length} सक्रिय`)}
                    </span>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {ALLERGY_OPTIONS.map((item) => {
                    const selected = profile.allergies.includes(item.key);
                    return (
                      <motion.button
                        key={item.key}
                        whileTap={{ scale: 0.95 }}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleAllergy(item.key)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                          selected
                            ? 'border-[#B91C1C] bg-gradient-to-r from-[#DC2626] to-[#B91C1C] text-white shadow-[0_8px_16px_-8px_rgba(185,28,28,0.55)]'
                            : 'border-[#D7BCB6] bg-white/75 text-[#4E2A26] hover:border-[#C2786F] hover:bg-white'
                        }`}
                      >
                        {selected && <Check className="h-3 w-3" aria-hidden="true" />}
                        <span>{isHindi ? item.hi : item.label}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Footer: Auto-save status & Delete button */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2 text-xs font-medium text-[#35503D]">
                  <AnimatePresence mode="wait">
                    {justSaved ? (
                      <motion.span
                        key="saved"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="inline-flex items-center gap-1 font-semibold text-[#15803D]"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        {t('Saved locally on your device', 'आपके डिवाइस पर सेव हो गया')}
                      </motion.span>
                    ) : (
                      <motion.span
                        key="hint"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        {t(
                          'Checks scanned labels right in your browser. Not medical advice.',
                          'स्कैन किए गए लेबल की जांच सीधे आपके ब्राउज़र में होती है। यह चिकित्सीय सलाह नहीं है।'
                        )}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>

                <button
                  type="button"
                  onClick={onDelete}
                  disabled={!isActive}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D8A8A3] bg-white/70 px-4 py-2 text-xs font-semibold text-[#991B1B] backdrop-blur-sm transition-all hover:border-[#B91C1C] hover:bg-[#FEE2E2] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('Delete Profile', 'प्रोफ़ाइल हटाएं')}</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
