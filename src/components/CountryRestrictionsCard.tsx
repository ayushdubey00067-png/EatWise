import { motion } from 'framer-motion';
import { Globe2, AlertTriangle, CheckCircle2, History } from 'lucide-react';
import type { CountryRestrictions } from '../types/product';

interface CountryRestrictionsCardProps {
  restrictions: CountryRestrictions;
}

export default function CountryRestrictionsCard({
  restrictions,
}: CountryRestrictionsCardProps) {
  const isPastBan = restrictions.status === 'past-ban';
  const isRestricted =
    restrictions.status === 'restricted' || restrictions.status === 'import-alerts';

  const Icon = isPastBan ? History : isRestricted ? AlertTriangle : CheckCircle2;

  const badgeTone = isRestricted
    ? 'bg-gradient-to-r from-[#D97706] to-[#B45309] text-white shadow-[0_10px_22px_-10px_rgba(180,83,9,0.55)]'
    : isPastBan
      ? 'bg-gradient-to-r from-[#EAB308] to-[#CA8A04] text-[#142018] shadow-[0_10px_22px_-10px_rgba(202,138,4,0.55)]'
      : 'bg-gradient-to-r from-[#16A34A] to-[#14532D] text-white shadow-[0_10px_22px_-10px_rgba(21,128,61,0.55)]';

  return (
    <motion.section
      id="country-status"
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="relative scroll-mt-24 overflow-hidden rounded-3xl border border-white/85 bg-white/82 p-6 shadow-[0_24px_56px_-26px_rgba(15,36,24,0.3)] backdrop-blur-xl sm:p-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#15803D]/14 blur-3xl"
      />

      <div className="relative">
        <div className="flex flex-col gap-4 border-b border-[#DCE7DA]/90 pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F2418] to-[#15803D] text-white shadow-[0_12px_24px_-12px_rgba(15,36,24,0.55)]">
              <Globe2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-xl font-bold tracking-tight text-[#0F2418] sm:text-2xl">
                Country Bans &amp; Regulatory Status
              </h2>
              <p className="mt-1 text-sm text-[#4F6055]">
                Distinguishes historical lifted bans, trade embargoes, batch import alerts, and standard recipe rules.
              </p>
            </div>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold sm:text-sm ${badgeTone}`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{restrictions.headline}</span>
          </span>
        </div>

        <p className="mt-5 max-w-3xl text-[15px] leading-relaxed text-[#38493E]">
          {restrictions.summary}
        </p>

        <div className="mt-6 space-y-3">
          {restrictions.countries.map((entry, idx) => (
            <motion.div
              key={`${entry.country}-${entry.year}`}
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              whileHover={{ x: 4 }}
              transition={{ duration: 0.32, delay: idx * 0.05 }}
              className="grid grid-cols-1 gap-2 rounded-2xl border border-[#DCE8D9] bg-gradient-to-r from-[#F6FAF5] to-white px-5 py-4 shadow-[0_8px_20px_-16px_rgba(15,36,24,0.2)] transition-colors hover:border-[#86EFAC] sm:grid-cols-12 sm:items-center sm:gap-5"
            >
              <div className="sm:col-span-3">
                <p className="font-display text-sm font-bold text-[#0F2418]">
                  {entry.country}
                </p>
                <p className="mt-0.5 text-xs font-medium text-[#5A6D60] tabular-nums">
                  {entry.year}
                </p>
              </div>
              <div className="sm:col-span-3">
                <p className="text-xs font-semibold text-[#9A5212] sm:text-sm">
                  {entry.status}
                </p>
              </div>
              <p className="text-sm leading-relaxed text-[#3E5044] sm:col-span-6">
                {entry.reason}
              </p>
            </motion.div>
          ))}
        </div>

        <p className="mt-5 text-xs leading-relaxed text-[#5A6D60]">
          Regulatory rules change over time and often apply to specific batches, additives, or flavors rather than an entire brand. Verify current official guidance in your country.
        </p>
      </div>
    </motion.section>
  );
}
