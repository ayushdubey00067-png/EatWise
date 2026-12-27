import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

const PRINCIPLES = [
  {
    number: '01',
    title: 'Neutral, Evidence-Aware Language',
    description:
      'EatWise avoids labeling packaged food as "poison" or "banned". Instead, labels highlight specific nutrients—such as high sugar, high sodium, or saturated fat—so readers understand trade-offs calmly.',
  },
  {
    number: '02',
    title: 'Context Over Single Numbers',
    description:
      'Whether a product fits your day depends on serving size, what else you eat, and how often you reach for it. Every analysis pairs numbers with plain-language context.',
  },
  {
    number: '03',
    title: 'Accessible Everyday Swaps',
    description:
      'Recommendations stick to familiar, affordable foods—like roasted makhana, vegetable poha, roasted chana, whole-wheat noodles, lemon water, and unsweetened coconut water.',
  },
];

export default function About() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="mx-auto max-w-4xl px-5 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      <p className="text-sm font-medium text-[#15803D]">About EatWise</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#142018] sm:text-5xl" style={{ textWrap: 'balance' }}>
        Helping Everyday Shoppers Read Between the Labels
      </h1>
      <p className="mt-5 text-lg leading-relaxed text-[#4A5A4F]">
        Packaged snacks, instant noodles, soft drinks, and tea-time biscuits are part of daily life. EatWise makes it effortless to inspect what is inside each pack and discover simple, balanced alternatives—without noise or judgment.
      </p>

      <div className="mt-14 divide-y divide-[#DFE6DC] border-y border-[#DFE6DC]">
        {PRINCIPLES.map((item) => (
          <div
            key={item.number}
            className="grid grid-cols-1 gap-4 py-8 sm:grid-cols-12 sm:gap-6"
          >
            <div className="sm:col-span-4">
              <span className="font-mono text-xs font-medium text-[#15803D] tabular-nums">
                {item.number}.
              </span>
              <h2 className="mt-1.5 font-display text-lg font-semibold text-[#142018]">
                {item.title}
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-[#4A5A4F] sm:col-span-8">
              {item.description}
            </p>
          </div>
        ))}
      </div>

      {/* Transparency note */}
      <div className="mt-12 rounded-2xl border border-[#DFE6DC] bg-white p-6 sm:p-8">
        <h2 className="font-display text-xl font-semibold text-[#142018]">
          About the Nutrition Data
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#4A5A4F]">
          This version of EatWise runs entirely in your browser using a structured local JSON dataset. Nutrition numbers and ingredient breakdowns represent realistic illustrative sample values modeled on typical single-serving packs. Formulations change by country, flavor, and batch—always confirm exact figures on the physical package you purchase.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-[#4A5A4F]">
          Daily percentage bars use a general 2,000 kcal adult reference benchmark (2,000 mg sodium, 50 g sugar, 20 g saturated fat, 65 g total fat, 275 g carbohydrates, 50 g protein). Individual nutritional requirements vary by age, activity level, and health needs.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 rounded-lg bg-[#15803D] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#14532D]"
          >
            <span>Explore Products</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/alternatives"
            className="inline-flex items-center gap-2 rounded-lg border border-[#D7E0D4] bg-white px-5 py-2.5 text-sm font-medium text-[#142018] transition-colors hover:bg-[#F6F8F5]"
          >
            <span>Compare Alternatives</span>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
