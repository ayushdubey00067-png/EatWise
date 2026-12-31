import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Scale, ShieldCheck, Globe2, BarChart3, FlaskConical, HeartPulse, Utensils } from 'lucide-react';
import ProductArtwork from '../components/ProductArtwork';
import NutritionCard from '../components/NutritionCard';
import IngredientAnalysis from '../components/IngredientAnalysis';
import HealthConsiderations from '../components/HealthConsiderations';
import BodySafetyCard from '../components/BodySafetyCard';
import CountryRestrictionsCard from '../components/CountryRestrictionsCard';
import AlternativeCard from '../components/AlternativeCard';
import ProductComparison from '../components/ProductComparison';
import AlternativeRecipeCard from '../components/AlternativeRecipeCard';
import SimpleVisualGuide from '../components/SimpleVisualGuide';
import { useLanguage } from '../context/LanguageContext';
import { PRODUCT_CATEGORY_HI, PRODUCTS_HI } from '../data/translations/productsHi';
import productsData from '../data/products.json';
import type { Product } from '../types/product';

const products = productsData as Product[];

const QUICK_LINKS = [
  { id: 'easy-visual-guide', en: 'Easy Spoon Guide', hi: 'चम्मच गाइड', icon: Scale },
  { id: 'body-safety', en: 'Body Safety', hi: 'शरीर पर असर', icon: ShieldCheck },
  { id: 'country-status', en: 'Country Status', hi: 'देशों के नियम', icon: Globe2 },
  { id: 'nutrition', en: 'Nutrition', hi: 'पोषण', icon: BarChart3 },
  { id: 'ingredients', en: 'Ingredients', hi: 'सामग्री', icon: FlaskConical },
  { id: 'health-notes', en: 'Health Notes', hi: 'ध्यान दें', icon: HeartPulse },
  { id: 'alternatives-section', en: 'Swaps & Recipe', hi: 'बेहतर विकल्प', icon: Utensils },
];

export default function ProductDetails() {
  const { id } = useParams<{ id: string }>();
  const { isHindi, t } = useLanguage();
  const product = products.find((p) => p.id === id);
  const hiProduct = product ? PRODUCTS_HI[product.id] : undefined;
  const [selectedAltId, setSelectedAltId] = useState<string>('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (product?.alternatives[0]) {
      setSelectedAltId(product.alternatives[0].id);
    }
  }, [id, product]);

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-bold text-[#142018]">Product not found</h1>
        <p className="mt-3 text-sm text-[#4A5A4F]">
          We could not find that product in the EatWise library. Try exploring all products instead.
        </p>
        <Link
          to="/explore"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#15803D] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#14532D]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explore Products
        </Link>
      </div>
    );
  }

  const activeAlternative =
    product.alternatives.find((alt) => alt.id === selectedAltId) || product.alternatives[0];

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      {/* Rich Dark Botanical Emerald Product Hero with Frosted Glass Card */}
      <section className="relative overflow-hidden bg-[#0A1C12] text-white">
        {/* Breathing ambient emerald & amber glow orbs */}
        <motion.div
          aria-hidden="true"
          animate={{ opacity: [0.22, 0.36, 0.22], scale: [1, 1.08, 1] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#16A34A]/35 blur-3xl"
        />
        <motion.div
          aria-hidden="true"
          animate={{ opacity: [0.16, 0.28, 0.16], scale: [1, 1.1, 1] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          className="pointer-events-none absolute -bottom-28 left-12 h-80 w-80 rounded-full bg-[#FBBF24]/22 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_25%_30%,rgba(74,222,128,0.12),transparent_45%)]"
        />

        <div className="relative mx-auto max-w-7xl px-5 py-10 sm:px-6 lg:px-10 lg:py-14">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-7 flex items-center gap-2 text-sm text-[#A7C4B0]"
          >
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[#86EFAC]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{t('Explore Products', 'फूड देखें')}</span>
            </Link>
            <span aria-hidden="true" className="opacity-50">/</span>
            <span className="truncate font-medium text-white">{product.name}</span>
          </nav>

          {/* Product Overview Grid */}
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
            {/* Glossy floating product showcase image */}
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="group relative overflow-hidden rounded-3xl border border-white/20 bg-white/10 p-2 shadow-[0_30px_60px_-24px_rgba(0,0,0,0.75)] backdrop-blur-md lg:col-span-5"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent"
              />
              <div className="aspect-[4/3] h-full w-full overflow-hidden rounded-[20px] bg-[#E8EFE6]">
                <ProductArtwork
                  image={product.image}
                  artworkKey={product.artworkKey}
                  alt={product.name}
                  className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                />
              </div>
            </motion.div>

            {/* Translucent glossy glass summary card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/16 bg-white/[0.07] p-6 shadow-[0_30px_60px_-26px_rgba(0,0,0,0.68)] backdrop-blur-xl sm:p-8 lg:col-span-7"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent"
              />

              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-[#86EFAC]">
                    {product.brand} · {isHindi ? PRODUCT_CATEGORY_HI[product.category] || product.category : product.category}
                  </p>
                </div>
                <h1
                  className="mt-2 font-serif text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl lg:text-[2.7rem]"
                  style={{ lineHeight: 1.1 }}
                >
                  {product.name}
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#D7E8DC] sm:text-base">
                  {isHindi && hiProduct ? hiProduct.shortDescription : product.shortDescription}
                </p>

                {/* Glossy dark-glass metadata grid */}
                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/12 bg-black/25 px-4 py-3.5 backdrop-blur-sm">
                    <p className="text-[11px] font-medium uppercase tracking-wide text-[#9FC0AA]">
                      {t('Serving size', 'एक बार की मात्रा')}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-white">
                      {isHindi && hiProduct ? hiProduct.servingSize : product.servingSize}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/12 bg-black/25 px-4 py-3.5 backdrop-blur-sm">
                    <p className="text-[11px] font-medium uppercase tracking-wide text-[#9FC0AA]">
                      {t('Body safety guide', 'शरीर के लिए')}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#FCD34D] tabular-nums">
                      {product.bodySafety.ratingOutOf10.toFixed(1)}/10 · {isHindi && hiProduct ? hiProduct.bodySafety.level : product.bodySafety.level}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/12 bg-black/25 px-4 py-3.5 backdrop-blur-sm">
                    <p className="text-[11px] font-medium uppercase tracking-wide text-[#9FC0AA]">
                      {t('Country status', 'देशों के नियम')}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-white">
                      {isHindi && hiProduct ? hiProduct.countryHeadline : product.countryRestrictions.headline}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/12 bg-black/25 px-4 py-3.5 backdrop-blur-sm">
                    <p className="text-[11px] font-medium uppercase tracking-wide text-[#9FC0AA]">
                      {t('Key label notes', 'मुख्य बातें')}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#FDBA74]">
                      {(isHindi && hiProduct ? hiProduct.primaryLabels : product.primaryLabels).join(' · ')}
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-xs leading-relaxed text-[#A7C4B0]">
                  {t(
                    product.sampleDataNote,
                    'ये आँकड़े आसान जानकारी के लिए अनुमानित हैं। कृपया पैकेट पर लिखा असली लेबल ज़रूर देखें।'
                  )}
                </p>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollToSection('alternatives-section')}
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-[#22C55E] to-[#15803D] px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_26px_-10px_rgba(34,197,94,0.6)] transition-all duration-150 hover:-translate-y-0.5 hover:brightness-110"
                >
                  <Scale className="h-4 w-4" />
                  <span>{t('View Better Alternatives', 'बेहतर विकल्प देखें')}</span>
                </button>
                <Link
                  to={`/alternatives/${product.id}`}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#FBBF24] px-5 py-3 text-sm font-semibold text-[#142018] shadow-[0_12px_24px_-12px_rgba(251,191,36,0.55)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#F59E0B]"
                >
                  <span>{t('Full Comparison View', 'पूरी तुलना देखें')}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Frosted Quick-Jump Section Bar */}
      <div className="sticky top-[78px] z-30 border-b border-[#C9DFC4] bg-white/75 backdrop-blur-xl shadow-[0_8px_24px_-18px_rgba(15,36,24,0.2)]">
        <div className="mx-auto flex max-w-7xl items-center gap-1.5 overflow-x-auto px-5 py-2.5 sm:px-6 lg:px-10">
          {QUICK_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="group inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#2E4034] transition-all hover:bg-[#0F2418] hover:text-white"
              >
                <Icon className="h-3.5 w-3.5 text-[#15803D] transition-colors group-hover:text-[#86EFAC]" aria-hidden="true" />
                <span>{t(item.en, item.hi)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Rich Sage Glassmorphic Analysis Canvas */}
      <div className="relative overflow-hidden bg-gradient-to-b from-[#DFEEDE] via-[#ECF4EA] to-[#DDECDF] py-12 lg:py-16">
        {/* Soft ambient blobs behind frosted glass cards */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-40 h-96 w-96 rounded-full bg-[#4ADE80]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-[42%] h-96 w-96 rounded-full bg-[#FBBF24]/18 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-32 left-1/3 h-80 w-80 rounded-full bg-[#16A34A]/18 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl space-y-8 px-5 sm:px-6 lg:px-10">
          <SimpleVisualGuide
            nutrition={product.nutrition}
            servingSize={product.servingSize}
            productName={product.name}
            category={product.category}
          />

          <BodySafetyCard
            safety={product.bodySafety}
            localized={hiProduct?.bodySafety}
          />

          <CountryRestrictionsCard restrictions={product.countryRestrictions} />

          <NutritionCard
            nutrition={product.nutrition}
            servingSize={isHindi && hiProduct ? hiProduct.servingSize : product.servingSize}
          />

          <IngredientAnalysis ingredients={product.ingredients} />

          <HealthConsiderations data={product.healthConsiderations} />

          {/* Better Alternatives & Side-by-Side Comparison */}
          <section id="alternatives-section" className="scroll-mt-28 pt-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-[#15803D]">
                  {t('Better alternatives', 'बेहतर विकल्प')}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0F2418] sm:text-3xl">
                  {t(
                    `Balanced Swaps for ${product.name}`,
                    `${product.name} के बेहतर और सेहतमंद विकल्प`
                  )}
                </h2>
              </div>
              <Link
                to={`/alternatives/${product.id}`}
                className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#15803D] transition-colors hover:text-[#0F2418]"
              >
                <span>{t('Open dedicated comparison', 'पूरी तुलना खोलें')}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {product.alternatives.map((alt, idx) => (
                <AlternativeCard
                  key={alt.id}
                  productId={product.id}
                  alternative={alt}
                  originalNutrition={product.nutrition}
                  selected={alt.id === activeAlternative.id}
                  onSelect={() => setSelectedAltId(alt.id)}
                  index={idx}
                />
              ))}
            </div>

            <div className="mt-10 space-y-8">
              <div className="relative overflow-hidden rounded-3xl border border-white/85 bg-white/82 p-6 shadow-[0_24px_56px_-26px_rgba(15,36,24,0.3)] backdrop-blur-xl sm:p-8">
                <h3 className="mb-5 font-display text-xl font-bold text-[#0F2418] sm:text-2xl">
                  {t('Side-by-Side Nutritional Comparison', 'आमने-सामने पोषण की तुलना')}
                </h3>
                <ProductComparison product={product} alternative={activeAlternative} />
              </div>

              <AlternativeRecipeCard alternative={activeAlternative} />
            </div>
          </section>
        </div>
      </div>
    </motion.div>
  );
}
