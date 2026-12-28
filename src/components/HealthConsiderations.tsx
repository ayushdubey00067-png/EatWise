import { motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, HeartPulse } from 'lucide-react';
import type { HealthConsiderations as HealthConsiderationsType } from '../types/product';

interface HealthConsiderationsProps {
  data: HealthConsiderationsType;
}

export default function HealthConsiderations({ data }: HealthConsiderationsProps) {
  return (
    <motion.section
      id="health-notes"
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

      <div className="relative">
        <div className="flex items-start gap-3.5 border-b border-[#DCE7DA]/90 pb-5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F2418] to-[#15803D] text-white shadow-[0_12px_24px_-12px_rgba(15,36,24,0.55)]">
            <HeartPulse className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight text-[#0F2418] sm:text-2xl">
              Health Considerations
            </h2>
            <p className="mt-1 max-w-3xl text-sm leading-relaxed text-[#4F6055]">
              {data.summary}
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          {data.points.map((point, idx) => {
            const isHigh = point.level === 'high';
            const isMod = point.level === 'moderate';

            const cardClass = isHigh
              ? 'border-[#ECD4B0] bg-gradient-to-br from-[#FFF9F0] to-[#FBEED9] text-[#7C2D12]'
              : isMod
                ? 'border-[#ECE2B5] bg-gradient-to-br from-[#FFFDF2] to-[#FBF5D6] text-[#713F12]'
                : 'border-[#C9E5C9] bg-gradient-to-br from-[#F2FAF2] to-[#E2F3E2] text-[#14532D]';

            const iconBg = isHigh
              ? 'bg-gradient-to-br from-[#D97706] to-[#B45309] text-white'
              : isMod
                ? 'bg-gradient-to-br from-[#EAB308] to-[#CA8A04] text-[#142018]'
                : 'bg-gradient-to-br from-[#16A34A] to-[#14532D] text-white';

            const Icon = isHigh ? AlertCircle : isMod ? Info : CheckCircle2;

            return (
              <motion.div
                key={point.label}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                whileHover={{ y: -5 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className={`rounded-2xl border p-5 shadow-[0_14px_30px_-20px_rgba(15,36,24,0.28)] ${cardClass}`}
              >
                <div className="flex items-center gap-3">
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-sm ${iconBg}`}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-sm font-bold">{point.label}</h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed opacity-90">
                  {point.explanation}
                </p>
              </motion.div>
            );
          })}
        </div>

        <p className="mt-6 rounded-2xl border border-[#DCE8D9] bg-[#F2F7F1]/85 px-4 py-3 text-xs leading-relaxed text-[#4F6055]">
          <strong className="font-semibold text-[#0F2418]">Important note:</strong>{' '}
          {data.disclaimer}
        </p>
      </div>
    </motion.section>
  );
}
