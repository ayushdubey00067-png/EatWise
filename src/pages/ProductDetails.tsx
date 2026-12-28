import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Scale } from 'lucide-react';
import ProductArtwork from '../components/ProductArtwork';
import NutritionCard from '../components/NutritionCard';
import IngredientAnalysis from '../components/IngredientAnalysis';
import HealthConsiderations from '../components/HealthConsiderations';
import BodySafetyCard from '../components/BodySafetyCard';
import CountryRestrictionsCard from '../components/CountryRestrictionsCard';
import AlternativeCard from '../components/AlternativeCard';
import ProductComparison from '../components/ProductComparison';
import AlternativeRecipeCard from '../components/AlternativeRecipeCard';
import productsData from '../data/products.json';
import type { Product } from '../types/product';

const products = productsData as Product[];

export default function ProductDetails() {
  const { id } = useParams<{ id: string }>();
  const product = products.find((p) => p.id === id);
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
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#15803D] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#14532D]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explore Products
        </Link>
      </div>
    );
  }

  const activeAlternative =
    product.alternatives.find((alt) => alt.id === selectedAltId) || product.alternatives[0];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="mx-auto max-w-7xl px-5 py-10 sm:px-6 lg:px-10 lg:py-14"
    >
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-sm text-[#6B7C70]">
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 transition-colors hover:text-[#15803D]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Explore Products</span>
        </Link>
        <span aria-hidden="true">/</span>
        <span className="truncate text-[#142018]">{product.name}</span>
      </nav>

      {/* Product Overview Header */}
      <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="overflow-hidden rounded-2xl border border-[#DFE6DC] bg-[#F4F6F3] lg:col-span-6">
          <div className="aspect-[4/3] h-full w-full">
            <ProductArtwork
              image={product.image}
              artworkKey={product.artworkKey}
              alt={product.name}
              className="h-full w-full"
            />
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[#DFE6DC] bg-white p-6 sm:p-8 lg:col-span-6">
          <div>
            <p className="text-sm font-medium text-[#15803D]">
              {product.brand} · {product.category}
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#142018] sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[#4A5A4F]">
              {product.shortDescription}
            </p>

            {/* Clean metadata grid */}
            <div className="mt-6 grid grid-cols-2 gap-4 border-y border-[#EDF2EB] py-5 text-sm">
              <div>
                <p className="text-xs text-[#6B7C70]">Serving size</p>
                <p className="mt-1 font-medium text-[#142018]">{product.servingSize}</p>
              </div>
              <div>
                <p className="text-xs text-[#6B7C70]">Body balance guide</p>
                <p className="mt-1 font-medium text-[#92400E] tabular-nums">
                  {product.bodySafety.ratingOutOf10.toFixed(1)}/10 · {product.bodySafety.level}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#6B7C70]">Country status</p>
                <p className="mt-1 font-medium text-[#142018]">
                  {product.countryRestrictions.headline}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#6B7C70]">Key label notes</p>
                <p className="mt-1 font-medium text-[#92400E]">
                  {product.primaryLabels.join(' · ')}
                </p>
              </div>
            </div>

            <p className="mt-5 text-xs leading-relaxed text-[#6B7C70]">
              {product.sampleDataNote}
            </p>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#alternatives-section"
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#15803D] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#14532D]"
            >
              <Scale className="h-4 w-4" />
              <span>View Better Alternatives</span>
            </a>
            <Link
              to={`/alternatives/${product.id}`}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#D7E0D4] bg-white px-4 py-2.5 text-sm font-medium text-[#142018] transition-colors hover:bg-[#F6F8F5]"
            >
              <span>Full Comparison View</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Body Safety + Country Status + Nutrition + Ingredients + Health Considerations */}
      <div className="mt-10 space-y-8">
        <BodySafetyCard safety={product.bodySafety} />

        <CountryRestrictionsCard restrictions={product.countryRestrictions} />

        <NutritionCard
          nutrition={product.nutrition}
          servingSize={product.servingSize}
        />

        <IngredientAnalysis ingredients={product.ingredients} />

        <HealthConsiderations data={product.healthConsiderations} />
      </div>

      {/* Better Alternatives & Side-by-Side Comparison */}
      <section id="alternatives-section" className="mt-16 scroll-mt-24">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-[#15803D]">Better alternatives</p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#142018] sm:text-3xl">
              Balanced Swaps for {product.name}
            </h2>
          </div>
          <Link
            to={`/alternatives/${product.id}`}
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-[#15803D] hover:text-[#14532D]"
          >
            <span>Open dedicated comparison</span>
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
          <div>
            <h3 className="mb-4 font-display text-xl font-semibold text-[#142018]">
              Side-by-Side Nutritional Comparison
            </h3>
            <ProductComparison product={product} alternative={activeAlternative} />
          </div>

          <AlternativeRecipeCard alternative={activeAlternative} />
        </div>
      </section>
    </motion.div>
  );
}
