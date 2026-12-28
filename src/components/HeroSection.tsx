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
  },
  {
    icon: ShieldCheck,
    title: 'Body Safety',
    subtitle: 'Frequency guidance',
  },
  {
    icon: Globe2,
    title: 'Country Status',
    subtitle: 'Bans & restrictions',
  },
  {
    icon: Leaf,
    title: 'Healthy Swaps',
    subtitle: 'Side-by-side compare',
  },
];

export default function HeroSection() {
  return (
    <section className="relative bg-[#FAFBF8]">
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

        <div className="relative mx-auto flex min-h-[460px] max-w-7xl items-center px-5 py-16 sm:px-6 lg:min-h-[520px] lg:px-10 lg:py-20">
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

      {/* Clean, evenly balanced 4-column feature strip aligned to the desktop grid */}
      <div className="border-b border-[#E5EBE2] bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 px-5 py-6 sm:px-6 md:grid-cols-4 md:divide-x md:divide-[#E5EBE2] lg:px-10">
          {HIGHLIGHTS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className={`flex items-center gap-3 py-2 md:py-0 ${
                  idx === 0
                    ? 'md:justify-start md:pr-6'
                    : idx === HIGHLIGHTS.length - 1
                      ? 'md:justify-end md:pl-6'
                      : 'md:justify-center md:px-6'
                }`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EDF5EE] text-[#15803D]">
                  <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#142018]">
                    {item.title}
                  </p>
                  <p className="truncate text-xs text-[#6B7C70]">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
