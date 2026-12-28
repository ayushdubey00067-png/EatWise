import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import AlternativeCard from '../components/AlternativeCard';
import ProductComparison from '../components/ProductComparison';
import AlternativeRecipeCard from '../components/AlternativeRecipeCard';
import productsData from '../data/products.json';
import type { Product } from '../types/product';

const products = productsData as Product[];

export default function Alternatives() {
  const { productId } = useParams<{ productId?: string }>();
  const navigate = useNavigate();

  const activeProduct =
    products.find((p) => p.id === productId) || products[0];

  const [selectedAltId, setSelectedAltId] = useState(
    activeProduct.alternatives[0].id
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setSelectedAltId(activeProduct.alternatives[0].id);
  }, [activeProduct]);

  const activeAlternative =
    activeProduct.alternatives.find((a) => a.id === selectedAltId) ||
    activeProduct.alternatives[0];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="mx-auto max-w-7xl px-5 py-12 sm:px-6 lg:px-10 lg:py-16"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <Link
            to={`/product/${activeProduct.id}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#15803D] transition-colors hover:text-[#14532D]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to {activeProduct.name} analysis</span>
          </Link>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#142018] sm:text-4xl">
            Better Alternatives &amp; Comparison
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-[#4A5A4F]">
            Choose any packaged product below and compare its nutrition profile side by side with practical, everyday swaps.
          </p>
        </div>

        {/* Product switcher */}
        <label className="flex flex-col gap-1.5 text-xs font-medium text-[#6B7C70] lg:min-w-[280px]">
          <span>Selected packaged food</span>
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
      </div>

      {/* Live side-by-side comparison & recipe */}
      <div className="mt-10 space-y-8">
        <ProductComparison
          product={activeProduct}
          alternative={activeAlternative}
        />

        <AlternativeRecipeCard alternative={activeAlternative} />
      </div>

      {/* Alternative options grid */}
      <section className="mt-14">
        <div className="mb-6">
          <h2 className="font-display text-2xl font-semibold text-[#142018]">
            Suggested Swaps for {activeProduct.name}
          </h2>
          <p className="mt-1 text-sm text-[#6B7C70]">
            Select any card below to update the side-by-side comparison above.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {activeProduct.alternatives.map((alt, idx) => (
            <AlternativeCard
              key={alt.id}
              productId={activeProduct.id}
              alternative={alt}
              originalNutrition={activeProduct.nutrition}
              selected={alt.id === activeAlternative.id}
              onSelect={() => setSelectedAltId(alt.id)}
              index={idx}
            />
          ))}
        </div>
      </section>
    </motion.div>
  );
}
