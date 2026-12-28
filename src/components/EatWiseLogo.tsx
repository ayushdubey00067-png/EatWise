interface EatWiseLogoProps {
  className?: string;
}

export default function EatWiseLogo({ className = '' }: EatWiseLogoProps) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap ${className}`}>
      {/* Custom geometric leaf + check emblem */}
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="eatwiseLogoBg" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#16A34A" />
            <stop offset="100%" stopColor="#14532D" />
          </linearGradient>
        </defs>
        <rect width="36" height="36" rx="10" fill="url(#eatwiseLogoBg)" />
        {/* Stylized twin leaf / wise bowl silhouette */}
        <path
          d="M26.5 9.5C18.5 9.5 11.5 14 10.5 22.5C10.3 24 10.6 25.3 11 26.2C18.8 25.8 25.8 20.5 26.5 9.5Z"
          fill="#FFFFFF"
          fillOpacity="0.96"
        />
        {/* Crisp checkmark leaf vein symbolizing smart choice */}
        <path
          d="M14.2 19.6L16.8 22.1L22.2 15.6"
          stroke="#14532D"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Small fresh sprout accent */}
        <path
          d="M10.8 26.4L9 28"
          stroke="#86EFAC"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      {/* Dual-tone crisp brand wordmark */}
      <span className="font-display text-[21px] font-bold tracking-[-0.03em] leading-none">
        <span className="text-[#142018]">Eat</span>
        <span className="text-[#15803D]">Wise</span>
      </span>
    </span>
  );
}
