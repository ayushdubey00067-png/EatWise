import { useState, useRef, useMemo } from 'react';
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
} from 'lucide-react';
import { resolveAssetUrl } from '../utils/assetUrl';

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
  { label: string; badge: string; dot: string; cardBorder: string }
> = {
  limit: {
    label: 'Watch frequency',
    badge: 'text-[#9A5212]',
    dot: 'bg-[#D97706]',
    cardBorder: 'border-[#ECD4B0]',
  },
  moderate: {
    label: 'Moderate',
    badge: 'text-[#854D0E]',
    dot: 'bg-[#CA8A04]',
    cardBorder: 'border-[#ECE2B5]',
  },
  neutral: {
    label: 'Standard',
    badge: 'text-[#15803D]',
    dot: 'bg-[#16A34A]',
    cardBorder: 'border-[#CFE3CC]',
  },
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

export default function LabelReader() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);

  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [imageMime, setImageMime] = useState<string>('image/jpeg');
  const [fileName, setFileName] = useState<string>('');
  const [dragActive, setDragActive] = useState(false);

  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string>('');
  const [result, setResult] = useState<LabelScanResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [levelFilter, setLevelFilter] = useState<'all' | 'limit' | 'moderate' | 'neutral'>('all');
  const [textViewMode, setTextViewMode] = useState<'clean' | 'raw'>('clean');

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError('');
    setResult(null);
    setLevelFilter('all');

    const normalizedType = file.type.toLowerCase();
    if (normalizedType && !ACCEPTED_TYPES.includes(normalizedType)) {
      setError('Please upload a JPG, PNG, WebP, or HEIC photo of the label.');
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setError('Photo is larger than 8 MB. Please choose a smaller image.');
      return;
    }

    try {
      const processed = await compressImageIfNeeded(file);
      setPreviewUrl(processed.dataUrl);
      setImageMime(processed.mimeType);
      setFileName(file.name);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load that photo.');
    }
  };

  const handleAnalyze = async () => {
    if (!previewUrl) return;
    setScanning(true);
    setError('');
    setResult(null);

    try {
      const apiBase = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/$/, '');
      const res = await fetch(`${apiBase}/api/read-label`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: previewUrl,
          mimeType: imageMime,
        }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error || 'Could not read that label image right now. Please try again.');
        return;
      }

      const parsed = data as LabelScanResult;
      if (!parsed.readable) {
        setError(
          parsed.unreadableReason ||
            'No clear ingredients list was found. Try taking a sharper, well-lit close-up photo.'
        );
        return;
      }

      setResult(parsed);
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    } catch {
      setError('Network error while reading the label. Please check your connection and try again.');
    } finally {
      setScanning(false);
    }
  };

  const handleReset = () => {
    setPreviewUrl('');
    setFileName('');
    setResult(null);
    setError('');
    setCopied(false);
    setLevelFilter('all');
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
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
                <span>Label Photo Reader</span>
              </p>
              <h1
                className="mt-2.5 font-serif text-3xl font-bold tracking-[-0.025em] text-white sm:text-5xl"
                style={{ lineHeight: 1.08 }}
              >
                Read Any{' '}
                <span className="text-[#86EFAC]">Ingredient Label</span>
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#E4EFE7] sm:text-base">
                Found a packaged product outside our 12? Upload a photo of its ingredients list to extract every word and get clear, plain-language explanations for each ingredient.
              </p>
            </motion.div>

            <div className="grid grid-cols-3 gap-3 lg:col-span-5">
              {[
                { step: '01', title: 'Upload photo', desc: 'JPG, PNG or WebP' },
                { step: '02', title: 'Extract text', desc: 'Reads every line' },
                { step: '03', title: 'Explain all', desc: 'Plain-English roles' },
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

          {/* Glossy Upload & Preview Panel */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="relative overflow-hidden rounded-3xl border border-white/85 bg-white/82 p-6 shadow-[0_24px_56px_-26px_rgba(15,36,24,0.3)] backdrop-blur-xl sm:p-8"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent"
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
                className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-14 text-center transition-all duration-200 ${
                  dragActive
                    ? 'scale-[1.01] border-[#16A34A] bg-[#E6F5E8]'
                    : 'border-[#B9D2B6] bg-gradient-to-br from-[#F4F9F3] to-[#EAF3E8] hover:border-[#16A34A]'
                }`}
              >
                <motion.div
                  animate={{ y: dragActive ? -6 : 0 }}
                  className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F2418] to-[#15803D] text-white shadow-[0_14px_28px_-12px_rgba(15,36,24,0.55)]"
                >
                  <ImagePlus className="h-7 w-7" aria-hidden="true" />
                </motion.div>

                <h2 className="mt-5 font-display text-xl font-bold text-[#0F2418] sm:text-2xl">
                  Drop an Ingredients Label Photo Here
                </h2>
                <p className="mt-2 max-w-md text-sm text-[#4F6055]">
                  Works best with a close-up, well-lit photo of the back-of-pack ingredients paragraph (JPG, PNG, WebP, or HEIC up to 8 MB).
                </p>

                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-[#16A34A] to-[#14532D] px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_24px_-10px_rgba(21,128,61,0.55)] transition-all hover:-translate-y-0.5 hover:brightness-110"
                  >
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    <span>Upload Photo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#B9D2B6] bg-white px-5 py-3 text-sm font-semibold text-[#0F2418] transition-all hover:-translate-y-0.5 hover:border-[#16A34A] hover:bg-[#F4F9F3]"
                  >
                    <Camera className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
                    <span>Take Photo</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                {/* Image preview with animated laser scan overlay */}
                <div className="relative overflow-hidden rounded-2xl border border-[#CFE0CC] bg-[#0B1C13] shadow-[0_20px_40px_-20px_rgba(15,36,24,0.45)] lg:col-span-6">
                  <img
                    src={previewUrl}
                    alt="Uploaded ingredients label preview"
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
                            <span>Reading &amp; explaining ingredients…</span>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Controls panel */}
                <div className="lg:col-span-6">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#15803D]">
                    Ready to inspect
                  </p>
                  <h2 className="mt-1.5 font-display text-2xl font-bold text-[#0F2418]">
                    {result ? result.productGuess : 'Label Photo Loaded'}
                  </h2>
                  {fileName && (
                    <p className="mt-1 truncate text-xs text-[#5A6D60]">{fileName}</p>
                  )}
                  <p className="mt-3 text-sm leading-relaxed text-[#4A5A4F]">
                    Make sure the ingredients text is sharp, upright, and well lit. When you click analyze, EatWise extracts the visible text and explains every ingredient in plain English.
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
                          <span>Analyzing Label…</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4" aria-hidden="true" />
                          <span>{result ? 'Re-scan Label' : 'Extract & Explain'}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={scanning}
                      className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#B9D2B6] bg-white px-5 py-3 text-sm font-semibold text-[#0F2418] transition-colors hover:border-[#16A34A] hover:bg-[#F4F9F3] disabled:opacity-60"
                    >
                      <Upload className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
                      <span>Replace Photo</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleReset}
                      disabled={scanning}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-[#5A6D60] transition-colors hover:text-[#0F2418] disabled:opacity-60"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Clear</span>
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
                  {/* Summary & Balance Score Card */}
                  <div className="relative overflow-hidden rounded-3xl border border-white/85 bg-white/84 p-6 shadow-[0_24px_56px_-26px_rgba(15,36,24,0.3)] backdrop-blur-xl sm:p-8">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#16A34A]/15 blur-3xl"
                    />
                    <div className="relative flex flex-col gap-4 border-b border-[#DCE7DA] pb-5 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-[#15803D]">
                          Scan summary
                        </p>
                        <h2 className="mt-1 font-display text-2xl font-bold text-[#0F2418]">
                          {result.productGuess}
                        </h2>
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold shadow-sm ${ratingBadgeStyle}`}
                      >
                        <RatingIcon className="h-4 w-4" aria-hidden="true" />
                        <span>{result.overallLevel}</span>
                      </span>
                    </div>

                    {/* Shimmering meter */}
                    <div className="relative mt-6 rounded-2xl border border-[#DCE8D9] bg-gradient-to-br from-[#F3F8F2] to-[#E9F3E7]/85 p-5">
                      <div className="flex items-baseline justify-between">
                        <span className="text-sm font-semibold text-[#0F2418]">
                          Estimated ingredient balance
                        </span>
                        <span className="font-display text-3xl font-bold text-[#0F2418] tabular-nums">
                          {Number(result.overallRating).toFixed(1)}
                          <span className="ml-1 text-sm font-medium text-[#5A6D60]">/ 10</span>
                        </span>
                      </div>
                      <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-[#D8E4D5] p-[2px]">
                        <motion.div
                          initial={{ width: '0%' }}
                          animate={{
                            width: `${Math.max(5, Math.min(100, Number(result.overallRating) * 10))}%`,
                          }}
                          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                          className={`relative h-full overflow-hidden rounded-full bg-gradient-to-r ${ratingBarStyle}`}
                        >
                          <motion.div
                            aria-hidden="true"
                            animate={{ x: ['-100%', '220%'] }}
                            transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 1.4, ease: 'easeInOut' }}
                            className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                          />
                        </motion.div>
                      </div>
                    </div>

                    <p className="relative mt-5 max-w-3xl text-[15px] leading-relaxed text-[#38493E]">
                      {result.summary}
                    </p>

                    {/* Highlights & Allergens */}
                    <div className="relative mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                      {result.highlights.length > 0 && (
                        <div className="rounded-2xl border border-[#DCE8D9] bg-[#F4F9F3] p-5">
                          <p className="text-xs font-bold uppercase tracking-wide text-[#14532D]">
                            Key label takeaways
                          </p>
                          <ul className="mt-3 space-y-1.5 text-sm text-[#38493E]">
                            {result.highlights.map((h) => (
                              <li key={h} className="flex items-start gap-2">
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#16A34A]" />
                                <span>{h}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="rounded-2xl border border-[#ECDDC4] bg-[#FFFBF4] p-5">
                        <p className="text-xs font-bold uppercase tracking-wide text-[#7C2D12]">
                          Declared / common allergens
                        </p>
                        {result.allergens.length > 0 ? (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {result.allergens.map((allergen) => (
                              <span
                                key={allergen}
                                className="rounded-full bg-[#FBEED9] px-3 py-1 text-xs font-semibold text-[#9A5212]"
                              >
                                {allergen}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="mt-3 text-sm text-[#5C3A16]">
                            No major allergens were explicitly detected in the visible text. Always check the physical allergen box on the pack.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Healthy vs Less Healthy Breakdown */}
                  {((result.healthyAspects && result.healthyAspects.length > 0) ||
                    (result.watchOutAspects && result.watchOutAspects.length > 0)) && (
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35 }}
                        className="rounded-2xl border border-[#CFE0CC] bg-white p-6 shadow-[0_6px_22px_-14px_rgba(24,42,28,0.16)]"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF2E8] text-[#2F5238]">
                            <ThumbsUp className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div>
                            <h3 className="font-display text-base font-bold text-[#1B2A1F]">
                              What&apos;s Healthy for Your Body
                            </h3>
                            <p className="text-xs text-[#5E6D61]">Positive points from the label</p>
                          </div>
                        </div>
                        <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#2F4034]">
                          {(result.healthyAspects ?? []).map((point) => (
                            <li key={point} className="flex items-start gap-2.5">
                              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#2E6B3E]" />
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, delay: 0.06 }}
                        className="rounded-2xl border border-[#EAD4C4] bg-white p-6 shadow-[0_6px_22px_-14px_rgba(124,45,18,0.15)]"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FBF0E6] text-[#9A4A1C]">
                            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div>
                            <h3 className="font-display text-base font-bold text-[#3A1E14]">
                              What&apos;s Less Healthy / Watch Out
                            </h3>
                            <p className="text-xs text-[#78594B]">Ingredients to keep in moderation</p>
                          </div>
                        </div>
                        <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#4E352A]">
                          {(result.watchOutAspects ?? []).map((point) => (
                            <li key={point} className="flex items-start gap-2.5">
                              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#C26D2E]" />
                              <span>{point}</span>
                            </li>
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
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.38 }}
                        className="rounded-2xl border border-[#D9E3D6] bg-white p-6 shadow-[0_8px_24px_-16px_rgba(24,42,28,0.18)] lg:col-span-7"
                      >
                        <div className="flex items-center gap-3 border-b border-[#E5ECE3] pb-4">
                          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2F5238] text-white">
                            <HeartPulse className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <div>
                            <h3 className="font-display text-lg font-bold text-[#1B2A1F]">
                              Effect on Your Body Health
                            </h3>
                            <p className="text-xs text-[#5E6D61]">
                              How these ingredients can affect key areas of everyday health
                            </p>
                          </div>
                        </div>

                        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                          {result.bodyHealthEffects.map((eff) => {
                            const badgeClasses =
                              eff.impact === 'positive'
                                ? 'bg-[#E9F3E7] text-[#265834] border-[#C5DEC1]'
                                : eff.impact === 'caution'
                                  ? 'bg-[#FDF0E7] text-[#9A4A1C] border-[#EED0BA]'
                                  : 'bg-[#F3F4F1] text-[#4E5A52] border-[#DCE0DA]';
                            const impactLabel =
                              eff.impact === 'positive'
                                ? 'Supportive'
                                : eff.impact === 'caution'
                                  ? 'Use Caution'
                                  : 'Balanced / Mild';
                            return (
                              <div
                                key={eff.area}
                                className="rounded-xl border border-[#E2E9E0] bg-[#FAFBF9] p-4"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <h4 className="text-sm font-bold text-[#1B2A1F]">{eff.area}</h4>
                                  <span
                                    className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold ${badgeClasses}`}
                                  >
                                    {impactLabel}
                                  </span>
                                </div>
                                <p className="mt-2 text-[13px] leading-relaxed text-[#4B5B50]">
                                  {eff.effect}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}

                    {/* Recommended Intake & Portion Guide */}
                    {result.recommendedIntake && (
                      <motion.div
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.38, delay: 0.06 }}
                        className={`rounded-2xl border border-[#D9E3D6] bg-white p-6 shadow-[0_8px_24px_-16px_rgba(24,42,28,0.18)] ${
                          result.bodyHealthEffects && result.bodyHealthEffects.length > 0
                            ? 'lg:col-span-5'
                            : 'lg:col-span-12'
                        }`}
                      >
                        <div className="flex items-center gap-3 border-b border-[#E5ECE3] pb-4">
                          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B5E2E] text-white">
                            <Scale className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <div>
                            <h3 className="font-display text-lg font-bold text-[#1B2A1F]">
                              Recommended Intake Guide
                            </h3>
                            <p className="text-xs text-[#5E6D61]">
                              Practical portion &amp; frequency estimate
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 space-y-3">
                          <div className="rounded-xl border border-[#DCE6DA] bg-[#F4F8F3] p-3.5">
                            <p className="text-[11px] font-bold uppercase tracking-wide text-[#2F5238]">
                              How Often
                            </p>
                            <p className="mt-1 text-sm font-semibold text-[#1B2A1F]">
                              {result.recommendedIntake.frequency}
                            </p>
                          </div>

                          <div className="rounded-xl border border-[#E9DFCE] bg-[#FCF9F3] p-3.5">
                            <p className="text-[11px] font-bold uppercase tracking-wide text-[#8B5E2E]">
                              Suggested Portion
                            </p>
                            <p className="mt-1 text-sm font-semibold text-[#2E251A]">
                              {result.recommendedIntake.portionGuide}
                            </p>
                          </div>

                          <p className="text-[13px] leading-relaxed text-[#4A5A4F]">
                            {result.recommendedIntake.advice}
                          </p>

                          {(result.recommendedIntake.bestFor.length > 0 ||
                            result.recommendedIntake.limitFor.length > 0) && (
                            <div className="grid grid-cols-1 gap-3 border-t border-[#E6ECE4] pt-3 sm:grid-cols-2">
                              {result.recommendedIntake.bestFor.length > 0 && (
                                <div>
                                  <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#2F5238]">
                                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Okay for</span>
                                  </p>
                                  <ul className="mt-1.5 space-y-1 text-xs text-[#3F4E44]">
                                    {result.recommendedIntake.bestFor.map((g) => (
                                      <li key={g}>• {g}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                              {result.recommendedIntake.limitFor.length > 0 && (
                                <div>
                                  <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#9A4A1C]">
                                    <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Limit if</span>
                                  </p>
                                  <ul className="mt-1.5 space-y-1 text-xs text-[#593A2B]">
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

                  {/* Extracted Label Text — Glossy Light Frosted Card with Clean / Raw Toggle */}
                  <div className="relative overflow-hidden rounded-3xl border border-white/85 bg-white/86 p-6 shadow-[0_24px_56px_-26px_rgba(15,36,24,0.28)] backdrop-blur-xl sm:p-8">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#4ADE80]/14 blur-3xl"
                    />

                    <div className="relative flex flex-col gap-4 border-b border-[#DCE7DA] pb-5 md:flex-row md:items-center md:justify-between">
                      <div className="flex items-center gap-3.5">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F2418] to-[#15803D] text-white shadow-[0_10px_22px_-12px_rgba(15,36,24,0.5)]">
                          <FileText className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div>
                          <h3 className="font-display text-xl font-bold text-[#0F2418]">
                            Extracted Label Text
                          </h3>
                          <p className="mt-0.5 text-xs text-[#536559] sm:text-sm">
                            {counts.all} ingredients detected from your photo
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        {/* Clean / Raw animated switcher */}
                        <div className="inline-flex items-center gap-1 rounded-full border border-[#CFE0CC] bg-[#EEF5EC] p-1">
                          {(
                            [
                              { key: 'clean', label: 'Clean View' },
                              { key: 'raw', label: 'Raw Text' },
                            ] as const
                          ).map((mode) => {
                            const active = textViewMode === mode.key;
                            return (
                              <button
                                key={mode.key}
                                type="button"
                                onClick={() => setTextViewMode(mode.key)}
                                className={`relative rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                                  active ? 'text-white' : 'text-[#3F5145] hover:text-[#0F2418]'
                                }`}
                              >
                                {active && (
                                  <motion.span
                                    layoutId="extractedTextMode"
                                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                    className="absolute inset-0 rounded-full bg-gradient-to-r from-[#0F2418] to-[#15803D]"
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
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#B9D2B6] bg-white px-4 py-2 text-xs font-semibold text-[#0F2418] shadow-sm transition-all hover:border-[#15803D] hover:bg-[#F3F8F2]"
                        >
                          {copied ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#15803D]" />
                              <span className="text-[#15803D]">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5 text-[#15803D]" />
                              <span>Copy Text</span>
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
                              return (
                                <motion.span
                                  key={`${ing.name}-tag-${i}`}
                                  initial={{ opacity: 0, scale: 0.94 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  transition={{ duration: 0.2, delay: Math.min(i * 0.02, 0.24) }}
                                  whileHover={{ y: -2 }}
                                  className={`inline-flex items-center gap-2 rounded-xl border bg-gradient-to-br from-white to-[#F4F9F3] px-3.5 py-2 text-sm font-medium text-[#142018] shadow-[0_6px_16px_-12px_rgba(15,36,24,0.22)] ${meta.cardBorder}`}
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
                          className="relative mt-5 rounded-2xl border border-[#D4E3D1] bg-gradient-to-br from-[#F3F8F2] to-[#EAF3E8] p-5"
                        >
                          <p className="whitespace-pre-wrap text-[14px] leading-7 tracking-[0.01em] text-[#223429]">
                            {result.extractedText}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Ingredient-by-Ingredient Breakdown */}
                  <div className="relative overflow-hidden rounded-3xl border border-white/85 bg-white/84 p-6 shadow-[0_24px_56px_-26px_rgba(15,36,24,0.3)] backdrop-blur-xl sm:p-8">
                    <div className="flex flex-col gap-4 border-b border-[#DCE7DA] pb-5 lg:flex-row lg:items-center lg:justify-between">
                      <div className="flex items-start gap-3.5">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F2418] to-[#15803D] text-white shadow-sm">
                          <FlaskConical className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div>
                          <h3 className="font-display text-xl font-bold text-[#0F2418] sm:text-2xl">
                            Ingredient-by-Ingredient Guide
                          </h3>
                          <p className="mt-0.5 text-sm text-[#4F6055]">
                            {counts.all} ingredients extracted and explained in order of appearance
                          </p>
                        </div>
                      </div>

                      {/* Animated level filter */}
                      <div className="flex flex-wrap items-center gap-1 rounded-2xl border border-[#CFE0CC] bg-[#F2F7F1] p-1">
                        {(
                          [
                            { key: 'all', label: 'All' },
                            { key: 'limit', label: 'Watch' },
                            { key: 'moderate', label: 'Moderate' },
                            { key: 'neutral', label: 'Standard' },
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

                    <div className="mt-6 space-y-3">
                      {filteredIngredients.map((item, idx) => {
                        const meta = LEVEL_META[item.level] || LEVEL_META.neutral;
                        return (
                          <motion.div
                            key={`${item.name}-${idx}`}
                            layout
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            whileHover={{ x: 4 }}
                            transition={{ duration: 0.25, delay: Math.min(idx * 0.025, 0.2) }}
                            className={`grid grid-cols-1 gap-3 rounded-2xl border bg-gradient-to-r from-[#F6FAF5] to-white px-5 py-4 shadow-[0_8px_20px_-16px_rgba(15,36,24,0.18)] sm:grid-cols-12 sm:items-start sm:gap-6 ${meta.cardBorder}`}
                          >
                            <div className="flex items-start gap-3 sm:col-span-4">
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#E4F0E2] text-[11px] font-bold text-[#14532D] tabular-nums">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              <div>
                                <p className="font-semibold text-[#0F2418]">{item.name}</p>
                                <p className={`mt-1 inline-flex items-center gap-1.5 text-xs font-semibold ${meta.badge}`}>
                                  <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                                  <span>{meta.label}</span>
                                </p>
                              </div>
                            </div>
                            <div className="sm:col-span-8">
                              <p className="text-sm font-semibold text-[#142018]">
                                {item.purpose}
                              </p>
                              <p className="mt-1 text-sm leading-relaxed text-[#4F6055]">
                                {item.explanation}
                              </p>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#DCE7DA] pt-5 text-xs text-[#5A6D60]">
                      <p>
                        Always double-check allergen and nutrition details directly on the physical package.
                      </p>
                      <Link
                        to="/explore"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] transition-colors hover:text-[#0F2418]"
                      >
                        <span>Explore EatWise Library</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
