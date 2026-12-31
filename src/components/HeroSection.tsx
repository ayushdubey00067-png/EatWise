import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Globe2, Leaf, ShieldCheck, BarChart3 } from 'lucide-react';
import SearchBar from './SearchBar';
import { useLanguage } from '../context/LanguageContext';
import { resolveAssetUrl } from '../utils/assetUrl';

const HERO_IMAGE = resolveAssetUrl('/src/assets/images/hero_eatwise_editorial_1798389238644.jpg');

const HIGHLIGHTS = [
  {
    icon: BarChart3,
    enTitle: 'Easy Sugar & Salt Guide',
    hiTitle: 'चीनी व नमक आसान गाइड',
    enSubtitle: 'Counted in kitchen spoons',
    hiSubtitle: 'चम्मच से आसानी से समझें',
    to: '/explore',
  },
  {
    icon: ShieldCheck,
    enTitle: 'Body Safety',
    hiTitle: 'शरीर पर असर',
    enSubtitle: 'How often to eat',
    hiSubtitle: 'कितनी बार खाना ठीक है',
    to: '/product/maggi-masala',
  },
  {
    icon: Globe2,
    enTitle: 'Country Status',
    hiTitle: 'देशों के नियम',
    enSubtitle: 'Bans & safety rules',
    hiSubtitle: 'बैन और सुरक्षा जानकारी',
    to: '/product/red-bull-energy',
  },
  {
    icon: Leaf,
    enTitle: 'Healthy Swaps',
    hiTitle: 'बेहतर विकल्प',
    enSubtitle: 'Recipes & compare',
    hiSubtitle: 'आसान रेसिपी और तुलना',
    to: '/alternatives',
  },
];

export default function HeroSection() {
  const { t } = useLanguage();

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

        <div className="relative mx-auto flex min-h-[420px] max-w-7xl items-center px-4 pb-18 pt-12 sm:min-h-[460px] sm:px-6 sm:pb-20 sm:pt-16 lg:min-h-[530px] lg:px-10 lg:pb-24 lg:pt-20">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-xl"
          >
            <h1
              className="font-serif font-bold tracking-[-0.025em] text-white"
              style={{
                fontSize: 'clamp(2.05rem, 8.2vw, 4.1rem)',
                lineHeight: 1.08,
                textWrap: 'balance',
              }}
            >
              {t('Know What You Eat.', 'जानिए आप क्या खा रहे हैं।')}{' '}
              <span className="text-[#86EFAC]">{t('Choose Better.', 'सही चुनिए।')}</span>
            </h1>

            <p className="mt-4 text-base font-medium text-[#E6EFE8]/90 sm:text-lg">
              {t(
                'Simple food checks, spoon-based sugar guides, and easy homemade swaps for the whole family.',
                'आसान भाषा में चीनी-नमक की जानकारी और पूरे परिवार के लिए बेहतर घर की रेसिपी।'
              )}
            </p>

            <div className="mt-7 max-w-lg">
              <SearchBar
                placeholder={t(
                  'Search Maggi, Coca-Cola, Lays, Kurkure...',
                  'मैगी, कोका-कोला, लेज़, कुरकुरे खोजें...'
                )}
                size="large"
              />
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#16A34A] px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_28px_-12px_rgba(22,163,74,0.65)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#15803D]"
              >
                <span>{t('Explore Products', 'फूड देखें')}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/alternatives"
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#FBBF24] px-6 py-3 text-sm font-semibold text-[#142018] shadow-[0_10px_28px_-12px_rgba(251,191,36,0.5)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#F59E0B]"
              >
                <span>{t('Compare Swaps', 'बेहतर विकल्प')}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Elevated floating 4-card highlight bar overlapping the hero edge with zero truncation */}
      <div className="relative z-10 mx-auto -mt-10 max-w-7xl px-4 sm:px-6 lg:px-10">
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
                key={item.enTitle}
                to={item.to}
                className="group flex items-center gap-4 px-6 py-5 transition-colors duration-150 hover:bg-[#F4F9F3]"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#EAF6EC] to-[#DCF0DF] text-[#15803D] transition-all duration-200 group-hover:from-[#16A34A] group-hover:to-[#14532D] group-hover:text-white group-hover:shadow-[0_8px_18px_-8px_rgba(21,128,61,0.5)]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[15px] font-semibold leading-snug text-[#142018] transition-colors group-hover:text-[#14532D]">
                    {t(item.enTitle, item.hiTitle)}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-[#607266]">
                    {t(item.enSubtitle, item.hiSubtitle)}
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
