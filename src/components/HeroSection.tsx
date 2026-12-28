import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Globe2, Leaf, ShieldCheck, BarChart3 } from 'lucide-react';
import SearchBar from './SearchBar';
import { resolveAssetUrl } from '../utils/assetUrl';

const HERO_IMAGE = resolveAssetUrl('/src/assets/images/hero_eatwise_editorial_1798389238644.jpg');

const HIGHLIGHTS = [
  {
    icon: BarChart3,
    title: 'Nutrition Facts',
    subtitle: 'Clear label bars',
    to: '/explore',
  },
  {
    icon: ShieldCheck,
    title: 'Body Safety',
    subtitle: 'Balance & frequency',
    to: '/product/maggi-masala',
  },
  {
    icon: Globe2,
    title: 'Country Status',
    subtitle: 'Bans & global rules',
    to: '/product/red-bull-energy',
  },
  {
    icon: Leaf,
    title: 'Healthy Swaps',
    subtitle: 'Recipes & compare',
    to: '/alternatives',
  },
];

export default function HeroSection() {
  return (
    <section className="relative bg-[#FAFBF8] pb-4">
      {/* Full-bleed rich botanical editorial hero */}
      <div className="relative overflow-hidden bg-[#0F2117]">
        <img
          src={HERO_IMAGE}
          alt="Roasted makhana, fresh berries, sliced oranges, avocado, herbs, and lemon-mint water on dark botanical stone"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-right"
        />
        {/* Measured scrim ensures crisp legibility without washing out the right-side photography */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0C1D14]/92 via-[#0C1D14]/58 to-[#0C1D14]/10 lg:via-[#0C1D14]/40 lg:to-transparent"
        />

        <div className="relative mx-auto flex min-h-[460px] max-w-7xl items-center px-5 pb-20 pt-16 sm:px-6 lg:min-h-[530px] lg:px-10 lg:pb-24 lg:pt-20">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-xl"
          >
            <h1
              className="font-serif font-bold tracking-[-0.025em] text-white"
              style={{
                fontSize: 'clamp(2.6rem, 5vw, 4.25rem)',
                lineHeight: 1.04,
                textWrap: 'balance',
              }}
            >
              Know What You Eat.{' '}
              <span className="text-[#86EFAC]">Choose Better.</span>
            </h1>

            <p className="mt-4 text-base font-medium text-[#E6EFE8]/90 sm:text-lg">
              Check nutrition, safety, and healthier food swaps.
            </p>

            <div className="mt-7 max-w-lg">
              <SearchBar
                placeholder="Search Maggi, Coca-Cola, Lays, Kurkure..."
                size="large"
              />
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#16A34A] px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_28px_-12px_rgba(22,163,74,0.65)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#15803D]"
              >
                <span>Explore Products</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/alternatives"
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#FBBF24] px-6 py-3 text-sm font-semibold text-[#142018] shadow-[0_10px_28px_-12px_rgba(251,191,36,0.5)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#F59E0B]"
              >
                <span>Compare Swaps</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Elevated floating 4-card highlight bar overlapping the hero edge with zero truncation */}
      <div className="relative z-10 mx-auto -mt-10 max-w-7xl px-5 sm:px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 divide-y divide-[#E8EEE5] overflow-hidden rounded-2xl border border-[#DCE6D8] bg-white shadow-[0_22px_50px_-28px_rgba(12,32,20,0.3)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x lg:divide-[#E8EEE5]"
        >
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                to={item.to}
                className="group flex items-center gap-4 px-6 py-5 transition-colors duration-150 hover:bg-[#F4F9F3]"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#EAF6EC] to-[#DCF0DF] text-[#15803D] transition-all duration-200 group-hover:from-[#16A34A] group-hover:to-[#14532D] group-hover:text-white group-hover:shadow-[0_8px_18px_-8px_rgba(21,128,61,0.5)]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[15px] font-semibold leading-snug text-[#142018] transition-colors group-hover:text-[#14532D]">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-[#607266]">
                    {item.subtitle}
                  </p>
                </div>
              </Link>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
