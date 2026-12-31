import { useState, useRef, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera,
  Upload,
  ScanText,
  RotateCcw,
  Copy,
  Check,
  AlertCircle,
  ShieldAlert,
  Shield,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  FlaskConical,
  FileText,
  ImagePlus,
  Loader2,
  HeartPulse,
  Scale,
  ThumbsUp,
  AlertTriangle,
  Users,
  ArrowLeftRight,
  X,
} from 'lucide-react';
import FamilyMemberSelector from '../components/FamilyMemberSelector';
import ForYouCard from '../components/ForYouCard';
import ComparePacketsPanel from '../components/ComparePacketsPanel';
import { useLanguage } from '../context/LanguageContext';
import { resolveAssetUrl } from '../utils/assetUrl';
import type { LabelMetricsForProfile } from '../types/healthProfile';
import type { FamilyMember } from '../types/familyProfiles';
import {
  evaluateLabelForMember,
  loadFamilyProfiles,
} from '../utils/familyProfiles';

interface ScannedIngredient {
  name: string;
  purpose: string;
  explanation: string;
  level: 'neutral' | 'moderate' | 'limit';
}

interface BodyHealthEffect {
  area: string;
  impact: 'positive' | 'neutral' | 'caution';
  effect: string;
}

interface RecommendedIntake {
  frequency: string;
  portionGuide: string;
  advice: string;
  bestFor: string[];
  limitFor: string[];
}

interface LabelScanResult {
  readable: boolean;
  unreadableReason: string;
  productGuess: string;
  extractedText: string;
  summary: string;
  overallRating: number;
  overallLevel: 'Balanced Everyday Choice' | 'Occasional Treat' | 'Limit Frequent Use';
  allergens: string[];
  sugarPer100?: number | null;
  sodiumPer100?: number | null;
  productKind?: 'food' | 'drink' | null;
  mayContain?: string | null;
  highlights: string[];
  healthyAspects?: string[];
  watchOutAspects?: string[];
  bodyHealthEffects?: BodyHealthEffect[];
  recommendedIntake?: RecommendedIntake;
  ingredients: ScannedIngredient[];
}

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

const LEVEL_META: Record<
  ScannedIngredient['level'],
  { label: string; hi: string; badge: string; dot: string; cardBorder: string }
> = {
  limit: {
    label: 'Watch frequency',
    hi: 'सीमित मात्रा में लें',
    badge: 'text-[#9A5212]',
    dot: 'bg-[#D97706]',
    cardBorder: 'border-[#ECD4B0]',
  },
  moderate: {
    label: 'Moderate',
    hi: 'मध्यम',
    badge: 'text-[#854D0E]',
    dot: 'bg-[#CA8A04]',
    cardBorder: 'border-[#ECE2B5]',
  },
  neutral: {
    label: 'Standard',
    hi: 'सामान्य',
    badge: 'text-[#15803D]',
    dot: 'bg-[#16A34A]',
    cardBorder: 'border-[#CFE3CC]',
  },
};

const OVERALL_LEVEL_HI: Record<LabelScanResult['overallLevel'], string> = {
  'Balanced Everyday Choice': 'रोज़ाना के लिए संतुलित विकल्प',
  'Occasional Treat': 'कभी-कभार के लिए',
  'Limit Frequent Use': 'बार-बार लेने से बचें',
};

function compressImageIfNeeded(file: File): Promise<{ dataUrl: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Empty image file.'));
        return;
      }

      // Skip canvas resize for HEIC/HEIF which some browsers cannot decode on canvas
      if (file.type === 'image/heic' || file.type === 'image/heif') {
        resolve({ dataUrl: result, mimeType: file.type });
        return;
      }

      const img = new Image();
      img.onerror = () => resolve({ dataUrl: result, mimeType: file.type || 'image/jpeg' });
      img.onload = () => {
        const maxDim = 1600;
        let { width, height } = img;
        if (width <= maxDim && height <= maxDim && file.size <= 1.8 * 1024 * 1024) {
          resolve({ dataUrl: result, mimeType: file.type || 'image/jpeg' });
          return;
        }

        const scale = Math.min(1, maxDim / Math.max(width, height));
        width = Math.round(width * scale);
        height = Math.round(height * scale);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ dataUrl: result, mimeType: file.type || 'image/jpeg' });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.86);
        resolve({ dataUrl: compressed, mimeType: 'image/jpeg' });
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

interface LastScanMemory {
  resultCache: { en?: LabelScanResult; hi?: LabelScanResult };
  resultLang: 'en' | 'hi';
  unreadableScan: LabelMetricsForProfile | null;
  previewUrl: string;
  imageMime: string;
  fileName: string;
  compareOpen?: boolean;
  secondPreviewUrl?: string;
  secondImageMime?: string;
  secondFileName?: string;
  secondScan?: LabelMetricsForProfile | null;
}

let lastScanMemory: LastScanMemory | null = null;

export default function LabelReader() {
  const { language, isHindi, t } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const secondFileInputRef = useRef<HTMLInputElement | null>(null);
  const secondCameraInputRef = useRef<HTMLInputElement | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const compareSectionRef = useRef<HTMLDivElement | null>(null);

  const [previewUrl, setPreviewUrl] = useState<string>(() => lastScanMemory?.previewUrl ?? '');
  const [imageMime, setImageMime] = useState<string>(() => lastScanMemory?.imageMime ?? 'image/jpeg');
  const [fileName, setFileName] = useState<string>(() => lastScanMemory?.fileName ?? '');
  const [dragActive, setDragActive] = useState(false);

  const [scanning, setScanning] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [error, setError] = useState<string>('');
  const [resultCache, setResultCache] = useState<{ en?: LabelScanResult; hi?: LabelScanResult }>(
    () => lastScanMemory?.resultCache ?? {}
  );
  const [resultLang, setResultLang] = useState<'en' | 'hi'>(() => lastScanMemory?.resultLang ?? 'en');
  const [scanVersion, setScanVersion] = useState(0);
  const [unreadableScan, setUnreadableScan] = useState<LabelMetricsForProfile | null>(
    () => lastScanMemory?.unreadableScan ?? null
  );
  const [copied, setCopied] = useState(false);
  const [levelFilter, setLevelFilter] = useState<'all' | 'limit' | 'moderate' | 'neutral'>('all');
  const [textViewMode, setTextViewMode] = useState<'clean' | 'raw'>('clean');
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>(() => loadFamilyProfiles());
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>(() =>
    loadFamilyProfiles().map((m) => m.id)
  );

  // Compare with a second packet state (local only; never sends profile to server/AI)
  const [compareOpen, setCompareOpen] = useState<boolean>(() => lastScanMemory?.compareOpen ?? false);
  const [secondPreviewUrl, setSecondPreviewUrl] = useState<string>(
    () => lastScanMemory?.secondPreviewUrl ?? ''
  );
  const [secondImageMime, setSecondImageMime] = useState<string>(
    () => lastScanMemory?.secondImageMime ?? 'image/jpeg'
  );
  const [secondFileName, setSecondFileName] = useState<string>(
    () => lastScanMemory?.secondFileName ?? ''
  );
  const [secondScanning, setSecondScanning] = useState(false);
  const [secondError, setSecondError] = useState('');
  const [secondScan, setSecondScan] = useState<LabelMetricsForProfile | null>(
    () => lastScanMemory?.secondScan ?? null
  );

  const result = resultCache[language] ?? resultCache[resultLang] ?? resultCache.en ?? resultCache.hi ?? null;
  const canonicalResult = resultCache[resultLang] ?? result;

  useEffect(() => {
    const source = resultCache[resultLang] ?? resultCache.en ?? resultCache.hi;
    if (!source || resultCache[language]) return;

    let cancelled = false;
    const translateCurrent = async () => {
      setTranslating(true);
      try {
        const apiBase = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/$/, '');
        const res = await fetch(`${apiBase}/api/translate-label`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            targetLanguage: language,
            report: source,
          }),
        });
        if (!res.ok) return;
        const translated = (await res.json()) as LabelScanResult;
        if (cancelled) return;
        setResultCache((prev) => ({ ...prev, [language]: translated }));
      } catch {
        // Keep existing language report visible if translation fails
      } finally {
        if (!cancelled) setTranslating(false);
      }
    };
    void translateCurrent();
    return () => {
      cancelled = true;
    };
  }, [language, resultCache, resultLang, scanVersion]);

  // Persist latest scan (and optional 2nd comparison packet) in module memory so /scan -> /profile -> /scan applies edits without re-scanning
  useEffect(() => {
    if (previewUrl || resultCache.en || resultCache.hi || unreadableScan) {
      lastScanMemory = {
        resultCache,
        resultLang,
        unreadableScan,
        previewUrl,
        imageMime,
        fileName,
        compareOpen,
        secondPreviewUrl,
        secondImageMime,
        secondFileName,
        secondScan,
      };
    } else {
      lastScanMemory = null;
    }
  }, [
    resultCache,
    resultLang,
    unreadableScan,
    previewUrl,
    imageMime,
    fileName,
    compareOpen,
    secondPreviewUrl,
    secondImageMime,
    secondFileName,
    secondScan,
  ]);

  // Re-sync family profiles when returning to /scan or editing in another tab (no re-scan needed)
  useEffect(() => {
    const syncProfiles = () => {
      const latest = loadFamilyProfiles();
      setFamilyMembers((prev) => {
        const prevIds = new Set(prev.map((m) => m.id));
        const latestIds = new Set(latest.map((m) => m.id));
        const addedIds = latest.filter((m) => !prevIds.has(m.id)).map((m) => m.id);
        setSelectedMemberIds((sel) => {
          const kept = sel.filter((id) => latestIds.has(id));
          return Array.from(new Set([...kept, ...addedIds]));
        });
        return latest;
      });
    };
    window.addEventListener('focus', syncProfiles);
    window.addEventListener('storage', syncProfiles);
    return () => {
      window.removeEventListener('focus', syncProfiles);
      window.removeEventListener('storage', syncProfiles);
    };
  }, []);

  const handleToggleMember = (id: string) => {
    setSelectedMemberIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAllMembers = () => {
    setSelectedMemberIds(familyMembers.map((m) => m.id));
  };

  const handleClearSelectedMembers = () => {
    setSelectedMemberIds([]);
  };

  const activeScanForProfile = canonicalResult ?? unreadableScan;

  const selectedMembers = useMemo(
    () => familyMembers.filter((m) => selectedMemberIds.includes(m.id)),
    [familyMembers, selectedMemberIds]
  );

  const memberEvaluations = useMemo(() => {
    if (!activeScanForProfile || familyMembers.length === 0 || selectedMembers.length === 0) {
      return [];
    }
    return selectedMembers.map((member) =>
      evaluateLabelForMember(member, activeScanForProfile, language)
    );
  }, [activeScanForProfile, familyMembers.length, selectedMembers, language]);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError('');
    setResultCache({});
    setUnreadableScan(null);
    setLevelFilter('all');
    setCompareOpen(false);
    setSecondPreviewUrl('');
    setSecondFileName('');
    setSecondScan(null);
    setSecondError('');

    const normalizedType = file.type.toLowerCase();
    if (normalizedType && !ACCEPTED_TYPES.includes(normalizedType)) {
      setError(
        t(
          'Please upload a JPG, PNG, WebP, or HEIC photo of the label.',
          'कृपया लेबल की JPG, PNG, WebP या HEIC फ़ोटो अपलोड करें।'
        )
      );
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setError(
        t(
          'Photo is larger than 8 MB. Please choose a smaller image.',
          'फ़ोटो 8 MB से बड़ी है। कृपया छोटी इमेज चुनें।'
        )
      );
      return;
    }

    try {
      const processed = await compressImageIfNeeded(file);
      setPreviewUrl(processed.dataUrl);
      setImageMime(processed.mimeType);
      setFileName(file.name);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t('Could not load that photo.', 'यह फ़ोटो लोड नहीं हो सकी।')
      );
    }
  };

  const handleAnalyze = async () => {
    if (!previewUrl) return;
    setScanning(true);
    setError('');
    setResultCache({});
    setUnreadableScan(null);

    try {
      const apiBase = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/$/, '');
      const res = await fetch(`${apiBase}/api/read-label`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: previewUrl,
          mimeType: imageMime,
          language,
        }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(
          data?.error ||
            t(
              'Could not read that label image right now. Please try again.',
              'अभी इस लेबल की फ़ोटो पढ़ी नहीं जा सकी। कृपया दोबारा प्रयास करें।'
            )
        );
        return;
      }

      const parsed = data as LabelScanResult;
      if (!parsed.readable) {
        setUnreadableScan({
          readable: false,
          extractedText: '',
          allergens: [],
          ingredients: [],
          sugarPer100: null,
          sodiumPer100: null,
          productKind: null,
          mayContain: null,
        });
        setError(
          parsed.unreadableReason ||
            t(
              'No clear ingredients list was found. Try taking a sharper, well-lit close-up photo.',
              'सामग्री की स्पष्ट सूची नहीं मिली। कृपया साफ़ और अच्छी रोशनी वाली नज़दीकी फ़ोटो लें।'
            )
        );
        return;
      }

      setUnreadableScan(null);
      setResultLang(language);
      setResultCache({ [language]: parsed });
      setScanVersion((v) => v + 1);
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    } catch {
      setError(
        t(
          'Network error while reading the label. Please check your connection and try again.',
          'लेबल पढ़ते समय नेटवर्क त्रुटि हुई। कृपया कनेक्शन जांचें और दोबारा प्रयास करें।'
        )
      );
    } finally {
      setScanning(false);
    }
  };

  const handleReset = () => {
    setPreviewUrl('');
    setFileName('');
    setResultCache({});
    setUnreadableScan(null);
    setError('');
    setCopied(false);
    setLevelFilter('all');
    setCompareOpen(false);
    setSecondPreviewUrl('');
    setSecondFileName('');
    setSecondScan(null);
    setSecondError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
    if (secondFileInputRef.current) secondFileInputRef.current.value = '';
    if (secondCameraInputRef.current) secondCameraInputRef.current.value = '';
  };

  const handleOpenCompare = () => {
    setCompareOpen(true);
    setSecondError('');
    setTimeout(() => {
      compareSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 90);
  };

  const handleCloseCompare = () => {
    setCompareOpen(false);
    setSecondPreviewUrl('');
    setSecondFileName('');
    setSecondScan(null);
    setSecondError('');
    if (secondFileInputRef.current) secondFileInputRef.current.value = '';
    if (secondCameraInputRef.current) secondCameraInputRef.current.value = '';
  };

  const handleReplaceSecond = () => {
    setSecondPreviewUrl('');
    setSecondFileName('');
    setSecondScan(null);
    setSecondError('');
    if (secondFileInputRef.current) secondFileInputRef.current.value = '';
    if (secondCameraInputRef.current) secondCameraInputRef.current.value = '';
    setCompareOpen(true);
    setTimeout(() => {
      compareSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const handleSecondFile = async (file: File | undefined) => {
    if (!file) return;
    setSecondError('');
    setSecondScan(null);

    const normalizedType = file.type.toLowerCase();
    if (normalizedType && !ACCEPTED_TYPES.includes(normalizedType)) {
      setSecondError(
        t(
          'Please upload a JPG, PNG, WebP, or HEIC photo of the second label.',
          'कृपया दूसरे लेबल की JPG, PNG, WebP या HEIC फ़ोटो अपलोड करें।'
        )
      );
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setSecondError(
        t(
          'Photo is larger than 8 MB. Please choose a smaller image.',
          'फ़ोटो 8 MB से बड़ी है। कृपया छोटी इमेज चुनें।'
        )
      );
      return;
    }

    try {
      const processed = await compressImageIfNeeded(file);
      setSecondPreviewUrl(processed.dataUrl);
      setSecondImageMime(processed.mimeType);
      setSecondFileName(file.name);
    } catch (err) {
      setSecondError(
        err instanceof Error
          ? err.message
          : t('Could not load that photo.', 'यह फ़ोटो लोड नहीं हो सकी।')
      );
    }
  };

  const handleAnalyzeSecond = async () => {
    if (!secondPreviewUrl) return;
    setSecondScanning(true);
    setSecondError('');
    setSecondScan(null);

    try {
      const apiBase = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/$/, '');
      const res = await fetch(`${apiBase}/api/read-label`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: secondPreviewUrl,
          mimeType: secondImageMime,
          language,
        }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setSecondError(
          data?.error ||
            t(
              'Could not read the second label photo. Please try again.',
              'दूसरे लेबल की फ़ोटो पढ़ी नहीं जा सकी। कृपया दोबारा प्रयास करें।'
            )
        );
        return;
      }

      const parsed = data as LabelScanResult;
      if (!parsed.readable) {
        setSecondScan({
          readable: false,
          extractedText: '',
          productGuess: secondFileName || t('Packet 2', 'पैकेट 2'),
          allergens: [],
          ingredients: [],
          sugarPer100: null,
          sodiumPer100: null,
          productKind: null,
          mayContain: null,
        });
        setSecondError(
          parsed.unreadableReason ||
            t(
              'Second photo was not clearly readable — comparison shows “Cannot judge / No clear winner”.',
              'दूसरी फ़ोटो स्पष्ट नहीं पढ़ी जा सकी — तुलना में “अंदाज़ा नहीं / कोई स्पष्ट विजेता नहीं” दिखाया जाएगा।'
            )
        );
        return;
      }

      setSecondScan({
        readable: true,
        extractedText: parsed.extractedText,
        productGuess: parsed.productGuess,
        allergens: parsed.allergens,
        ingredients: parsed.ingredients,
        sugarPer100: parsed.sugarPer100 ?? null,
        sodiumPer100: parsed.sodiumPer100 ?? null,
        productKind: parsed.productKind ?? null,
        mayContain: parsed.mayContain ?? null,
      });
      setTimeout(() => {
        compareSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } catch {
      setSecondError(
        t(
          'Network error while reading the second label. Please try again.',
          'दूसरा लेबल पढ़ते समय नेटवर्क त्रुटि हुई। कृपया दोबारा प्रयास करें।'
        )
      );
    } finally {
      setSecondScanning(false);
    }
  };

  const handleCopyText = async () => {
    if (!result?.extractedText) return;
    try {
      await navigator.clipboard.writeText(result.extractedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const counts = useMemo(() => {
    const items = result?.ingredients ?? [];
    return {
      all: items.length,
      limit: items.filter((i) => i.level === 'limit').length,
      moderate: items.filter((i) => i.level === 'moderate').length,
      neutral: items.filter((i) => i.level === 'neutral').length,
    };
  }, [result]);

  const filteredIngredients = useMemo(() => {
    const items = result?.ingredients ?? [];
    if (levelFilter === 'all') return items;
    return items.filter((i) => i.level === levelFilter);
  }, [result, levelFilter]);

  const isLimit = result?.overallLevel === 'Limit Frequent Use';
  const isOccasional = result?.overallLevel === 'Occasional Treat';
  const RatingIcon = isLimit ? ShieldAlert : isOccasional ? Shield : ShieldCheck;
  const ratingBadgeStyle = isLimit
    ? 'bg-gradient-to-r from-[#D97706] to-[#B45309] text-white'
    : isOccasional
      ? 'bg-gradient-to-r from-[#EAB308] to-[#CA8A04] text-[#142018]'
      : 'bg-gradient-to-r from-[#16A34A] to-[#14532D] text-white';
  const ratingBarStyle = isLimit
    ? 'from-[#F59E0B] via-[#D97706] to-[#B45309]'
    : isOccasional
      ? 'from-[#FACC15] via-[#EAB308] to-[#15803D]'
      : 'from-[#22C55E] via-[#16A34A] to-[#14532D]';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      {/* Signature Dark Botanical Label Reader Hero */}
      <section className="relative overflow-hidden bg-[#0A1C12] text-white">
        <motion.img
          src={resolveAssetUrl('/src/assets/images/hero_label_reader_dark_1798638220785.jpg')}
          alt="Brass magnifying glass beside a kraft food pouch, glass jar of whole rolled oats and almonds, basil, lemon, and wooden scoop of seeds on dark slate"
          referrerPolicy="no-referrer"
          initial={{ scale: 1.07, opacity: 0.72 }}
          animate={{ scale: 1.01, opacity: 1 }}
          transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 h-full w-full object-cover object-right"
        />

        {/* Smooth horizontal scrim preserving dark contrast on text side */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0A1C12]/95 via-[#0A1C12]/72 to-[#0A1C12]/18 lg:via-[#0A1C12]/50 lg:to-transparent"
        />

        <div className="relative mx-auto max-w-7xl px-5 py-12 sm:px-6 lg:px-10 lg:py-16">
          <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-7"
            >
              <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#86EFAC]">
                <ScanText className="h-4 w-4" aria-hidden="true" />
                <span>{t('Label Photo Reader', 'लेबल फ़ोटो रीडर')}</span>
              </p>
              <h1
                className="mt-2.5 font-serif text-3xl font-bold tracking-[-0.025em] text-white sm:text-5xl"
                style={{ lineHeight: 1.08 }}
              >
                {t('Read Any', 'कोई भी')}{' '}
                <span className="text-[#86EFAC]">
                  {t('Ingredient Label', 'सामग्री लेबल पढ़ें')}
                </span>
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#E4EFE7] sm:text-base">
                {t(
                  'Found a packaged product outside our 18? Upload a photo of its ingredients list to extract every word and get clear, plain-language explanations for each ingredient.',
                  'हमारे 18 उत्पादों के अलावा कोई पैकेट बंद खाने की चीज़ मिली? उसकी सामग्री सूची की फ़ोटो अपलोड करें और हर शब्द व सामग्री का आसान हिंदी में मतलब जानें।'
                )}
              </p>
            </motion.div>

            <div className="grid grid-cols-3 gap-3 lg:col-span-5">
              {[
                {
                  step: '01',
                  title: t('Upload photo', 'फ़ोटो अपलोड करें'),
                  desc: t('JPG, PNG or WebP', 'JPG, PNG या WebP'),
                },
                {
                  step: '02',
                  title: t('Extract text', 'टेक्स्ट पढ़ें'),
                  desc: t('Reads every line', 'हर लाइन पढ़ता है'),
                },
                {
                  step: '03',
                  title: t('Explain all', 'आसान समझ'),
                  desc: t('Plain-English roles', 'सरल हिंदी में भूमिका'),
                },
              ].map((item, idx) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.08 + idx * 0.07 }}
                  className="rounded-2xl border border-white/20 bg-[#0D2115]/70 p-4 backdrop-blur-md"
                >
                  <p className="text-xs font-bold text-[#FCD34D] tabular-nums">{item.step}</p>
                  <p className="mt-1 font-display text-sm font-semibold text-white">{item.title}</p>
                  <p className="mt-0.5 text-[11px] text-[#C8DEC9]">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Soft Sage Ambient Upload & Results Workspace */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#DFEEDE] via-[#ECF4EA] to-[#DDECDF] py-12 lg:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-32 h-96 w-96 rounded-full bg-[#4ADE80]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 bottom-24 h-96 w-96 rounded-full bg-[#FBBF24]/16 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
          {/* Hidden file inputs */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />

          {/* Local-Only Family Member Selector Chips */}
          <FamilyMemberSelector
            members={familyMembers}
            selectedIds={selectedMemberIds}
            onToggle={handleToggleMember}
            onSelectAll={handleSelectAllMembers}
            onClearAll={handleClearSelectedMembers}
          />

          {/* Layered Botanical Glass Upload & Preview Panel */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="relative overflow-hidden rounded-3xl border border-[#B0CEB4] bg-gradient-to-br from-[#D8EDE0]/92 via-[#E6F2E8]/90 to-[#F3ECD8]/88 p-6 shadow-[0_24px_56px_-26px_rgba(15,36,24,0.32)] backdrop-blur-xl sm:p-8"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/90 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-[#22C55E]/16 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -left-12 h-48 w-48 rounded-full bg-[#F59E0B]/14 blur-3xl"
            />

            {!previewUrl ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  handleFile(e.dataTransfer.files?.[0]);
                }}
                className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-14 text-center transition-all duration-200 ${
                  dragActive
                    ? 'scale-[1.01] border-[#15803D] bg-[#CDEBD7]/85 shadow-inner'
                    : 'border-[#96BE9E] bg-gradient-to-br from-[#E2F2E6]/85 via-[#EEF5EC]/78 to-[#F6EFE0]/80 hover:border-[#15803D]'
                }`}
              >
                <motion.div
                  animate={{ y: dragActive ? -6 : 0 }}
                  className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F2418] to-[#15803D] text-white shadow-[0_14px_28px_-12px_rgba(15,36,24,0.55)]"
                >
                  <ImagePlus className="h-7 w-7" aria-hidden="true" />
                </motion.div>

                <h2 className="mt-5 font-display text-xl font-bold text-[#0F2418] sm:text-2xl">
                  {t(
                    'Drop an Ingredients Label Photo Here',
                    'सामग्री लेबल की फ़ोटो यहाँ डालें'
                  )}
                </h2>
                <p className="mt-2 max-w-md text-sm text-[#4F6055]">
                  {t(
                    'Works best with a close-up, well-lit photo of the back-of-pack ingredients paragraph (JPG, PNG, WebP, or HEIC up to 8 MB).',
                    'पैकेट के पीछे लिखी सामग्री की नज़दीकी और अच्छी रोशनी वाली फ़ोटो सबसे बेहतर काम करती है (JPG, PNG, WebP या HEIC, अधिकतम 8 MB)।'
                  )}
                </p>

                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-[#16A34A] to-[#14532D] px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_24px_-10px_rgba(21,128,61,0.55)] transition-all hover:-translate-y-0.5 hover:brightness-110"
                  >
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    <span>{t('Upload Photo', 'फ़ोटो अपलोड करें')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#96BE9E] bg-[#EEF6EF]/85 px-5 py-3 text-sm font-semibold text-[#0F2418] backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-[#15803D] hover:bg-[#E1F1E4]"
                  >
                    <Camera className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
                    <span>{t('Take Photo', 'फ़ोटो लें')}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                {/* Image preview with animated laser scan overlay */}
                <div className="relative overflow-hidden rounded-2xl border border-[#CFE0CC] bg-[#0B1C13] shadow-[0_20px_40px_-20px_rgba(15,36,24,0.45)] lg:col-span-6">
                  <img
                    src={previewUrl}
                    alt={t('Uploaded ingredients label preview', 'अपलोड किए गए लेबल की झलक')}
                    className="max-h-[380px] w-full object-contain"
                  />
                  <AnimatePresence>
                    {scanning && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-[#0A1C12]/35 backdrop-blur-[1px]"
                      >
                        <motion.div
                          initial={{ top: '4%' }}
                          animate={{ top: ['4%', '92%', '4%'] }}
                          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                          className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#4ADE80] to-transparent shadow-[0_0_24px_6px_rgba(74,222,128,0.65)]"
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-[#0A1C12]/80 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md">
                            <Loader2 className="h-4 w-4 animate-spin text-[#86EFAC]" />
                            <span>
                              {t(
                                'Reading & explaining ingredients…',
                                'सामग्री पढ़ी और समझाई जा रही है…'
                              )}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Controls panel */}
                <div className="lg:col-span-6">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#15803D]">
                    {t('Ready to inspect', 'जांच के लिए तैयार')}
                  </p>
                  <h2 className="mt-1.5 font-display text-2xl font-bold text-[#0F2418]">
                    {result ? result.productGuess : t('Label Photo Loaded', 'लेबल फ़ोटो लोड हो गई')}
                  </h2>
                  {fileName && (
                    <p className="mt-1 truncate text-xs text-[#5A6D60]">{fileName}</p>
                  )}
                  <p className="mt-3 text-sm leading-relaxed text-[#4A5A4F]">
                    {t(
                      'Make sure the ingredients text is sharp, upright, and well lit. When you click analyze, EatWise extracts the visible text and explains every ingredient in plain English.',
                      'सुनिश्चित करें कि सामग्री का टेक्स्ट साफ़, सीधा और अच्छी रोशनी में हो। विश्लेषण पर क्लिक करते ही EatWise हर सामग्री को पढ़कर आसान हिंदी में समझाता है।'
                    )}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleAnalyze}
                      disabled={scanning}
                      className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-[#16A34A] to-[#14532D] px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_24px_-10px_rgba(21,128,61,0.55)] transition-all hover:-translate-y-0.5 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {scanning ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>{t('Analyzing Label…', 'लेबल की जांच हो रही है…')}</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4" aria-hidden="true" />
                          <span>
                            {result
                              ? t('Re-scan Label', 'दोबारा स्कैन करें')
                              : t('Extract & Explain', 'पढ़ें और समझाएं')}
                          </span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={scanning}
                      className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#96BE9E] bg-[#EEF6EF]/85 px-5 py-3 text-sm font-semibold text-[#0F2418] transition-colors hover:border-[#15803D] hover:bg-[#E1F1E4] disabled:opacity-60"
                    >
                      <Upload className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
                      <span>{t('Replace Photo', 'फ़ोटो बदलें')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleReset}
                      disabled={scanning}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-[#5A6D60] transition-colors hover:text-[#0F2418] disabled:opacity-60"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t('Clear', 'हटाएं')}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Inline error feedback */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  role="alert"
                  className="mt-5 flex items-start gap-3 rounded-2xl border border-[#ECD4B0] bg-[#FFF8ED] px-4 py-3.5 text-sm text-[#7C2D12]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
                  <p>{error}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Blurry / unreadable photo "Cannot judge" For You card (hidden if 0 members or 0 selected) */}
          <AnimatePresence>
            {!result && unreadableScan && memberEvaluations.length > 0 && activeScanForProfile && (
              <div className="mt-8">
                <ForYouCard evaluations={memberEvaluations} scan={activeScanForProfile} />
              </div>
            )}
          </AnimatePresence>

          {/* Animated Analysis Results */}
          <div ref={resultsRef} className="scroll-mt-24">
            <AnimatePresence>
              {result && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-8 space-y-8"
                >
                  {/* Personal "For You" Family Card (hidden if no members or none selected) */}
                  {memberEvaluations.length > 0 && (
                    <ForYouCard evaluations={memberEvaluations} scan={result} />
                  )}

                  {/* Compare with another packet trigger & side-by-side section */}
                  <div ref={compareSectionRef} className="scroll-mt-24 space-y-5">
                    {!compareOpen && !secondScan && (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#A5C6B8] bg-gradient-to-r from-[#D5EBE1]/90 via-[#E4F2EA]/85 to-[#F3ECD9]/80 px-5 py-3.5 shadow-sm backdrop-blur-md">
                        <p className="text-xs font-medium text-[#214535] sm:text-sm">
                          {t(
                            'Want to compare this packet against another option?',
                            'क्या इस पैकेट की तुलना किसी दूसरे पैकेट से करना चाहते हैं?'
                          )}
                        </p>
                        <button
                          type="button"
                          onClick={handleOpenCompare}
                          className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-[#0F766E] to-[#14532D] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_10px_22px_-10px_rgba(15,118,110,0.55)] transition-all hover:-translate-y-0.5 hover:brightness-110 sm:text-sm"
                        >
                          <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                          <span>{t('Compare with another packet', 'दूसरे पैकेट से तुलना करें')}</span>
                        </button>
                      </div>
                    )}

                    {/* Hidden inputs for second packet */}
                    <input
                      ref={secondFileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
                      className="hidden"
                      onChange={(e) => handleSecondFile(e.target.files?.[0])}
                    />
                    <input
                      ref={secondCameraInputRef}
                      type="file"
                      accept="image/*"
                      capture="environment"
                      className="hidden"
                      onChange={(e) => handleSecondFile(e.target.files?.[0])}
                    />

                    {/* Inline second-packet uploader */}
                    <AnimatePresence>
                      {compareOpen && !secondScan && (
                        <motion.div
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          className="relative overflow-hidden rounded-3xl border border-[#A2C6BA] bg-gradient-to-br from-[#D2E8DE]/94 via-[#E2F0E8]/90 to-[#F3ECD9]/88 p-5 shadow-[0_20px_48px_-24px_rgba(15,48,38,0.3)] backdrop-blur-xl sm:p-6"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#A8C9BC]/65 pb-3.5">
                            <div className="flex items-center gap-2.5">
                              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F766E] to-[#14532D] text-white">
                                <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                              </span>
                              <div>
                                <h3 className="font-display text-base font-bold text-[#0F2418]">
                                  {t('Scan 2nd Packet to Compare', 'तुलना के लिए दूसरा पैकेट स्कैन करें')}
                                </h3>
                                <p className="text-xs text-[#315443]">
                                  {t(
                                    'Food compares with food, and drink compares with drink.',
                                    'खाद्य की तुलना खाद्य से और पेय की तुलना पेय से होती है।'
                                  )}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={handleCloseCompare}
                              className="inline-flex items-center gap-1 rounded-full border border-[#A5C6B8] bg-white/80 px-3 py-1.5 text-xs font-semibold text-[#2E4A3D] hover:bg-white"
                            >
                              <X className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{t('Cancel', 'रद्द करें')}</span>
                            </button>
                          </div>

                          {!secondPreviewUrl ? (
                            <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#96BEAD] bg-[#ECF5F0]/75 px-5 py-8 text-center">
                              <ImagePlus className="h-8 w-8 text-[#0F766E]" aria-hidden="true" />
                              <p className="mt-2 text-sm font-semibold text-[#113124]">
                                {t(
                                  'Upload or take a photo of the second label',
                                  'दूसरे लेबल की फ़ोटो अपलोड करें या खींचें'
                                )}
                              </p>
                              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                                <button
                                  type="button"
                                  onClick={() => secondFileInputRef.current?.click()}
                                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#0F766E] to-[#14532D] px-5 py-2.5 text-xs font-semibold text-white hover:brightness-110"
                                >
                                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>{t('Upload 2nd Photo', 'दूसरी फ़ोटो अपलोड करें')}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => secondCameraInputRef.current?.click()}
                                  className="inline-flex items-center gap-1.5 rounded-full border border-[#92BAAB] bg-white/85 px-4 py-2.5 text-xs font-semibold text-[#113628] hover:bg-white"
                                >
                                  <Camera className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                                  <span>{t('Take Photo', 'फ़ोटो लें')}</span>
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row">
                              <img
                                src={secondPreviewUrl}
                                alt={t('Second packet preview', 'दूसरे पैकेट की झलक')}
                                className="h-32 w-32 shrink-0 rounded-2xl border border-[#A8C9B8] bg-[#0B1C13] object-contain"
                              />
                              <div className="flex-1 text-center sm:text-left">
                                <p className="truncate text-sm font-semibold text-[#10291D]">
                                  {secondFileName || t('2nd label photo ready', 'दूसरी लेबल फ़ोटो तैयार है')}
                                </p>
                                <div className="mt-3 flex flex-wrap justify-center gap-2.5 sm:justify-start">
                                  <button
                                    type="button"
                                    onClick={handleAnalyzeSecond}
                                    disabled={secondScanning}
                                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#0F766E] to-[#14532D] px-5 py-2.5 text-xs font-semibold text-white hover:brightness-110 disabled:opacity-65"
                                  >
                                    {secondScanning ? (
                                      <>
                                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                                        <span>{t('Scanning 2nd packet…', 'दूसरा पैकेट स्कैन हो रहा है…')}</span>
                                      </>
                                    ) : (
                                      <>
                                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                                        <span>{t('Scan & Compare', 'स्कैन और तुलना करें')}</span>
                                      </>
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => secondFileInputRef.current?.click()}
                                    disabled={secondScanning}
                                    className="rounded-full border border-[#92BAAB] bg-white/85 px-4 py-2.5 text-xs font-semibold text-[#113628] hover:bg-white disabled:opacity-60"
                                  >
                                    {t('Change Photo', 'फ़ोटो बदलें')}
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}

                          {secondError && (
                            <p
                              role="alert"
                              className="mt-3 rounded-xl border border-[#E5B3AC] bg-[#FEE2E2]/80 px-3.5 py-2 text-xs font-semibold text-[#991B1B]"
                            >
                              {secondError}
                            </p>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Side-by-side Comparison Results */}
                    {secondScan && canonicalResult && (
                      <ComparePacketsPanel
                        packetA={{
                          scan: {
                            ...canonicalResult,
                            productGuess: result.productGuess || canonicalResult.productGuess,
                          },
                          label: fileName || t('Packet 1', 'पैकेट 1'),
                          previewUrl,
                        }}
                        packetB={{
                          scan: secondScan,
                          label: secondFileName || t('Packet 2', 'पैकेट 2'),
                          previewUrl: secondPreviewUrl,
                        }}
                        selectedMembers={selectedMembers}
                        totalMemberCount={familyMembers.length}
                        onReplaceSecond={handleReplaceSecond}
                        onClose={handleCloseCompare}
                      />
                    )}
                  </div>

                  {/* Summary & Balance Score Card */}
                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                    className="relative overflow-hidden rounded-3xl border border-[#A8C9AE] bg-gradient-to-br from-[#D4EBDD] via-[#E2F1E6] to-[#F3EBD6] p-6 shadow-[0_24px_56px_-26px_rgba(15,36,24,0.3)] backdrop-blur-xl sm:p-8"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/90 to-transparent"
                    />
                    <motion.div
                      aria-hidden="true"
                      animate={{ scale: [1, 1.08, 1], opacity: [0.55, 0.8, 0.55] }}
                      transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
                      className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-[#16A34A]/20 blur-3xl"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-[#F59E0B]/16 blur-3xl"
                    />
                    <div className="relative flex flex-col gap-4 border-b border-[#B7D2BC]/75 pb-5 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-xs font-semibold uppercase tracking-wide text-[#14532D]">
                            {t('Scan summary', 'स्कैन सारांश')}
                          </p>
                          {translating && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#96C29F] bg-[#D7EFE0] px-2.5 py-0.5 text-[11px] font-semibold text-[#14532D]">
                              <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                              <span>{t('Translating…', 'अनुवाद हो रहा है…')}</span>
                            </span>
                          )}
                        </div>
                        <h2 className="mt-1 font-display text-2xl font-bold text-[#0F2418]">
                          {result.productGuess}
                        </h2>
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold shadow-sm ${ratingBadgeStyle}`}
                      >
                        <RatingIcon className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {isHindi ? OVERALL_LEVEL_HI[result.overallLevel] ?? result.overallLevel : result.overallLevel}
                        </span>
                      </span>
                    </div>

                    {/* Shimmering meter */}
                    <div className="relative mt-6 rounded-2xl border border-[#A5C8AC]/80 bg-gradient-to-br from-[#C8E4D1]/80 via-[#DAEDDD]/75 to-[#ECEFE0]/80 p-5 shadow-inner">
                      <div className="flex items-baseline justify-between">
                        <span className="text-sm font-semibold text-[#0F2418]">
                          {t('Estimated ingredient balance', 'अनुमानित सामग्री संतुलन')}
                        </span>
                        <span className="font-display text-3xl font-bold text-[#0F2418] tabular-nums">
                          {Number(result.overallRating).toFixed(1)}
                          <span className="ml-1 text-sm font-medium text-[#3D5A46]">/ 10</span>
                        </span>
                      </div>
                      <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-[#B4CFB9]/85 p-[2px]">
                        <motion.div
                          initial={{ width: '0%' }}
                          animate={{
                            width: `${Math.max(5, Math.min(100, Number(result.overallRating) * 10))}%`,
                          }}
                          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                          className={`relative h-full overflow-hidden rounded-full bg-gradient-to-r ${ratingBarStyle}`}
                        >
                          <motion.div
                            aria-hidden="true"
                            animate={{ x: ['-100%', '220%'] }}
                            transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 1.4, ease: 'easeInOut' }}
                            className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/50 to-transparent"
                          />
                        </motion.div>
                      </div>
                    </div>

                    <p className="relative mt-5 max-w-3xl text-[15px] leading-relaxed text-[#223A2B]">
                      {result.summary}
                    </p>

                    {/* Highlights & Allergens */}
                    <div className="relative mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                      {result.highlights.length > 0 && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.35, delay: 0.08 }}
                          className="rounded-2xl border border-[#A2C8AA]/80 bg-gradient-to-br from-[#C8E6D2]/80 to-[#E2F1E5]/75 p-5"
                        >
                          <p className="text-xs font-bold uppercase tracking-wide text-[#134E29]">
                            {t('Key label takeaways', 'लेबल की मुख्य बातें')}
                          </p>
                          <ul className="mt-3 space-y-1.5 text-sm text-[#1E3A28]">
                            {result.highlights.map((h) => (
                              <li key={h} className="flex items-start gap-2">
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#15803D]" />
                                <span>{h}</span>
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      )}

                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, delay: 0.14 }}
                        className="rounded-2xl border border-[#DFBC94]/85 bg-gradient-to-br from-[#F7E5CC]/88 to-[#F5DCC2]/80 p-5"
                      >
                        <p className="text-xs font-bold uppercase tracking-wide text-[#7C3210]">
                          {t('Declared / common allergens', 'लिखे गए / आम एलर्जेन')}
                        </p>
                        {result.allergens.length > 0 ? (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {result.allergens.map((allergen) => (
                              <span
                                key={allergen}
                                className="rounded-full border border-[#D49F6E]/45 bg-[#FFF2DF]/80 px-3 py-1 text-xs font-semibold text-[#8A3B12]"
                              >
                                {allergen}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="mt-3 text-sm text-[#5C3614]">
                            {t(
                              'No major allergens were explicitly detected in the visible text. Always check the physical allergen box on the pack.',
                              'दिखे हुए टेक्स्ट में कोई बड़ा एलर्जेन स्पष्ट रूप से नहीं मिला। पैकेट पर एलर्जी चेतावनी बॉक्स हमेशा जांचें।'
                            )}
                          </p>
                        )}
                      </motion.div>
                    </div>
                  </motion.div>

                  {/* Healthy vs Less Healthy Breakdown */}
                  {((result.healthyAspects && result.healthyAspects.length > 0) ||
                    (result.watchOutAspects && result.watchOutAspects.length > 0)) && (
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      <motion.div
                        initial={{ opacity: 0, y: 18, scale: 0.985 }}
                        whileInView={{ opacity: 1, y: 0, scale: 1 }}
                        viewport={{ once: true, amount: 0.15 }}
                        whileHover={{ y: -3 }}
                        transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                        className="relative overflow-hidden rounded-3xl border border-[#96C7A3] bg-gradient-to-br from-[#CBE8D5] via-[#DEF1E3] to-[#EBF2DC] p-6 shadow-[0_20px_46px_-22px_rgba(20,83,45,0.28)] backdrop-blur-xl"
                      >
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/85 to-transparent"
                        />
                        <motion.div
                          aria-hidden="true"
                          animate={{ scale: [1, 1.12, 1], opacity: [0.45, 0.7, 0.45] }}
                          transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
                          className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#22C55E]/22 blur-3xl"
                        />
                        <div className="relative flex items-center gap-3 border-b border-[#9FCAA9]/60 pb-4">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#16A34A] to-[#14532D] text-white shadow-[0_10px_22px_-8px_rgba(21,128,61,0.55)]">
                            <ThumbsUp className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div>
                            <h3 className="font-display text-base font-bold text-[#0F2A19]">
                              {t("What's Healthy for Your Body", 'आपके शरीर के लिए क्या अच्छा है')}
                            </h3>
                            <p className="text-xs text-[#2F593D]">
                              {t('Positive points from the label', 'लेबल से मिली अच्छी बातें')}
                            </p>
                          </div>
                        </div>
                        <ul className="relative mt-4 space-y-2.5 text-sm leading-relaxed text-[#1A3825]">
                          {(result.healthyAspects ?? []).map((point, idx) => (
                            <motion.li
                              key={point}
                              initial={{ opacity: 0, x: -10 }}
                              whileInView={{ opacity: 1, x: 0 }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.3, delay: idx * 0.055 }}
                              className="flex items-start gap-2.5 rounded-xl bg-[#BFE2CA]/45 px-3 py-2"
                            >
                              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#15803D]" />
                              <span>{point}</span>
                            </motion.li>
                          ))}
                        </ul>
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, y: 18, scale: 0.985 }}
                        whileInView={{ opacity: 1, y: 0, scale: 1 }}
                        viewport={{ once: true, amount: 0.15 }}
                        whileHover={{ y: -3 }}
                        transition={{ duration: 0.42, delay: 0.07, ease: [0.16, 1, 0.3, 1] }}
                        className="relative overflow-hidden rounded-3xl border border-[#DFB093] bg-gradient-to-br from-[#F6DCC7] via-[#FAE8DB] to-[#F5D7CC] p-6 shadow-[0_20px_46px_-22px_rgba(154,52,18,0.25)] backdrop-blur-xl"
                      >
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/80 to-transparent"
                        />
                        <motion.div
                          aria-hidden="true"
                          animate={{ scale: [1, 1.1, 1], opacity: [0.45, 0.72, 0.45] }}
                          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
                          className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#F97316]/20 blur-3xl"
                        />
                        <div className="relative flex items-center gap-3 border-b border-[#E0B79E]/65 pb-4">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#EA580C] to-[#9A3412] text-white shadow-[0_10px_22px_-8px_rgba(194,65,12,0.5)]">
                            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div>
                            <h3 className="font-display text-base font-bold text-[#3D1A0E]">
                              {t("What's Less Healthy / Watch Out", 'क्या कम हेल्दी है / ध्यान दें')}
                            </h3>
                            <p className="text-xs text-[#7D442B]">
                              {t('Ingredients to keep in moderation', 'सीमित मात्रा में लेने वाली सामग्री')}
                            </p>
                          </div>
                        </div>
                        <ul className="relative mt-4 space-y-2.5 text-sm leading-relaxed text-[#4A281A]">
                          {(result.watchOutAspects ?? []).map((point, idx) => (
                            <motion.li
                              key={point}
                              initial={{ opacity: 0, x: -10 }}
                              whileInView={{ opacity: 1, x: 0 }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.3, delay: idx * 0.055 }}
                              className="flex items-start gap-2.5 rounded-xl bg-[#F0C8AE]/45 px-3 py-2"
                            >
                              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#C2410C]" />
                              <span>{point}</span>
                            </motion.li>
                          ))}
                        </ul>
                      </motion.div>
                    </div>
                  )}

                  {/* Body Health Effects & Recommended Intake Guide */}
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    {/* Body Health Effects */}
                    {result.bodyHealthEffects && result.bodyHealthEffects.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.12 }}
                        transition={{ duration: 0.44, ease: [0.16, 1, 0.3, 1] }}
                        className="relative overflow-hidden rounded-3xl border border-[#A2C6BA] bg-gradient-to-br from-[#CDE4DC] via-[#DFEEE8] to-[#EBF0DA] p-6 shadow-[0_22px_50px_-24px_rgba(15,60,48,0.28)] backdrop-blur-xl lg:col-span-7"
                      >
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/85 to-transparent"
                        />
                        <motion.div
                          aria-hidden="true"
                          animate={{ x: [0, 12, 0], opacity: [0.45, 0.72, 0.45] }}
                          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                          className="pointer-events-none absolute -left-16 -top-14 h-52 w-52 rounded-full bg-[#14B8A6]/18 blur-3xl"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -bottom-16 -right-12 h-48 w-48 rounded-full bg-[#FBBF24]/16 blur-3xl"
                        />

                        <div className="relative flex items-center gap-3 border-b border-[#A4C8BC]/65 pb-4">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F766E] to-[#14532D] text-white shadow-[0_10px_22px_-8px_rgba(15,118,110,0.5)]">
                            <HeartPulse className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <div>
                            <h3 className="font-display text-lg font-bold text-[#0F2A22]">
                              {t('Effect on Your Body Health', 'आपके शरीर पर इसका असर')}
                            </h3>
                            <p className="text-xs text-[#31594C]">
                              {t(
                                'How these ingredients can affect key areas of everyday health',
                                'ये सामग्री रोज़मर्रा की सेहत के मुख्य हिस्सों पर कैसे असर डालती हैं'
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="relative mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                          {result.bodyHealthEffects.map((eff, idx) => {
                            const cardSurface =
                              eff.impact === 'positive'
                                ? 'border-[#8FC6A0] bg-gradient-to-br from-[#C4E6CF]/90 to-[#DCF0E1]/85 shadow-[0_10px_22px_-16px_rgba(20,83,45,0.35)]'
                                : eff.impact === 'caution'
                                  ? 'border-[#DFB293] bg-gradient-to-br from-[#F6DCC7]/90 to-[#FAEADF]/85 shadow-[0_10px_22px_-16px_rgba(154,52,18,0.3)]'
                                  : 'border-[#BDD0C2] bg-gradient-to-br from-[#E2ECE2]/92 to-[#EFF1E0]/85 shadow-[0_10px_22px_-16px_rgba(20,42,30,0.22)]';
                            const badgeClasses =
                              eff.impact === 'positive'
                                ? 'bg-[#15803D]/14 text-[#115029] border-[#15803D]/25'
                                : eff.impact === 'caution'
                                  ? 'bg-[#C2410C]/12 text-[#8C2F0E] border-[#C2410C]/25'
                                  : 'bg-[#2F4F3E]/10 text-[#2E4639] border-[#2F4F3E]/20';
                            const impactLabel =
                              eff.impact === 'positive'
                                ? t('Supportive', 'सहायक')
                                : eff.impact === 'caution'
                                  ? t('Use Caution', 'सावधानी रखें')
                                  : t('Balanced / Mild', 'संतुलित / हल्का');
                            return (
                              <motion.div
                                key={eff.area}
                                initial={{ opacity: 0, y: 12 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                whileHover={{ y: -3, scale: 1.01 }}
                                transition={{ duration: 0.32, delay: idx * 0.055 }}
                                className={`rounded-2xl border p-4 backdrop-blur-sm transition-shadow ${cardSurface}`}
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <h4 className="text-sm font-bold text-[#10261C]">{eff.area}</h4>
                                  <span
                                    className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold ${badgeClasses}`}
                                  >
                                    {impactLabel}
                                  </span>
                                </div>
                                <p className="mt-2 text-[13px] leading-relaxed text-[#253D30]">
                                  {eff.effect}
                                </p>
                              </motion.div>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}

                    {/* Recommended Intake & Portion Guide */}
                    {result.recommendedIntake && (
                      <motion.div
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.12 }}
                        transition={{ duration: 0.44, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                        className={`relative overflow-hidden rounded-3xl border border-[#D4B980] bg-gradient-to-br from-[#F4E4C0] via-[#F8EED5] to-[#E0EFE2] p-6 shadow-[0_22px_50px_-24px_rgba(120,76,18,0.28)] backdrop-blur-xl ${
                          result.bodyHealthEffects && result.bodyHealthEffects.length > 0
                            ? 'lg:col-span-5'
                            : 'lg:col-span-12'
                        }`}
                      >
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/85 to-transparent"
                        />
                        <motion.div
                          aria-hidden="true"
                          animate={{ scale: [1, 1.12, 1], opacity: [0.42, 0.68, 0.42] }}
                          transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
                          className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-[#F59E0B]/22 blur-3xl"
                        />

                        <div className="relative flex items-center gap-3 border-b border-[#D9C28E]/70 pb-4">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#B45309] to-[#78350F] text-white shadow-[0_10px_22px_-8px_rgba(180,83,9,0.5)]">
                            <Scale className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <div>
                            <h3 className="font-display text-lg font-bold text-[#2D200E]">
                              {t('Recommended Intake Guide', 'कितना और कितनी बार खाएं')}
                            </h3>
                            <p className="text-xs text-[#6B4E23]">
                              {t(
                                'Practical portion & frequency estimate',
                                'व्यावहारिक मात्रा और अवधि का अनुमान'
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="relative mt-4 space-y-3">
                          <motion.div
                            whileHover={{ x: 2 }}
                            className="rounded-2xl border border-[#9EC8A8]/85 bg-gradient-to-br from-[#CDE8D6]/88 to-[#E2F2E5]/82 p-3.5"
                          >
                            <p className="text-[11px] font-bold uppercase tracking-wide text-[#14532D]">
                              {t('How Often', 'कितनी बार')}
                            </p>
                            <p className="mt-1 text-sm font-semibold text-[#102819]">
                              {result.recommendedIntake.frequency}
                            </p>
                          </motion.div>

                          <motion.div
                            whileHover={{ x: 2 }}
                            className="rounded-2xl border border-[#DCB87A]/85 bg-gradient-to-br from-[#F2DCB1]/88 to-[#F8EACA]/82 p-3.5"
                          >
                            <p className="text-[11px] font-bold uppercase tracking-wide text-[#854D0E]">
                              {t('Suggested Portion', 'सुझाई गई मात्रा')}
                            </p>
                            <p className="mt-1 text-sm font-semibold text-[#2E200B]">
                              {result.recommendedIntake.portionGuide}
                            </p>
                          </motion.div>

                          <p className="text-[13px] leading-relaxed text-[#3E3220]">
                            {result.recommendedIntake.advice}
                          </p>

                          {(result.recommendedIntake.bestFor.length > 0 ||
                            result.recommendedIntake.limitFor.length > 0) && (
                            <div className="grid grid-cols-1 gap-3 border-t border-[#D9C28E]/65 pt-3 sm:grid-cols-2">
                              {result.recommendedIntake.bestFor.length > 0 && (
                                <div className="rounded-xl bg-[#CBE8D4]/55 p-3">
                                  <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#14532D]">
                                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>{t('Okay for', 'किसके लिए ठीक')}</span>
                                  </p>
                                  <ul className="mt-1.5 space-y-1 text-xs text-[#1E3B28]">
                                    {result.recommendedIntake.bestFor.map((g) => (
                                      <li key={g}>• {g}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                              {result.recommendedIntake.limitFor.length > 0 && (
                                <div className="rounded-xl bg-[#F4D5BC]/55 p-3">
                                  <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#9A3412]">
                                    <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>{t('Limit if', 'किसे सीमित रखना चाहिए')}</span>
                                  </p>
                                  <ul className="mt-1.5 space-y-1 text-xs text-[#542815]">
                                    {result.recommendedIntake.limitFor.map((g) => (
                                      <li key={g}>• {g}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </div>

                  {/* Extracted Label Text — Layered Mint-Slate Frosted Card with Clean / Raw Toggle */}
                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.12 }}
                    transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                    className="relative overflow-hidden rounded-3xl border border-[#A5C6BB] bg-gradient-to-br from-[#D1E5DE] via-[#E0EFE9] to-[#EBEEE0] p-6 shadow-[0_24px_56px_-26px_rgba(15,48,38,0.28)] backdrop-blur-xl sm:p-8"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/85 to-transparent"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#10B981]/18 blur-3xl"
                    />

                    <div className="relative flex flex-col gap-4 border-b border-[#A6C7BC]/70 pb-5 md:flex-row md:items-center md:justify-between">
                      <div className="flex items-center gap-3.5">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F2418] to-[#0F766E] text-white shadow-[0_10px_22px_-12px_rgba(15,36,24,0.5)]">
                          <FileText className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div>
                          <h3 className="font-display text-xl font-bold text-[#0F2418]">
                            {t('Extracted Label Text', 'लेबल से निकाला गया टेक्स्ट')}
                          </h3>
                          <p className="mt-0.5 text-xs text-[#536559] sm:text-sm">
                            {t(
                              `${counts.all} ingredients detected from your photo`,
                              `आपकी फ़ोटो से ${counts.all} सामग्रियाँ पहचानी गईं`
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        {/* Clean / Raw animated switcher */}
                        <div className="inline-flex items-center gap-1 rounded-full border border-[#A0C4B8] bg-[#C7DFD7]/80 p-1">
                          {(
                            [
                              { key: 'clean', label: t('Clean View', 'साफ़ दृश्य') },
                              { key: 'raw', label: t('Raw Text', 'मूल टेक्स्ट') },
                            ] as const
                          ).map((mode) => {
                            const active = textViewMode === mode.key;
                            return (
                              <button
                                key={mode.key}
                                type="button"
                                onClick={() => setTextViewMode(mode.key)}
                                className={`relative rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                                  active ? 'text-white' : 'text-[#214539] hover:text-[#0F2418]'
                                }`}
                              >
                                {active && (
                                  <motion.span
                                    layoutId="extractedTextMode"
                                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                    className="absolute inset-0 rounded-full bg-gradient-to-r from-[#0F2418] to-[#0F766E]"
                                  />
                                )}
                                <span className="relative z-10">{mode.label}</span>
                              </button>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          onClick={handleCopyText}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#96BDB0] bg-[#E8F3EE]/85 px-4 py-2 text-xs font-semibold text-[#0F2418] shadow-sm transition-all hover:border-[#0F766E] hover:bg-[#D5EBE2]"
                        >
                          {copied ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#15803D]" />
                              <span className="text-[#15803D]">{t('Copied', 'कॉपी हो गया')}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5 text-[#0F766E]" />
                              <span>{t('Copy Text', 'टेक्स्ट कॉपी करें')}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <AnimatePresence mode="wait">
                      {textViewMode === 'clean' ? (
                        <motion.div
                          key="view-clean"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.2 }}
                          className="relative mt-5"
                        >
                          <div className="flex flex-wrap gap-2.5">
                            {result.ingredients.map((ing, i) => {
                              const meta = LEVEL_META[ing.level] || LEVEL_META.neutral;
                              const chipTint =
                                ing.level === 'limit'
                                  ? 'from-[#F9E3D3]/90 to-[#FCEEDF]/85 text-[#472315]'
                                  : ing.level === 'moderate'
                                    ? 'from-[#F7EBCC]/90 to-[#FAF2DC]/85 text-[#453112]'
                                    : 'from-[#E6F4EC]/92 to-[#F2F6EC]/85 text-[#142D20]';
                              return (
                                <motion.span
                                  key={`${ing.name}-tag-${i}`}
                                  initial={{ opacity: 0, scale: 0.94 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  transition={{ duration: 0.2, delay: Math.min(i * 0.02, 0.24) }}
                                  whileHover={{ y: -2, scale: 1.02 }}
                                  className={`inline-flex items-center gap-2 rounded-xl border bg-gradient-to-br px-3.5 py-2 text-sm font-medium shadow-[0_6px_16px_-12px_rgba(15,36,24,0.22)] ${chipTint} ${meta.cardBorder}`}
                                >
                                  <span className={`h-2 w-2 shrink-0 rounded-full ${meta.dot}`} />
                                  <span>{ing.name}</span>
                                </motion.span>
                              );
                            })}
                          </div>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="view-raw"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.2 }}
                          className="relative mt-5 rounded-2xl border border-[#A2C5B8] bg-gradient-to-br from-[#C4DDD3]/70 to-[#DFEDE6]/85 p-5"
                        >
                          <p className="whitespace-pre-wrap text-[14px] leading-7 tracking-[0.01em] text-[#172E25]">
                            {result.extractedText}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>

                  {/* Ingredient-by-Ingredient Breakdown */}
                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.08 }}
                    transition={{ duration: 0.44, ease: [0.16, 1, 0.3, 1] }}
                    className="relative overflow-hidden rounded-3xl border border-[#A7C8AD] bg-gradient-to-br from-[#D4EBD9] via-[#E4F2E7] to-[#F2EBD5] p-6 shadow-[0_24px_56px_-26px_rgba(15,36,24,0.3)] backdrop-blur-xl sm:p-8"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/85 to-transparent"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-20 -right-16 h-60 w-60 rounded-full bg-[#F59E0B]/16 blur-3xl"
                    />
                    <div className="relative flex flex-col gap-4 border-b border-[#B4D0B8]/75 pb-5 lg:flex-row lg:items-center lg:justify-between">
                      <div className="flex items-start gap-3.5">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F2418] to-[#15803D] text-white shadow-sm">
                          <FlaskConical className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div>
                          <h3 className="font-display text-xl font-bold text-[#0F2418] sm:text-2xl">
                            {t('Ingredient-by-Ingredient Guide', 'हर सामग्री की आसान जानकारी')}
                          </h3>
                          <p className="mt-0.5 text-sm text-[#355440]">
                            {t(
                              `${counts.all} ingredients extracted and explained in order of appearance`,
                              `क्रम के अनुसार ${counts.all} सामग्रियों की सरल व्याख्या`
                            )}
                          </p>
                        </div>
                      </div>

                      {/* Animated level filter */}
                      <div className="flex flex-wrap items-center gap-1 rounded-2xl border border-[#A5C6AB] bg-[#C9E2CE]/80 p-1">
                        {(
                          [
                            { key: 'all', label: t('All', 'सभी') },
                            { key: 'limit', label: t('Watch', 'ध्यान दें') },
                            { key: 'moderate', label: t('Moderate', 'मध्यम') },
                            { key: 'neutral', label: t('Standard', 'सामान्य') },
                          ] as const
                        ).map((tab) => {
                          const active = levelFilter === tab.key;
                          return (
                            <button
                              key={tab.key}
                              type="button"
                              onClick={() => setLevelFilter(tab.key)}
                              className={`relative rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                                active ? 'text-white' : 'text-[#3F5145] hover:text-[#0F2418]'
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layoutId="scanLevelPill"
                                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#0F2418] to-[#15803D]"
                                />
                              )}
                              <span className="relative z-10 tabular-nums">
                                {tab.label} {counts[tab.key]}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="relative mt-6 space-y-3">
                      {filteredIngredients.map((item, idx) => {
                        const meta = LEVEL_META[item.level] || LEVEL_META.neutral;
                        const rowTint =
                          item.level === 'limit'
                            ? 'from-[#F7E0CE]/90 via-[#FAECE0]/85 to-[#F6E4D8]/82'
                            : item.level === 'moderate'
                              ? 'from-[#F6E9C8]/90 via-[#FAF2DD]/85 to-[#F2EBD3]/82'
                              : 'from-[#D2EBD9]/88 via-[#E4F3E8]/85 to-[#EEF2DF]/82';
                        const indexTint =
                          item.level === 'limit'
                            ? 'bg-[#C2410C]/14 text-[#8C2F0E]'
                            : item.level === 'moderate'
                              ? 'bg-[#B45309]/14 text-[#78350F]'
                              : 'bg-[#15803D]/14 text-[#14532D]';
                        return (
                          <motion.div
                            key={`${item.name}-${idx}`}
                            layout
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            whileHover={{ x: 4, scale: 1.005 }}
                            transition={{ duration: 0.25, delay: Math.min(idx * 0.025, 0.2) }}
                            className={`grid grid-cols-1 gap-3 rounded-2xl border bg-gradient-to-r px-5 py-4 shadow-[0_8px_20px_-16px_rgba(15,36,24,0.22)] backdrop-blur-sm sm:grid-cols-12 sm:items-start sm:gap-6 ${rowTint} ${meta.cardBorder}`}
                          >
                            <div className="flex items-start gap-3 sm:col-span-4">
                              <span
                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold tabular-nums ${indexTint}`}
                              >
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              <div>
                                <p className="font-semibold text-[#0F2418]">{item.name}</p>
                                <p className={`mt-1 inline-flex items-center gap-1.5 text-xs font-semibold ${meta.badge}`}>
                                  <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                                  <span>{isHindi ? meta.hi : meta.label}</span>
                                </p>
                              </div>
                            </div>
                            <div className="sm:col-span-8">
                              <p className="text-sm font-semibold text-[#142018]">
                                {item.purpose}
                              </p>
                              <p className="mt-1 text-sm leading-relaxed text-[#384D3E]">
                                {item.explanation}
                              </p>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>

                    <div className="relative mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#B4D0B8]/70 pt-5 text-xs text-[#3C5845]">
                      <p>
                        {t(
                          'Always double-check allergen and nutrition details directly on the physical package.',
                          'एलर्जेन और पोषण से जुड़ी जानकारी हमेशा असली पैकेट पर भी ज़रूर जांचें।'
                        )}
                      </p>
                      <Link
                        to="/explore"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14532D] transition-colors hover:text-[#0F2418]"
                      >
                        <span>{t('Explore EatWise Library', 'EatWise लाइब्रेरी देखें')}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
