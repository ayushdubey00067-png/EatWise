import { Languages } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface LanguageToggleProps {
  variant?: 'navbar' | 'light' | 'dark' | 'nonveg';
  size?: 'sm' | 'md';
  showLabel?: boolean;
  className?: string;
}

export default function LanguageToggle({
  variant = 'light',
  size = 'md',
  showLabel = false,
  className = '',
}: LanguageToggleProps) {
  const { language, setLanguage } = useLanguage();

  const isDark = variant === 'dark' || variant === 'nonveg';

  const containerClass = isDark
    ? 'border-white/25 bg-white/10 backdrop-blur-sm'
    : variant === 'navbar'
      ? 'border-[#D1DFCD] bg-[#F2F7F1]'
      : 'border-[#C9DCC6] bg-[#EEF5EC]';

  const activeClass =
    variant === 'nonveg'
      ? 'bg-[#F5E7C1] text-[#3A1B18] shadow-sm'
      : isDark
        ? 'bg-[#86EFAC] text-[#0F2418] shadow-sm'
        : 'bg-[#15803D] text-white shadow-sm';

  const inactiveClass = isDark
    ? 'text-white/80 hover:text-white'
    : 'text-[#3B4E40] hover:text-[#142018]';

  const paddingClass =
    size === 'sm' ? 'px-2 py-1 text-[11px] sm:px-2.5' : 'px-3 py-1.5 text-xs';

  return (
    <div
      className={`inline-flex shrink-0 items-center gap-2 ${className}`}
      role="group"
      aria-label={language === 'hi' ? 'भाषा चुनें' : 'Choose language'}
    >
      {showLabel && (
        <span
          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
            isDark ? 'text-white/80' : 'text-[#425447]'
          }`}
        >
          <Languages className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{language === 'hi' ? 'भाषा:' : 'Language:'}</span>
        </span>
      )}
      <div
        className={`inline-flex items-center rounded-full border p-0.5 ${containerClass}`}
      >
        <button
          type="button"
          onClick={() => setLanguage('en')}
          aria-pressed={language === 'en'}
          className={`whitespace-nowrap rounded-full font-semibold transition-all duration-150 ${paddingClass} ${
            language === 'en' ? activeClass : inactiveClass
          }`}
        >
          {variant === 'navbar' ? (
            <>
              <span className="sm:hidden">EN</span>
              <span className="hidden sm:inline">EN (US)</span>
            </>
          ) : (
            'English (US)'
          )}
        </button>
        <button
          type="button"
          onClick={() => setLanguage('hi')}
          aria-pressed={language === 'hi'}
          className={`whitespace-nowrap rounded-full font-semibold transition-all duration-150 ${paddingClass} ${
            language === 'hi' ? activeClass : inactiveClass
          }`}
        >
          हिन्दी
        </button>
      </div>
    </div>
  );
}
