import { Globe2, AlertTriangle, CheckCircle2, History } from 'lucide-react';
import type { CountryRestrictions } from '../types/product';

interface CountryRestrictionsCardProps {
  restrictions: CountryRestrictions;
}

export default function CountryRestrictionsCard({
  restrictions,
}: CountryRestrictionsCardProps) {
  const isPastBan = restrictions.status === 'past-ban';
  const isRestricted = restrictions.status === 'restricted' || restrictions.status === 'import-alerts';

  const Icon = isPastBan
    ? History
    : isRestricted
      ? AlertTriangle
      : CheckCircle2;

  const badgeTone = isRestricted
    ? 'bg-[#FDF6EC] text-[#92400E]'
    : isPastBan
      ? 'bg-[#FAF8EC] text-[#854D0E]'
      : 'bg-[#EEF6F0] text-[#166534]';

  return (
    <div className="rounded-2xl border border-[#DFE6DC] bg-white p-6 sm:p-8">
      <div className="flex flex-col gap-4 border-b border-[#EDF2EB] pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Globe2 className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
            <h2 className="font-display text-xl font-semibold text-[#142018]">
              Country Bans &amp; Regulatory Status
            </h2>
          </div>
          <p className="mt-1 text-sm text-[#6B7C70]">
            Distinguishes historical lifted bans, trade embargoes, batch import alerts, and standard recipe rules.
          </p>
        </div>

        <span className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold sm:text-sm ${badgeTone}`}>
          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{restrictions.headline}</span>
        </span>
      </div>

      <p className="mt-5 max-w-3xl text-sm leading-relaxed text-[#4A5A4F]">
        {restrictions.summary}
      </p>

      <div className="mt-6 divide-y divide-[#F0F4EE] rounded-xl border border-[#EDF2EB]">
        {restrictions.countries.map((entry) => (
          <div
            key={`${entry.country}-${entry.year}`}
            className="grid grid-cols-1 gap-2 px-4 py-4 sm:grid-cols-12 sm:items-start sm:gap-5 sm:px-5"
          >
            <div className="sm:col-span-3">
              <p className="font-display text-sm font-semibold text-[#142018]">
                {entry.country}
              </p>
              <p className="mt-0.5 font-mono text-xs text-[#6B7C70] tabular-nums">
                {entry.year}
              </p>
            </div>
            <div className="sm:col-span-3">
              <p className="text-xs font-medium text-[#92400E] sm:text-sm">
                {entry.status}
              </p>
            </div>
            <p className="text-sm leading-relaxed text-[#4A5A4F] sm:col-span-6">
              {entry.reason}
            </p>
          </div>
        ))}
      </div>

      <p className="mt-5 text-xs leading-relaxed text-[#6B7C70]">
        Regulatory rules change over time and often apply to specific batches, additives, or flavors rather than an entire brand. Verify current official guidance in your country.
      </p>
    </div>
  );
}
