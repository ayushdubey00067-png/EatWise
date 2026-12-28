import { Link } from 'react-router-dom';
import EatWiseLogo from './EatWiseLogo';

export default function Footer() {
  return (
    <footer className="border-t border-[#DFE6DC] bg-white">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Link
              to="/"
              className="inline-flex transition-opacity hover:opacity-90"
              aria-label="EatWise Home"
            >
              <EatWiseLogo />
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#4A5A4F]">
              Know your food, choose better. An educational guide for understanding nutrition labels, ingredients, and balanced everyday alternatives across popular packaged foods.
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-[#142018]">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#4A5A4F]">
              <li><Link to="/" className="transition-colors hover:text-[#15803D]">Home</Link></li>
              <li><Link to="/explore" className="transition-colors hover:text-[#15803D]">Explore Products</Link></li>
              <li><Link to="/alternatives" className="transition-colors hover:text-[#15803D]">Compare Foods</Link></li>
              <li><Link to="/about" className="transition-colors hover:text-[#15803D]">About EatWise</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-[#142018]">Categories</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#4A5A4F]">
              <li><Link to="/explore?category=Instant+Noodles" className="transition-colors hover:text-[#15803D]">Instant Noodles</Link></li>
              <li><Link to="/explore?category=Beverages" className="transition-colors hover:text-[#15803D]">Beverages</Link></li>
              <li><Link to="/explore?category=Packaged+Snacks" className="transition-colors hover:text-[#15803D]">Packaged Snacks</Link></li>
              <li><Link to="/explore?category=Biscuits" className="transition-colors hover:text-[#15803D]">Biscuits &amp; Treats</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-[#EDF2EB] pt-6 text-xs text-[#6B7C70] sm:flex-row sm:items-center sm:justify-between">
          <p>
            Sample data notice: Nutrition values shown are illustrative estimates for educational reference. Always verify physical product labels.
          </p>
          <p className="whitespace-nowrap shrink-0">© {new Date().getFullYear()} EatWise</p>
        </div>
      </div>
    </footer>
  );
}
