import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Sparkles, RefreshCw, AlertCircle } from 'lucide-react';
import AlternativeCard from '../components/AlternativeCard';
import AlternativeSkeleton from '../components/AlternativeSkeleton';
import ProductComparison from '../components/ProductComparison';
import AlternativeRecipeCard from '../components/AlternativeRecipeCard';
import { useLanguage } from '../context/LanguageContext';
import {
  fetchAiAlternatives,
  generateAlternativeImage,
  getCachedAiAlternatives,
  updateCachedAiAlternativeImage,
} from '../utils/aiAlternatives';
import productsData from '../data/products.json';
import type { AlternativeItem, Product } from '../types/product';

const products = productsData as Product[];

export default function Alternatives() {
  const { productId } = useParams<{ productId?: string }>();
  const navigate = useNavigate();
  const { isHindi, t } = useLanguage();
  const langKey: 'en' | 'hi' = isHindi ? 'hi' : 'en';

  const activeProduct =
    products.find((p) => p.id === productId) || products[0];

  const [aiAlternatives, setAiAlternatives] = useState<AlternativeItem[]>([]);
  const [selectedAltId, setSelectedAltId] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [imageLoadingById, setImageLoadingById] = useState<Record<string, boolean>>({});
  const requestSeqRef = useRef(0);

  const hydrateAlternativeImages = useCallback(
    (targetProductId: string, items: AlternativeItem[], seq: number, lang: 'en' | 'hi') => {
      const pending = items.filter((item) => !item.image);
      if (pending.length === 0) {
        setImageLoadingById({});
        return;
      }

      const initialLoading: Record<string, boolean> = {};
      for (const item of pending) initialLoading[item.id] = true;
      setImageLoadingById(initialLoading);

      pending.forEach((item) => {
        void generateAlternativeImage(item)
          .then((imageUrl) => {
            if (requestSeqRef.current !== seq || !imageUrl) return;
            updateCachedAiAlternativeImage(targetProductId, lang, item.id, imageUrl);
            setAiAlternatives((prev) =>
              prev.map((alt) => (alt.id === item.id ? { ...alt, image: imageUrl } : alt))
            );
          })
          .finally(() => {
            if (requestSeqRef.current !== seq) return;
            setImageLoadingById((prev) => ({ ...prev, [item.id]: false }));
          });
      });
    },
    []
  );

  const loadAlternatives = useCallback(
    async (target: Product, forceRefresh = false, prevNames: string[] = []) => {
      const seq = ++requestSeqRef.current;

      if (!forceRefresh) {
        const cached = getCachedAiAlternatives(target.id, langKey);
        if (cached && cached.length > 0) {
          setAiAlternatives(cached);
          setSelectedAltId(cached[0].id);
          setError('');
          setLoading(false);
          hydrateAlternativeImages(target.id, cached, seq, langKey);
          return;
        }
      }

      setLoading(true);
      setError('');
      setImageLoadingById({});
      try {
        const items = await fetchAiAlternatives(target, langKey, prevNames);
        if (requestSeqRef.current !== seq) return;
        setAiAlternatives(items);
        setSelectedAltId(items[0]?.id ?? '');
        hydrateAlternativeImages(target.id, items, seq, langKey);
      } catch (err) {
        if (requestSeqRef.current !== seq) return;
        setError(
          err instanceof Error
            ? err.message
            : t(
                'Could not generate AI alternatives right now.',
                'इस समय AI विकल्प तैयार नहीं हो सके।'
              )
        );
        setAiAlternatives([]);
        setSelectedAltId('');
      } finally {
        if (requestSeqRef.current === seq) {
          setLoading(false);
        }
      }
    },
    [langKey, t, hydrateAlternativeImages]
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    void loadAlternatives(activeProduct, false);
    return () => {
      requestSeqRef.current += 1;
    };
  }, [activeProduct, loadAlternatives]);

  const activeAlternative =
    aiAlternatives.find((a) => a.id === selectedAltId) || aiAlternatives[0];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-10 lg:py-16"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <Link
            to={`/product/${activeProduct.id}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#15803D] transition-colors hover:text-[#14532D]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>
              {t(
                `Back to ${activeProduct.name} analysis`,
                `${activeProduct.name} की जानकारी पर वापस`
              )}
            </span>
          </Link>
          <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('AI-Generated Fresh Swaps', 'AI द्वारा तैयार नए विकल्प')}</span>
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#142018] sm:text-4xl">
            {t('Better Alternatives & Comparison', 'बेहतर विकल्प और तुलना')}
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-[#4A5A4F]">
            {t(
              'Pick any packaged product and let AI suggest fresh, practical everyday swaps with side-by-side nutrition, custom AI food photos, and homemade recipes.',
              'कोई भी पैकेट वाला प्रोडक्ट चुनें और AI से नए, आसान और सेहतमंद विकल्प, पोषण तुलना, AI फ़ोटो व रेसिपी पाएँ।'
            )}
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          {/* Product switcher */}
          <label className="flex flex-col gap-1.5 text-xs font-medium text-[#6B7C70] sm:min-w-[260px]">
            <span>{t('Selected packaged food', 'चुना गया पैकेट प्रोडक्ट')}</span>
            <select
              value={activeProduct.id}
              onChange={(e) => navigate(`/alternatives/${e.target.value}`)}
              className="w-full cursor-pointer rounded-xl border border-[#D7E0D4] bg-white px-4 py-2.5 text-sm font-medium text-[#142018] focus:border-[#15803D] focus:outline-none"
            >
              {products.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.brand})
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            disabled={loading}
            onClick={() =>
              void loadAlternatives(
                activeProduct,
                true,
                aiAlternatives.map((a) => a.name)
              )
            }
            className="inline-flex h-[42px] shrink-0 items-center justify-center gap-2 rounded-xl border border-[#15803D]/35 bg-white px-4 text-sm font-semibold text-[#14532D] transition-all hover:border-[#15803D] hover:bg-[#F0FDF4] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{t('Fresh swaps', 'नए विकल्प')}</span>
          </button>
        </div>
      </div>

      {/* Alternative options grid */}
      <section className="mt-10">
        <div className="mb-6">
          <h2 className="font-display text-2xl font-semibold text-[#142018]">
            {t(
              `AI-Suggested Swaps for ${activeProduct.name}`,
              `${activeProduct.name} के लिए AI के बेहतर विकल्प`
            )}
          </h2>
          <p className="mt-1 text-sm text-[#6B7C70]">
            {t(
              'Select any card to update the comparison & recipe below, or click Fresh swaps for 3 new ideas.',
              'नीचे तुलना और रेसिपी देखने के लिए कोई कार्ड चुनें, या 3 नए विचारों के लिए "नए विकल्प" दबाएँ।'
            )}
          </p>
        </div>

        {loading ? (
          <AlternativeSkeleton />
        ) : error ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#FCD34D]/60 bg-[#FFFBEB] px-6 py-12 text-center">
            <AlertCircle className="h-8 w-8 text-[#B45309]" aria-hidden="true" />
            <p className="mt-3 max-w-md text-sm font-medium text-[#78350F]">{error}</p>
            <button
              type="button"
              onClick={() => void loadAlternatives(activeProduct, true)}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#14532D] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#15803D]"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>{t('Try again', 'दोबारा कोशिश करें')}</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {aiAlternatives.map((alt, idx) => (
              <AlternativeCard
                key={alt.id}
                productId={activeProduct.id}
                alternative={alt}
                originalNutrition={activeProduct.nutrition}
                selected={alt.id === activeAlternative?.id}
                imageLoading={Boolean(imageLoadingById[alt.id])}
                onSelect={() => setSelectedAltId(alt.id)}
                index={idx}
              />
            ))}
          </div>
        )}
      </section>

      {/* Live side-by-side comparison & recipe */}
      {!loading && !error && activeAlternative && (
        <div className="mt-12 space-y-8">
          <ProductComparison
            product={activeProduct}
            alternative={activeAlternative}
            alternativeImageLoading={Boolean(imageLoadingById[activeAlternative.id])}
          />

          <AlternativeRecipeCard alternative={activeAlternative} />
        </div>
      )}
    </motion.div>
  );
}
