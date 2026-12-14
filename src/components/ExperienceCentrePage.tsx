import { Camera, Clock, Compass, MapPin, Phone, Sparkles } from 'lucide-react';
import type { ExperienceCentreData, NavRoute } from '../types/kumbh';
import type { TranslationBundle } from '../data/translations';

interface ExperienceCentrePageProps {
  t: TranslationBundle;
  data: ExperienceCentreData;
  onNavigate: (route: NavRoute) => void;
}

export function ExperienceCentrePage({
  t,
  data,
  onNavigate,
}: ExperienceCentrePageProps) {
  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">
      {/* Header */}
      <div className="pb-8 border-b border-stone-200">
        <div className="space-y-3 max-w-3xl">
          <p className="text-xs font-medium text-[#D95F02]">{data.statusNote}</p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#0B1F3A]">
            {t.experienceCentrePage.title}
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            {data.overview}
          </p>
        </div>
      </div>

      {/* Visual Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-xl overflow-hidden border border-stone-200 bg-stone-100 min-h-[280px]">
          <img
            src="/src/assets/images/experience_centre_exterior_1797235529581.jpg"
            alt="Architectural preview of the Kumbh Experience Centre pavilion"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="lg:col-span-5 rounded-xl overflow-hidden border border-stone-200 bg-stone-100 min-h-[280px]">
          <img
            src="/src/assets/images/experience_centre_gallery_1797235529127.jpg"
            alt="Exhibition gallery interior with heritage river cartography panels"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Operational Info Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-2">
          <MapPin className="w-5 h-5 text-[#D95F02]" aria-hidden="true" />
          <h2 className="text-base font-semibold text-[#0B1F3A]">
            {t.experienceCentrePage.locationTitle}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {data.locationAddress}
          </p>
        </div>

        <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-2">
          <Clock className="w-5 h-5 text-[#D95F02]" aria-hidden="true" />
          <h2 className="text-base font-semibold text-[#0B1F3A]">
            {t.experienceCentrePage.hoursTitle}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {data.openingHours}
          </p>
        </div>

        <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-2">
          <Phone className="w-5 h-5 text-[#D95F02]" aria-hidden="true" />
          <h2 className="text-base font-semibold text-[#0B1F3A]">
            {t.experienceCentrePage.contactTitle}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {data.contactInfo}
          </p>
        </div>
      </div>

      {/* Exhibitions, Digital Experiences, Facilities & Guidelines */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-white border border-stone-200 rounded-xl p-7 space-y-3">
          <Compass className="w-5 h-5 text-[#0B1F3A]" aria-hidden="true" />
          <h2 className="font-display text-2xl font-semibold text-[#0B1F3A]">
            {t.experienceCentrePage.exhibitionsTitle}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {data.exhibitionsSummary}
          </p>
          <p className="text-xs text-[#B4842B]">
            {t.common.awaitingConfirmation}
          </p>
        </section>

        <section className="bg-white border border-stone-200 rounded-xl p-7 space-y-3">
          <Sparkles className="w-5 h-5 text-[#0B1F3A]" aria-hidden="true" />
          <h2 className="font-display text-2xl font-semibold text-[#0B1F3A]">
            {t.experienceCentrePage.facilitiesTitle}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {data.facilitiesSummary}
          </p>
          <p className="text-xs text-[#B4842B]">
            {t.common.awaitingConfirmation}
          </p>
        </section>

        <section className="bg-white border border-stone-200 rounded-xl p-7 space-y-3">
          <Camera className="w-5 h-5 text-[#0B1F3A]" aria-hidden="true" />
          <h2 className="font-display text-2xl font-semibold text-[#0B1F3A]">
            {t.experienceCentrePage.guidelinesTitle}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {data.guidelinesSummary}
          </p>
        </section>

        {/* Location Map Placeholder */}
        <section className="bg-[#FAF9F6] border border-stone-200 rounded-xl p-7 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#D95F02]">
              Location Map Placeholder
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#0B1F3A]">
              Exact Precinct Coordinates Pending
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Verified GPS coordinates, shuttle stop markers, and accessibility
              entrances will appear here once the Nashik administration notifies
              the official pavilion site.
            </p>
          </div>
          <div>
            <button
              type="button"
              onClick={() => onNavigate('handholding')}
              className="px-4 py-2 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg cursor-pointer"
            >
              {t.experienceCentrePage.transitButton}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
