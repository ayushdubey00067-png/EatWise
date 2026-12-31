import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  ClipboardCheck,
  Leaf,
  Scale,
  Search,
  ShieldCheck,
} from 'lucide-react';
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
    stat: '7 key nutrients tracked',
  },
  {
    icon: ShieldCheck,
    title: 'Neutral, Balanced Guidance',
    description:
      'No fear-mongering or exaggerated claims. Every card includes body balance notes and accurate country restriction context.',
    stat: '12 products analyzed',
  },
  {
    icon: Leaf,
    title: 'Practical Everyday Swaps',
    description:
      'Every packaged item includes realistic alternatives—like roasted makhana, vegetable poha, or lemon water—with full homemade recipes.',
    stat: '36 swaps & recipes',
  },
];

const STEPS = [
  {
    number: '01',
    icon: Search,
    title: 'Search a packaged product',
    description:
      'Type any familiar snack, instant noodle pack, beverage, or biscuit into the search bar, or browse cleanly by category.',
  },
  {
    number: '02',
    icon: ClipboardCheck,
    title: 'Inspect nutrition & safety',
    description:
      'Review per-serving macros, ingredient roles, body balance guidance, and global regulatory or country ban status.',
  },
  {
    number: '03',
    icon: Scale,
    title: 'Compare & cook healthier',
    description:
      'Open any suggested swap to see side-by-side nutrient changes and follow a quick step-by-step homemade recipe.',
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
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#15803D]">Popular right now</p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#142018] sm:text-3xl">
              Everyday Packaged Products
            </h2>
          </div>
          <Link
            to="/explore"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[#15803D] transition-colors hover:text-[#14532D]"
          >
            <span>Browse all {products.length} products</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10">
          <ProductGrid products={popularProducts} />
        </div>
      </section>

      {/* Why Choose EatWise — Soft sage botanical surface with elevated animated cards */}
      <section className="relative overflow-hidden border-y border-[#DCE6D8] bg-gradient-to-br from-[#EDF5EC] via-[#F4F8F2] to-[#E6F1E4]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#86EFAC]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#FDE68A]/25 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-10 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
          >
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#15803D]">Why choose EatWise?</p>
              <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#142018] sm:text-4xl">
                Honest Nutrition Context Without the Jargon
              </h2>
            </div>
            <Link
              to="/explore"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[#14532D] transition-colors hover:text-[#15803D]"
            >
              <span>Inspect a product</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {WHY_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  whileHover={{ y: -6 }}
                  transition={{
                    duration: 0.42,
                    delay: idx * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="group flex h-full flex-col rounded-2xl border border-[#D8E5D4] bg-white p-7 shadow-[0_14px_34px_-24px_rgba(20,60,34,0.28)] transition-shadow duration-200 hover:border-[#86EFAC] hover:shadow-[0_22px_46px_-22px_rgba(21,128,61,0.3)]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#16A34A] to-[#14532D] text-white shadow-[0_10px_22px_-10px_rgba(21,128,61,0.55)] transition-transform duration-200 group-hover:scale-105">
                      <Icon className="h-5.5 w-5.5" aria-hidden="true" />
                    </div>
                    <span className="text-xs font-semibold text-[#15803D] tabular-nums">
                      0{idx + 1}
                    </span>
                  </div>

                  <h3 className="mt-6 font-display text-xl font-semibold text-[#142018]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#4A5A4F]">
                    {item.description}
                  </p>

                  <div className="mt-6 border-t border-[#EDF2EB] pt-4 text-xs font-semibold text-[#14532D]">
                    {item.stat}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How EatWise Works in 3 Steps — Rich dark emerald botanical showcase band */}
      <section className="relative overflow-hidden bg-[#0F2418] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-72 w-[720px] -translate-x-1/2 rounded-full bg-[#16A34A]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-0 h-64 w-64 rounded-full bg-[#FBBF24]/15 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-10 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
          >
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#86EFAC]">Simple workflow</p>
              <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                How EatWise Works in 3 Steps
              </h2>
            </div>
            <Link
              to="/alternatives"
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#FBBF24] px-5 py-2.5 text-sm font-semibold text-[#142018] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#F59E0B]"
            >
              <span>Try Compare Now</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>

          <div className="relative mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Subtle horizontal connector line behind desktop step cards */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-10 right-10 top-14 hidden h-[1px] bg-gradient-to-r from-[#86EFAC]/10 via-[#86EFAC]/40 to-[#86EFAC]/10 md:block"
            />

            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  whileHover={{ y: -6 }}
                  transition={{
                    duration: 0.44,
                    delay: idx * 0.1,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="group relative flex h-full flex-col rounded-2xl border border-white/12 bg-white/[0.06] p-7 backdrop-blur-sm transition-colors duration-200 hover:border-[#86EFAC]/50 hover:bg-white/[0.1]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#16A34A]/25 text-[#86EFAC] ring-1 ring-[#86EFAC]/30 transition-transform duration-200 group-hover:scale-105 group-hover:bg-[#16A34A] group-hover:text-white">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="font-display text-3xl font-bold tracking-tight text-[#FCD34D]/90 tabular-nums">
                      {step.number}
                    </span>
                  </div>

                  <h3 className="mt-6 font-display text-xl font-semibold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#CFE0D4]">
                    {step.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Better Food Choices section */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl min-w-0">
            <p className="text-sm font-semibold text-[#15803D]">Better food choices</p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#142018] sm:text-3xl">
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
                  className={`whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all sm:text-sm ${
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
            to={`/compare/${activeSwapProduct.id}/${activeAlternative.id}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] transition-colors hover:text-[#14532D]"
          >
            <span>Open full comparison &amp; recipe for {activeAlternative.name}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </motion.div>
  );
}
