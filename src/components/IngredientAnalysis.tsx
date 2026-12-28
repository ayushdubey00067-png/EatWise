import { motion } from 'framer-motion';
import { FlaskConical } from 'lucide-react';
import type { IngredientItem } from '../types/product';

interface IngredientAnalysisProps {
  ingredients: IngredientItem[];
}

const LEVEL_COPY: Record<IngredientItem['level'], { label: string; color: string; dot: string }> = {
  limit: { label: 'Watch frequency', color: 'text-[#9A5212]', dot: 'bg-[#D97706]' },
  moderate: { label: 'Moderate', color: 'text-[#854D0E]', dot: 'bg-[#CA8A04]' },
  neutral: { label: 'Standard', color: 'text-[#15803D]', dot: 'bg-[#16A34A]' },
};

export default function IngredientAnalysis({ ingredients }: IngredientAnalysisProps) {
  return (
    <motion.section
      id="ingredients"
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
        className="pointer-events-none absolute -right-16 -bottom-16 h-48 w-48 rounded-full bg-[#FBBF24]/14 blur-3xl"
      />

      <div className="relative">
        <div className="flex items-start gap-3.5 border-b border-[#DCE7DA]/90 pb-5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F2418] to-[#15803D] text-white shadow-[0_12px_24px_-12px_rgba(15,36,24,0.55)]">
            <FlaskConical className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight text-[#0F2418] sm:text-2xl">
              Ingredients Analysis
            </h2>
            <p className="mt-1 text-sm text-[#4F6055]">
              Common ingredients listed in descending order of typical formulation share, along with their role.
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          {ingredients.map((item, idx) => {
            const level = LEVEL_COPY[item.level];
            return (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                whileHover={{ x: 4 }}
                transition={{ duration: 0.32, delay: idx * 0.04 }}
                className="grid grid-cols-1 gap-3 rounded-2xl border border-[#DCE8D9] bg-gradient-to-r from-[#F6FAF5] to-white px-5 py-4 shadow-[0_8px_20px_-16px_rgba(15,36,24,0.18)] transition-colors hover:border-[#86EFAC] sm:grid-cols-12 sm:items-start sm:gap-6"
              >
                <div className="flex items-start gap-3 sm:col-span-4">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#E4F0E2] text-[11px] font-bold text-[#14532D] tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <p className="font-semibold text-[#0F2418]">{item.name}</p>
                    <p className={`mt-1 inline-flex items-center gap-1.5 text-xs font-semibold ${level.color}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${level.dot}`} />
                      <span>{level.label}</span>
                    </p>
                  </div>
                </div>
                <div className="sm:col-span-8">
                  <p className="text-sm font-medium leading-relaxed text-[#142018]">{item.purpose}</p>
                  <p className="mt-1 text-sm leading-relaxed text-[#526458]">{item.note}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}
