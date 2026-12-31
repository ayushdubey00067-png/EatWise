import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, Loader2 } from 'lucide-react';
import ProductComparison from '../components/ProductComparison';
import AlternativeRecipeCard from '../components/AlternativeRecipeCard';
import ProductArtwork, { AlternativeArtwork } from '../components/ProductArtwork';
import {
  generateAlternativeImage,
  getCachedAiAlternativeById,
  updateCachedAiAlternativeImage,
} from '../utils/aiAlternatives';
import productsData from '../data/products.json';
import type { Product } from '../types/product';

const products = productsData as Product[];

export default function CompareAndRecipe() {
  const { productId, alternativeId } = useParams<{
    productId: string;
    alternativeId: string;
  }>();
  const navigate = useNavigate();

  const product = products.find((p) => p.id === productId);
  const cachedMatch =
    product && alternativeId ? getCachedAiAlternativeById(product.id, alternativeId) : null;
  const swapList = cachedMatch?.list ?? product?.alternatives ?? [];
  const baseAlternative =
    cachedMatch?.item ??
    product?.alternatives.find((a) => a.id === alternativeId) ??
    product?.alternatives[0];

  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [imageLoading, setImageLoading] = useState(false);

  const alternative = baseAlternative
    ? { ...baseAlternative, image: baseAlternative.image || generatedImageUrl }
    : undefined;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setGeneratedImageUrl(null);
    if (!product || !cachedMatch || cachedMatch.item.image) {
      setImageLoading(false);
      return;
    }

    let cancelled = false;
    setImageLoading(true);
    void generateAlternativeImage(cachedMatch.item)
      .then((url) => {
        if (cancelled || !url) return;
        updateCachedAiAlternativeImage(product.id, cachedMatch.language, cachedMatch.item.id, url);
        setGeneratedImageUrl(url);
      })
      .finally(() => {
        if (!cancelled) setImageLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [productId, alternativeId, product?.id, cachedMatch?.item.id, cachedMatch?.item.image, cachedMatch?.language]);

  if (!product || !alternative) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-bold text-[#142018]">Comparison not found</h1>
        <p className="mt-3 text-sm text-[#4A5A4F]">
          We could not find that product comparison. Browse all products to choose a swap.
        </p>
        <Link
          to="/explore"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#15803D] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#14532D]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explore Products
        </Link>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="mx-auto max-w-7xl px-5 py-10 sm:px-6 lg:px-10 lg:py-14"
    >
      {/* Top navigation & switcher */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-[#6B7C70]">
          <Link
            to={`/product/${product.id}`}
            className="inline-flex items-center gap-1.5 font-medium text-[#15803D] transition-colors hover:text-[#14532D]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to {product.name}</span>
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#142018]">{alternative.name}</span>
        </nav>

        <Link
          to={`/alternatives/${product.id}`}
          className="text-sm font-medium text-[#4A5A4F] transition-colors hover:text-[#15803D]"
        >
          All swaps for {product.name.split(' ')[0]}
        </Link>
      </div>

      {/* Hero header summarizing swap */}
      <div className="mt-6 grid grid-cols-1 items-center gap-6 rounded-2xl border border-[#DFE6DC] bg-white p-6 sm:p-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="text-xs font-semibold text-[#15803D]">
            Comparison &amp; homemade recipe
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#142018] sm:text-4xl">
            {product.name} vs {alternative.name}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#4A5A4F] sm:text-base">
            {alternative.shortDescription}
          </p>

          <ul className="mt-5 space-y-2 text-sm text-[#2B3B30]">
            {alternative.whyBetter.map((reason) => (
              <li key={reason} className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" aria-hidden="true" />
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:col-span-5">
          <div className="overflow-hidden rounded-xl border border-[#EDF2EB] bg-[#F4F6F3]">
            <div className="aspect-[4/3]">
              <ProductArtwork
                image={product.image}
                artworkKey={product.artworkKey}
                alt={product.name}
                className="h-full w-full"
              />
            </div>
            <p className="truncate px-3 py-2 text-xs font-medium text-[#92400E]">
              Original
            </p>
          </div>
          <div className="overflow-hidden rounded-xl border border-[#BBF7D0] bg-[#F4F6F3]">
            <div className="aspect-[4/3]">
              {imageLoading && !alternative.image ? (
                <div className="flex h-full w-full animate-pulse items-center justify-center bg-[#E7EFE5] text-[#15803D]">
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                </div>
              ) : (
                <AlternativeArtwork
                  type={alternative.artworkType}
                  image={alternative.image}
                  alt={alternative.name}
                />
              )}
            </div>
            <p className="truncate px-3 py-2 text-xs font-semibold text-[#15803D]">
              Better swap
            </p>
          </div>
        </div>
      </div>

      {/* Quick switch tabs between all 3 alternatives for this product */}
      <div className="mt-8 flex flex-wrap items-center gap-1.5 rounded-xl bg-[#EDF2EB] p-1.5">
        {swapList.map((alt) => {
          const isCurrent = alt.id === alternative.id;
          return (
            <button
              key={alt.id}
              type="button"
              onClick={() => navigate(`/compare/${product.id}/${alt.id}`)}
              className={`whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-xs font-medium transition-all sm:text-sm ${
                isCurrent
                  ? 'bg-white text-[#14532D] shadow-sm'
                  : 'text-[#4A5A4F] hover:text-[#142018]'
              }`}
            >
              {alt.name}
            </button>
          );
        })}
      </div>

      {/* Recipe first + Comparison directly beside/below, both prominently featured */}
      <div className="mt-8 space-y-8">
        <AlternativeRecipeCard alternative={alternative} />

        <section>
          <h2 className="mb-4 font-display text-2xl font-semibold text-[#142018]">
            Side-by-Side Nutritional Comparison
          </h2>
          <ProductComparison
            product={product}
            alternative={alternative}
            alternativeImageLoading={imageLoading}
          />
        </section>
      </div>
    </motion.div>
  );
}
