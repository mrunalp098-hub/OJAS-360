import {
  ArrowRight,
  Calendar,
  Compass,
  Globe2,
  HeartHandshake,
  Landmark,
  Megaphone,
  Clock,
  MapPin,
  Users,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import type {
  AnnouncementItem,
  ExperienceCentreData,
  ImportantDateItem,
  KumbhEvent,
  NavRoute,
} from '../types/kumbh';
import type { TranslationBundle } from '../data/translations';
import { getCountdownParts } from '../utils/platformLogic';
import { EmergencyQuickWidget } from './EmergencyQuickWidget';

interface HomePageProps {
  t: TranslationBundle;
  user: User | null;
  events: KumbhEvent[];
  importantDates: ImportantDateItem[];
  announcements: AnnouncementItem[];
  experienceCentre: ExperienceCentreData;
  onNavigate: (route: NavRoute) => void;
  onSelectEvent: (ev: KumbhEvent) => void;
}

export function HomePage({
  t,
  user,
  events,
  importantDates,
  announcements,
  experienceCentre,
  onNavigate,
  onSelectEvent,
}: HomePageProps) {
  const publishedEvents = events.filter((e) => e.published);

  const countdownTargetIso = useMemo(() => {
    const nowMs = Date.now();
    const candidates: number[] = [];

    for (const d of importantDates) {
      if (d.isoDate) {
        const ms = new Date(`${d.isoDate}T05:30:00+05:30`).getTime();
        if (!Number.isNaN(ms) && ms > nowMs) {
          candidates.push(ms);
        }
      }
    }
    for (const ev of publishedEvents) {
      if (ev.date) {
        const timePart = /^\d{2}:\d{2}$/.test(ev.startTime) ? ev.startTime : '05:30';
        const ms = new Date(`${ev.date}T${timePart}:00+05:30`).getTime();
        if (!Number.isNaN(ms) && ms > nowMs) {
          candidates.push(ms);
        }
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

  const todayIso = new Date().toISOString().slice(0, 10);
  const todaysEvents = publishedEvents
    .filter((e) => e.date === todayIso)
    .slice(0, 3);
  const displayToday = todaysEvents;
  const upcomingEvents = publishedEvents.slice(0, 4);
  const publishedAnnouncements = announcements.filter((a) => a.published).slice(0, 3);
  const featuredDates = importantDates.slice(0, 4);

  const serviceRoutes: { route: NavRoute; icon: typeof Calendar }[] = [
    { route: 'schedule', icon: Calendar },
    { route: 'important-dates', icon: Clock },
    { route: 'volunteer', icon: Users },
    { route: 'international-visitors', icon: Globe2 },
    { route: 'handholding', icon: HeartHandshake },
    { route: 'experience-centre', icon: Landmark },
  ];

  const services = serviceRoutes.map((item, idx) => ({
    route: item.route,
    icon: item.icon,
    title: t.home.services[idx]?.title ?? '',
    desc: t.home.services[idx]?.desc ?? '',
  }));

  return (
    <div className="space-y-16 sm:space-y-20">
      {/* 1. Hero Section — Godavari Ghat Focal Carrier */}
      <section className="relative overflow-hidden bg-[#0B1F3A] text-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="space-y-2">
                <p className="font-display text-3xl sm:text-4xl font-bold tracking-tight leading-none text-white">
                  {t.brandTitle.replace(' 360', '')}
                  {t.brandTitle.includes('360') && (
                    <span className="text-[#F4A261] ml-1.5">360</span>
                  )}
                </p>
                <p className="text-xs font-medium tracking-wide text-[#F4A261]">
                  {t.hero.kicker}
                </p>
              </div>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-semibold leading-[1.08] tracking-tight text-white">
                {t.hero.headline}
              </h1>
              <p className="text-base text-white/80 leading-relaxed max-w-xl">
                {t.hero.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('schedule')}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#D95F02] hover:bg-[#C25200] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{t.hero.primaryCta}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('handholding')}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 text-white border border-white/20 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Compass className="w-4 h-4" aria-hidden="true" />
                  <span>{t.hero.secondaryCta}</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-72 sm:h-96 lg:h-full min-h-[340px] rounded-xl overflow-hidden border border-white/15 bg-gradient-to-br from-[#132F54] to-[#0B1F3A]">
                <img
                  src="/src/assets/images/hero_godavari_ghat_1797235529434.jpg"
                  alt="Sunrise over Ramkund and the ancient stone ghats of the Godavari River in Nashik"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A]/85 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between gap-4 text-xs text-white/90">
                  <span>Ramkund · Godavari Ghat, Nashik</span>
                  <span className="text-white/70">Simhastha Parva 2027</span>
                </div>
              </div>
            </div>
          </div>

          {/* Countdown Strip below Hero Split */}
          <div className="mt-10 pt-8 border-t border-white/15">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-white">
                  {t.hero.countdownLabel}
                </p>
                <p className="text-xs text-white/70 max-w-xl">
                  {countdown ? t.hero.countdownDisclaimer : t.hero.countdownPending}
                </p>
              </div>

              <div
                className="grid grid-cols-4 gap-3 sm:gap-5 shrink-0"
                aria-label="Countdown timer to Simhastha 2027"
              >
                {[
                  { value: countdown ? String(countdown.days).padStart(2, '0') : '--', label: t.hero.days },
                  { value: countdown ? String(countdown.hours).padStart(2, '0') : '--', label: t.hero.hours },
                  { value: countdown ? String(countdown.minutes).padStart(2, '0') : '--', label: t.hero.minutes },
                  { value: countdown ? String(countdown.seconds).padStart(2, '0') : '--', label: t.hero.seconds },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="bg-white/10 border border-white/15 rounded-lg px-3 sm:px-5 py-3 text-center min-w-[72px]"
                  >
                    <div className="font-mono text-xl sm:text-2xl font-semibold text-white tabular-nums">
                      {unit.value}
                    </div>
                    <div className="text-[11px] text-white/75 mt-0.5">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Quick Emergency SOS & Khoya-Paya (Lost & Found) Widget */}
      <EmergencyQuickWidget t={t} user={user} onNavigate={onNavigate} />

      {/* 3. Important Announcements & Emergency Updates */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2.5">
            <Megaphone className="w-5 h-5 text-[#D95F02]" aria-hidden="true" />
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1F3A]">
              {t.home.announcementsTitle}
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            {t.home.emergencyBanner}
          </span>
        </div>

        {publishedAnnouncements.length === 0 ? (
          <div className="bg-white border border-stone-200 rounded-xl p-6 text-sm text-slate-600">
            {t.home.noAnnouncements}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {publishedAnnouncements.map((item) => (
              <article
                key={item.id}
                className="bg-white border border-stone-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs font-medium text-slate-500 mb-2 flex items-center gap-2">
                    <span
                      className={
                        item.severity === 'Urgent'
                          ? 'text-[#B91C1C] font-semibold'
                          : item.severity === 'Advisory'
                            ? 'text-[#B45309] font-semibold'
                            : 'text-[#0B1F3A] font-semibold'
                      }
                    >
                      {item.severity}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{t.home.bulletinSource}</span>
                  </div>
                  <h3 className="text-base font-semibold text-[#0B1F3A] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.body}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* 3. Quick-Access Service Ecosystem */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#D95F02] mb-1">
              {t.home.ecosystemLabel}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B1F3A]">
              {t.home.quickServicesTitle}
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-md">
            {t.home.servicesSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {services.map((svc, idx) => {
            const Icon = svc.icon;
            return (
              <button
                key={svc.route}
                type="button"
                onClick={() => onNavigate(svc.route)}
                className="group text-left bg-white border border-stone-200 hover:border-[#D95F02]/60 rounded-xl p-6 transition-colors cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-xs text-slate-400 tabular-nums">
                      0{idx + 1}.
                    </span>
                    <Icon
                      className="w-5 h-5 text-[#0B1F3A] group-hover:text-[#D95F02] transition-colors"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="text-lg font-semibold text-[#0B1F3A] mb-2">
                    {svc.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {svc.desc}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#D95F02]">
                  {t.home.openModule}
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Today's Schedule & Upcoming Events */}
      <section className="bg-white border-y border-stone-200 py-14">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Today's Schedule */}
            <div className="lg:col-span-5 space-y-5">
              <div>
                <p className="text-xs font-medium text-[#D95F02] mb-1">
                  {t.common.officialNotice}
                </p>
                <h2 className="font-display text-3xl font-semibold text-[#0B1F3A]">
                  {t.home.todayScheduleTitle}
                </h2>
              </div>

              {displayToday.length === 0 ? (
                <div className="border border-stone-200 rounded-xl bg-[#FAF9F6] p-6 text-sm text-slate-600">
                  {t.home.noTodaySchedule}
                </div>
              ) : (
                <div className="divide-y divide-stone-200 border border-stone-200 rounded-xl bg-[#FAF9F6] overflow-hidden">
                  {displayToday.map((ev) => (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => {
                        onSelectEvent(ev);
                        onNavigate('schedule');
                      }}
                      className="w-full text-left p-5 space-y-1.5 hover:bg-stone-100/80 transition-colors cursor-pointer block"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                        <span className="font-mono tabular-nums text-[#0B1F3A] font-medium">
                          {ev.startTime}
                          {ev.endTime ? ` – ${ev.endTime}` : ''}
                        </span>
                        <span>{ev.location}</span>
                      </div>
                      <h3 className="text-base font-semibold text-[#0B1F3A]">
                        {ev.title}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-2">
                        {ev.description}
                      </p>
                    </button>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => onNavigate('schedule')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B1F3A] hover:text-[#D95F02] transition-colors cursor-pointer"
              >
                <span>{t.home.viewAllSchedule}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Upcoming Events & Key Dates */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-slate-500 mb-1">
                    {t.home.upcomingKicker}
                  </p>
                  <h2 className="font-display text-3xl font-semibold text-[#0B1F3A]">
                    {t.home.upcomingEventsTitle}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('important-dates')}
                  className="text-xs font-semibold text-[#D95F02] hover:underline whitespace-nowrap cursor-pointer"
                >
                  {t.home.viewAllDates}
                </button>
              </div>

              {upcomingEvents.length === 0 ? (
                <div className="bg-[#FAF9F6] border border-stone-200 rounded-xl p-6 text-sm text-slate-600">
                  {t.home.noUpcomingEvents}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {upcomingEvents.map((ev) => (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => {
                        onSelectEvent(ev);
                        onNavigate('schedule');
                      }}
                      className="text-left bg-[#FAF9F6] hover:bg-stone-100/80 border border-stone-200 rounded-xl p-5 transition-colors cursor-pointer"
                    >
                      <div className="text-xs text-slate-500 mb-2 flex items-center gap-1.5">
                        <span>{ev.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{ev.date}</span>
                      </div>
                      <h3 className="text-base font-semibold text-[#0B1F3A] mb-1.5">
                        {ev.title}
                      </h3>
                      <p className="text-xs text-slate-600 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#D95F02] shrink-0" aria-hidden="true" />
                        <span className="truncate">{ev.location}</span>
                      </p>
                    </button>
                  ))}
                </div>
              )}

              {/* Quick Important Dates Row */}
              <div className="pt-2 border-t border-stone-200">
                <p className="text-xs font-semibold text-slate-500 mb-3">
                  {t.home.keyMilestonesTitle}
                </p>
                {featuredDates.length === 0 ? (
                  <p className="text-xs text-slate-600 py-1">
                    {t.home.noKeyDates}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {featuredDates.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => onNavigate('important-dates')}
                        className="text-left flex items-start justify-between gap-3 py-2 px-2 rounded hover:bg-stone-50 border-b border-stone-100 text-xs cursor-pointer"
                      >
                        <span className="font-medium text-[#0B1F3A]">{d.title}</span>
                        <span className="font-mono tabular-nums text-[#D95F02] shrink-0">
                          {d.dateLabel}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Dual Action Spotlights: Volunteer Seva & International Visitor Desk */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Volunteer CTA */}
          <div className="bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col">
            <div className="h-56 bg-stone-100 overflow-hidden">
              <img
                src="/src/assets/images/volunteer_seva_program_1797235531020.jpg"
                alt="Trained civic volunteers in navy and saffron vests assisting pilgrims in Nashik"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-7 flex-1 flex flex-col justify-between space-y-5">
              <div>
                <p className="text-xs font-medium text-[#D95F02] mb-1">
                  {t.home.civicSevaLabel}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1F3A] mb-2">
                  {t.home.volunteerCtaTitle}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {t.home.volunteerCtaBody}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('volunteer')}
                  className="px-5 py-2.5 bg-[#D95F02] hover:bg-[#C25200] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  {t.home.volunteerCtaButton}
                </button>
              </div>
            </div>
          </div>

          {/* International Visitor CTA */}
          <div className="bg-[#0B1F3A] text-white rounded-xl overflow-hidden flex flex-col">
            <div className="h-56 bg-[#132F54] overflow-hidden">
              <img
                src="/src/assets/images/ghat_panchavati_heritage_1797235529442.jpg"
                alt="Historic Panchavati sandstone ghats and sacred lamps along the Godavari River"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-7 flex-1 flex flex-col justify-between space-y-5">
              <div>
                <p className="text-xs font-medium text-[#F4A261] mb-1">
                  {t.home.globalPilgrimLabel}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white mb-2">
                  {t.home.intlCtaTitle}
                </h3>
                <p className="text-sm text-white/80 leading-relaxed">
                  {t.home.intlCtaBody}
                </p>
                <p className="text-xs text-white/60 mt-3">
                  {t.home.intlLegalShort}
                </p>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onNavigate('international-visitors')}
                  className="px-5 py-2.5 bg-white text-[#0B1F3A] hover:bg-stone-100 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  {t.home.intlCtaButton}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Kumbh Experience Centre Spotlight */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="bg-white border border-stone-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-8 sm:p-10 flex flex-col justify-center space-y-5">
            <p className="text-xs font-medium text-[#B4842B]">
              {experienceCentre.statusNote}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B1F3A]">
              {t.home.centreTitle}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {experienceCentre.overview}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-stone-200 text-xs">
              <div>
                <span className="font-semibold text-[#0B1F3A] block mb-1">
                  {t.home.proposedLocation}
                </span>
                <span className="text-slate-600">
                  {experienceCentre.locationAddress}
                </span>
              </div>
              <div>
                <span className="font-semibold text-[#0B1F3A] block mb-1">
                  {t.home.openingHours}
                </span>
                <span className="text-slate-600">
                  {experienceCentre.openingHours}
                </span>
              </div>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('experience-centre')}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0B1F3A] hover:bg-[#163156] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                <span>{t.home.centreButton}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 min-h-[280px] bg-stone-100">
            <img
              src="/src/assets/images/experience_centre_exterior_1797235529581.jpg"
              alt="Architectural preview of the proposed Kumbh Experience Centre pavilion in Nashik"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
