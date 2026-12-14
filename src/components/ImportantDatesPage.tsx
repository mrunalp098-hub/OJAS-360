import { useMemo, useState } from 'react';
import type { ImportantDateItem, ImportantDateType } from '../types/kumbh';
import type { TranslationBundle } from '../data/translations';

interface ImportantDatesPageProps {
  t: TranslationBundle;
  dates: ImportantDateItem[];
}

const TYPES: ('All' | ImportantDateType)[] = [
  'All',
  'Major Bathing Date',
  'Ceremony',
  'Religious Event',
  'Cultural Event',
  'Registration Deadline',
  'Public Advisory',
];

export function ImportantDatesPage({ t, dates }: ImportantDatesPageProps) {
  const [selectedType, setSelectedType] = useState<string>('All');

  const filtered = useMemo(() => {
    if (selectedType === 'All') return dates;
    return dates.filter((d) => d.type === selectedType);
  }, [dates, selectedType]);

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      <div className="pb-8 border-b border-stone-200">
        <div className="space-y-3 max-w-3xl">
          <p className="text-xs font-medium text-[#D95F02]">
            {t.importantDatesPage.kicker}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#0B1F3A]">
            {t.importantDatesPage.title}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            {t.importantDatesPage.subtitle}
          </p>
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter important dates by type">
        {TYPES.map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setSelectedType(type)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
              selectedType === type
                ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                : 'bg-white text-slate-700 border-stone-200 hover:border-[#0B1F3A]'
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      {/* Timeline Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-xl p-12 text-center space-y-2">
          <p className="text-base font-semibold text-[#0B1F3A]">
            {t.importantDatesPage.emptyTitle}
          </p>
          <p className="text-sm text-slate-600 max-w-xl mx-auto">
            {t.importantDatesPage.emptyBody}
          </p>
        </div>
      ) : (
        <div className="relative space-y-6">
          {filtered.map((item, idx) => (
            <article
              key={item.id}
              className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-start"
            >
              <div className="md:col-span-4 space-y-1">
                <p className="font-mono text-xs text-slate-400 tabular-nums">
                  {String(idx + 1).padStart(2, '0')}.
                </p>
                <p className="font-mono text-lg font-semibold text-[#D95F02] tabular-nums">
                  {item.dateLabel}
                </p>
                <p className="text-xs text-slate-500">
                  {item.type} · {item.verificationStatus}
                </p>
              </div>

              <div className="md:col-span-8 space-y-2">
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1F3A]">
                  {item.title}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.summary}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
