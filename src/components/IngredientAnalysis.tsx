import { motion } from 'framer-motion';
import type { IngredientItem } from '../types/product';

interface IngredientAnalysisProps {
  ingredients: IngredientItem[];
}

const LEVEL_COPY: Record<IngredientItem['level'], { label: string; color: string }> = {
  limit: { label: 'Watch frequency', color: 'text-[#92400E]' },
  moderate: { label: 'Moderate', color: 'text-[#854D0E]' },
  neutral: { label: 'Standard', color: 'text-[#166534]' },
};

export default function IngredientAnalysis({ ingredients }: IngredientAnalysisProps) {
  return (
    <div className="rounded-2xl border border-[#DFE6DC] bg-white p-6 sm:p-8">
      <div className="border-b border-[#EDF2EB] pb-5">
        <h2 className="font-display text-xl font-semibold text-[#142018]">
          Ingredients Analysis
        </h2>
        <p className="mt-1 text-sm text-[#6B7C70]">
          Common ingredients listed in descending order of typical formulation share, along with their role.
        </p>
      </div>

      <div className="mt-4 divide-y divide-[#F0F4EE]">
        {ingredients.map((item, idx) => {
          const level = LEVEL_COPY[item.level];
          return (
            <motion.div
              key={item.name}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.32, delay: idx * 0.04 }}
              className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-12 sm:gap-6"
            >
              <div className="sm:col-span-4">
                <p className="font-medium text-[#142018]">{item.name}</p>
                <p className={`mt-1 text-xs font-medium ${level.color}`}>
                  {level.label}
                </p>
              </div>
              <div className="sm:col-span-8">
                <p className="text-sm leading-relaxed text-[#142018]">{item.purpose}</p>
                <p className="mt-1 text-sm leading-relaxed text-[#6B7C70]">{item.note}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
