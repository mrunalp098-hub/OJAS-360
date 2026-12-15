import {
  ArrowRight,
  BedDouble,
  Calendar,
  Compass,
  Landmark,
  MapPin,
  Megaphone,
  MessageSquareText,
  PhoneCall,
  QrCode,
  Sparkles,
  TrainFront,
  Users,
  Waves,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { KUMBH_DIRECTORY_PLACES } from '../data/kumbhDirectoryData';
import type { TranslationBundle } from '../data/translations';
import type {
  AnnouncementItem,
  ExperienceCentreData,
  ImportantDateItem,
  KumbhEvent,
  MapCategory,
  NavRoute,
} from '../types/kumbh';
import { getCountdownParts } from '../utils/platformLogic';

interface HomePageProps {
  t: TranslationBundle;
  events: KumbhEvent[];
  importantDates: ImportantDateItem[];
  announcements: AnnouncementItem[];
  experienceCentre: ExperienceCentreData;
  onNavigate: (route: NavRoute) => void;
  onOpenMapCategory: (cat: MapCategory, focusPlaceId?: string) => void;
  onOpenBookingsPreset: (sector?: string) => void;
  onOpenAiGuide: () => void;
  onSelectEvent: (ev: KumbhEvent) => void;
}

export function HomePage({
  t,
  events,
  importantDates,
  announcements,
  experienceCentre,
  onNavigate,
  onOpenMapCategory,
  onOpenBookingsPreset,
  onOpenAiGuide,
  onSelectEvent,
}: HomePageProps) {
  const s = t.superApp.superHome;
  const publishedEvents = events.filter((e) => e.published);

  const countdownTargetIso = useMemo(() => {
    const nowMs = Date.now();
    const candidates: number[] = [];

    for (const d of importantDates) {
      if (d.isoDate) {
        const ms = new Date(`${d.isoDate}T05:30:00+05:30`).getTime();
        if (!Number.isNaN(ms) && ms > nowMs) candidates.push(ms);
      }
    }
    for (const ev of publishedEvents) {
      if (ev.date) {
        const timePart = /^\d{2}:\d{2}$/.test(ev.startTime) ? ev.startTime : '05:30';
        const ms = new Date(`${ev.date}T${timePart}:00+05:30`).getTime();
        if (!Number.isNaN(ms) && ms > nowMs) candidates.push(ms);
      }
    }
    if (candidates.length === 0) return null;
    candidates.sort((a, b) => a - b);
    return new Date(candidates[0]).toISOString();
  }, [importantDates, publishedEvents]);

  const [countdown, setCountdown] = useState(() =>
    countdownTargetIso ? getCountdownParts(countdownTargetIso) : null,
  );

  useEffect(() => {
    if (!countdownTargetIso) {
      setCountdown(null);
      return;
    }
    setCountdown(getCountdownParts(countdownTargetIso));
    const timer = window.setInterval(() => {
      setCountdown(getCountdownParts(countdownTargetIso));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countdownTargetIso]);

  const featuredGhats = KUMBH_DIRECTORY_PLACES.filter((p) => p.category === 'ghat').slice(0, 4);
  const publishedAnnouncements = announcements.filter((a) => a.published).slice(0, 3);
  const upcomingEvents = publishedEvents.slice(0, 4);

  const quickCategories: {
    category: Exclude<MapCategory, 'all'>;
    label: string;
    icon: typeof Waves;
    tone: string;
  }[] = [
    { category: 'ghat', label: s.catGhats, icon: Waves, tone: 'bg-[#0D2C3A]/10 text-[#0D2C3A]' },
    { category: 'temple', label: s.catTemples, icon: Landmark, tone: 'bg-[#D95F02]/12 text-[#C25200]' },
    { category: 'accommodation', label: s.catStay, icon: BedDouble, tone: 'bg-emerald-900/10 text-emerald-900' },
    { category: 'transport', label: s.catTransport, icon: TrainFront, tone: 'bg-amber-700/12 text-amber-800' },
    { category: 'emergency', label: s.catEmergency, icon: PhoneCall, tone: 'bg-rose-800/10 text-rose-800' },
  ];

  const crowdLabel = (level: 'Low' | 'Moderate' | 'High') => {
    if (level === 'Low') return s.crowdLow;
    if (level === 'Moderate') return s.crowdModerate;
    return s.crowdHigh;
  };

  const crowdIndicatorClass = (level: 'Low' | 'Moderate' | 'High') => {
    if (level === 'Low') return 'bg-emerald-600';
    if (level === 'Moderate') return 'bg-amber-500';
    return 'bg-[#D95F02]';
  };

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* 1. Nusuk-Inspired Welcoming Kumbh Hero */}
      <section className="max-w-[1280px] mx-auto px-3.5 sm:px-6 pt-4 sm:pt-6">
        <div className="relative overflow-hidden rounded-3xl bg-[#0D2C3A] text-white border border-[#0D2C3A]/20 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <p className="text-xs font-semibold tracking-wide text-[#F4A261]">
                  {s.heroEyebrow}
                </p>
                <h1 className="font-display text-3xl sm:text-5xl lg:text-[52px] font-semibold leading-[1.08] tracking-tight text-white">
                  {s.heroTitle}
                </h1>
                <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-2xl">
                  {s.heroBody}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenBookingsPreset('Ramkund Ghat')}
                  className="min-h-[46px] px-5 sm:px-6 py-2.5 bg-[#D95F02] hover:bg-[#C25200] text-white text-sm font-semibold rounded-2xl inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <QrCode className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{s.primaryBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenMapCategory('all')}
                  className="min-h-[46px] px-5 sm:px-6 py-2.5 bg-white/12 hover:bg-white/20 text-white border border-white/20 text-sm font-semibold rounded-2xl inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Compass className="w-4 h-4 shrink-0 text-[#F4A261]" aria-hidden="true" />
                  <span>{s.secondaryBtn}</span>
                </button>
              </div>

              {/* Compact Simhastha Countdown Strip */}
              <div className="pt-5 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-white">
                    {t.hero.countdownLabel}
                  </p>
                  <p className="text-[11px] text-white/70">
                    {countdown ? t.hero.countdownDisclaimer : t.hero.countdownPending}
                  </p>
                </div>
                <div className="grid grid-cols-4 gap-2 shrink-0">
                  {[
                    { value: countdown ? String(countdown.days).padStart(2, '0') : '--', label: t.hero.days },
                    { value: countdown ? String(countdown.hours).padStart(2, '0') : '--', label: t.hero.hours },
                    { value: countdown ? String(countdown.minutes).padStart(2, '0') : '--', label: t.hero.minutes },
                    { value: countdown ? String(countdown.seconds).padStart(2, '0') : '--', label: t.hero.seconds },
                  ].map((unit) => (
                    <div
                      key={unit.label}
                      className="bg-white/10 border border-white/15 rounded-xl px-2.5 py-2 text-center min-w-[58px]"
                    >
                      <div className="font-mono text-base sm:text-lg font-semibold text-white tabular-nums">
                        {unit.value}
                      </div>
                      <div className="text-[10px] text-white/75">{unit.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 relative min-h-[240px] sm:min-h-[300px] bg-gradient-to-br from-[#133D4F] to-[#0B1F3A]">
              <img
                src="/src/assets/images/hero_godavari_ghat_1797235529434.jpg"
                alt="Sunrise over Ramkund and the stone ghats of the sacred Godavari River in Nashik"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D2C3A]/85 via-[#0D2C3A]/15 to-transparent" />
              <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between gap-3 text-xs text-white/90">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-[#F4A261]" aria-hidden="true" />
                  Ramkund · Godavari Ghat
                </span>
                <span className="text-white/75">Nashik · 2027</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Quick Explore Categories (Ghats, Temples, Stay, Transport, Emergency) */}
      <section className="max-w-[1280px] mx-auto px-3.5 sm:px-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0D2C3A]">
              {s.categoriesTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              {s.categoriesSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('services')}
            className="self-start sm:self-auto text-xs font-semibold text-[#D95F02] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <span>{t.superApp.servicesPage.openDirectory}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {quickCategories.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.category}
                type="button"
                onClick={() => onOpenMapCategory(cat.category)}
                className="group min-h-[104px] bg-white hover:bg-stone-50/70 border border-stone-200 hover:border-[#D95F02]/50 rounded-2xl p-4 text-left flex flex-col justify-between transition-colors cursor-pointer"
              >
                <span
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${cat.tone}`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#0B1F3A] group-hover:text-[#D95F02] transition-colors">
                    {cat.label}
                  </span>
                  <ArrowRight
                    className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#D95F02] shrink-0"
                    aria-hidden="true"
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Live Ghat & Corridor Crowd Advisory Strip */}
      <section className="max-w-[1280px] mx-auto px-3.5 sm:px-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0D2C3A]">
              {s.crowdTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              {s.crowdNote}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenMapCategory('ghat')}
            className="self-start sm:self-auto text-xs font-semibold text-[#0D2C3A] hover:text-[#D95F02] inline-flex items-center gap-1 cursor-pointer"
          >
            <span>{t.superApp.servicesPage.viewOnMap}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {featuredGhats.map((ghat) => (
            <button
              key={ghat.id}
              type="button"
              onClick={() => onOpenMapCategory('ghat', ghat.id)}
              className="text-left bg-white border border-stone-200 hover:border-[#D95F02]/50 rounded-2xl p-5 flex flex-col justify-between space-y-4 transition-colors cursor-pointer"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-500 font-medium">{ghat.zone}</span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#0D2C3A]">
                    <span
                      className={`w-2 h-2 rounded-full ${crowdIndicatorClass(ghat.crowdLevel)}`}
                      aria-hidden="true"
                    />
                    {crowdLabel(ghat.crowdLevel)}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-[#0B1F3A]">
                  {ghat.name}
                </h3>
                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {ghat.advisoryNote}
                </p>
              </div>
              <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-slate-600">
                <span className="font-mono tabular-nums">~{ghat.crowdWaitMins} min wait</span>
                <span className="font-semibold text-[#D95F02]">
                  {t.superApp.mapPage.accessibleTag}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. First-Time Pilgrim 3-Step Journey + Ask AI Guide Card */}
      <section className="max-w-[1280px] mx-auto px-3.5 sm:px-6">
        <div className="bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#D95F02] mb-1">
                {s.heroEyebrow}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0D2C3A]">
                {s.firstTimeTitle}
              </h2>
              <p className="text-sm text-slate-600 mt-1">{s.firstTimeSubtitle}</p>
            </div>
            <button
              type="button"
              onClick={onOpenAiGuide}
              className="self-start lg:self-auto min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#0D2C3A] hover:bg-[#133D4F] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer shrink-0"
            >
              <MessageSquareText className="w-4 h-4 text-[#F4A261]" aria-hidden="true" />
              <span>{s.aiCardBtn}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => onNavigate('bookings')}
              className="text-left bg-[#FAF8F4] hover:bg-stone-100/80 border border-stone-200 rounded-2xl p-5 space-y-2 transition-colors cursor-pointer"
            >
              <QrCode className="w-5 h-5 text-[#D95F02]" aria-hidden="true" />
              <h3 className="text-base font-semibold text-[#0D2C3A]">{s.step1Title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {s.step1Body}
              </p>
            </button>

            <button
              type="button"
              onClick={() => onOpenMapCategory('all')}
              className="text-left bg-[#FAF8F4] hover:bg-stone-100/80 border border-stone-200 rounded-2xl p-5 space-y-2 transition-colors cursor-pointer"
            >
              <Compass className="w-5 h-5 text-[#D95F02]" aria-hidden="true" />
              <h3 className="text-base font-semibold text-[#0D2C3A]">{s.step2Title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {s.step2Body}
              </p>
            </button>

            <button
              type="button"
              onClick={onOpenAiGuide}
              className="text-left bg-[#FAF8F4] hover:bg-stone-100/80 border border-stone-200 rounded-2xl p-5 space-y-2 transition-colors cursor-pointer"
            >
              <Sparkles className="w-5 h-5 text-[#D95F02]" aria-hidden="true" />
              <h3 className="text-base font-semibold text-[#0D2C3A]">{s.step3Title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {s.step3Body}
              </p>
            </button>
          </div>
        </div>
      </section>

      {/* 5. Official Bulletins & Live Schedule Snapshot */}
      <section className="max-w-[1280px] mx-auto px-3.5 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-stone-200 rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-[#D95F02]" aria-hidden="true" />
              <h2 className="font-display text-2xl font-semibold text-[#0D2C3A]">
                {t.home.announcementsTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('important-dates')}
              className="text-xs font-semibold text-[#D95F02] hover:underline cursor-pointer"
            >
              {t.home.viewAllDates}
            </button>
          </div>

          {publishedAnnouncements.length === 0 ? (
            <p className="text-sm text-slate-600 py-4">
              {t.home.noAnnouncements}
            </p>
          ) : (
            <div className="space-y-3">
              {publishedAnnouncements.map((item) => (
                <article
                  key={item.id}
                  className="bg-[#FAF8F4] border border-stone-200/80 rounded-2xl p-4 space-y-1"
                >
                  <div className="text-xs font-semibold text-[#D95F02]">
                    {item.severity} · {t.home.bulletinSource}
                  </div>
                  <h3 className="text-sm font-semibold text-[#0D2C3A]">{item.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.body}</p>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 bg-white border border-stone-200 rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#D95F02]" aria-hidden="true" />
              <h2 className="font-display text-2xl font-semibold text-[#0D2C3A]">
                {t.home.upcomingEventsTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('schedule')}
              className="text-xs font-semibold text-[#D95F02] hover:underline cursor-pointer"
            >
              {t.home.viewAllSchedule}
            </button>
          </div>

          {upcomingEvents.length === 0 ? (
            <p className="text-sm text-slate-600 py-4">{t.home.noUpcomingEvents}</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {upcomingEvents.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => {
                    onSelectEvent(ev);
                    onNavigate('schedule');
                  }}
                  className="text-left bg-[#FAF8F4] hover:bg-stone-100/80 border border-stone-200 rounded-2xl p-4 space-y-1.5 transition-colors cursor-pointer"
                >
                  <p className="text-[11px] font-mono text-slate-500">{ev.date}</p>
                  <h3 className="text-sm font-semibold text-[#0D2C3A] line-clamp-1">
                    {ev.title}
                  </h3>
                  <p className="text-xs text-slate-600 flex items-center gap-1 truncate">
                    <MapPin className="w-3.5 h-3.5 text-[#D95F02] shrink-0" aria-hidden="true" />
                    <span>{ev.location}</span>
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. Volunteer Seva & Experience Centre Showcase */}
      <section className="max-w-[1280px] mx-auto px-3.5 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-stone-200 rounded-3xl overflow-hidden flex flex-col">
          <div className="h-48 bg-stone-100 overflow-hidden">
            <img
              src="/src/assets/images/ghat_panchavati_heritage_1797235529442.jpg"
              alt="Historic Panchavati sandstone ghats and sacred lamps along the Godavari River"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#D95F02]">
                {t.home.civicSevaLabel}
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#0D2C3A]">
                {t.home.volunteerCtaTitle}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t.home.volunteerCtaBody}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('volunteer')}
                className="min-h-[44px] px-5 py-2 bg-[#0D2C3A] hover:bg-[#133D4F] text-white text-sm font-semibold rounded-xl inline-flex items-center gap-2 cursor-pointer"
              >
                <Users className="w-4 h-4 text-[#F4A261]" aria-hidden="true" />
                <span>{t.home.volunteerCtaButton}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('international-visitors')}
                className="min-h-[44px] px-4 py-2 border border-stone-200 hover:bg-stone-50 text-[#0D2C3A] text-sm font-semibold rounded-xl cursor-pointer"
              >
                {t.nav.internationalVisitors}
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white border border-stone-200 rounded-3xl overflow-hidden flex flex-col">
          <div className="h-48 bg-stone-100 overflow-hidden">
            <img
              src="/src/assets/images/experience_centre_exterior_1797235529581.jpg"
              alt="Architectural preview of the Kumbh Experience Centre pavilion in Nashik"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#B68328]">
                {experienceCentre.statusNote}
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#0D2C3A]">
                {t.home.centreTitle}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                {experienceCentre.overview}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('experience-centre')}
                className="min-h-[44px] px-5 py-2 bg-[#D95F02] hover:bg-[#C25200] text-white text-sm font-semibold rounded-xl inline-flex items-center gap-2 cursor-pointer"
              >
                <span>{t.home.centreButton}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onOpenBookingsPreset('Kumbh Experience Centre')}
                className="min-h-[44px] px-4 py-2 border border-stone-200 hover:bg-stone-50 text-[#0D2C3A] text-sm font-semibold rounded-xl cursor-pointer"
              >
                {s.primaryBtn}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
