import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-[#DFE6DC] bg-white">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2 font-display text-xl font-bold tracking-tight text-[#142018]"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-[#15803D]" aria-hidden="true">
                <path d="M20 4C11.5 4 6 9 6 17c0 1.2.2 2.2.5 3C14 20 20 14.5 20 4Z" fill="currentColor" />
                <path d="M5 19c3-3 6.5-6.5 11-9" stroke="#FFFFFF" strokeWidth="1.75" strokeLinecap="round" />
              </svg>
              <span>EatWise</span>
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
