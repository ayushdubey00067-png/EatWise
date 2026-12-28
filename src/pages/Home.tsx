import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BarChart3, Leaf, ShieldCheck } from 'lucide-react';
import HeroSection from '../components/HeroSection';
import ProductGrid from '../components/ProductGrid';
import ProductComparison from '../components/ProductComparison';
import productsData from '../data/products.json';
import type { Product } from '../types/product';

const products = productsData as Product[];

const WHY_ITEMS = [
  {
    icon: BarChart3,
    title: 'Clear Label Breakdowns',
    description:
      'Translate dense back-of-pack numbers into visual daily reference bars for calories, sugar, sodium, saturated fat, and protein.',
  },
  {
    icon: ShieldCheck,
    title: 'Neutral, Balanced Guidance',
    description:
      'No fear-mongering or banned claims. Highlights focus neutrally on nutrients to watch based on serving size and consumption frequency.',
  },
  {
    icon: Leaf,
    title: 'Practical Everyday Swaps',
    description:
      'Every packaged item includes realistic, accessible alternatives—like roasted makhana, vegetable poha, or fresh lemon water—with side-by-side numbers.',
  },
];

const STEPS = [
  {
    number: '01',
    title: 'Search a packaged product',
    description:
      'Type any familiar snack, instant noodle pack, beverage, or biscuit into the search bar, or browse cleanly by category.',
  },
  {
    number: '02',
    title: 'Inspect nutrition and ingredients',
    description:
      'Review per-serving macros, percentage daily benchmarks, and plain-language explanations for why each ingredient is included.',
  },
  {
    number: '03',
    title: 'Compare better food choices',
    description:
      'Select any suggested alternative to view nutrient changes side by side—seeing exactly where sugar, sodium, or fat drops.',
  },
];

const SWAP_IDS = ['maggi-masala', 'coca-cola', 'lays-classic-salted', 'kurkure-masala-munch'];

export default function Home() {
  const popularProducts = products.filter((p) => p.isPopular).slice(0, 6);
  const swapProducts = SWAP_IDS.map((id) => products.find((p) => p.id === id)!).filter(Boolean);
  const [selectedSwapId, setSelectedSwapId] = useState(swapProducts[0].id);

  const activeSwapProduct =
    swapProducts.find((p) => p.id === selectedSwapId) || swapProducts[0];
  const activeAlternative = activeSwapProduct.alternatives[0];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      <HeroSection />

      {/* Popular food products */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-[#15803D]">Popular right now</p>
            <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#142018]">
              Everyday Packaged Products
            </h2>
          </div>
          <Link
            to="/explore"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-medium text-[#15803D] transition-colors hover:text-[#14532D]"
          >
            <span>Browse all {products.length} products</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10">
          <ProductGrid products={popularProducts} />
        </div>
      </section>

      {/* Why Choose EatWise + How It Works */}
      <section className="border-y border-[#E4EAE1] bg-white">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-6 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#15803D]">Why choose EatWise?</p>
            <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#142018]">
              Honest Nutrition Context Without the Jargon
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-3">
            {WHY_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: idx * 0.06 }}
                  className="flex flex-col"
                >
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#EDF5EE] text-[#15803D]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-semibold text-[#142018]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#4A5A4F]">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>

          {/* 3-Step Workflow */}
          <div className="mt-20 border-t border-[#EDF2EB] pt-16">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#15803D]">Simple workflow</p>
              <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#142018]">
                How EatWise Works in 3 Steps
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-3">
              {STEPS.map((step, idx) => (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  className="border-t border-[#D7E0D4] pt-5"
                >
                  <span className="font-mono text-sm font-medium text-[#15803D] tabular-nums">
                    {step.number}.
                  </span>
                  <h3 className="mt-3 font-display text-lg font-semibold text-[#142018]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4A5A4F]">
                    {step.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Better Food Choices section */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-[#15803D]">Better food choices</p>
            <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#142018]">
              Compare Popular Snacks With Simple Swaps
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4A5A4F]">
              Pick an everyday item below to see how a practical homemade or lighter swap compares on sugar, sodium, fat, and protein.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#EDF2EB] p-1.5"
            role="group"
            aria-label="Choose a product to preview comparison"
          >
            {swapProducts.map((item) => {
              const active = item.id === activeSwapProduct.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedSwapId(item.id)}
                  className={`whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-xs font-medium transition-all sm:text-sm ${
                    active
                      ? 'bg-white text-[#14532D] shadow-sm'
                      : 'text-[#4A5A4F] hover:text-[#142018]'
                  }`}
                >
                  {item.name.split(' ')[0]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8">
          <ProductComparison
            product={activeSwapProduct}
            alternative={activeAlternative}
          />
        </div>

        <div className="mt-6 flex justify-end">
          <Link
            to={`/alternatives/${activeSwapProduct.id}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#15803D] transition-colors hover:text-[#14532D]"
          >
            <span>See all 3 alternatives for {activeSwapProduct.name.split(' ')[0]}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </motion.div>
  );
}
