import { motion } from 'framer-motion';

export default function AlternativeSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
      {[0, 1, 2].map((idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: idx * 0.06 }}
          className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#DFE6DC] bg-white"
        >
          <div className="aspect-[4/3] animate-pulse bg-[#E7EFE5]" />
          <div className="flex flex-1 flex-col gap-3 p-5">
            <div className="flex justify-between gap-2">
              <div className="h-3.5 w-28 animate-pulse rounded bg-[#E7EFE5]" />
              <div className="h-3.5 w-14 animate-pulse rounded bg-[#E7EFE5]" />
            </div>
            <div className="h-5 w-3/4 animate-pulse rounded bg-[#DCE8DA]" />
            <div className="space-y-1.5">
              <div className="h-3.5 w-full animate-pulse rounded bg-[#EFF4EE]" />
              <div className="h-3.5 w-5/6 animate-pulse rounded bg-[#EFF4EE]" />
            </div>
            <div className="h-9 w-full animate-pulse rounded-lg bg-[#EFF4EE]" />
            <div className="mt-2 space-y-2">
              <div className="h-3 w-11/12 animate-pulse rounded bg-[#EFF4EE]" />
              <div className="h-3 w-4/5 animate-pulse rounded bg-[#EFF4EE]" />
              <div className="h-3 w-10/12 animate-pulse rounded bg-[#EFF4EE]" />
            </div>
            <div className="mt-auto pt-4">
              <div className="h-10 w-full animate-pulse rounded-lg bg-[#DCE8DA]" />
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
