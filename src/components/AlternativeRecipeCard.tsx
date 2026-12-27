import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChefHat, Clock, Flame, Users, Lightbulb, Check } from 'lucide-react';
import type { AlternativeItem } from '../types/product';

interface AlternativeRecipeCardProps {
  alternative: AlternativeItem;
}

export default function AlternativeRecipeCard({ alternative }: AlternativeRecipeCardProps) {
  const { recipe } = alternative;
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setChecked({});
  }, [alternative.id]);

  const toggleItem = (idx: number) => {
    setChecked((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={alternative.id}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
        className="overflow-hidden rounded-2xl border border-[#DFE6DC] bg-white"
      >
        {/* Header */}
        <div className="flex flex-col gap-4 border-b border-[#EDF2EB] bg-[#F7FAF6] px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F5EB] text-[#15803D]">
              <ChefHat className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#15803D]">Quick homemade recipe</p>
              <h3 className="mt-0.5 font-display text-xl font-semibold text-[#142018]">
                How to Make {alternative.name}
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#4A5A4F]">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <Clock className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
              Prep: {recipe.prepTime}
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <Flame className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" />
              Cook: {recipe.cookTime}
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <Users className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
              {recipe.servings}
            </span>
          </div>
        </div>

        {/* Two-column body: Ingredients checklist + Step-by-step */}
        <div className="grid grid-cols-1 gap-8 p-6 sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h4 className="font-display text-sm font-semibold text-[#142018]">
              Ingredients
            </h4>
            <p className="mt-0.5 text-xs text-[#6B7C70]">Tap items to check them off</p>
            <ul className="mt-4 space-y-2.5">
              {recipe.ingredients.map((item, idx) => {
                const isDone = !!checked[idx];
                return (
                  <li key={item}>
                    <button
                      type="button"
                      onClick={() => toggleItem(idx)}
                      className="flex w-full items-start gap-3 rounded-lg px-2 py-1.5 text-left text-sm transition-colors hover:bg-[#F6F8F5]"
                    >
                      <span
                        className={`mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border transition-colors ${
                          isDone
                            ? 'border-[#15803D] bg-[#15803D] text-white'
                            : 'border-[#C6D2C3] bg-white'
                        }`}
                        aria-hidden="true"
                      >
                        {isDone && <Check className="h-3 w-3" />}
                      </span>
                      <span
                        className={`leading-snug transition-colors ${
                          isDone ? 'text-[#7C8C81] line-through' : 'text-[#2B3B30]'
                        }`}
                      >
                        {item}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="lg:col-span-7 lg:border-l lg:border-[#EDF2EB] lg:pl-8">
            <h4 className="font-display text-sm font-semibold text-[#142018]">
              Preparation Steps
            </h4>
            <ol className="mt-4 space-y-4">
              {recipe.steps.map((step, idx) => (
                <li key={step} className="flex items-start gap-3.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EDF5EE] text-xs font-semibold text-[#14532D] tabular-nums">
                    {idx + 1}
                  </span>
                  <p className="pt-0.5 text-sm leading-relaxed text-[#38483D]">
                    {step}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Tip footer */}
        <div className="flex items-start gap-2.5 border-t border-[#EDF2EB] bg-[#FAFBF8] px-6 py-4 text-xs leading-relaxed text-[#4A5A4F] sm:px-8">
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" aria-hidden="true" />
          <span>
            <strong className="font-semibold text-[#142018]">Kitchen tip:</strong>{' '}
            {recipe.tip}
          </span>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
