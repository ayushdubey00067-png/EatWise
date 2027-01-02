import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown, Package, Leaf, Layers } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import EatWiseLogo from './EatWiseLogo';
import LanguageToggle from './LanguageToggle';
import { useLanguage } from '../context/LanguageContext';

const NAV_LINKS = [
  { to: '/', en: 'Home', hi: 'होम' },
  { to: '/explore', en: 'Explore Products', hi: 'फूड देखें', hasDropdown: true },
  { to: '/explore?view=categories', en: 'Categories', hi: 'श्रेणियाँ' },
  { to: '/recipes', en: 'Recipes', hi: 'रेसिपी' },
  { to: '/scan', en: 'Label Reader', hi: 'लेबल पढ़ें' },
  { to: '/profile', en: 'Health Circle', hi: 'हेल्थ सर्कल' },
  { to: '/about', en: 'About', hi: 'जानकारी' },
];

const EXPLORE_OPTIONS = [
  {
    to: '/explore?source=packaged',
    en: 'Handmade & Packaged',
    hi: 'पैकेट व हैंडमेड फूड',
    descEn: 'Maggi, Sting, Amul Cheese & 18 shelf items',
    descHi: 'मैगी, स्टिंग, अमूल चीज़ व 18 पैकेट आइटम',
    icon: Package,
    accent: 'bg-[#FEF3C7] text-[#92400E]',
  },
  {
    to: '/explore?source=natural',
    en: 'Natural Foods (Veg & Fruits)',
    hi: 'प्राकृतिक फूड (सब्ज़ी व फल)',
    descEn: 'Palak, Avocado, Dragon Fruit, Broccoli & more',
    descHi: 'पालक, एवोकाडो, ड्रैगन फ्रूट, ब्रोकली व अन्य',
    icon: Leaf,
    accent: 'bg-[#DCFCE7] text-[#14532D]',
  },
  {
    to: '/explore?source=natural#intake-comparison',
    en: 'Everyday · Someday · Never',
    hi: 'रोज़ लें · कभी-कभी · बचें',
    descEn: 'Compare both tabs by health problem',
    descHi: 'दोनों की स्वास्थ्य समस्या अनुसार तुलना',
    icon: Layers,
    accent: 'bg-[#E0F2FE] text-[#075985]',
  },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [exploreDropdownOpen, setExploreDropdownOpen] = useState(false);
  const [mobileExploreOpen, setMobileExploreOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const location = useLocation();
  const { t } = useLanguage();

  useEffect(() => {
    setExploreDropdownOpen(false);
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setExploreDropdownOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') setExploreDropdownOpen(false);
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const isActiveLink = (to: string) => {
    if (to === '/') return location.pathname === '/';
    if (to.includes('view=categories')) {
      return location.pathname === '/explore' && location.search.includes('view=categories');
    }
    if (to === '/explore') {
      return (
        (location.pathname === '/explore' && !location.search.includes('view=categories')) ||
        location.pathname.startsWith('/natural/') ||
        location.pathname.startsWith('/product/')
      );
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
            if (item.hasDropdown) {
              return (
                <div
                  key={item.to}
                  ref={dropdownRef}
                  className="relative flex h-full items-center"
                  onMouseEnter={() => setExploreDropdownOpen(true)}
                  onMouseLeave={() => setExploreDropdownOpen(false)}
                >
                  <button
                    type="button"
                    onClick={() => setExploreDropdownOpen((prev) => !prev)}
                    aria-expanded={exploreDropdownOpen}
                    aria-haspopup="menu"
                    className={`relative flex h-full shrink-0 items-center gap-1 whitespace-nowrap text-[14px] font-medium transition-colors duration-150 ${
                      active ? 'font-semibold text-[#14532D]' : 'text-[#4A5A4F] hover:text-[#142018]'
                    }`}
                  >
                    <span>{t(item.en, item.hi)}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-200 ${
                        exploreDropdownOpen ? 'rotate-180 text-[#15803D]' : ''
                      }`}
                      aria-hidden="true"
                    />
                    {active && (
                      <motion.span
                        layoutId="nav-underline"
                        className="absolute bottom-0 left-0 right-0 h-[3px] rounded-t-full bg-[#15803D]"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      />
                    )}
                  </button>

                  <AnimatePresence>
                    {exploreDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.98 }}
                        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                        role="menu"
                        className="absolute left-0 top-[calc(100%-4px)] w-80 overflow-hidden rounded-2xl border border-[#DCE6D9] bg-white p-2 shadow-[0_24px_56px_-18px_rgba(15,36,24,0.28)]"
                      >
                        {EXPLORE_OPTIONS.map((opt) => {
                          const Icon = opt.icon;
                          return (
                            <Link
                              key={opt.to}
                              to={opt.to}
                              role="menuitem"
                              onClick={() => setExploreDropdownOpen(false)}
                              className="flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-[#F1F8F0]"
                            >
                              <span
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${opt.accent}`}
                              >
                                <Icon className="h-4 w-4" aria-hidden="true" />
                              </span>
                              <div className="min-w-0">
                                <p className="text-sm font-bold text-[#0F2418]">
                                  {t(opt.en, opt.hi)}
                                </p>
                                <p className="mt-0.5 text-xs leading-snug text-[#5B6E61]">
                                  {t(opt.descEn, opt.descHi)}
                                </p>
                              </div>
                            </Link>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }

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
                if (item.hasDropdown) {
                  return (
                    <div key={item.to}>
                      <button
                        type="button"
                        onClick={() => setMobileExploreOpen((prev) => !prev)}
                        className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                          active
                            ? 'bg-[#E6F4EA] text-[#14532D]'
                            : 'text-[#4A5A4F] hover:bg-[#F6F8F5] hover:text-[#142018]'
                        }`}
                      >
                        <span>{t(item.en, item.hi)}</span>
                        <ChevronDown
                          className={`h-4 w-4 transition-transform ${
                            mobileExploreOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      <AnimatePresence>
                        {mobileExploreOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden pl-3"
                          >
                            <div className="my-1 flex flex-col gap-1 border-l-2 border-[#BBF7D0] pl-3">
                              {EXPLORE_OPTIONS.map((opt) => (
                                <Link
                                  key={opt.to}
                                  to={opt.to}
                                  onClick={() => setMobileOpen(false)}
                                  className="rounded-lg px-2 py-2 text-xs font-semibold text-[#14532D] hover:bg-[#F0FDF4]"
                                >
                                  {t(opt.en, opt.hi)}
                                </Link>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                }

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
