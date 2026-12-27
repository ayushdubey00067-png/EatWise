import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/explore', label: 'Explore Products' },
  { to: '/explore?view=categories', label: 'Categories' },
  { to: '/about', label: 'About' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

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
    <header className="sticky top-0 z-40 border-b border-[#E5EBE2] bg-[#FAFBF8]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-5 sm:px-6 lg:px-8">
        {/* Zone 1: Brand wordmark */}
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2 whitespace-nowrap font-display text-xl font-bold tracking-tight text-[#142018]"
          aria-label="EatWise Home"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            className="text-[#15803D]"
            aria-hidden="true"
          >
            <path
              d="M20 4C11.5 4 6 9 6 17c0 1.2.2 2.2.5 3C14 20 20 14.5 20 4Z"
              fill="currentColor"
            />
            <path
              d="M5 19c3-3 6.5-6.5 11-9"
              stroke="#F6F8F5"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>
          <span>EatWise</span>
        </Link>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          className="hidden items-center gap-7 md:flex"
          aria-label="Primary navigation"
        >
          {NAV_LINKS.map((item) => {
            const active = isActiveLink(item.to);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={`relative whitespace-nowrap shrink-0 text-sm font-medium transition-colors duration-150 ${
                  active ? 'text-[#14532D]' : 'text-[#4A5A4F] hover:text-[#142018]'
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute -bottom-[21px] left-0 right-0 h-[2px] bg-[#15803D]"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex shrink-0 items-center gap-3">
          <Link
            to="/alternatives"
            className="hidden shrink-0 whitespace-nowrap rounded-lg bg-[#15803D] px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#14532D] sm:inline-flex"
          >
            Compare Foods
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#142018] transition-colors hover:bg-[#EDF2EB] md:hidden"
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
            className="border-t border-[#DFE6DC] bg-white px-5 py-4 md:hidden"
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
                    {item.label}
                  </Link>
                );
              })}
              <Link
                to="/alternatives"
                onClick={() => setMobileOpen(false)}
                className="mt-2 rounded-lg bg-[#15803D] px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-[#14532D]"
              >
                Compare Foods
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
