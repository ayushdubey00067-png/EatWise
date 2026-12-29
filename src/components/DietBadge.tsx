import type { RecipeDiet } from '../types/recipe';

interface DietBadgeProps {
  diet: RecipeDiet;
  showLabel?: boolean;
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md';
}

export default function DietBadge({
  diet,
  showLabel = true,
  variant = 'light',
  size = 'sm',
}: DietBadgeProps) {
  const isVeg = diet === 'veg';
  const boxSize = size === 'sm' ? 'h-4 w-4 rounded-[3px]' : 'h-[18px] w-[18px] rounded-[4px]';
  const dotSize = size === 'sm' ? 'h-2 w-2' : 'h-2.5 w-2.5';

  const borderColor = isVeg ? 'border-[#2E6B3E]' : 'border-[#A3362F]';
  const dotColor = isVeg ? 'bg-[#2E6B3E]' : 'bg-[#A3362F]';

  const chipBg =
    variant === 'dark'
      ? isVeg
        ? 'bg-white/95 border-[#C7DEC6] text-[#1E3B26]'
        : 'bg-white/95 border-[#E6C7C2] text-[#5C201C]'
      : isVeg
        ? 'bg-white/95 border-[#C7DEC6] text-[#1E3B26]'
        : 'bg-white/95 border-[#E6C7C2] text-[#5C201C]';

  if (!showLabel) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center border-[1.75px] bg-white/95 ${boxSize} ${borderColor}`}
        title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
        aria-label={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      >
        <span className={`rounded-full ${dotSize} ${dotColor}`} />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold tracking-wide shadow-sm ${chipBg}`}
    >
      <span
        className={`inline-flex shrink-0 items-center justify-center border-[1.5px] bg-white ${
          size === 'sm' ? 'h-3.5 w-3.5 rounded-[3px]' : 'h-4 w-4 rounded-[3px]'
        } ${borderColor}`}
        aria-hidden="true"
      >
        <span className={`rounded-full ${size === 'sm' ? 'h-1.5 w-1.5' : 'h-2 w-2'} ${dotColor}`} />
      </span>
      <span className="uppercase">{isVeg ? 'Veg' : 'Non-Veg'}</span>
    </span>
  );
}
