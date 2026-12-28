import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Scale, ShieldCheck, Sprout, Info, BookOpen } from 'lucide-react';

const STATS = [
  { value: '12', label: 'Packaged Foods Analyzed' },
  { value: '36', label: 'Healthy Everyday Swaps' },
  { value: '36', label: 'Quick Homemade Recipes' },
];

const PRINCIPLES = [
  {
    number: '01',
    icon: ShieldCheck,
    title: 'Neutral, Evidence-Aware Language',
    description:
      'EatWise avoids calling packaged food "poison" or "banned". Instead, every card highlights specific nutrients—like high sugar, high sodium, or saturated fat—so readers understand trade-offs calmly.',
  },
  {
    number: '02',
    icon: Info,
    title: 'Context Over Single Numbers',
    description:
      'Whether a product fits your day depends on serving size, what else you eat, and how often you reach for it. Every analysis pairs numbers with plain-language frequency guidance.',
  },
  {
    number: '03',
    icon: Sprout,
    title: 'Accessible Everyday Swaps',
    description:
      'Recommendations stick to familiar, affordable foods—like roasted makhana, vegetable poha, roasted chana, whole-wheat noodles, lemon water, and unsweetened coconut water.',
  },
];

const DAILY_BENCHMARKS = [
  { label: 'Calories', value: '2,000 kcal', pct: 100 },
  { label: 'Sodium', value: '2,000 mg', pct: 80 },
  { label: 'Carbohydrates', value: '275 g', pct: 70 },
  { label: 'Total Fat', value: '65 g', pct: 55 },
  { label: 'Sugar', value: '50 g', pct: 45 },
  { label: 'Protein', value: '50 g', pct: 45 },
  { label: 'Saturated Fat', value: '20 g', pct: 32 },
];

export default function About() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      {/* Rich dark emerald editorial hero */}
      <section className="relative overflow-hidden bg-[#0F2418] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#16A34A]/22 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-12 h-72 w-72 rounded-full bg-[#FBBF24]/15 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-6 lg:px-10 lg:py-24">
          <div className="grid grid-cols-1 items-end gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-7"
            >
              <p className="text-sm font-semibold text-[#86EFAC]">About EatWise</p>
              <h1
                className="mt-3 font-serif text-4xl font-bold tracking-[-0.025em] text-white sm:text-5xl lg:text-[3.4rem]"
                style={{ lineHeight: 1.08, textWrap: 'balance' }}
              >
                Helping Everyday Shoppers Read{' '}
                <span className="text-[#86EFAC]">Between the Labels</span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#CFE0D4] sm:text-lg">
                Packaged snacks, instant noodles, soft drinks, and biscuits are part of daily life. EatWise makes it effortless to inspect what is inside each pack and cook simple, balanced swaps at home.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#16A34A] px-6 py-3 text-sm font-semibold text-white transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#15803D]"
                >
                  <span>Explore Products</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/alternatives"
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#FBBF24] px-6 py-3 text-sm font-semibold text-[#142018] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#F59E0B]"
                >
                  <Scale className="h-4 w-4" />
                  <span>Compare Alternatives</span>
                </Link>
              </div>
            </motion.div>

            {/* Clean translucent stats strip */}
            <div className="grid grid-cols-3 gap-4 lg:col-span-5">
              {STATS.map((stat, idx) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.1 + idx * 0.08 }}
                  className="rounded-2xl border border-white/12 bg-white/[0.06] p-5 backdrop-blur-sm"
                >
                  <p className="font-display text-3xl font-bold text-[#FCD34D] tabular-nums sm:text-4xl">
                    {stat.value}
                  </p>
                  <p className="mt-1.5 text-xs leading-snug text-[#CFE0D4]">
                    {stat.label}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Soft sage principles section */}
      <section className="relative overflow-hidden border-b border-[#DCE6D8] bg-gradient-to-br from-[#EDF5EC] via-[#F4F8F2] to-[#E6F1E4]">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-6 lg:px-10 lg:py-24">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#15803D]">Our philosophy</p>
            <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#142018] sm:text-4xl">
              Built for Clarity, Not Fear
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {PRINCIPLES.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.number}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  whileHover={{ y: -6 }}
                  transition={{ duration: 0.4, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className="group flex h-full flex-col rounded-2xl border border-[#D8E5D4] bg-white p-7 shadow-[0_14px_34px_-24px_rgba(20,60,34,0.28)] transition-shadow hover:border-[#86EFAC] hover:shadow-[0_22px_46px_-22px_rgba(21,128,61,0.28)]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#16A34A] to-[#14532D] text-white shadow-[0_10px_20px_-10px_rgba(21,128,61,0.5)] transition-transform duration-200 group-hover:scale-105">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="text-xs font-semibold text-[#15803D] tabular-nums">
                      {item.number}
                    </span>
                  </div>
                  <h3 className="mt-6 font-display text-xl font-semibold text-[#142018]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#4A5A4F]">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Nutrition Data & Daily Benchmark Panel */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-6 lg:px-10 lg:py-24">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-2xl border border-[#DCE6D8] bg-white p-7 shadow-[0_14px_34px_-24px_rgba(20,40,26,0.2)] sm:p-9 lg:col-span-6">
            <div>
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#EDF5EE] text-[#15803D]">
                <BookOpen className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-5 font-display text-2xl font-bold tracking-tight text-[#142018] sm:text-3xl">
                About the Nutrition Data
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#4A5A4F] sm:text-[15px]">
                This version of EatWise runs entirely in your browser using a structured local JSON dataset. Nutrition numbers, country regulatory notes, and ingredient breakdowns represent realistic illustrative sample values modeled on typical single-serving packs.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#4A5A4F] sm:text-[15px]">
                Formulations change by country, flavor, and batch—always confirm exact figures on the physical package you purchase. Individual dietary requirements vary with age, activity level, and personal health goals.
              </p>
            </div>

            <div className="mt-8 rounded-xl bg-[#F4F9F3] p-4 text-xs leading-relaxed text-[#14532D]">
              <strong className="font-semibold">Tip:</strong> Checking serving size first helps avoid accidentally multiplying sugar, fat, or sodium when a packet holds more than one portion.
            </div>
          </div>

          <div className="rounded-2xl bg-[#0F2418] p-7 text-white sm:p-9 lg:col-span-6">
            <p className="text-xs font-semibold text-[#86EFAC]">Reference benchmarks</p>
            <h3 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white">
              Daily Value Scale Used
            </h3>
            <p className="mt-2 text-sm text-[#C2D6C8]">
              Percentage bars across EatWise reference a standard 2,000 kcal adult diet guide.
            </p>

            <div className="mt-7 space-y-4">
              {DAILY_BENCHMARKS.map((row, idx) => (
                <div key={row.label}>
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-medium text-white">{row.label}</span>
                    <span className="font-semibold text-[#FCD34D] tabular-nums">
                      {row.value}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: row.pct / 100 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.6, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                      style={{ transformOrigin: '0% 50%' }}
                      className="h-full w-full rounded-full bg-gradient-to-r from-[#16A34A] to-[#86EFAC]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
