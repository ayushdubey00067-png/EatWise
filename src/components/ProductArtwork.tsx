import { useEffect, useState } from 'react';
import type { AlternativeItem } from '../types/product';
import { resolveAssetUrl } from '../utils/assetUrl';

interface ProductArtworkProps {
  image?: string | null;
  artworkKey: string;
  alt: string;
  className?: string;
}

function PackagedSvgArtwork({ artworkKey }: { artworkKey: string }) {
  switch (artworkKey) {
    case 'pepsi-original':
      return (
        <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
          <rect width="400" height="300" fill="#F4F6F3" />
          <ellipse cx="165" cy="248" rx="68" ry="11" fill="#142018" opacity="0.09" />
          <ellipse cx="268" cy="248" rx="46" ry="9" fill="#142018" opacity="0.08" />
          <defs>
            <linearGradient id="pepsiCan" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#00338D" />
              <stop offset="32%" stopColor="#0052CC" />
              <stop offset="68%" stopColor="#0043A8" />
              <stop offset="100%" stopColor="#002466" />
            </linearGradient>
            <linearGradient id="colaGlass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B1D0E" />
              <stop offset="100%" stopColor="#140804" />
            </linearGradient>
          </defs>
          {/* Can rim */}
          <rect x="114" y="60" width="102" height="10" rx="5" fill="#D2D8D5" />
          <rect x="112" y="68" width="106" height="176" rx="14" fill="url(#pepsiCan)" />
          <rect x="122" y="68" width="14" height="176" fill="#FFFFFF" opacity="0.14" />
          {/* Globe logo */}
          <circle cx="165" cy="144" r="34" fill="#FFFFFF" />
          <path d="M132 138 C150 112, 185 112, 198 134 C178 140, 150 148, 132 138 Z" fill="#E32934" />
          <path d="M132 152 C154 162, 182 152, 198 146 C192 170, 148 182, 132 152 Z" fill="#004B93" />
          <text x="165" y="206" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="700" fontFamily="Bricolage Grotesque, sans-serif" letterSpacing="1.5">
            PEPSI
          </text>
          <text x="165" y="224" textAnchor="middle" fill="#DBEAFE" fontSize="9" fontFamily="DM Sans, sans-serif" letterSpacing="1.8">
            355 ML CAN
          </text>
          {/* Minimalist cola glass */}
          <path d="M236 96 L300 96 L292 244 L244 244 Z" fill="#FFFFFF" opacity="0.65" stroke="#CBD5CD" strokeWidth="2" />
          <path d="M240 124 L296 124 L290 240 L246 240 Z" fill="url(#colaGlass)" />
          <ellipse cx="268" cy="124" rx="28" ry="5" fill="#C4A484" opacity="0.45" />
          <rect x="250" y="132" width="16" height="16" rx="3" fill="#FFFFFF" opacity="0.25" transform="rotate(-12 258 140)" />
          <rect x="268" y="144" width="15" height="15" rx="3" fill="#FFFFFF" opacity="0.22" transform="rotate(14 275 151)" />
        </svg>
      );

    case 'top-ramen-curry':
      return (
        <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
          <rect width="400" height="300" fill="#F4F6F3" />
          <ellipse cx="145" cy="245" rx="76" ry="12" fill="#142018" opacity="0.09" />
          <ellipse cx="275" cy="240" rx="68" ry="12" fill="#142018" opacity="0.09" />
          <defs>
            <linearGradient id="ramenPack" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="55%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>
          {/* Foil packet */}
          <path d="M78 62 L212 58 L220 238 L70 242 Z" rx="6" fill="url(#ramenPack)" />
          <path d="M78 62 L212 58 L213 76 L77 80 Z" fill="#92400E" opacity="0.25" />
          <rect x="92" y="88" width="106" height="32" rx="6" fill="#DC2626" />
          <text x="145" y="109" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="700" fontFamily="Bricolage Grotesque, sans-serif">
            TOP RAMEN
          </text>
          <text x="145" y="148" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="700" fontFamily="Bricolage Grotesque, sans-serif">
            CURRY
          </text>
          <text x="145" y="166" textAnchor="middle" fill="#FEF3C7" fontSize="10" fontWeight="600" fontFamily="DM Sans, sans-serif" letterSpacing="1.4">
            INSTANT NOODLES
          </text>
          <circle cx="145" cy="202" r="24" fill="#FEF3C7" />
          <path d="M128 202 Q137 192 146 202 T162 202" fill="none" stroke="#D97706" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M129 210 Q138 200 147 210 T161 210" fill="none" stroke="#B45309" strokeWidth="3" strokeLinecap="round" />
          <text x="145" y="232" textAnchor="middle" fill="#FEF3C7" fontSize="9" fontFamily="JetBrains Mono, monospace">
            NET WT 70g
          </text>
          {/* Ceramic bowl */}
          <path d="M214 176 L336 176 C332 224, 306 240, 275 240 C244 240, 218 224, 214 176 Z" fill="#FFFFFF" stroke="#DCE2DB" strokeWidth="2" />
          <ellipse cx="275" cy="176" rx="61" ry="18" fill="#EAB308" />
          <path d="M232 174 Q246 164 260 174 T288 174 T316 174" fill="none" stroke="#FEF08A" strokeWidth="4" strokeLinecap="round" />
          <path d="M238 182 Q252 172 266 182 T294 182" fill="none" stroke="#CA8A04" strokeWidth="4" strokeLinecap="round" />
          <circle cx="258" cy="170" r="4" fill="#15803D" />
          <circle cx="294" cy="178" r="4" fill="#15803D" />
          <circle cx="276" cy="166" r="3.5" fill="#DC2626" />
        </svg>
      );

    case 'parle-g':
      return (
        <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
          <rect width="400" height="300" fill="#F4F6F3" />
          <ellipse cx="176" cy="238" rx="92" ry="11" fill="#142018" opacity="0.09" />
          <ellipse cx="294" cy="240" rx="44" ry="9" fill="#142018" opacity="0.09" />
          {/* Pack */}
          <rect x="64" y="102" width="212" height="126" rx="10" fill="#FACC15" />
          <rect x="64" y="102" width="16" height="126" rx="4" fill="#EAB308" />
          <rect x="260" y="102" width="16" height="126" rx="4" fill="#EAB308" />
          <rect x="88" y="114" width="164" height="102" rx="6" fill="#FFFFFF" opacity="0.95" />
          <rect x="98" y="124" width="144" height="44" rx="4" fill="#DC2626" />
          <text x="170" y="153" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="700" fontFamily="Bricolage Grotesque, sans-serif">
            Parle-G
          </text>
          <text x="170" y="186" textAnchor="middle" fill="#92400E" fontSize="11" fontWeight="600" fontFamily="DM Sans, sans-serif" letterSpacing="1.2">
            ORIGINAL GLUCO
          </text>
          <text x="170" y="203" textAnchor="middle" fill="#78716C" fontSize="9" fontFamily="DM Sans, sans-serif">
            BISCUITS · GOLDEN BAKED
          </text>
          {/* Stack of biscuits */}
          {[220, 206, 192, 178].map((y) => (
            <g key={y}>
              <rect x="256" y={y} width="76" height="14" rx="4" fill="#D97706" />
              <rect x="258" y={y + 1} width="72" height="6" rx="2" fill="#F59E0B" />
            </g>
          ))}
        </svg>
      );

    case 'haldirams-aloo-bhujia':
      return (
        <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
          <rect width="400" height="300" fill="#F4F6F3" />
          <ellipse cx="142" cy="248" rx="66" ry="11" fill="#142018" opacity="0.09" />
          <ellipse cx="272" cy="242" rx="62" ry="10" fill="#142018" opacity="0.09" />
          <defs>
            <linearGradient id="bhujiaBag" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#16A34A" />
              <stop offset="60%" stopColor="#15803D" />
              <stop offset="100%" stopColor="#14532D" />
            </linearGradient>
          </defs>
          <rect x="78" y="54" width="128" height="190" rx="8" fill="url(#bhujiaBag)" />
          <rect x="78" y="54" width="128" height="14" fill="#166534" />
          <ellipse cx="142" cy="96" rx="48" ry="18" fill="#DC2626" />
          <text x="142" y="101" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700" fontFamily="Bricolage Grotesque, sans-serif">
            Haldiram's
          </text>
          <text x="142" y="138" textAnchor="middle" fill="#FEF08A" fontSize="18" fontWeight="700" fontFamily="Bricolage Grotesque, sans-serif">
            Aloo Bhujia
          </text>
          <text x="142" y="154" textAnchor="middle" fill="#DCFCE7" fontSize="9" fontFamily="DM Sans, sans-serif" letterSpacing="1.1">
            SPICED POTATO NAMKEEN
          </text>
          <circle cx="142" cy="196" r="28" fill="#FEF3C7" />
          <path d="M124 196 L156 184 M126 206 L160 198 M128 188 L152 208" stroke="#CA8A04" strokeWidth="4" strokeLinecap="round" />
          {/* Bowl of bhujia */}
          <path d="M218 188 L328 188 C324 226, 300 242, 273 242 C246 242, 222 226, 218 188 Z" fill="#FFFFFF" stroke="#DCE2DB" strokeWidth="2" />
          <ellipse cx="273" cy="188" rx="55" ry="15" fill="#EAB308" />
          <path d="M232 186 L252 178 L272 189 L294 176 L312 187" fill="none" stroke="#B45309" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M240 192 L264 182 L286 194 L306 184" fill="none" stroke="#FDE047" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'red-bull-energy':
      return (
        <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
          <rect width="400" height="300" fill="#F4F6F3" />
          <ellipse cx="200" cy="252" rx="64" ry="10" fill="#142018" opacity="0.1" />
          {/* Slim can alternating silver/blue */}
          <rect x="160" y="52" width="80" height="8" rx="4" fill="#CBD5E1" />
          <rect x="158" y="60" width="84" height="190" rx="10" fill="#E2E8F0" />
          <path d="M158 60 L200 60 L200 250 L158 250 Z" fill="#1D4ED8" />
          <path d="M200 138 L242 110 L242 185 L200 212 Z" fill="#1D4ED8" />
          <path d="M158 188 L200 160 L200 250 L158 250 Z" fill="#1E40AF" />
          <circle cx="200" cy="148" r="24" fill="#FACC15" />
          <path d="M180 146 L196 142 L198 154 L182 152 Z" fill="#DC2626" />
          <path d="M220 146 L204 142 L202 154 L218 152 Z" fill="#DC2626" />
          <text x="200" y="102" textAnchor="middle" fill="#DC2626" fontSize="14" fontWeight="700" fontFamily="Bricolage Grotesque, sans-serif">
            Red Bull
          </text>
          <text x="200" y="232" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="600" fontFamily="DM Sans, sans-serif" letterSpacing="1.2">
            ENERGY DRINK
          </text>
        </svg>
      );

    case 'hide-and-seek':
    default:
      return (
        <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
          <rect width="400" height="300" fill="#F4F6F3" />
          <ellipse cx="164" cy="240" rx="88" ry="11" fill="#142018" opacity="0.09" />
          <ellipse cx="292" cy="242" rx="44" ry="8" fill="#142018" opacity="0.08" />
          <rect x="64" y="96" width="204" height="134" rx="10" fill="#3E1F14" />
          <rect x="64" y="96" width="204" height="22" rx="4" fill="#5C2D1E" />
          <text x="166" y="152" textAnchor="middle" fill="#FEF3C7" fontSize="22" fontWeight="700" fontFamily="Bricolage Grotesque, sans-serif">
            Hide &amp; Seek
          </text>
          <text x="166" y="176" textAnchor="middle" fill="#FDE68A" fontSize="10" fontWeight="600" fontFamily="DM Sans, sans-serif" letterSpacing="1.4">
            CHOCO CHIP COOKIES
          </text>
          <circle cx="116" cy="202" r="4" fill="#1C0A05" />
          <circle cx="142" cy="206" r="5" fill="#1C0A05" />
          <circle cx="196" cy="200" r="4.5" fill="#1C0A05" />
          <circle cx="222" cy="206" r="3.5" fill="#1C0A05" />
          {/* Cookie stack */}
          {[222, 206, 190].map((y) => (
            <g key={y}>
              <rect x="256" y={y} width="72" height="16" rx="4" fill="#5C2D1E" />
              <circle cx="274" cy={y + 8} r="2.8" fill="#1C0A05" />
              <circle cx="296" cy={y + 6} r="3" fill="#1C0A05" />
              <circle cx="314" cy={y + 10} r="2.5" fill="#1C0A05" />
            </g>
          ))}
        </svg>
      );
  }
}

export function AlternativeArtwork({
  type,
  image,
  alt,
}: {
  type: AlternativeItem['artworkType'];
  image?: string | null;
  alt?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [image]);

  if (image && !failed) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#F4F6F3]">
        <img
          src={resolveAssetUrl(image)}
          alt={alt || type.replace(/-/g, ' ')}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out"
        />
      </div>
    );
  }

  const palette: Record<AlternativeItem['artworkType'], { bg: string; accent: string; accent2: string }> = {
    'veg-noodles': { bg: '#EFF5EC', accent: '#15803D', accent2: '#EA580C' },
    'whole-wheat-noodles': { bg: '#F4F1EA', accent: '#92400E', accent2: '#15803D' },
    'veg-poha': { bg: '#F6F4E8', accent: '#CA8A04', accent2: '#15803D' },
    'lemon-water': { bg: '#F2F7EE', accent: '#65A30D', accent2: '#EAB308' },
    'coconut-water': { bg: '#EDF5F0', accent: '#166534', accent2: '#86EFAC' },
    'sparkling-water': { bg: '#EEF5F4', accent: '#0F766E', accent2: '#15803D' },
    'roasted-makhana': { bg: '#F4F5EE', accent: '#4D7C0F', accent2: '#D97706' },
    'roasted-chana': { bg: '#F6F2E9', accent: '#B45309', accent2: '#15803D' },
    'baked-chips': { bg: '#F5F2EB', accent: '#C2410C', accent2: '#EAB308' },
    'chickpea-snacks': { bg: '#F6F1E8', accent: '#B45309', accent2: '#DC2626' },
    'veg-sticks': { bg: '#F0F5EC', accent: '#EA580C', accent2: '#15803D' },
    'oats-cookies': { bg: '#F3EFE9', accent: '#78350F', accent2: '#15803D' },
    'banana-peanut': { bg: '#F6F3E8', accent: '#A16207', accent2: '#EAB308' },
    'dark-chocolate': { bg: '#F2EFEE', accent: '#451A03', accent2: '#78350F' },
    'dates-almonds': { bg: '#F4EFEA', accent: '#7C2D12', accent2: '#15803D' },
    'trail-mix': { bg: '#F2F4EE', accent: '#166534', accent2: '#92400E' },
    'multigrain-crackers': { bg: '#F4F1EA', accent: '#854D0E', accent2: '#15803D' },
    'herbal-iced-tea': { bg: '#F5EEF0', accent: '#BE123C', accent2: '#15803D' },
  };
  const colors = palette[type];
  const isDrink =
    type === 'lemon-water' ||
    type === 'coconut-water' ||
    type === 'sparkling-water' ||
    type === 'herbal-iced-tea';

  return (
    <svg viewBox="0 0 320 220" className="h-full w-full" aria-hidden="true">
      <rect width="320" height="220" fill={colors.bg} />
      <ellipse cx="160" cy="176" rx="74" ry="12" fill="#142018" opacity="0.07" />
      {isDrink ? (
        <g>
          <path d="M122 50 L198 50 L188 172 L132 172 Z" fill="#FFFFFF" stroke="#CFD9CE" strokeWidth="2" />
          <path d="M127 84 L193 84 L185 168 L135 168 Z" fill={colors.accent} opacity="0.22" />
          <circle cx="152" cy="112" r="14" fill={colors.accent2} opacity="0.8" />
          <circle cx="174" cy="136" r="10" fill={colors.accent} opacity="0.45" />
          <path d="M174 42 C188 38, 198 46, 192 58 C180 58, 172 52, 174 42 Z" fill="#15803D" />
          <line x1="168" y1="30" x2="152" y2="158" stroke="#14532D" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
        </g>
      ) : (
        <g>
          <path d="M84 114 L236 114 C230 156, 200 174, 160 174 C120 174, 90 156, 84 114 Z" fill="#FFFFFF" stroke="#D2DCD1" strokeWidth="2" />
          <ellipse cx="160" cy="114" rx="76" ry="20" fill={colors.accent} opacity="0.18" />
          <circle cx="132" cy="108" r="15" fill={colors.accent} opacity="0.72" />
          <circle cx="162" cy="98" r="17" fill={colors.accent2} opacity="0.76" />
          <circle cx="188" cy="110" r="14" fill={colors.accent} opacity="0.82" />
          <circle cx="150" cy="118" r="12" fill="#FFFFFF" opacity="0.45" />
          <circle cx="174" cy="118" r="11" fill="#FEF3C7" opacity="0.7" />
          <path d="M198 84 C214 78, 224 88, 214 102 C202 100, 196 92, 198 84 Z" fill="#15803D" />
        </g>
      )}
    </svg>
  );
}

export default function ProductArtwork({ image, artworkKey, alt, className = '' }: ProductArtworkProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [image]);

  if (image && !failed) {
    return (
      <div className={`relative overflow-hidden bg-[#F4F6F3] ${className}`}>
        <img
          src={resolveAssetUrl(image)}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out"
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#F4F6F3] ${className}`}>
      <PackagedSvgArtwork artworkKey={artworkKey} />
    </div>
  );
}
