import { motion } from 'framer-motion';
import { ShieldAlert, ShieldCheck, Shield, Clock, Lightbulb } from 'lucide-react';
import type { BodySafety } from '../types/product';

interface BodySafetyCardProps {
  safety: BodySafety;
}

export default function BodySafetyCard({ safety }: BodySafetyCardProps) {
  const isLimit = safety.level === 'Limit Frequent Use';
  const isOccasional = safety.level === 'Occasional Treat';

  const Icon = isLimit ? ShieldAlert : isOccasional ? Shield : ShieldCheck;
  const toneText = isLimit
    ? 'text-[#92400E]'
    : isOccasional
      ? 'text-[#854D0E]'
      : 'text-[#166534]';
  const toneBg = isLimit
    ? 'bg-[#FDF6EC]'
    : isOccasional
      ? 'bg-[#FAF8EC]'
      : 'bg-[#EEF6F0]';
  const barColor = isLimit
    ? 'bg-[#B45309]'
    : isOccasional
      ? 'bg-[#CA8A04]'
      : 'bg-[#15803D]';

  const pct = Math.max(0, Math.min(100, safety.ratingOutOf10 * 10));

  return (
    <div className="rounded-2xl border border-[#DFE6DC] bg-white p-6 sm:p-8">
      <div className="flex flex-col gap-4 border-b border-[#EDF2EB] pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#142018]">
            Body Safety &amp; Everyday Suitability
          </h2>
          <p className="mt-1 text-sm text-[#6B7C70]">
            Educational guide based on typical serving sugar, sodium, saturated fat, and fiber balance.
          </p>
        </div>

        <div className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 ${toneBg} ${toneText}`}>
          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="text-sm font-semibold whitespace-nowrap">{safety.level}</span>
        </div>
      </div>

      {/* Balance meter */}
      <div className="mt-6">
        <div className="flex items-baseline justify-between gap-4">
          <p className="text-sm font-medium text-[#142018]">
            Everyday body balance guide
          </p>
          <p className="font-mono text-xl font-semibold text-[#142018] tabular-nums">
            {safety.ratingOutOf10.toFixed(1)}
            <span className="ml-1 text-xs font-normal text-[#6B7C70]">/ 10</span>
          </p>
        </div>

        <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#EDF2EB]">
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: pct / 100 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: '0% 50%' }}
            className={`h-full w-full rounded-full ${barColor}`}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] text-[#6B7C70]">
          <span>Limit frequent use</span>
          <span>Occasional treat</span>
          <span>Balanced everyday choice</span>
        </div>
      </div>

      <p className="mt-6 max-w-3xl text-sm leading-relaxed text-[#4A5A4F]">
        {safety.summary}
      </p>

      {/* Structured practical advice */}
      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="rounded-xl bg-[#F6F8F5] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#142018]">
            <Clock className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
            <span>Suggested frequency</span>
          </div>
          <p className="mt-2 text-sm text-[#4A5A4F]">{safety.recommendedFrequency}</p>
        </div>

        <div className="rounded-xl bg-[#F6F8F5] p-4">
          <p className="text-xs font-semibold text-[#142018]">Who should be extra mindful</p>
          <ul className="mt-2 space-y-1.5 text-sm text-[#4A5A4F]">
            {safety.whoShouldLimit.map((group) => (
              <li key={group} className="leading-snug">
                · {group}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl bg-[#EEF6F0] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#14532D]">
            <Lightbulb className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
            <span>Safer way to enjoy</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#14532D]/90">
            {safety.saferWayToEat}
          </p>
        </div>
      </div>
    </div>
  );
}
