import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import EatWiseLogo from './EatWiseLogo';

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-[#0B1C13] text-white">
      {/* Subtle botanical ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-12 h-64 w-64 rounded-full bg-[#16A34A]/18 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-12 h-64 w-64 rounded-full bg-[#FBBF24]/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-5 pb-10 pt-16 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand column */}
          <div className="sm:col-span-2 lg:col-span-5">
            <Link
              to="/"
              className="inline-flex transition-opacity hover:opacity-90"
              aria-label="EatWise Home"
            >
              <EatWiseLogo theme="dark" size="large" />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#C2D6C8]">
              Know your food, choose better. Inspect packaged food labels, understand ingredients and body safety notes, check country restrictions, and cook healthier swaps at home.
            </p>
            <Link
              to="/explore"
              className="mt-6 inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#16A34A] px-5 py-2.5 text-sm font-semibold text-white transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#15803D]"
            >
              <span>Explore Products</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Navigation columns */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-semibold text-white">Explore</h3>
            <ul className="mt-4 space-y-3 text-sm text-[#A9C2B1]">
              <li><Link to="/" className="transition-colors hover:text-[#86EFAC]">Home</Link></li>
              <li><Link to="/explore" className="transition-colors hover:text-[#86EFAC]">Explore Products</Link></li>
              <li><Link to="/recipes" className="transition-colors hover:text-[#86EFAC]">Healthy Recipes</Link></li>
              <li><Link to="/scan" className="transition-colors hover:text-[#86EFAC]">Label Photo Reader</Link></li>
              <li><Link to="/alternatives" className="transition-colors hover:text-[#86EFAC]">Compare Foods</Link></li>
              <li><Link to="/about" className="transition-colors hover:text-[#86EFAC]">About EatWise</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-semibold text-white">Categories</h3>
            <ul className="mt-4 space-y-3 text-sm text-[#A9C2B1]">
              <li><Link to="/explore?category=Instant+Noodles" className="transition-colors hover:text-[#86EFAC]">Instant Noodles</Link></li>
              <li><Link to="/explore?category=Beverages" className="transition-colors hover:text-[#86EFAC]">Beverages</Link></li>
              <li><Link to="/explore?category=Packaged+Snacks" className="transition-colors hover:text-[#86EFAC]">Packaged Snacks</Link></li>
              <li><Link to="/explore?category=Biscuits" className="transition-colors hover:text-[#86EFAC]">Biscuits &amp; Treats</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-semibold text-white">Popular Checks</h3>
            <ul className="mt-4 space-y-3 text-sm text-[#A9C2B1]">
              <li><Link to="/product/maggi-masala" className="transition-colors hover:text-[#86EFAC]">Maggi 2-Minute Masala</Link></li>
              <li><Link to="/product/coca-cola" className="transition-colors hover:text-[#86EFAC]">Coca-Cola Original</Link></li>
              <li><Link to="/product/lays-classic-salted" className="transition-colors hover:text-[#86EFAC]">Lay&apos;s Classic Salted</Link></li>
              <li><Link to="/product/kurkure-masala-munch" className="transition-colors hover:text-[#86EFAC]">Kurkure Masala Munch</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-[#90AD9A] sm:flex-row sm:items-center sm:justify-between">
          <p>
            Sample data notice: Nutrition values shown are illustrative estimates for educational reference. Always verify physical product labels.
          </p>
          <p className="shrink-0 whitespace-nowrap font-medium text-[#C2D6C8]">
            © {new Date().getFullYear()} EatWise
          </p>
        </div>
      </div>
    </footer>
  );
}
