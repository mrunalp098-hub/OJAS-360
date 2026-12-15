import {
  ArrowRight,
  BedDouble,
  BookOpen,
  Calendar,
  Clock,
  Globe2,
  HeartHandshake,
  Landmark,
  MapPin,
  MessageSquareText,
  PhoneCall,
  QrCode,
  TrainFront,
  Users,
  Waves,
} from 'lucide-react';
import { EMERGENCY_HELPLINES, KUMBH_DIRECTORY_PLACES } from '../data/kumbhDirectoryData';
import type { TranslationBundle } from '../data/translations';
import type { MapCategory, NavRoute } from '../types/kumbh';

interface ServicesPageProps {
  t: TranslationBundle;
  onNavigate: (route: NavRoute) => void;
  onOpenMapCategory: (cat: MapCategory, focusPlaceId?: string) => void;
  onOpenBookingsPreset: (sector?: string) => void;
  onOpenAiGuide: () => void;
}

export function ServicesPage({
  t,
  onNavigate,
  onOpenMapCategory,
  onOpenBookingsPreset,
  onOpenAiGuide,
}: ServicesPageProps) {
  const sp = t.superApp.servicesPage;
  const sh = t.superApp.superHome;

  const zoneCards: {
    category: Exclude<MapCategory, 'all'>;
    title: string;
    icon: typeof Waves;
    items: typeof KUMBH_DIRECTORY_PLACES;
  }[] = [
    {
      category: 'ghat',
      title: sh.catGhats,
      icon: Waves,
      items: KUMBH_DIRECTORY_PLACES.filter((p) => p.category === 'ghat'),
    },
    {
      category: 'temple',
      title: sh.catTemples,
      icon: Landmark,
      items: KUMBH_DIRECTORY_PLACES.filter((p) => p.category === 'temple'),
    },
    {
      category: 'accommodation',
      title: sh.catStay,
      icon: BedDouble,
      items: KUMBH_DIRECTORY_PLACES.filter((p) => p.category === 'accommodation'),
    },
    {
      category: 'transport',
      title: sh.catTransport,
      icon: TrainFront,
      items: KUMBH_DIRECTORY_PLACES.filter((p) => p.category === 'transport'),
    },
  ];

  const portalModules: {
    route: NavRoute;
    title: string;
    desc: string;
    icon: typeof Calendar;
  }[] = [
    {
      route: 'schedule',
      title: t.home.services[0]?.title ?? t.nav.schedule,
      desc: t.home.services[0]?.desc ?? '',
      icon: Calendar,
    },
    {
      route: 'important-dates',
      title: t.home.services[1]?.title ?? t.nav.importantDates,
      desc: t.home.services[1]?.desc ?? '',
      icon: Clock,
    },
    {
      route: 'volunteer',
      title: t.home.services[2]?.title ?? t.nav.volunteer,
      desc: t.home.services[2]?.desc ?? '',
      icon: Users,
    },
    {
      route: 'international-visitors',
      title: t.home.services[3]?.title ?? t.nav.internationalVisitors,
      desc: t.home.services[3]?.desc ?? '',
      icon: Globe2,
    },
    {
      route: 'handholding',
      title: t.home.services[4]?.title ?? t.nav.handholding,
      desc: t.home.services[4]?.desc ?? '',
      icon: HeartHandshake,
    },
    {
      route: 'experience-centre',
      title: t.home.services[5]?.title ?? t.nav.experienceCentre,
      desc: t.home.services[5]?.desc ?? '',
      icon: Landmark,
    },
    {
      route: 'about-kumbh',
      title: t.nav.aboutKumbh,
      desc: t.aboutPage.subtitle,
      icon: BookOpen,
    },
  ];

  return (
    <div className="max-w-[1280px] mx-auto px-3.5 sm:px-6 py-6 sm:py-10 space-y-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#D95F02]">
            {sh.heroEyebrow}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0D2C3A]">
            {sp.title}
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">{sp.subtitle}</p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => onOpenBookingsPreset('Ramkund Ghat')}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#D95F02] hover:bg-[#C25200] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <QrCode className="w-4 h-4" aria-hidden="true" />
            <span>{sh.primaryBtn}</span>
          </button>
          <button
            type="button"
            onClick={onOpenAiGuide}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0D2C3A] hover:bg-[#133D4F] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <MessageSquareText className="w-4 h-4 text-[#F4A261]" aria-hidden="true" />
            <span>{sh.aiCardBtn}</span>
          </button>
        </div>
      </div>

      {/* 1. Organized Ghats, Temples, Accommodation, Transport */}
      <section className="space-y-5">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0D2C3A]">
          {sp.zonesHeading}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {zoneCards.map((group) => {
            const Icon = group.icon;
            return (
              <div
                key={group.category}
                className="bg-white border border-stone-200 rounded-3xl p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="w-10 h-10 rounded-xl bg-[#FAF8F4] border border-stone-200 flex items-center justify-center text-[#D95F02]">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </span>
                      <h3 className="font-display text-2xl font-semibold text-[#0D2C3A]">
                        {group.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenMapCategory(group.category)}
                      className="text-xs font-semibold text-[#D95F02] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>{sp.viewOnMap}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="divide-y divide-stone-100">
                    {group.items.map((place) => (
                      <button
                        key={place.id}
                        type="button"
                        onClick={() => onOpenMapCategory(group.category, place.id)}
                        className="w-full py-3 text-left flex items-start justify-between gap-3 hover:bg-[#FAF8F4] px-2 -mx-2 rounded-xl transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#0B1F3A] truncate">
                            {place.name}
                          </p>
                          <p className="text-xs text-slate-600 line-clamp-1">
                            {place.advisoryNote}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0D2C3A] shrink-0 pt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-[#D95F02]" aria-hidden="true" />
                          {place.zone}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Official Emergency & Medical Helplines (Clean Static Directory) */}
      <section className="bg-[#0D2C3A] text-white rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white">
              {sp.helplinesHeading}
            </h2>
            <p className="text-xs sm:text-sm text-white/80 mt-1">{sp.helplinesSub}</p>
          </div>
          <button
            type="button"
            onClick={() => onOpenMapCategory('emergency')}
            className="self-start sm:self-auto min-h-[42px] px-4 py-2 rounded-xl bg-white/12 hover:bg-white/20 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <MapPin className="w-4 h-4 text-[#F4A261]" aria-hidden="true" />
            <span>{sp.viewOnMap}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {EMERGENCY_HELPLINES.map((help) => (
            <a
              key={help.number}
              href={`tel:${help.number}`}
              className="bg-white/10 hover:bg-white/16 border border-white/15 rounded-2xl p-4 flex flex-col justify-between gap-3 transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-2xl font-bold text-[#F4A261] tabular-nums">
                  {help.number}
                </span>
                <PhoneCall className="w-4 h-4 text-white/80" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">{help.detail}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* 3. Portal Schedules, Volunteer Seva, International Desk & Handholding */}
      <section className="space-y-5">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0D2C3A]">
          {sp.programsHeading}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {portalModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.route}
                type="button"
                onClick={() => onNavigate(mod.route)}
                className="group text-left bg-white border border-stone-200 hover:border-[#D95F02]/60 rounded-2xl p-5 flex flex-col justify-between space-y-4 transition-colors cursor-pointer"
              >
                <div className="space-y-3">
                  <span className="w-10 h-10 rounded-xl bg-[#FAF8F4] border border-stone-200 flex items-center justify-center text-[#0D2C3A] group-hover:text-[#D95F02]">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-base font-semibold text-[#0D2C3A]">
                    {mod.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
                    {mod.desc}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D95F02]">
                  {sp.openDirectory}
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
