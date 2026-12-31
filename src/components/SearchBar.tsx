import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Product } from '../types/product';
import productsData from '../data/products.json';

const products = productsData as Product[];

interface SearchBarProps {
  value?: string;
  onChange?: (val: string) => void;
  placeholder?: string;
  size?: 'large' | 'compact';
  showSuggestions?: boolean;
  onSubmitSearch?: (query: string) => void;
}

export default function SearchBar({
  value,
  onChange,
  placeholder = 'Search Maggi, Coca-Cola, Lays, Kurkure...',
  size = 'large',
  showSuggestions = true,
  onSubmitSearch,
}: SearchBarProps) {
  const [internalQuery, setInternalQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const query = value !== undefined ? value : internalQuery;

  const setQuery = (next: string) => {
    if (onChange) {
      onChange(next);
    } else {
      setInternalQuery(next);
    }
  };

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const matches = query.trim().length > 0
    ? products
        .filter((item) => {
          const q = query.toLowerCase();
          return (
            item.name.toLowerCase().includes(q) ||
            item.brand.toLowerCase().includes(q) ||
            item.category.toLowerCase().includes(q)
          );
        })
        .slice(0, 5)
    : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (onSubmitSearch) {
      onSubmitSearch(trimmed);
      setFocused(false);
      return;
    }
    if (matches.length === 1) {
      navigate(`/product/${matches[0].id}`);
    } else if (trimmed) {
      navigate(`/explore?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/explore');
    }
    setFocused(false);
  };

  const isLarge = size === 'large';

  return (
    <div ref={wrapperRef} className="relative w-full">
      <form
        onSubmit={handleSubmit}
        className={`flex items-center gap-2 rounded-xl border bg-white transition-all duration-200 ${
          focused
            ? 'border-[#15803D] shadow-[0_10px_30px_-14px_rgba(20,83,45,0.28)]'
            : 'border-[#D7E0D4] shadow-[0_6px_20px_-14px_rgba(20,32,24,0.18)]'
        } ${isLarge ? 'p-1.5 pl-3 sm:pl-4' : 'p-1 pl-3.5'}`}
      >
        <Search className={`shrink-0 text-[#6B7C70] ${isLarge ? 'h-5 w-5' : 'h-4 w-4'}`} aria-hidden="true" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          placeholder={placeholder}
          aria-label="Search packaged food products"
          className={`w-full min-w-0 bg-transparent text-[#142018] placeholder:text-[#78887D] focus:outline-none ${
            isLarge ? 'py-2.5 text-sm sm:text-base' : 'py-2 text-sm'
          }`}
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="shrink-0 rounded-md p-1.5 text-[#6B7C70] transition-colors hover:bg-[#EDF2EB] hover:text-[#142018]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <button
          type="submit"
          className={`shrink-0 whitespace-nowrap rounded-lg bg-[#15803D] font-medium text-white transition-colors hover:bg-[#14532D] ${
            isLarge ? 'px-3.5 py-2 text-xs sm:px-5 sm:py-2.5 sm:text-sm' : 'px-3.5 py-2 text-xs'
          }`}
        >
          Search
        </button>
      </form>

      <AnimatePresence>
        {showSuggestions && focused && query.trim().length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.16 }}
            className="absolute left-0 right-0 top-[calc(100%+8px)] z-30 overflow-hidden rounded-xl border border-[#DFE6DC] bg-white shadow-[0_18px_38px_-16px_rgba(20,32,24,0.2)]"
          >
            {matches.length > 0 ? (
              <ul className="divide-y divide-[#F0F4EE]">
                {matches.map((product) => (
                  <li key={product.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setFocused(false);
                        navigate(`/product/${product.id}`);
                      }}
                      className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-[#F6F8F5]"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#142018]">{product.name}</p>
                        <p className="truncate text-xs text-[#6B7C70]">
                          {product.brand} · {product.category}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[#15803D]" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="px-4 py-4 text-sm text-[#4A5A4F]">
                No matches for &ldquo;{query}&rdquo;. Press Enter to browse all products.
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
