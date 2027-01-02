interface EatWiseLogoProps {
  size?: 'default' | 'large';
  theme?: 'light' | 'dark';
  compactOnMobile?: boolean;
  className?: string;
}

export default function EatWiseLogo({
  size = 'default',
  theme = 'light',
  compactOnMobile = false,
  className = '',
}: EatWiseLogoProps) {
  const isLarge = size === 'large';
  const isDark = theme === 'dark';

  return (
    <span
      className={`inline-flex shrink-0 items-center whitespace-nowrap ${
        compactOnMobile ? 'gap-1.5 sm:gap-2.5' : isLarge ? 'gap-2.5' : 'gap-2'
      } ${className}`}
    >
      {/* Bespoke transparent-background vector smiling green apple + magnifying glass */}
      <svg
        width={isLarge ? 48 : 40}
        height={isLarge ? 48 : 40}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${
          compactOnMobile ? 'h-9 w-9 sm:h-12 sm:w-12' : ''
        }`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={isDark ? 'appleBodyDark' : 'appleBodyLight'} x1="12" y1="18" x2="44" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A3E635" />
            <stop offset="55%" stopColor="#4ADE80" />
            <stop offset="100%" stopColor="#16A34A" />
          </linearGradient>
          <linearGradient id={isDark ? 'leafGradDark' : 'leafGradLight'} x1="28" y1="6" x2="44" y2="18" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#22C55E" />
            <stop offset="100%" stopColor="#14532D" />
          </linearGradient>
        </defs>

        {/* Spark rays near magnifying glass */}
        <path d="M47 13L48.5 8" stroke={isDark ? '#A3E635' : '#65A30D'} strokeWidth="2.4" strokeLinecap="round" />
        <path d="M52 17L56.5 14.5" stroke={isDark ? '#A3E635' : '#65A30D'} strokeWidth="2.4" strokeLinecap="round" />

        {/* Stem & twin leaves */}
        <path d="M29 20C28.5 15 29.8 11.5 32.5 9.5" stroke={isDark ? '#86EFAC' : '#14532D'} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M30 16C34 9.5 41.5 8.5 43.5 12C41 16 34.5 18 30 16Z" fill={`url(#${isDark ? 'leafGradDark' : 'leafGradLight'})`} stroke={isDark ? '#DCFCE7' : '#14532D'} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M28 17C23.5 13 18.5 13.5 17.5 16.5C20 19 24.5 19.2 28 17Z" fill="#22C55E" stroke={isDark ? '#DCFCE7' : '#14532D'} strokeWidth="1.4" strokeLinejoin="round" />

        {/* Apple body */}
        <path
          d="M28.5 21.5C23.5 19.2 14.5 20.8 11.5 29.5C8.5 38.2 12.2 50 18.8 54.4C22.4 56.8 25.8 54.8 28.5 54.8C31.2 54.8 34.8 56.8 38.4 54.4C44.5 50.2 48.2 38.5 45.2 29.5C42.2 20.8 33.5 19.2 28.5 21.5Z"
          fill={`url(#${isDark ? 'appleBodyDark' : 'appleBodyLight'})`}
          stroke={isDark ? '#DCFCE7' : '#14532D'}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />

        {/* Crisp glossy apple highlight */}
        <path
          d="M17.5 27.5C15.8 30 15.2 33.2 15.6 36.2"
          stroke="#FFFFFF"
          strokeOpacity="0.65"
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {/* Cute eyes + rosy cheeks + smile */}
        <ellipse cx="22.8" cy="37.2" rx="2.1" ry="2.8" fill="#0F2418" />
        <path d="M30.5 37.5C31.6 35.6 33.6 35.6 34.6 37.5" stroke="#0F2418" strokeWidth="2.2" strokeLinecap="round" />
        <ellipse cx="18.2" cy="42.2" rx="2.6" ry="1.6" fill="#FB923C" fillOpacity="0.72" />
        <ellipse cx="36.2" cy="42.2" rx="2.5" ry="1.5" fill="#FB923C" fillOpacity="0.65" />
        <path d="M24.2 42.6C25.9 44.8 29.3 44.8 31 42.6" stroke="#0F2418" strokeWidth="2.1" strokeLinecap="round" />

        {/* Sleek magnifying glass held on right */}
        <path d="M41.5 44.5L36.5 52" stroke={isDark ? '#DCFCE7' : '#0F2418'} strokeWidth="5.2" strokeLinecap="round" />
        <path d="M41.5 44.5L36.5 52" stroke={isDark ? '#4ADE80' : '#15803D'} strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="47.5" cy="33.5" r="9.6" fill={isDark ? '#DCFCE7' : '#EBFCEB'} fillOpacity="0.9" stroke={isDark ? '#DCFCE7' : '#0F2418'} strokeWidth="3" />
        <circle cx="47.5" cy="33.5" r="6.4" fill="#86EFAC" fillOpacity="0.45" />
        <path d="M43.2 29.5C44.5 27.9 46.5 27.2 48.5 27.4" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
      </svg>

      {/* Dual-tone wordmark + tagline matching the friendly rounded style */}
      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-bold tracking-[-0.035em] italic ${
            compactOnMobile
              ? 'text-[20px] sm:text-[26px]'
              : isLarge
                ? 'text-[26px]'
                : 'text-[22px]'
          }`}
        >
          <span className={isDark ? 'text-white' : 'text-[#0F2418]'}>Eat</span>
          <span className={isDark ? 'text-[#4ADE80]' : 'text-[#16A34A]'}>Wise</span>
        </span>
        <span
          className={`mt-0.5 font-medium tracking-[-0.015em] leading-tight ${
            compactOnMobile
              ? 'text-[8.5px] sm:text-[10px] sm:tracking-[-0.01em]'
              : isLarge
                ? 'text-[10px]'
                : 'text-[9px]'
          } ${isDark ? 'text-[#B8D4C0]' : 'text-[#14532D]'}`}
        >
          Know Your Food, Choose Better.
        </span>
        {/* Subtle tapered green swoosh */}
        <svg
          viewBox="0 0 120 7"
          className={`mt-0.5 ${
            compactOnMobile ? 'w-[104px] sm:w-28' : isLarge ? 'w-28' : 'w-24'
          }`}
          aria-hidden="true"
        >
          <path
            d="M4 5.5C38 1 82 0.8 116 3.5"
            stroke={isDark ? '#4ADE80' : '#22C55E'}
            strokeWidth="2.1"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      </span>
    </span>
  );
}
