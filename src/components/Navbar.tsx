import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import EatWiseLogo from './EatWiseLogo';
import LanguageToggle from './LanguageToggle';
import { useLanguage } from '../context/LanguageContext';

const NAV_LINKS = [
  { to: '/', en: 'Home', hi: 'होम' },
  { to: '/explore', en: 'Explore Products', hi: 'फूड देखें' },
  { to: '/explore?view=categories', en: 'Categories', hi: 'श्रेणियाँ' },
  { to: '/recipes', en: 'Recipes', hi: 'रेसिपी' },
  { to: '/scan', en: 'Label Reader', hi: 'लेबल पढ़ें' },
  { to: '/profile', en: 'Health Circle', hi: 'हेल्थ सर्कल' },
  { to: '/about', en: 'About', hi: 'जानकारी' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { t } = useLanguage();

  const isActiveLink = (to: string) => {
    if (to === '/') return location.pathname === '/';
    if (to.includes('view=categories')) {
      return location.pathname === '/explore' && location.search.includes('view=categories');
    }
    if (to === '/explore') {
      return location.pathname === '/explore' && !location.search.includes('view=categories');
    }
    return location.pathname.startsWith(to);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E5EBE2] bg-white shadow-[0_1px_12px_-6px_rgba(20,32,24,0.08)]">
      <div className="flex h-16 w-full max-w-full items-center justify-between gap-2 px-3 sm:h-[78px] sm:gap-4 sm:px-6 xl:grid xl:grid-cols-[1fr_auto_1fr] xl:px-10">
        {/* Zone 1: Custom EatWise logo anchored cleanly to left corner */}
        <Link
          to="/"
          className="min-w-0 shrink justify-self-start transition-transform duration-150 hover:scale-[1.02]"
          aria-label="EatWise Home"
        >
          <EatWiseLogo size="large" compactOnMobile />
        </Link>

        {/* Zone 2: Evenly spaced, dead-centered navigation links */}
        <nav
          className="hidden h-full items-center gap-4 xl:flex 2xl:gap-6"
          aria-label="Primary navigation"
        >
          {NAV_LINKS.map((item) => {
            const active = isActiveLink(item.to);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={`relative flex h-full shrink-0 items-center whitespace-nowrap text-[14px] font-medium transition-colors duration-150 ${
                  active ? 'font-semibold text-[#14532D]' : 'text-[#4A5A4F] hover:text-[#142018]'
                }`}
              >
                {t(item.en, item.hi)}
                {active && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute bottom-0 left-0 right-0 h-[3px] rounded-t-full bg-[#15803D]"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Zone 3: Language toggle + Crisp rounded primary action button */}
        <div className="flex shrink-0 items-center gap-1.5 justify-self-end sm:gap-2.5">
          <LanguageToggle variant="navbar" size="sm" />

          <Link
            to="/alternatives"
            className="hidden shrink-0 whitespace-nowrap rounded-full bg-[#15803D] px-4 py-2 text-sm font-semibold text-white shadow-[0_8px_20px_-10px_rgba(21,128,61,0.55)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#14532D] sm:inline-flex"
          >
            {t('Compare Foods', 'तुलना करें')}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#142018] transition-colors hover:bg-[#EDF2EB] sm:h-10 sm:w-10 xl:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="border-t border-[#E5EBE2] bg-white px-4 py-4 sm:px-6 xl:hidden"
            aria-label="Mobile navigation"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => {
                const active = isActiveLink(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#E6F4EA] text-[#14532D]'
                        : 'text-[#4A5A4F] hover:bg-[#F6F8F5] hover:text-[#142018]'
                    }`}
                  >
                    {t(item.en, item.hi)}
                  </Link>
                );
              })}
              <Link
                to="/alternatives"
                onClick={() => setMobileOpen(false)}
                className="mt-2 rounded-full bg-[#15803D] px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-[#14532D]"
              >
                {t('Compare Foods', 'फूड तुलना करें')}
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
