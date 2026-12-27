import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import type { HealthConsiderations as HealthConsiderationsType } from '../types/product';

interface HealthConsiderationsProps {
  data: HealthConsiderationsType;
}

export default function HealthConsiderations({ data }: HealthConsiderationsProps) {
  return (
    <div className="rounded-2xl border border-[#DFE6DC] bg-white p-6 sm:p-8">
      <h2 className="font-display text-xl font-semibold text-[#142018]">
        Health Considerations
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#4A5A4F]">
        {data.summary}
      </p>

      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
        {data.points.map((point) => {
          const isHigh = point.level === 'high';
          const isMod = point.level === 'moderate';

          const toneClass = isHigh
            ? 'bg-[#FDF6EC] text-[#92400E]'
            : isMod
              ? 'bg-[#FAF8EC] text-[#854D0E]'
              : 'bg-[#EEF6F0] text-[#166534]';

          const Icon = isHigh ? AlertCircle : isMod ? Info : CheckCircle2;

          return (
            <div key={point.label} className={`rounded-xl p-5 ${toneClass}`}>
              <div className="flex items-center gap-2">
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <h3 className="font-display text-sm font-semibold">{point.label}</h3>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed opacity-90">
                {point.explanation}
              </p>
            </div>
          );
        })}
      </div>

      <p className="mt-6 border-t border-[#EDF2EB] pt-5 text-xs leading-relaxed text-[#6B7C70]">
        <strong className="font-semibold text-[#4A5A4F]">Important note:</strong>{' '}
        {data.disclaimer}
      </p>
    </div>
  );
}
