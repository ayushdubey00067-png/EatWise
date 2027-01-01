import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ChefHat,
  Clock,
  Coffee,
  Copy,
  Flame,
  HeartPulse,
  Info,
  Leaf,
  Loader2,
  Plus,
  RefreshCw,
  Repeat2,
  Search,
  ShieldCheck,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import DietBadge from '../components/DietBadge';
import DishAudienceSelector from '../components/DishAudienceSelector';
import { useLanguage } from '../context/LanguageContext';
import {
  CUISINE_REGIONS,
  INGREDIENT_GROUPS,
  QUICK_STARTER_PRESETS,
} from '../data/suggesterIngredients';
import { resolveAssetUrl } from '../utils/assetUrl';
import {
  DIFFICULTY_HI,
  DISH_TYPE_HI,
  GROUP_LABEL_HI,
  LOADING_MESSAGES_HI,
  MODE_OPTIONS_HI,
  PRESET_LABEL_HI,
  REGION_LABEL_HI,
  getIngredientDisplayName,
} from '../data/translations/suggesterHi';
import type {
  CuisineRegion,
  DishHealthContext,
  IngredientGroupKey,
  SuggesterDietMode,
  SuggestDishesResponse,
  SuggestedDish,
} from '../types/dishSuggester';
import type { FamilyMember } from '../types/familyProfiles';
import { loadFamilyProfiles } from '../utils/familyProfiles';

const HISTORY_STORAGE_KEY = 'eatwise_suggested_dish_history_v1';
const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ?? '';

const HERO_VEG_IMAGE = resolveAssetUrl('/src/assets/images/hero_dish_suggester_dark_1798637366511.jpg') ?? '';
const HERO_NONVEG_IMAGE = resolveAssetUrl('/src/assets/images/hero_recipes_nonveg_editorial_1798535850897.jpg') ?? '';

const MODE_OPTIONS: Array<{ id: SuggesterDietMode; label: string; short: string }> = [
  { id: 'both', label: 'Veg & Non-Veg', short: 'Both' },
  { id: 'veg', label: 'Vegetarian', short: 'Veg' },
  { id: 'non-veg', label: 'Non-Vegetarian', short: 'Non-Veg' },
  { id: 'drink', label: 'Drinks & Smoothies', short: 'Drinks' },
  { id: 'by-name', label: 'By Dish Name', short: 'By Name' },
];

const QUICK_DISH_SEARCHES: Array<{ en: string; hi: string; diet: 'veg' | 'non-veg' | 'drink' }> = [
  { en: 'Veg Momos', hi: 'वेज मोमोज़', diet: 'veg' },
  { en: 'Samosa', hi: 'समोसा', diet: 'veg' },
  { en: 'Veg Burger', hi: 'वेज बर्गर', diet: 'veg' },
  { en: 'Hakka Noodles', hi: 'हक्का नूडल्स', diet: 'veg' },
  { en: 'Paneer Tikka', hi: 'पनीर टिक्का', diet: 'veg' },
  { en: 'Dal Khichdi', hi: 'दाल खिचड़ी', diet: 'veg' },
  { en: 'Grilled Chicken Tikka', hi: 'ग्रिल्ड चिकन टिक्का', diet: 'non-veg' },
  { en: 'Mango Lassi', hi: 'मैंगो लस्सी', diet: 'drink' },
];

const LOADING_MESSAGES = [
  'Balancing flavours and healthy swaps...',
  'Measuring fresh ingredients for your recipe...',
  'Calculating nutrition and body benefits...',
  'Crafting brand-new dish ideas you have not seen yet...',
];

function readHistory(): string[] {
  try {
    const raw = sessionStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string').slice(-40)
      : [];
  } catch {
    return [];
  }
}

function saveHistory(names: string[]) {
  try {
    sessionStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(names.slice(-40)));
  } catch {
    // ignore storage quota failures
  }
}

export default function DishSuggester() {
  const { language, isHindi, t } = useLanguage();
  const [dietMode, setDietMode] = useState<SuggesterDietMode>('both');
  const [region, setRegion] = useState<CuisineRegion>('any');
  const [activeGroup, setActiveGroup] = useState<IngredientGroupKey>('vegetables');
  const [ingredientSearch, setIngredientSearch] = useState('');
  const [customIngredient, setCustomIngredient] = useState('');
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([
    'Spinach',
    'Paneer',
    'Tomato',
    'Garlic',
  ]);
  const [dishCount, setDishCount] = useState<2 | 3>(3);
  const [dishQuery, setDishQuery] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [translateError, setTranslateError] = useState('');
  const [loadingMsgIdx, setLoadingMsgIdx] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [styleNote, setStyleNote] = useState('');
  const [dishes, setDishes] = useState<SuggestedDish[]>([]);
  const [dishesLanguage, setDishesLanguage] = useState<'en' | 'hi'>(language);
  const [batchId, setBatchId] = useState(0);
  const [dishCache, setDishCache] = useState<
    Partial<Record<'en' | 'hi', { styleNote: string; dishes: SuggestedDish[] }>>
  >({});
  const [dishImages, setDishImages] = useState<string[]>([]);
  const [dishImageLoading, setDishImageLoading] = useState<boolean[]>([]);
  const [dishImageIsAi, setDishImageIsAi] = useState<boolean[]>([]);
  const [historyNames, setHistoryNames] = useState<string[]>(() => readHistory());
  const [openRecipeIdx, setOpenRecipeIdx] = useState<number | null>(null);

  // Family profile audience state (empty array = General recipe mode by default)
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>(() => loadFamilyProfiles());
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [lastAudienceLabel, setLastAudienceLabel] = useState<string>('');

  const resultsRef = useRef<HTMLDivElement | null>(null);
  const batchIdRef = useRef(0);
  const translatingTargetRef = useRef<string | null>(null);
  const isByNameMode = dietMode === 'by-name';
  const isNonVegTheme = dietMode === 'non-veg';
  const loadingMessages = isHindi ? LOADING_MESSAGES_HI : LOADING_MESSAGES;

  // Keep saved family members in sync when returning from /profile
  useEffect(() => {
    const syncMembers = () => {
      const latest = loadFamilyProfiles();
      setFamilyMembers(latest);
      setSelectedMemberIds((prev) => prev.filter((id) => latest.some((m) => m.id === id)));
    };
    window.addEventListener('focus', syncMembers);
    window.addEventListener('storage', syncMembers);
    return () => {
      window.removeEventListener('focus', syncMembers);
      window.removeEventListener('storage', syncMembers);
    };
  }, []);

  const selectedMembers = useMemo(
    () => familyMembers.filter((m) => selectedMemberIds.includes(m.id)),
    [familyMembers, selectedMemberIds]
  );

  // Anonymized health profile sent to /api/suggest-dishes (NO nicknames, NO IDs)
  const activeHealthContext = useMemo<DishHealthContext | undefined>(() => {
    if (selectedMembers.length === 0) return undefined;
    const issueSet = new Set<string>();
    const allergySet = new Set<string>();
    let hasVeg = false;
    let hasNonVeg = false;
    for (const m of selectedMembers) {
      if (m.diabetes) issueSet.add('diabetes');
      if (m.highBp) issueSet.add('highBp');
      for (const extra of m.healthIssues ?? []) issueSet.add(extra);
      for (const allergy of m.allergies) allergySet.add(allergy);
      if (m.diet === 'veg') hasVeg = true;
      else if (m.diet === 'non-veg') hasNonVeg = true;
    }
    const diet: 'none' | 'veg' | 'non-veg' = hasVeg ? 'veg' : hasNonVeg ? 'non-veg' : 'none';
    if (issueSet.size === 0 && allergySet.size === 0 && diet === 'none') {
      return undefined;
    }
    return {
      healthIssues: Array.from(issueSet),
      allergies: Array.from(allergySet),
      diet,
    };
  }, [selectedMembers]);

  const toggleMemberForDish = (id: string) => {
    setSelectedMemberIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  useEffect(() => {
    if (!isLoading) return;
    const timer = window.setInterval(() => {
      setLoadingMsgIdx((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 2100);
    return () => window.clearInterval(timer);
  }, [isLoading]);

  // Keep group selection sensible when user toggles diet modes
  const visibleGroups = useMemo(() => {
    if (dietMode === 'veg') {
      return INGREDIENT_GROUPS.filter((g) => g.id !== 'non-veg-proteins');
    }
    return INGREDIENT_GROUPS;
  }, [dietMode]);

  useEffect(() => {
    if (dietMode === 'veg' && activeGroup === 'non-veg-proteins') {
      setActiveGroup('veg-proteins');
    } else if (dietMode === 'non-veg' && activeGroup === 'veg-proteins') {
      setActiveGroup('non-veg-proteins');
    } else if (dietMode === 'drink') {
      setActiveGroup('drinks-fruits');
    }
  }, [dietMode, activeGroup]);

  const currentGroup = useMemo(
    () => visibleGroups.find((g) => g.id === activeGroup) ?? visibleGroups[0],
    [visibleGroups, activeGroup]
  );

  const filteredGroupItems = useMemo(() => {
    const q = ingredientSearch.trim().toLowerCase();
    if (!q) return currentGroup.items;
    const pool = visibleGroups.flatMap((g) => g.items);
    const unique = Array.from(new Set(pool));
    return unique.filter(
      (item) =>
        item.toLowerCase().includes(q) ||
        getIngredientDisplayName(item, true).toLowerCase().includes(q)
    );
  }, [ingredientSearch, currentGroup, visibleGroups]);

  const toggleIngredient = (item: string) => {
    setSelectedIngredients((prev) => {
      const exists = prev.some((i) => i.toLowerCase() === item.toLowerCase());
      if (exists) {
        return prev.filter((i) => i.toLowerCase() !== item.toLowerCase());
      }
      if (prev.length >= 20) return prev;
      return [...prev, item];
    });
  };

  const handleAddCustom = () => {
    const cleaned = customIngredient.replace(/\s+/g, ' ').trim().slice(0, 40);
    if (!cleaned) return;
    setSelectedIngredients((prev) => {
      if (prev.some((i) => i.toLowerCase() === cleaned.toLowerCase())) return prev;
      if (prev.length >= 20) return prev;
      return [...prev, cleaned];
    });
    setCustomIngredient('');
  };

  const handleApplyPreset = (preset: (typeof QUICK_STARTER_PRESETS)[number]) => {
    setDietMode(preset.mode);
    setSelectedIngredients(preset.items);
    setErrorMsg('');
  };

  const fetchSuggestions = async (
    isRefreshBatch = false,
    forceLanguage?: 'en' | 'hi',
    overrideDishName?: string
  ) => {
    const requestLanguage = forceLanguage ?? language;
    const directName = (overrideDishName ?? dishQuery).replace(/\s+/g, ' ').trim();
    const useByName = dietMode === 'by-name' || Boolean(overrideDishName);

    if (useByName) {
      if (!directName) {
        setErrorMsg(
          requestLanguage === 'hi'
            ? 'कृपया किसी डिश का नाम लिखें (जैसे: पनीर टिक्का)।'
            : 'Please enter a dish name (for example, Paneer Tikka).'
        );
        return;
      }
    } else if (selectedIngredients.length === 0) {
      setErrorMsg(
        requestLanguage === 'hi'
          ? 'कृपया डिश बनाने के लिए कम से कम एक सामग्री चुनें या लिखें।'
          : 'Please select or add at least one ingredient to generate dishes.'
      );
      return;
    }

    setErrorMsg('');
    setLoadingMsgIdx(0);
    setIsLoading(true);
    setOpenRecipeIdx(null);

    const excludeList = isRefreshBatch
      ? Array.from(new Set([...historyNames, ...dishes.map((d) => d.name)])).slice(-40)
      : historyNames.slice(-40);

    try {
      const response = await fetch(`${API_BASE}/api/suggest-dishes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          useByName
            ? {
                dishName: directName,
                dietMode: 'by-name',
                language: requestLanguage,
                ...(activeHealthContext ? { healthProfile: activeHealthContext } : {}),
              }
            : {
                ingredients: selectedIngredients,
                dietMode,
                region,
                excludeDishes: excludeList,
                count: dishCount,
                language: requestLanguage,
                ...(activeHealthContext ? { healthProfile: activeHealthContext } : {}),
              }
        ),
      });

      const payload = (await response.json().catch(() => ({}))) as Partial<SuggestDishesResponse> & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(
          payload.error ||
            (requestLanguage === 'hi'
              ? `डिश सुझाव नहीं मिल पाए (${response.status})।`
              : `Dish suggestion failed (${response.status}).`)
        );
      }

      const nextDishes = Array.isArray(payload.dishes) ? payload.dishes : [];
      if (nextDishes.length === 0) {
        throw new Error(
          requestLanguage === 'hi'
            ? 'इस डिश की जानकारी नहीं मिली। कृपया दूसरा नाम लिखकर कोशिश करें।'
            : 'No dish details were returned. Please try another dish name or ingredient.'
        );
      }

      const resolvedLang: 'en' | 'hi' = payload.language === 'hi' ? 'hi' : requestLanguage;
      const nextNote = payload.styleNote || '';
      const nextBatchId = batchIdRef.current + 1;
      batchIdRef.current = nextBatchId;
      setBatchId(nextBatchId);

      setDishes(nextDishes);
      setDishesLanguage(resolvedLang);
      setDishCache({ [resolvedLang]: { styleNote: nextNote, dishes: nextDishes } });
      setTranslateError('');
      // Start empty so cards show a clean loading shimmer instead of flashing mismatched stock photos
      setDishImages(nextDishes.map(() => ''));
      setDishImageLoading(nextDishes.map(() => true));
      setDishImageIsAi(nextDishes.map(() => false));
      setStyleNote(nextNote);
      setLastAudienceLabel(
        selectedMembers.length > 0 && activeHealthContext
          ? selectedMembers.map((m) => m.nickname).join(', ')
          : ''
      );

      // Kick off staggered AI food photo generation with retry (Cloudflare primary + free Pollinations fallback)
      const fetchDishPhotoWithRetry = async (dish: (typeof nextDishes)[number]): Promise<string> => {
        const maxAttempts = 2;
        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
          if (batchIdRef.current !== nextBatchId) return '';
          try {
            const r = await fetch(`${API_BASE}/api/generate-dish-image`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                name: dish.name,
                diet: dish.diet,
                type: dish.type,
                cuisineStyle: dish.cuisineStyle,
                tagline: dish.tagline,
                matchedIngredients: dish.matchedIngredients,
              }),
            });
            if (r.ok) {
              const imgData = (await r.json()) as {
                imageDataUrl?: string | null;
                configured?: boolean;
                quotaExceeded?: boolean;
              };
              if (typeof imgData?.imageDataUrl === 'string' && imgData.imageDataUrl.trim()) {
                return imgData.imageDataUrl;
              }
              if (imgData?.configured === false || imgData?.quotaExceeded === true) return '';
            }
          } catch {
            // Retry transient network failure below
          }
          if (attempt < maxAttempts) {
            await new Promise((resolve) => window.setTimeout(resolve, 750 * attempt));
          }
        }
        return '';
      };

      nextDishes.forEach((dish, idx) => {
        window.setTimeout(() => {
          if (batchIdRef.current !== nextBatchId) return;
          void fetchDishPhotoWithRetry(dish)
            .then((url) => {
              if (batchIdRef.current !== nextBatchId || !url) return;
              setDishImages((prev) => prev.map((item, i) => (i === idx ? url : item)));
              setDishImageIsAi((prev) => prev.map((item, i) => (i === idx ? true : item)));
            })
            .finally(() => {
              if (batchIdRef.current !== nextBatchId) return;
              setDishImageLoading((prev) => prev.map((item, i) => (i === idx ? false : item)));
            });
        }, idx * 250);
      });

      if (!useByName) {
        const nextHistory = Array.from(
          new Set([...historyNames, ...nextDishes.map((d) => d.name)])
        ).slice(-40);
        setHistoryNames(nextHistory);
        saveHistory(nextHistory);
      }

      window.setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : requestLanguage === 'hi'
            ? 'अभी डिश सुझाव नहीं मिल पा रहे हैं। कृपया इंटरनेट जाँचें और दोबारा कोशिश करें।'
            : 'Could not suggest dishes right now. Please check your connection and try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Automatically translate already-generated dishes whenever the single Navbar toggle changes
  useEffect(() => {
    if (isLoading || dishes.length === 0 || dishesLanguage === language) return;

    const cached = dishCache[language];
    if (cached) {
      setDishes(cached.dishes);
      setStyleNote(cached.styleNote);
      setDishesLanguage(language);
      setTranslateError('');
      return;
    }

    const activeBatch = batchIdRef.current;
    const requestKey = `${activeBatch}-${language}`;
    if (translatingTargetRef.current === requestKey) return;
    translatingTargetRef.current = requestKey;
    setIsTranslating(true);
    setTranslateError('');

    const sourceDishes = dishes;
    const sourceNote = styleNote;

    fetch(`${API_BASE}/api/translate-dishes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        targetLanguage: language,
        styleNote: sourceNote,
        dishes: sourceDishes,
      }),
    })
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as Partial<SuggestDishesResponse> & {
          error?: string;
        };
        if (!res.ok || !Array.isArray(data.dishes) || data.dishes.length === 0) {
          throw new Error(data.error || 'Translation failed');
        }
        if (batchIdRef.current !== activeBatch) return;
        const translatedNote = data.styleNote || sourceNote;
        setDishCache((prev) => ({
          ...prev,
          [language]: { styleNote: translatedNote, dishes: data.dishes! },
        }));
        setDishes(data.dishes);
        setStyleNote(translatedNote);
        setDishesLanguage(language);
      })
      .catch(() => {
        if (batchIdRef.current !== activeBatch) return;
        setTranslateError(
          language === 'hi'
            ? 'रेसिपी का हिन्दी अनुवाद अभी नहीं हो पाया — कृपया नीचे से फिर कोशिश करें।'
            : 'Could not translate the recipes to English right now — please try again.'
        );
      })
      .finally(() => {
        if (translatingTargetRef.current === requestKey) {
          translatingTargetRef.current = null;
        }
        setIsTranslating(false);
      });
  }, [language, dishes, dishesLanguage, dishCache, isLoading, styleNote]);

  const handleClearHistory = () => {
    setHistoryNames([]);
    saveHistory([]);
  };

  const activeModalDish = openRecipeIdx !== null ? dishes[openRecipeIdx] ?? null : null;
  const activeModalImage = openRecipeIdx !== null ? dishImages[openRecipeIdx] ?? '' : '';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className={`min-h-screen transition-colors duration-500 ${
        isNonVegTheme
          ? 'bg-gradient-to-b from-[#F2DFDA] via-[#F7E8E4] to-[#EEDAD4]'
          : 'bg-gradient-to-b from-[#E1ECE0] via-[#E8F1E6] to-[#DDE9DB]'
      }`}
    >
      {/* Signature Dark Botanical Hero matching Recipes & Home */}
      <section
        className={`relative overflow-hidden transition-colors duration-500 ${
          isNonVegTheme ? 'bg-[#210D0B]' : 'bg-[#0F2117]'
        }`}
      >
        <motion.img
          key={isNonVegTheme ? 'suggester-nv-bg' : 'suggester-vg-bg'}
          src={isNonVegTheme ? HERO_NONVEG_IMAGE : HERO_VEG_IMAGE}
          alt={
            isNonVegTheme
              ? 'Grilled chicken tikka, soup, and steamed fish spread on dark wood'
              : 'Fresh pinch bowls of tomatoes, spinach, garlic, paneer, lemons, and herbs leading to a warm cooked bowl and chilled berry drink on dark stone'
          }
          referrerPolicy="no-referrer"
          initial={{ scale: 1.07, opacity: 0.72 }}
          animate={{ scale: 1.01, opacity: 1 }}
          transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 h-full w-full object-cover object-right"
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${
            isNonVegTheme
              ? 'bg-gradient-to-r from-[#210C0A]/94 via-[#210C0A]/64 to-[#210C0A]/12 lg:via-[#210C0A]/44 lg:to-transparent'
              : 'bg-gradient-to-r from-[#0C1D14]/94 via-[#0C1D14]/62 to-[#0C1D14]/8 lg:via-[#0C1D14]/40 lg:to-transparent'
          }`}
        />

        <div className="relative mx-auto flex min-h-[300px] max-w-7xl flex-col justify-center px-5 py-14 sm:px-6 lg:min-h-[340px] lg:px-10 lg:py-16">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/recipes"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white/95 backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('Back to Recipes', 'रेसिपी पर वापस जाएं')}</span>
            </Link>
          </div>

          <div className="max-w-xl">
            <h1
              className="font-serif font-bold tracking-[-0.025em] text-white"
              style={{
                fontSize: 'clamp(2.4rem, 4.5vw, 3.75rem)',
                lineHeight: 1.04,
                textWrap: 'balance',
              }}
            >
              {t('Turn Ingredients', 'घर की सामग्री से')}{' '}
              <span className={isNonVegTheme ? 'text-[#FCA5A5]' : 'text-[#86EFAC]'}>
                {t('Into Dishes.', 'बनाएं नई डिश।')}
              </span>
            </h1>
            <p
              className={`mt-4 text-base font-medium leading-relaxed sm:text-lg ${
                isNonVegTheme ? 'text-[#F5E6E4]/90' : 'text-[#E6EFE8]/90'
              }`}
            >
              {t(
                'Pick any Veg, Non-Veg, or Drink ingredients—get fresh dishes with measured recipes and nutrition facts every time.',
                'वेज, नॉन-वेज या ड्रिंक की कोई भी सामग्री चुनें — हर बार सही मात्रा वाली नई रेसिपी और पोषण जानकारी पाएं।'
              )}
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 pb-20 pt-8 sm:px-6 lg:px-10">
        {/* Main Ingredient Builder Card */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className={`overflow-hidden rounded-3xl border bg-white/96 shadow-[0_10px_30px_-14px_rgba(24,36,26,0.14)] transition-colors duration-300 ${
            isNonVegTheme ? 'border-[#DFC2BB]' : 'border-[#C6DAC3]'
          }`}
        >
          <div className="p-5 sm:p-7">
            {/* Row 1: Preference Mode + Quick Presets */}
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5B685E]">
                  {t('1. Choose Preference', '1. पसंद चुनें')}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {MODE_OPTIONS.map((opt) => {
                    const active = dietMode === opt.id;
                    const warm = opt.id === 'non-veg';
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setDietMode(opt.id);
                          setErrorMsg('');
                        }}
                        className={`relative inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                          active
                            ? 'text-white'
                            : warm
                              ? 'border border-[#E4C5BE] bg-[#FBF2F0] text-[#7D2B25] hover:bg-[#F5E1DC]'
                              : opt.id === 'by-name'
                                ? 'border border-[#B7D4B6] bg-[#EDF6EC] text-[#1D4729] hover:bg-[#DFEEE0]'
                                : 'border border-[#CEDCCB] bg-[#F2F6F1] text-[#26462F] hover:bg-[#E4EDE2]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="suggesterModePill"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className={`absolute inset-0 rounded-full ${
                              warm ? 'bg-[#9C352D]' : 'bg-[#2F5238]'
                            }`}
                          />
                        )}
                        <span className="relative z-10 inline-flex items-center gap-1.5">
                          {opt.id === 'veg' && <Leaf className="h-3.5 w-3.5" aria-hidden="true" />}
                          {opt.id === 'non-veg' && (
                            <UtensilsCrossed className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          {opt.id === 'drink' && <Coffee className="h-3.5 w-3.5" aria-hidden="true" />}
                          {opt.id === 'both' && <ChefHat className="h-3.5 w-3.5" aria-hidden="true" />}
                          {opt.id === 'by-name' && <Search className="h-3.5 w-3.5" aria-hidden="true" />}
                          <span>{isHindi ? MODE_OPTIONS_HI[opt.id].label : opt.label}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {!isByNameMode && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#5B685E]">
                    {t('Quick Combos', 'तुरंत चुनें')}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {QUICK_STARTER_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => handleApplyPreset(preset)}
                        className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                          preset.mode === 'non-veg'
                            ? 'border-[#E6CBC5] bg-[#FDF5F3] text-[#7D2B25] hover:bg-[#F5E4E0]'
                            : 'border-[#D2DFCF] bg-[#F5F9F4] text-[#2B4A33] hover:bg-[#E7F0E5]'
                        }`}
                      >
                        {isHindi ? PRESET_LABEL_HI[preset.label] || preset.label : preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Who is this dish for? (Default: General, or saved family member) */}
            <DishAudienceSelector
              members={familyMembers}
              selectedMemberIds={selectedMemberIds}
              onSelectGeneral={() => setSelectedMemberIds([])}
              onToggleMember={toggleMemberForDish}
              isNonVegTheme={isNonVegTheme}
            />

            {isByNameMode ? (
              <motion.div
                key="direct-dish-panel"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28 }}
                className="mt-6 rounded-2xl border border-[#C6DBC3] bg-gradient-to-br from-[#F2F8F1] via-[#EBF4EA] to-[#F6F1E2] p-5 sm:p-6"
              >
                <p className="text-xs font-bold uppercase tracking-wider text-[#26462F]">
                  {t(
                    '2. Type Any Dish Name for Full Recipe & Nutrition',
                    '2. किसी भी डिश का नाम लिखें — पूरी रेसिपी व पोषण तुरंत पाएं'
                  )}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#4F6154] sm:text-sm">
                  {t(
                    'Enter any dish (like Paneer Tikka, Dal Tadka, Chicken Biryani, or Mango Lassi) to get measured ingredients, cooking steps, calories, macros, and health benefits.',
                    'कोई भी डिश लिखें (जैसे: पनीर टिक्का, दाल तड़का, चिकन बिरयानी या मैंगो लस्सी) और सही मात्रा, बनाने की विधि, कैलोरी, पोषण व फायदे पाएं।'
                  )}
                </p>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    fetchSuggestions(false);
                  }}
                  className="mt-4 flex flex-col gap-3 sm:flex-row"
                >
                  <div className="relative flex-1">
                    <Search
                      className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4D6B55]"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={dishQuery}
                      onChange={(e) => {
                        setDishQuery(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder={t(
                        'e.g. Veg Momos, Pizza, Samosa, Burger, Paneer Tikka...',
                        'जैसे: वेज मोमोज़, पिज़्ज़ा, समोसा, बर्गर, पनीर टिक्का...'
                      )}
                      maxLength={80}
                      className="w-full rounded-2xl border border-[#BBD2B8] bg-white py-3.5 pl-11 pr-10 text-sm font-medium text-[#18291D] placeholder:text-[#78887D] shadow-sm focus:border-[#2F5238] focus:outline-none focus:ring-2 focus:ring-[#2F5238]/20"
                    />
                    {dishQuery && (
                      <button
                        type="button"
                        onClick={() => setDishQuery('')}
                        aria-label={t('Clear dish name', 'नाम हटाएं')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#68796D] hover:bg-[#EDF4EC] hover:text-[#1E2620]"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <motion.button
                    type="submit"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    disabled={isLoading || !dishQuery.trim()}
                    className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-[#2F5238] px-7 py-3.5 text-sm font-semibold text-white shadow-md shadow-[#2F5238]/20 transition-all hover:bg-[#23402B] disabled:cursor-not-allowed disabled:opacity-55"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>{t('Finding Recipe...', 'रेसिपी तैयार हो रही है...')}</span>
                      </>
                    ) : (
                      <>
                        <ChefHat className="h-4 w-4" aria-hidden="true" />
                        <span>{t('Get Recipe & Nutrition', 'रेसिपी और पोषण पाएं')}</span>
                      </>
                    )}
                  </motion.button>
                </form>

                {/* Quick popular dishes */}
                <div className="mt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5A6C5F]">
                    {t('Popular Dishes (tap to search)', 'लोकप्रिय डिश (क्लिक करके खोजें)')}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {QUICK_DISH_SEARCHES.map((item) => {
                      const label = isHindi ? item.hi : item.en;
                      const isNV = item.diet === 'non-veg';
                      return (
                        <button
                          key={item.en}
                          type="button"
                          disabled={isLoading}
                          onClick={() => {
                            const query = isHindi ? item.hi : item.en;
                            setDishQuery(query);
                            fetchSuggestions(false, language, query);
                          }}
                          className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
                            isNV
                              ? 'border-[#E6C9C3] bg-[#FDF5F3] text-[#7D2B25] hover:bg-[#F5E2DC]'
                              : 'border-[#C9DEC6] bg-white/90 text-[#23492D] hover:bg-[#E1F0DF]'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            ) : (
              <>

            {/* Row 1.5: Regional Cuisine Filter */}
            <div className="mt-5 border-t border-black/5 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5B685E]">
                  {t('Regional Style (Optional)', 'क्षेत्रीय स्वाद (वैकल्पिक)')}
                </p>
                {region !== 'any' && (
                  <button
                    type="button"
                    onClick={() => setRegion('any')}
                    className="text-xs font-medium text-[#5E6A61] underline-offset-2 hover:text-[#1E2620] hover:underline"
                  >
                    {t('Reset to any region', 'कोई भी क्षेत्र चुनें')}
                  </button>
                )}
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {CUISINE_REGIONS.map((item) => {
                  const active = region === item.id;
                  return (
                    <motion.button
                      key={item.id}
                      whileTap={{ scale: 0.95 }}
                      type="button"
                      onClick={() => setRegion(item.id)}
                      className={`relative rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'text-white'
                          : isNonVegTheme
                            ? 'border border-[#E6CBC5] bg-[#FDF5F3] text-[#6D2822] hover:bg-[#F5E4E0]'
                            : 'border border-[#D2DFCF] bg-[#F5F9F4] text-[#2B4A33] hover:bg-[#E7F0E5]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="suggesterRegionPill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className={`absolute inset-0 rounded-full ${
                            isNonVegTheme ? 'bg-[#9C352D]' : 'bg-[#2F5238]'
                          }`}
                        />
                      )}
                      <span className="relative z-10">
                        {isHindi ? REGION_LABEL_HI[item.id] : item.label}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Row 2: Selected Ingredients Tray */}
            <div
              className={`mt-6 rounded-2xl border p-4 transition-colors ${
                isNonVegTheme
                  ? 'border-[#E6CBC5] bg-[#FDF6F4]'
                  : 'border-[#D3E1D0] bg-[#F4F8F3]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p
                  className={`text-xs font-bold uppercase tracking-wider ${
                    isNonVegTheme ? 'text-[#7D2B25]' : 'text-[#2B4A33]'
                  }`}
                >
                  {t(
                    `Your Selected Ingredients (${selectedIngredients.length}/20)`,
                    `चुनी हुई सामग्री (${selectedIngredients.length}/20)`
                  )}
                </p>
                {selectedIngredients.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedIngredients([])}
                    className="text-xs font-semibold text-[#5E6A61] underline-offset-2 hover:text-[#1E2620] hover:underline"
                  >
                    {t('Clear all', 'सभी हटाएं')}
                  </button>
                )}
              </div>

              <div className="mt-3 flex min-h-[38px] flex-wrap items-center gap-2">
                <AnimatePresence mode="popLayout">
                  {selectedIngredients.length === 0 ? (
                    <motion.span
                      key="empty-hint"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-xs text-[#6B766E]"
                    >
                      {t(
                        'Tap any ingredients below or type your own custom item to begin.',
                        'शुरू करने के लिए नीचे कोई भी सामग्री चुनें या खुद नाम लिखकर जोड़ें।'
                      )}
                    </motion.span>
                  ) : (
                    selectedIngredients.map((item) => (
                      <motion.button
                        key={item}
                        layout
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ duration: 0.18 }}
                        type="button"
                        onClick={() => toggleIngredient(item)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-opacity hover:opacity-90 ${
                          isNonVegTheme ? 'bg-[#9C352D]' : 'bg-[#2F5238]'
                        }`}
                      >
                        <span>{getIngredientDisplayName(item, isHindi)}</span>
                        <X className="h-3 w-3 opacity-85" aria-hidden="true" />
                      </motion.button>
                    ))
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Row 3: Categorized Ingredient Tabs + Search + Custom Input */}
            <div className="mt-6">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5B685E]">
                  {t(
                    '2. Pick Ingredients (Veg, Non-Veg, Drinks & Pantry)',
                    '2. सामग्री चुनें (वेज, नॉन-वेज, ड्रिंक्स व मसाले)'
                  )}
                </p>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B766E]"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={ingredientSearch}
                      onChange={(e) => setIngredientSearch(e.target.value)}
                      placeholder={t('Filter ingredients...', 'सामग्री खोजें...')}
                      className="w-full rounded-xl border border-[#D4DFD1] bg-[#F8FAF7] py-2 pl-9 pr-3 text-xs text-[#1E2620] placeholder:text-[#7A877D] focus:border-[#2F5238] focus:outline-none focus:ring-2 focus:ring-[#2F5238]/15 sm:w-48"
                    />
                  </div>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={customIngredient}
                      onChange={(e) => setCustomIngredient(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddCustom();
                        }
                      }}
                      placeholder={t('Add custom ingredient...', 'अपनी सामग्री लिखें...')}
                      maxLength={40}
                      className="flex-1 rounded-xl border border-[#D4DFD1] bg-white px-3 py-2 text-xs text-[#1E2620] placeholder:text-[#7A877D] focus:border-[#2F5238] focus:outline-none focus:ring-2 focus:ring-[#2F5238]/15 sm:w-48"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustom}
                      className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold text-white transition-colors ${
                        isNonVegTheme
                          ? 'bg-[#9C352D] hover:bg-[#822B24]'
                          : 'bg-[#2F5238] hover:bg-[#23402B]'
                      }`}
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t('Add', 'जोड़ें')}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Group Tabs */}
              {!ingredientSearch.trim() && (
                <div className="mt-4 flex flex-wrap gap-1.5 border-b border-black/5 pb-3">
                  {visibleGroups.map((group) => {
                    const active = group.id === activeGroup;
                    const groupWarm = group.tone === 'non-veg';
                    return (
                      <button
                        key={group.id}
                        type="button"
                        onClick={() => setActiveGroup(group.id)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? groupWarm
                              ? 'bg-[#9C352D] text-white'
                              : 'bg-[#2F5238] text-white'
                            : groupWarm
                              ? 'bg-[#F8ECE8] text-[#7D2B25] hover:bg-[#F1DBD5]'
                              : 'bg-[#EFF4EE] text-[#2B4A33] hover:bg-[#E1ECE0]'
                        }`}
                      >
                        {isHindi ? GROUP_LABEL_HI[group.id].label : group.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Ingredient Chips */}
              <div className="mt-4 flex flex-wrap gap-2">
                {filteredGroupItems.length > 0 ? (
                  filteredGroupItems.map((item) => {
                    const selected = selectedIngredients.some(
                      (i) => i.toLowerCase() === item.toLowerCase()
                    );
                    const isNonVegItem =
                      INGREDIENT_GROUPS.find((g) => g.id === 'non-veg-proteins')?.items.includes(
                        item
                      ) ?? false;

                    return (
                      <motion.button
                        key={item}
                        whileTap={{ scale: 0.94 }}
                        type="button"
                        onClick={() => toggleIngredient(item)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-all ${
                          selected
                            ? isNonVegItem
                              ? 'border-[#9C352D] bg-[#9C352D] text-white shadow-sm'
                              : 'border-[#2F5238] bg-[#2F5238] text-white shadow-sm'
                            : isNonVegItem
                              ? 'border-[#E6C9C3] bg-[#FDF5F3] text-[#6D2822] hover:border-[#B85950]'
                              : 'border-[#D5E1D2] bg-white text-[#233227] hover:border-[#5D8A65] hover:bg-[#F4F9F3]'
                        }`}
                      >
                        {selected && <Check className="h-3 w-3 shrink-0" aria-hidden="true" />}
                        <span>{getIngredientDisplayName(item, isHindi)}</span>
                      </motion.button>
                    );
                  })
                ) : (
                  <p className="text-xs text-[#6B766E]">
                    {t(
                      'No matching ingredient found. Use “Add custom ingredient” above to include it!',
                      'यह सामग्री नहीं मिली। ऊपर “अपनी सामग्री लिखें” बॉक्स से इसे जोड़ सकते हैं!'
                    )}
                  </p>
                )}
              </div>
            </div>

            {/* Row 4: Action Bar */}
            <div className="mt-7 flex flex-col gap-4 border-t border-black/5 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-semibold text-[#5B685E]">
                  {t('Number of dishes:', 'डिश की संख्या:')}
                </span>
                <div className="inline-flex rounded-full border border-[#D4DFD1] bg-[#F4F7F3] p-0.5">
                  {([2, 3] as const).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setDishCount(n)}
                      className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
                        dishCount === n
                          ? isNonVegTheme
                            ? 'bg-[#9C352D] text-white'
                            : 'bg-[#2F5238] text-white'
                          : 'text-[#4D5A50] hover:text-[#1E2620]'
                      }`}
                    >
                      {t(`${n} Dishes`, `${n} डिश`)}
                    </button>
                  ))}
                </div>
                {historyNames.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearHistory}
                    className="text-xs font-medium text-[#67736A] underline-offset-2 hover:text-[#1E2620] hover:underline"
                  >
                    {t(
                      `Avoiding ${historyNames.length} seen · Reset`,
                      `${historyNames.length} पुरानी डिश छोड़ रहे हैं · रीसेट`
                    )}
                  </button>
                )}
              </div>

              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                disabled={isLoading || selectedIngredients.length === 0}
                onClick={() => fetchSuggestions(dishes.length > 0)}
                className={`inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white shadow-md transition-all disabled:cursor-not-allowed disabled:opacity-55 ${
                  isNonVegTheme
                    ? 'bg-[#9C352D] hover:bg-[#822B24] shadow-[#9C352D]/25'
                    : 'bg-[#2F5238] hover:bg-[#23402B] shadow-[#2F5238]/25'
                }`}
              >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>{t('Creating Fresh Dishes...', 'नई डिश तैयार हो रही हैं...')}</span>
                    </>
                  ) : (
                  <span>
                    {dishes.length > 0
                      ? t('Suggest Different Dishes', 'दूसरी नई डिश सुझाएं')
                      : t('Suggest Dishes & Recipes', 'डिश व रेसिपी सुझाएं')}
                  </span>
                )}
              </motion.button>
            </div>
              </>
            )}

            {/* Inline Error Alert */}
            <AnimatePresence>
              {errorMsg && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  role="alert"
                  className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5B8B2] bg-[#FDF1EF] px-4 py-3 text-sm text-[#7D2B25]"
                >
                  <span>{errorMsg}</span>
                  <button
                    type="button"
                    onClick={() => fetchSuggestions(false)}
                    className="rounded-full bg-[#9C352D] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#822B24]"
                  >
                    {t('Try Again', 'फिर से कोशिश करें')}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.section>

        {/* Results Section */}
        <div ref={resultsRef} className="mt-10 scroll-mt-24">
          <AnimatePresence mode="wait">
            {isLoading && (
              <motion.div
                key="loading-grid"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-center gap-3 text-sm font-medium text-[#2F5238]">
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <motion.span
                    key={loadingMsgIdx}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    {loadingMessages[loadingMsgIdx]}
                  </motion.span>
                </div>

                <div
                  className={`grid grid-cols-1 gap-6 ${
                    isByNameMode ? 'mx-auto max-w-2xl' : 'lg:grid-cols-3'
                  }`}
                >
                  {Array.from({ length: isByNameMode ? 1 : dishCount }).map((_, idx) => (
                    <div
                      key={idx}
                      className="overflow-hidden rounded-2xl border border-[#D4DFD1] bg-white shadow-sm"
                    >
                      <div className="aspect-[4/3] w-full animate-pulse bg-[#E8EFE6]" />
                      <div className="space-y-3 p-5">
                        <div className="h-4 w-1/3 animate-pulse rounded bg-[#EBF1EA]" />
                        <div className="h-6 w-4/5 animate-pulse rounded bg-[#E4ECE2]" />
                        <div className="h-10 w-full animate-pulse rounded bg-[#EDF2EC]" />
                        <div className="space-y-2 pt-2">
                          <div className="h-3 w-full animate-pulse rounded bg-[#EFF4EE]" />
                          <div className="h-3 w-5/6 animate-pulse rounded bg-[#EFF4EE]" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {!isLoading && dishes.length > 0 && (
              <motion.div
                key={`results-${historyNames.length}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
              >
                <div
                  className={`mb-7 flex flex-col gap-4 rounded-2xl border bg-white/92 px-5 py-5 shadow-[0_8px_24px_-14px_rgba(24,36,26,0.14)] sm:flex-row sm:items-center sm:justify-between sm:px-7 ${
                    isNonVegTheme ? 'border-[#E3C6BF]' : 'border-[#CBE0C8]'
                  }`}
                >
                  <div className="max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2
                        className={`font-serif text-2xl font-bold tracking-tight sm:text-[1.85rem] ${
                          isNonVegTheme ? 'text-[#3A1B18]' : 'text-[#18291D]'
                        }`}
                      >
                        {dishes.length === 1
                          ? t('Your Requested Recipe', 'आपकी पूछी गई रेसिपी')
                          : t('Freshly Created For You', 'आपके लिए ताज़ा सुझाव')}
                      </h2>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          isNonVegTheme
                            ? 'bg-[#F8ECE9] text-[#8B322C]'
                            : 'bg-[#E9F2E7] text-[#2B5235]'
                        }`}
                      >
                        {isHindi
                          ? `${dishes.length} डिश`
                          : `${dishes.length} ${dishes.length === 1 ? 'dish' : 'dishes'}`}
                      </span>
                      {lastAudienceLabel ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#16A34A]/30 bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-bold text-[#166534]">
                          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                          <span>
                            {t(
                              `Tailored for ${lastAudienceLabel}`,
                              `${lastAudienceLabel} के अनुसार`
                            )}
                          </span>
                        </span>
                      ) : (
                        <span className="rounded-full border border-[#D4DFD1] bg-[#F4F8F3] px-2.5 py-0.5 text-[11px] font-semibold text-[#4B5F50]">
                          {t('General Recipe', 'सामान्य रेसिपी')}
                        </span>
                      )}
                    </div>
                    {styleNote && (
                      <p className="mt-1.5 text-sm leading-relaxed text-[#526056]">{styleNote}</p>
                    )}
                    {isTranslating && (
                      <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2B5235]">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        <span>
                          {language === 'hi'
                            ? 'रेसिपी हिन्दी में बदली जा रही हैं...'
                            : 'Translating recipes to English...'}
                        </span>
                      </p>
                    )}
                    {!isTranslating && translateError && (
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#8B322C]">
                        <span>{translateError}</span>
                        <button
                          type="button"
                          onClick={() => fetchSuggestions(false, language)}
                          className="font-semibold underline underline-offset-2"
                        >
                          {t('Regenerate now', 'दोबारा बनाएं')}
                        </button>
                      </div>
                    )}
                  </div>

                  <motion.button
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    onClick={() =>
                      isByNameMode
                        ? window.scrollTo({ top: 0, behavior: 'smooth' })
                        : fetchSuggestions(true)
                    }
                    className={`inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors sm:text-sm ${
                      isNonVegTheme
                        ? 'bg-[#9C352D] hover:bg-[#822B24]'
                        : 'bg-[#2F5238] hover:bg-[#23402B]'
                    }`}
                  >
                    {isByNameMode ? (
                      <>
                        <Search className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t('Search Another Dish', 'दूसरी डिश खोजें')}</span>
                      </>
                    ) : (
                      <>
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t('Give Me Different Dishes', 'नई अलग डिश दिखाएं')}</span>
                      </>
                    )}
                  </motion.button>
                </div>

                <div
                  className={`grid grid-cols-1 gap-6 ${
                    dishes.length === 1
                      ? 'mx-auto max-w-2xl'
                      : dishes.length === 2
                        ? 'lg:grid-cols-2'
                        : 'lg:grid-cols-3'
                  }`}
                >
                  {dishes.map((dish, idx) => (
                    <SuggestedDishCard
                      key={`${batchId}-${idx}`}
                      dish={dish}
                      imageSrc={dishImages[idx] || ''}
                      isImageLoading={Boolean(dishImageLoading[idx])}
                      isAiImage={Boolean(dishImageIsAi[idx])}
                      index={idx}
                      audienceLabel={lastAudienceLabel}
                      onOpenRecipe={() => setOpenRecipeIdx(idx)}
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Full Recipe & Nutrition Reader Modal */}
      <AnimatePresence>
        {activeModalDish && (
          <RecipeReaderModal
            dish={activeModalDish}
            imageSrc={activeModalImage}
            audienceLabel={lastAudienceLabel}
            isTranslating={isTranslating}
            resetKey={`${batchId}-${openRecipeIdx}`}
            onClose={() => setOpenRecipeIdx(null)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

interface SuggestedDishCardProps {
  dish: SuggestedDish;
  imageSrc: string;
  isImageLoading?: boolean;
  isAiImage?: boolean;
  index: number;
  audienceLabel?: string;
  onOpenRecipe: () => void;
}

function SuggestedDishCard({
  dish,
  imageSrc,
  isImageLoading = false,
  isAiImage = false,
  index,
  audienceLabel = '',
  onOpenRecipe,
}: SuggestedDishCardProps) {
  const { isHindi, t } = useLanguage();
  const isVeg = dish.diet === 'veg';
  const nut = dish.nutrition;

  const macroBars = [
    { label: t('Protein', 'प्रोटीन'), value: nut.proteinGrams, unit: 'g', max: 45, bar: isVeg ? 'bg-[#2E6B3E]' : 'bg-[#A3362F]' },
    { label: t('Carbs', 'कार्ब्स'), value: nut.carbsGrams, unit: 'g', max: 80, bar: 'bg-[#4E7A5B]' },
    { label: t('Healthy Fat', 'हेल्दी फैट'), value: nut.fatGrams, unit: 'g', max: 35, bar: 'bg-[#B07A3A]' },
    { label: t('Fiber', 'फाइबर'), value: nut.fiberGrams, unit: 'g', max: 16, bar: 'bg-[#3B6D70]' },
  ];

  return (
    <motion.article
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.48,
        delay: index * 0.1,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -5 }}
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border bg-white transition-all duration-300 ${
        isVeg
          ? 'border-[#C9DBC6] bg-gradient-to-b from-white to-[#F4F9F2] shadow-[0_8px_26px_-14px_rgba(32,58,38,0.2)] hover:border-[#6E9E75]'
          : 'border-[#E2C2BB] bg-gradient-to-b from-white to-[#FDF3F0] shadow-[0_8px_26px_-14px_rgba(130,42,36,0.2)] hover:border-[#C2786F]'
      }`}
    >
      {/* Appetizing Food Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFF3EE]">
        {imageSrc ? (
          <motion.img
            key={isAiImage ? 'ai-photo' : 'dish-photo'}
            src={imageSrc}
            alt={dish.name}
            referrerPolicy="no-referrer"
            initial={{ opacity: isAiImage ? 0.35 : 1, scale: isAiImage ? 1.03 : 1.07 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: isAiImage ? 0 : index * 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
          />
        ) : isImageLoading ? (
          <div className="flex h-full w-full animate-pulse flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#E7EFE5] via-[#EFF5EC] to-[#E2ECDF] text-[#2F5238]">
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            <span className="text-xs font-medium">{t('Generating photo…', 'फ़ोटो बन रही है…')}</span>
          </div>
        ) : (
          <div
            className={`flex h-full w-full flex-col items-center justify-center gap-2 px-4 text-center ${
              isVeg
                ? 'bg-gradient-to-br from-[#ECF4EA] to-[#DDE9DB] text-[#2F5238]'
                : 'bg-gradient-to-br from-[#F9ECE8] to-[#EFD9D3] text-[#8B322C]'
            }`}
          >
            <UtensilsCrossed className="h-8 w-8 opacity-45" aria-hidden="true" />
            <span className="max-w-[200px] text-xs font-semibold leading-snug opacity-80">
              {dish.name}
            </span>
          </div>
        )}
        <div className="absolute left-3.5 top-3.5">
          <DietBadge diet={dish.diet} size="sm" />
        </div>
        <span
          className={`absolute right-3.5 top-3.5 rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm ${
            isVeg ? 'bg-[#203626]/85 text-[#EBF3EA]' : 'bg-[#4E1E1A]/85 text-[#FBECE8]'
          }`}
        >
          {isHindi ? DISH_TYPE_HI[dish.type] || dish.type : dish.type}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#5E6A61]">
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {dish.totalTime}
          </span>
          <span aria-hidden="true">•</span>
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Flame className="h-3.5 w-3.5" aria-hidden="true" />
            {nut.calories} kcal
          </span>
          <span aria-hidden="true">•</span>
          <span>{dish.cuisineStyle}</span>
        </div>

        <h3
          className={`mt-2 text-xl font-bold leading-snug tracking-tight ${
            isVeg ? 'text-[#1B2A1F]' : 'text-[#361B18]'
          }`}
        >
          {dish.name}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-[#556159]">{dish.tagline}</p>

        {/* Healthy Makeover Badge & Swaps Preview */}
        {dish.healthierSwaps && dish.healthierSwaps.length > 0 && (
          <div className="mt-3.5 rounded-xl border border-[#C6DEC2] bg-[#EFF7EE] p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1F5E34]">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {dish.isHealthyMakeover
                  ? t('Healthy Makeover Swaps', 'हेल्दी बदलाव')
                  : t('Healthier Upgrades', 'बेहतर हेल्दी बदलाव')}
              </span>
            </div>
            <ul className="mt-2 space-y-1.5 text-[11.5px] leading-snug text-[#27402E]">
              {dish.healthierSwaps.slice(0, 2).map((swap, i) => (
                <li key={i} className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded bg-[#FDECE7] px-1.5 py-0.5 font-medium text-[#8C3626] line-through decoration-[#8C3626]/60">
                    {swap.unhealthy}
                  </span>
                  <span className="font-bold text-[#1F5E34]" aria-hidden="true">→</span>
                  <span className="rounded bg-white px-1.5 py-0.5 font-semibold text-[#184B28] shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                    {swap.healthyAlternative}
                  </span>
                </li>
              ))}
            </ul>
            {dish.healthierSwaps.length > 2 && (
              <p className="mt-1.5 text-[10.5px] font-medium text-[#3B6B47]">
                {t(
                  `+${dish.healthierSwaps.length - 2} more healthier swap${dish.healthierSwaps.length - 2 > 1 ? 's' : ''} inside recipe`,
                  `रेसिपी में +${dish.healthierSwaps.length - 2} और हेल्दी बदलाव देखें`
                )}
              </p>
            )}
          </div>
        )}

        {/* Tailored Health Note (when a family member is selected) */}
        {(dish.tailoredNote || dish.watchOutNote) && (
          <TailoredHealthCallout
            audienceLabel={audienceLabel}
            tailoredNote={dish.tailoredNote}
            watchOutNote={dish.watchOutNote}
            variant="card"
          />
        )}

        {/* Animated Nutrition Macro Bars */}
        <div
          className={`mt-4 rounded-xl border p-3.5 ${
            isVeg ? 'border-[#DCE8DA] bg-[#F5F9F4]' : 'border-[#EED8D3] bg-[#FCF4F2]'
          }`}
        >
          <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-[#5A675D]">
            {t(
              `Nutrition Per Serving (${dish.servings})`,
              `प्रति प्लेट पोषण (${dish.servings})`
            )}
          </p>
          <div className="space-y-2">
            {macroBars.map((m, i) => {
              const pct = Math.min(100, Math.max(6, (m.value / m.max) * 100));
              return (
                <div key={m.label}>
                  <div className="mb-0.5 flex items-center justify-between text-[11.5px] font-semibold">
                    <span className="text-[#3A473E]">{m.label}</span>
                    <span className="tabular-nums text-[#1E2620]">
                      {m.value}
                      {m.unit}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/8">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{
                        duration: 0.75,
                        delay: 0.15 + index * 0.1 + i * 0.06,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className={`h-full rounded-full ${m.bar}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {nut.keyMicronutrients.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {nut.keyMicronutrients.slice(0, 4).map((micro) => (
                <span
                  key={micro}
                  className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-[#3E4C42] shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                >
                  {micro}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Body Health Benefits */}
        {dish.healthBenefits.length > 0 && (
          <div className="mt-4">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5A675D]">
              <HeartPulse className="h-3.5 w-3.5 text-[#2F5238]" aria-hidden="true" />
              <span>{t('What Nutrition It Provides', 'इससे शरीर को क्या मिलता है')}</span>
            </p>
            <ul className="mt-2 space-y-1.5 text-[13px] leading-snug text-[#46534A]">
              {dish.healthBenefits.slice(0, 2).map((benefit, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span
                    aria-hidden="true"
                    className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                      isVeg ? 'bg-[#2E6B3E]' : 'bg-[#A3362F]'
                    }`}
                  />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Action Button Opening Full Recipe Modal */}
        <div className="mt-auto pt-5">
          <button
            type="button"
            onClick={onOpenRecipe}
            className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white transition-colors ${
              isVeg
                ? 'bg-[#2F5238] hover:bg-[#23402B]'
                : 'bg-[#9C352D] hover:bg-[#822B24]'
            }`}
          >
            <ChefHat className="h-4 w-4" aria-hidden="true" />
            <span>{t('View Full Recipe & Steps', 'पूरी रेसिपी और विधि देखें')}</span>
          </button>
        </div>
      </div>
    </motion.article>
  );
}

interface RecipeReaderModalProps {
  dish: SuggestedDish;
  imageSrc: string;
  audienceLabel?: string;
  isTranslating?: boolean;
  resetKey: string;
  onClose: () => void;
}

function RecipeReaderModal({
  dish,
  imageSrc,
  audienceLabel = '',
  isTranslating = false,
  resetKey,
  onClose,
}: RecipeReaderModalProps) {
  const { isHindi, t } = useLanguage();
  const isVeg = dish.diet === 'veg';
  const [checkedItems, setCheckedItems] = useState<number[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCheckedItems([]);
    setCopied(false);
  }, [resetKey]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  const toggleCheck = (idx: number) => {
    setCheckedItems((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const handleCopyRecipe = async () => {
    const lines = isHindi
      ? [
          `${dish.name} (${dish.diet === 'veg' ? 'शाकाहारी' : 'नॉन-वेज'} · ${DISH_TYPE_HI[dish.type] || dish.type})`,
          dish.tagline,
          `तैयारी: ${dish.prepTime} | पकाना: ${dish.cookTime} | कुल समय: ${dish.totalTime} | मात्रा: ${dish.servings}`,
          '',
          'सामग्री:',
          ...dish.fullIngredients.map(
            (ing) => `- ${ing.amount} ${ing.item}${ing.note ? ` (${ing.note})` : ''}`
          ),
          '',
          'विधि:',
          ...dish.steps.map((step, i) => `${i + 1}. ${step}`),
          '',
          `प्रति प्लेट पोषण: ${dish.nutrition.calories} kcal, प्रोटीन ${dish.nutrition.proteinGrams}g, कार्ब्स ${dish.nutrition.carbsGrams}g, फैट ${dish.nutrition.fatGrams}g, फाइबर ${dish.nutrition.fiberGrams}g`,
        ]
      : [
          `${dish.name} (${dish.diet === 'veg' ? 'Vegetarian' : 'Non-Vegetarian'} · ${dish.type})`,
          dish.tagline,
          `Prep: ${dish.prepTime} | Cook: ${dish.cookTime} | Total: ${dish.totalTime} | Servings: ${dish.servings}`,
          '',
          'Ingredients:',
          ...dish.fullIngredients.map(
            (ing) => `- ${ing.amount} ${ing.item}${ing.note ? ` (${ing.note})` : ''}`
          ),
          '',
          'Steps:',
          ...dish.steps.map((step, i) => `${i + 1}. ${step}`),
          '',
          `Nutrition per serving: ${dish.nutrition.calories} kcal, Protein ${dish.nutrition.proteinGrams}g, Carbs ${dish.nutrition.carbsGrams}g, Fat ${dish.nutrition.fatGrams}g, Fiber ${dish.nutrition.fiberGrams}g`,
        ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors in restricted browsers
    }
  };

  const ingredientRows =
    dish.fullIngredients.length > 0
      ? dish.fullIngredients
      : [...dish.matchedIngredients, ...dish.extraIngredients].map((item) => ({
          item,
          amount: isHindi ? 'आवश्यकतानुसार' : 'as needed',
          note: '',
        }));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#0D1610]/70 p-4 backdrop-blur-sm sm:p-6"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={dish.name}
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.97 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className={`relative my-6 w-full max-w-3xl overflow-hidden rounded-3xl border bg-white shadow-2xl ${
          isVeg ? 'border-[#C6DAC3]' : 'border-[#E2C2BB]'
        }`}
      >
        {/* Top Hero Image */}
        <div className="relative h-60 w-full overflow-hidden bg-[#1D2820] sm:h-72">
          {imageSrc ? (
            <img
              src={imageSrc}
              alt={dish.name}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          ) : (
            <div
              className={`flex h-full w-full items-center justify-center ${
                isVeg
                  ? 'bg-gradient-to-br from-[#1F3A26] to-[#2F5238] text-[#D7E9D4]'
                  : 'bg-gradient-to-br from-[#4D1E1A] to-[#7D2B25] text-[#F5DCD6]'
              }`}
            >
              <UtensilsCrossed className="h-12 w-12 opacity-40" aria-hidden="true" />
            </div>
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close recipe"
            className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#1B241E] shadow-md transition-transform hover:scale-105"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="absolute left-4 top-4 flex items-center gap-2">
            <DietBadge diet={dish.diet} size="sm" />
            <span className="rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
              {isHindi ? DISH_TYPE_HI[dish.type] || dish.type : dish.type}
            </span>
          </div>

          <div className="absolute bottom-5 left-5 right-5">
            <h2 className="font-serif text-2xl font-bold leading-tight text-white sm:text-3xl">
              {dish.name}
            </h2>
            <p className="mt-1 text-sm text-white/90">{dish.tagline}</p>
          </div>
        </div>

        <div className="p-5 sm:p-7">
          {/* Timing & Copy Action */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2 text-xs font-semibold">
              {[
                { label: t('Prep', 'तैयारी'), val: dish.prepTime },
                { label: t('Cook', 'पकाना'), val: dish.cookTime },
                { label: t('Total', 'कुल'), val: dish.totalTime },
                { label: t('Servings', 'मात्रा'), val: dish.servings },
                {
                  label: t('Level', 'कठिनाई'),
                  val: isHindi ? DIFFICULTY_HI[dish.difficulty] || dish.difficulty : dish.difficulty,
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className={`rounded-xl px-3 py-1.5 ${
                    isVeg ? 'bg-[#EFF5EE] text-[#26462F]' : 'bg-[#F9ECE9] text-[#7D2B25]'
                  }`}
                >
                  <span className="opacity-70">{stat.label}: </span>
                  <span>{stat.val}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isTranslating && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF5EC] px-3 py-1.5 text-xs font-semibold text-[#23492D]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>{t('Translating...', 'हिन्दी में अनुवाद हो रहा है...')}</span>
                </span>
              )}
              <button
                type="button"
                onClick={handleCopyRecipe}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D4DFD1] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#2B3930] hover:bg-[#F3F7F2]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#2E6B3E]" aria-hidden="true" />
                    <span>{t('Copied!', 'कॉपी हो गया!')}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('Copy Recipe', 'रेसिपी कॉपी करें')}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {(dish.tailoredNote || dish.watchOutNote) && (
            <TailoredHealthCallout
              audienceLabel={audienceLabel}
              tailoredNote={dish.tailoredNote}
              watchOutNote={dish.watchOutNote}
              variant="modal"
            />
          )}

          {/* Full Healthy Makeover Swaps Breakdown */}
          {dish.healthierSwaps && dish.healthierSwaps.length > 0 && (
            <div className="mt-5 rounded-2xl border border-[#C3DCC0] bg-gradient-to-br from-[#F0F8EE] to-[#E7F3E5] p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1B5730]">
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {dish.isHealthyMakeover
                    ? t('Healthy Makeover — What We Replaced', 'हेल्दी बदलाव — क्या बदला गया')
                    : t('Healthier Ingredient Upgrades', 'बेहतर हेल्दी बदलाव')}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {dish.healthierSwaps.map((swap, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-[#D4E6D1] bg-white/95 p-3 text-xs shadow-[0_2px_8px_-6px_rgba(24,52,32,0.2)]"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded bg-[#FDECE7] px-1.5 py-0.5 font-medium text-[#8C3626] line-through decoration-[#8C3626]/60">
                        {swap.unhealthy}
                      </span>
                      <span className="font-bold text-[#1F5E34]" aria-hidden="true">→</span>
                      <span className="rounded bg-[#E9F5E7] px-1.5 py-0.5 font-semibold text-[#184B28]">
                        {swap.healthyAlternative}
                      </span>
                    </div>
                    {swap.reason && (
                      <p className="mt-1.5 leading-relaxed text-[#46594B]">{swap.reason}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Two-column Ingredients + Steps */}
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-12">
            {/* Measured Ingredients */}
            <div
              className={`rounded-2xl border p-4 md:col-span-5 ${
                isVeg ? 'border-[#D5E3D2] bg-[#F5F9F4]' : 'border-[#EBD6D0] bg-[#FDF5F3]'
              }`}
            >
              <h3
                className={`text-sm font-bold uppercase tracking-wider ${
                  isVeg ? 'text-[#26462F]' : 'text-[#7D2B25]'
                }`}
              >
                {t('Ingredients', 'सामग्री')}
              </h3>
              <p className="mt-0.5 text-[11px] text-[#606D64]">
                {t(
                  'Tap items to check them off while cooking.',
                  'बनाते समय जो सामान मिल जाए उस पर टिक लगा दें।'
                )}
              </p>

              <ul className="mt-3 space-y-2">
                {ingredientRows.map((ing, idx) => {
                  const checked = checkedItems.includes(idx);
                  return (
                    <li key={`${ing.item}-${idx}`}>
                      <button
                        type="button"
                        onClick={() => toggleCheck(idx)}
                        className={`flex w-full items-start gap-2.5 rounded-lg p-1.5 text-left text-sm transition-colors hover:bg-white/70 ${
                          checked ? 'opacity-55' : ''
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                            checked
                              ? isVeg
                                ? 'border-[#2F5238] bg-[#2F5238] text-white'
                                : 'border-[#9C352D] bg-[#9C352D] text-white'
                              : 'border-[#B6C4B8] bg-white'
                          }`}
                        >
                          {checked && <Check className="h-3 w-3" />}
                        </span>
                        <span className={checked ? 'line-through' : ''}>
                          <strong className="font-semibold text-[#1E2620]">{ing.amount}</strong>{' '}
                          <span className="text-[#39453D]">{ing.item}</span>
                          {ing.note && (
                            <span className="text-xs text-[#6B766E]"> · {ing.note}</span>
                          )}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Step-by-Step Instructions */}
            <div className="md:col-span-7">
              <h3
                className={`text-sm font-bold uppercase tracking-wider ${
                  isVeg ? 'text-[#26462F]' : 'text-[#7D2B25]'
                }`}
              >
                {t('Step-by-Step Method', 'बनाने की आसान विधि')}
              </h3>

              <ol className="mt-3 space-y-3.5">
                {dish.steps.map((step, idx) => (
                  <li key={idx} className="flex gap-3">
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${
                        isVeg ? 'bg-[#2F5238]' : 'bg-[#9C352D]'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <p className="text-sm leading-relaxed text-[#334037]">{step}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Complete Nutrition Summary & Body Health */}
          <div className="mt-6 rounded-2xl border border-[#DCE4DA] bg-[#FAFBF9] p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#556358]">
              {t(
                'Complete Nutrition Snapshot (Per Serving)',
                'पूरा पोषण विवरण (प्रति प्लेट)'
              )}
            </h3>
            <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-6">
              {[
                { label: t('Calories', 'कैलोरी'), val: `${dish.nutrition.calories}`, unit: 'kcal' },
                { label: t('Protein', 'प्रोटीन'), val: `${dish.nutrition.proteinGrams}`, unit: 'g' },
                { label: t('Carbs', 'कार्ब्स'), val: `${dish.nutrition.carbsGrams}`, unit: 'g' },
                { label: t('Fat', 'फैट'), val: `${dish.nutrition.fatGrams}`, unit: 'g' },
                { label: t('Fiber', 'फाइबर'), val: `${dish.nutrition.fiberGrams}`, unit: 'g' },
                { label: t('Sugar', 'चीनी'), val: `${dish.nutrition.sugarGrams}`, unit: 'g' },
              ].map((tile) => (
                <div
                  key={tile.label}
                  className="rounded-xl border border-[#E4EAE2] bg-white px-2.5 py-2 text-center"
                >
                  <p className="text-[10.5px] font-medium text-[#6B766E]">{tile.label}</p>
                  <p className="mt-0.5 text-sm font-bold tabular-nums text-[#1E2620]">
                    {tile.val}
                    <span className="ml-0.5 text-[10px] font-medium text-[#6B766E]">
                      {tile.unit}
                    </span>
                  </p>
                </div>
              ))}
            </div>

            {dish.healthBenefits.length > 0 && (
              <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-[#46534A]">
                {dish.healthBenefits.map((benefit, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <HeartPulse
                      className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                        isVeg ? 'text-[#2E6B3E]' : 'text-[#A3362F]'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Serving & Smart Swap Tips */}
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {dish.servingSuggestion && (
              <div className="rounded-xl border border-[#DCE6DA] bg-[#F4F8F3] p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#2F5238]">
                  {t('Serving Tip', 'परोसने का तरीका')}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#3D4B41]">
                  {dish.servingSuggestion}
                </p>
              </div>
            )}
            {dish.smartSwapTip && (
              <div className="rounded-xl border border-[#E6DFC8] bg-[#FCF9F0] p-3.5">
                <p className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#6E5623]">
                  <Repeat2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('Smart Ingredient Swap', 'आसान बदलाव विकल्प')}</span>
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#4E4226]">{dish.smartSwapTip}</p>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

interface TailoredHealthCalloutProps {
  audienceLabel?: string;
  tailoredNote?: string;
  watchOutNote?: string;
  variant: 'card' | 'modal';
}

function TailoredHealthCallout({
  audienceLabel = '',
  tailoredNote,
  watchOutNote,
  variant,
}: TailoredHealthCalloutProps) {
  const { t } = useLanguage();
  const isModal = variant === 'modal';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className={`relative overflow-hidden rounded-2xl border border-[#A4CFA9] bg-gradient-to-br from-[#DCF2E2] via-[#ECF7EE] to-[#F7F0DC] shadow-[0_12px_28px_-18px_rgba(20,68,38,0.28)] ${
        isModal ? 'mt-5 p-4 sm:p-5' : 'mt-3.5 p-3.5'
      }`}
    >
      {/* Top specular highlight hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/90 to-transparent"
      />
      {/* Left accent stripe */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-3 left-0 w-1 rounded-r-full bg-gradient-to-b from-[#22C55E] via-[#15803D] to-[#D97706]/80"
      />

      <div className="relative space-y-3 pl-1.5">
        {/* Personalized Adaptation Section */}
        {tailoredNote && (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={`flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#16A34A] to-[#14532D] text-white shadow-[0_6px_14px_-6px_rgba(21,128,61,0.65)] ${
                    isModal ? 'h-8 w-8' : 'h-7 w-7'
                  }`}
                >
                  <ShieldCheck className={isModal ? 'h-4 w-4' : 'h-3.5 w-3.5'} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#1B6B38]">
                    {t('Personalized Adaptation', 'खास बदलाव')}
                  </p>
                  {audienceLabel && (
                    <p
                      className={`font-display font-bold leading-tight text-[#0F2F1B] ${
                        isModal ? 'text-sm' : 'text-xs'
                      }`}
                    >
                      {t(`For ${audienceLabel}`, `${audienceLabel} के लिए`)}
                    </p>
                  )}
                </div>
              </div>

              <span className="inline-flex items-center rounded-full border border-[#16A34A]/25 bg-white/80 px-2.5 py-0.5 text-[10px] font-bold text-[#14532D] shadow-sm">
                {t('Profile Matched', 'प्रोफ़ाइल के अनुसार')}
              </span>
            </div>

            <p
              className={`leading-relaxed text-[#1B4229] ${
                isModal ? 'text-[13.5px]' : 'text-[12.5px]'
              }`}
            >
              {tailoredNote}
            </p>
          </div>
        )}

        {/* Separated Warm-Amber Caution Callout */}
        {watchOutNote && (
          <div className="flex items-start gap-2.5 rounded-xl border border-[#E6C77E]/85 bg-gradient-to-r from-[#FDF3D7]/95 via-[#FEF7E3]/92 to-[#FBF4E4]/90 px-3 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#D97706]/15 text-[#B45309]">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#9A580A]">
                {t('Heads Up', 'ध्यान दें')}
              </p>
              <p
                className={`mt-0.5 leading-snug text-[#68400A] ${
                  isModal ? 'text-xs' : 'text-[11.5px]'
                }`}
              >
                {watchOutNote}
              </p>
            </div>
          </div>
        )}

        {/* Subtle Non-Medical Disclaimer inside Modal */}
        {isModal && (
          <p className="flex items-center gap-1.5 border-t border-[#A4CFA9]/50 pt-2.5 text-[11px] font-medium text-[#3C5C46]">
            <Info className="h-3.5 w-3.5 shrink-0 text-[#2E6B3E]" aria-hidden="true" />
            <span>{t('This is not medical advice.', 'यह चिकित्सीय सलाह नहीं है।')}</span>
          </p>
        )}
      </div>
    </motion.div>
  );
}
