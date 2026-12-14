import {
  Calendar as CalendarIcon,
  Clock,
  List,
  MapPin,
  Search,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { EventCategory, KumbhEvent } from '../types/kumbh';
import type { TranslationBundle } from '../data/translations';
import { filterEvents } from '../utils/platformLogic';

interface SchedulePageProps {
  t: TranslationBundle;
  events: KumbhEvent[];
  selectedEvent: KumbhEvent | null;
  onSelectEvent: (ev: KumbhEvent | null) => void;
}

const CATEGORIES: ('All' | EventCategory)[] = [
  'All',
  'Shahi Snan',
  'Religious Ceremony',
  'Cultural Program',
  'Spiritual Discourse',
  'Civic Briefing',
];

const MONTHS = [
  { label: 'July 2027', year: 2027, monthIndex: 6 },
  { label: 'August 2027', year: 2027, monthIndex: 7 },
  { label: 'September 2027', year: 2027, monthIndex: 8 },
];

export function SchedulePage({
  t,
  events,
  selectedEvent,
  onSelectEvent,
}: SchedulePageProps) {
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [location, setLocation] = useState<string>('All');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [calendarMonthIdx, setCalendarMonthIdx] = useState(0);

  useEffect(() => {
    if (!selectedEvent) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onSelectEvent(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedEvent, onSelectEvent]);

  const locations = useMemo(() => {
    const set = new Set<string>();
    events.filter((e) => e.published).forEach((e) => set.add(e.location));
    return ['All', ...Array.from(set).sort()];
  }, [events]);

  const filtered = useMemo(
    () =>
      filterEvents(events, {
        search,
        category,
        location,
        date: dateFilter || undefined,
      }),
    [events, search, category, location, dateFilter],
  );

  const activeMonth = MONTHS[calendarMonthIdx];
  const calendarDays = useMemo(() => {
    const firstDay = new Date(activeMonth.year, activeMonth.monthIndex, 1);
    const totalDays = new Date(
      activeMonth.year,
      activeMonth.monthIndex + 1,
      0,
    ).getDate();
    const startWeekday = firstDay.getDay();
    const cells: (number | null)[] = [];
    for (let i = 0; i < startWeekday; i += 1) cells.push(null);
    for (let d = 1; d <= totalDays; d += 1) cells.push(d);
    return cells;
  }, [activeMonth]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, KumbhEvent[]>();
    for (const ev of filtered) {
      const existing = map.get(ev.date) ?? [];
      existing.push(ev);
      map.set(ev.date, existing);
    }
    return map;
  }, [filtered]);

  const clearFilters = () => {
    setSearch('');
    setCategory('All');
    setLocation('All');
    setDateFilter('');
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      {/* Header & Verification Notice */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-stone-200">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-[#D95F02]">
            {t.schedulePage.kicker}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#0B1F3A]">
            {t.schedulePage.title}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            {t.schedulePage.subtitle}
          </p>
        </div>

        {/* View Toggle */}
        <div
          className="inline-flex items-center p-1 bg-stone-100 border border-stone-200 rounded-lg self-start shrink-0"
          role="group"
          aria-label="Schedule view mode"
        >
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === 'list'
                ? 'bg-white text-[#0B1F3A] shadow-sm'
                : 'text-slate-600 hover:text-[#0B1F3A]'
            }`}
          >
            <List className="w-4 h-4" aria-hidden="true" />
            <span>{t.schedulePage.listView}</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('calendar')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === 'calendar'
                ? 'bg-white text-[#0B1F3A] shadow-sm'
                : 'text-slate-600 hover:text-[#0B1F3A]'
            }`}
          >
            <CalendarIcon className="w-4 h-4" aria-hidden="true" />
            <span>{t.schedulePage.calendarView}</span>
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label
              htmlFor="schedule-search"
              className="block text-xs font-medium text-slate-600 mb-1.5"
            >
              {t.schedulePage.searchLabel}
            </label>
            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                id="schedule-search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Snan, Aarti, Ramkund..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="schedule-category"
              className="block text-xs font-medium text-slate-600 mb-1.5"
            >
              {t.schedulePage.categoryLabel}
            </label>
            <select
              id="schedule-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg bg-white focus:outline-none focus:border-[#0B1F3A]"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="schedule-location"
              className="block text-xs font-medium text-slate-600 mb-1.5"
            >
              {t.schedulePage.locationLabel}
            </label>
            <select
              id="schedule-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg bg-white focus:outline-none focus:border-[#0B1F3A]"
            >
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="schedule-date"
              className="block text-xs font-medium text-slate-600 mb-1.5"
            >
              {t.schedulePage.dateLabel}
            </label>
            <input
              id="schedule-date"
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
            />
          </div>
        </div>

        {(search || category !== 'All' || location !== 'All' || dateFilter) && (
          <div className="flex items-center justify-between pt-2 border-t border-stone-100 text-xs">
            <span className="text-slate-600 tabular-nums">
              {filtered.length} events
            </span>
            <button
              type="button"
              onClick={clearFilters}
              className="text-[#D95F02] font-semibold hover:underline cursor-pointer"
            >
              {t.common.resetFilters}
            </button>
          </div>
        )}
      </div>

      {/* Main View */}
      {viewMode === 'list' ? (
        events.filter((e) => e.published).length === 0 ? (
          <div className="bg-white border border-stone-200 rounded-xl p-12 text-center space-y-2">
            <p className="text-base font-semibold text-[#0B1F3A]">
              {t.schedulePage.noEventsPublishedTitle}
            </p>
            <p className="text-sm text-slate-600 max-w-xl mx-auto">
              {t.schedulePage.noEventsPublishedBody}
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-stone-200 rounded-xl p-12 text-center space-y-3">
            <p className="text-base font-semibold text-[#0B1F3A]">
              {t.schedulePage.emptyTitle}
            </p>
            <p className="text-sm text-slate-600">
              {t.schedulePage.emptyBody}
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="px-4 py-2 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg cursor-pointer"
            >
              {t.common.resetFilters}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((ev) => (
              <article
                key={ev.id}
                className="bg-white border border-stone-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div className="space-y-2 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-[#D95F02]">
                      {ev.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-[#0B1F3A]">
                      {ev.date}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {ev.startTime}
                      {ev.endTime ? ` – ${ev.endTime}` : ''}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{ev.verificationStatus}</span>
                  </div>

                  <h2 className="font-display text-2xl font-semibold text-[#0B1F3A]">
                    {ev.title}
                  </h2>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    {ev.description}
                  </p>

                  <p className="text-xs text-slate-500 flex items-center gap-1.5 pt-1">
                    <MapPin className="w-3.5 h-3.5 text-[#0B1F3A]" aria-hidden="true" />
                    <span>{ev.location}</span>
                  </p>
                </div>

                <div className="shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectEvent(ev)}
                    className="px-4 py-2.5 border border-stone-300 hover:border-[#0B1F3A] text-[#0B1F3A] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {t.schedulePage.viewDetails}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )
      ) : (
        <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-2xl font-semibold text-[#0B1F3A]">
              {activeMonth.label}
            </h2>
            <div className="flex items-center gap-2">
              {MONTHS.map((m, i) => (
                <button
                  key={m.label}
                  type="button"
                  onClick={() => setCalendarMonthIdx(i)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                    calendarMonthIdx === i
                      ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                      : 'bg-white text-slate-700 border-stone-200 hover:border-stone-400'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-slate-500 pb-2 border-b border-stone-200">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {calendarDays.map((dayNum, idx) => {
              if (!dayNum) {
                return <div key={`empty-${idx}`} className="min-h-[84px] bg-stone-50/50 rounded-lg" />;
              }
              const iso = `${activeMonth.year}-${String(activeMonth.monthIndex + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
              const dayEvents = eventsByDate.get(iso) ?? [];
              return (
                <div
                  key={iso}
                  className={`min-h-[84px] p-2 rounded-lg border text-left transition-colors ${
                    dayEvents.length > 0
                      ? 'bg-[#FAF9F6] border-[#D95F02]/50'
                      : 'bg-white border-stone-200'
                  }`}
                >
                  <div className="font-mono text-xs font-semibold text-[#0B1F3A] tabular-nums mb-1">
                    {dayNum}
                  </div>
                  <div className="space-y-1">
                    {dayEvents.map((ev) => (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => onSelectEvent(ev)}
                        className="w-full text-left text-[11px] leading-tight font-medium text-[#D95F02] hover:underline truncate block cursor-pointer"
                      >
                        {ev.title}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Event Detail Modal */}
      {selectedEvent && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-detail-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              onSelectEvent(null);
            }
          }}
        >
          <div className="bg-white border border-stone-200 rounded-xl max-w-xl w-full p-7 space-y-5 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#D95F02] mb-1">
                  {selectedEvent.category} · {selectedEvent.verificationStatus}
                </p>
                <h2
                  id="event-detail-title"
                  className="font-display text-3xl font-semibold text-[#0B1F3A]"
                >
                  {selectedEvent.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onSelectEvent(null)}
                aria-label="Close event detail dialog"
                className="p-2 rounded-lg text-slate-500 hover:bg-stone-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-stone-200 text-sm">
              <div className="flex items-center gap-2 text-slate-700">
                <CalendarIcon className="w-4 h-4 text-[#D95F02]" aria-hidden="true" />
                <span className="font-mono tabular-nums">{selectedEvent.date}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <Clock className="w-4 h-4 text-[#D95F02]" aria-hidden="true" />
                <span className="font-mono tabular-nums">
                  {selectedEvent.startTime}
                  {selectedEvent.endTime ? ` – ${selectedEvent.endTime}` : ''}
                </span>
              </div>
              <div className="sm:col-span-2 flex items-center gap-2 text-slate-700">
                <MapPin className="w-4 h-4 text-[#D95F02]" aria-hidden="true" />
                <span>{selectedEvent.location}</span>
              </div>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">
              {selectedEvent.description}
            </p>

            <div className="bg-[#FAF9F6] border border-stone-200 rounded-lg p-3.5 text-xs text-slate-600">
              Disclaimer: Schedule details marked as Awaiting Official Confirmation or
              Tentative Draft are subject to official Nashik Simhastha Kumbh Mela
              Authority notification.
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => onSelectEvent(null)}
                className="px-5 py-2.5 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                {t.schedulePage.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
