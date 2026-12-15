import {
  Accessibility,
  ArrowRight,
  Bus,
  Compass,
  MapPin,
  Navigation,
  QrCode,
  Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { KUMBH_DIRECTORY_PLACES } from '../data/kumbhDirectoryData';
import type { TranslationBundle } from '../data/translations';
import type { KumbhPlaceNode, MapCategory } from '../types/kumbh';
import { computeSmartRoute, filterPlacesByCategoryAndQuery } from '../utils/mapNavigation';

interface MapPageProps {
  t: TranslationBundle;
  initialCategory?: MapCategory;
  initialFocusId?: string;
  onBookPassAtZone: (sectorLocation: string) => void;
}

const CATEGORY_COLORS: Record<Exclude<MapCategory, 'all'>, string> = {
  ghat: '#0D2C3A',
  temple: '#D95F02',
  accommodation: '#15803D',
  transport: '#B45309',
  emergency: '#B91C1C',
};

const ANCHOR_LABEL_IDS = new Set([
  'ramkund',
  'tapovan',
  'kushavarta-kund',
  'kalaram-mandir',
  'muktidham',
  'nashik-road-station',
  'nashik-airport',
  'pathardi-hub',
  'adgaon-hub',
  'mtdc-nashik',
  'trimbak-bhakta-niwas',
]);

const SHORT_LABELS: Record<string, string> = {
  ramkund: 'Ramkund Ghat',
  'panchavati-ghat': 'Panchavati Ghat',
  'ahilyabai-ghat': 'Ahilyabai Ghat',
  tapovan: 'Tapovan Ghat',
  'kushavarta-kund': 'Kushavarta Kund',
  'kalaram-mandir': 'Kalaram Mandir',
  'trimbakeshwar-temple': 'Trimbakeshwar Temple',
  'sita-gufa': 'Sita Gufa',
  'kapaleshwar-mahadev': 'Kapaleshwar',
  muktidham: 'Muktidham Temple',
  'panchavati-stay': 'Panchavati Niwas',
  'mtdc-nashik': 'MTDC Heritage Stay',
  'trimbak-bhakta-niwas': 'Trimbak Bhakta Niwas',
  'nashik-road-station': 'Nashik Road Stn',
  'nashik-airport': 'Nashik Airport (Ozar)',
  'adgaon-hub': 'Adgaon Shuttle Hub',
  'pathardi-hub': 'Pathardi Samruddhi Hub',
  'trimbak-shuttle': 'Trimbak Shuttle Hub',
  'civil-hospital': 'District Civil Hospital',
  'ramkund-medical': 'Ramkund Medical Post',
  'trimbak-hospital': 'Trimbak Medical Post',
  'lost-found-panchavati': 'Panchavati Helpdesk',
};

export function MapPage({
  t,
  initialCategory = 'all',
  initialFocusId,
  onBookPassAtZone,
}: MapPageProps) {
  const m = t.superApp.mapPage;
  const s = t.superApp.superHome;

  const [category, setCategory] = useState<MapCategory>(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlaceId, setSelectedPlaceId] = useState<string>(
    initialFocusId || 'ramkund',
  );
  const [originId, setOriginId] = useState<string>('nashik-road-station');
  const [destId, setDestId] = useState<string>(initialFocusId || 'ramkund');

  const filteredPlaces = useMemo(
    () => filterPlacesByCategoryAndQuery(KUMBH_DIRECTORY_PLACES, category, searchQuery),
    [category, searchQuery],
  );

  const selectedPlace: KumbhPlaceNode = useMemo(
    () =>
      KUMBH_DIRECTORY_PLACES.find((p) => p.id === selectedPlaceId) ??
      KUMBH_DIRECTORY_PLACES[0],
    [selectedPlaceId],
  );

  const originNode = useMemo(
    () =>
      KUMBH_DIRECTORY_PLACES.find((p) => p.id === originId) ??
      KUMBH_DIRECTORY_PLACES[0],
    [originId],
  );

  const destNode = useMemo(
    () =>
      KUMBH_DIRECTORY_PLACES.find((p) => p.id === destId) ??
      KUMBH_DIRECTORY_PLACES[0],
    [destId],
  );

  const routePlan = useMemo(
    () => computeSmartRoute(originNode, destNode),
    [originNode, destNode],
  );

  const filters: { key: MapCategory; label: string }[] = [
    { key: 'all', label: m.allFilter },
    { key: 'ghat', label: m.ghatsFilter },
    { key: 'temple', label: m.templesFilter },
    { key: 'accommodation', label: m.stayFilter },
    { key: 'transport', label: m.transportFilter },
    { key: 'emergency', label: m.emergencyFilter },
  ];

  const crowdText = (level: KumbhPlaceNode['crowdLevel']) =>
    level === 'Low' ? s.crowdLow : level === 'Moderate' ? s.crowdModerate : s.crowdHigh;

  const crowdDot = (level: KumbhPlaceNode['crowdLevel']) =>
    level === 'Low'
      ? 'bg-emerald-600'
      : level === 'Moderate'
        ? 'bg-amber-500'
        : 'bg-[#D95F02]';

  const handleSelectPin = (place: KumbhPlaceNode) => {
    setSelectedPlaceId(place.id);
    setDestId(place.id);
  };

  return (
    <div className="max-w-[1280px] mx-auto px-3.5 sm:px-6 py-6 sm:py-10 space-y-6">
      {/* Header & Search */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#D95F02]">
            <Compass className="w-4 h-4" aria-hidden="true" />
            <span>Nashik Core · Panchavati · Trimbakeshwar</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0D2C3A]">
            {m.title}
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">{m.subtitle}</p>
        </div>

        <div className="relative w-full lg:w-80">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={m.searchPlaceholder}
            aria-label={m.searchPlaceholder}
            className="w-full min-h-[44px] pl-10 pr-4 bg-white border border-stone-200 rounded-2xl text-sm text-[#0B1F3A] focus:outline-none focus:border-[#0D2C3A]"
          />
        </div>
      </div>

      {/* Category Filter Row */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {filters.map((f) => {
          const isActive = category === f.key;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => setCategory(f.key)}
              className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#0D2C3A] text-white'
                  : 'bg-white text-slate-700 border border-stone-200 hover:border-[#D95F02]'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Main Map + Inspector Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Spatial SVG Map */}
        <div className="lg:col-span-8 bg-white border border-stone-200 rounded-3xl overflow-hidden shadow-2xs">
          <div className="px-4 py-3 bg-[#FAF8F4] border-b border-stone-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>{m.crowdAdvisoryBanner}</span>
            <span className="font-mono font-semibold text-[#0D2C3A]">
              {filteredPlaces.length} POIs
            </span>
          </div>

          <div className="relative bg-[#F5F2EB] aspect-[16/10] w-full overflow-hidden">
            <svg
              viewBox="0 0 1000 600"
              role="img"
              aria-label="Interactive Nashik and Trimbakeshwar Kumbh Mela corridor map"
              className="w-full h-full select-none"
            >
              {/* Soft Topographic Ground & Hills */}
              <rect x="0" y="0" width="1000" height="600" fill="#F5F2EB" />
              <ellipse cx="145" cy="360" rx="120" ry="155" fill="#EBE6DA" />
              <ellipse cx="600" cy="300" rx="215" ry="165" fill="#EFECE2" />

              {/* Highway / Shuttle Ring Corridors */}
              <path
                d="M 195 350 Q 340 330 455 345 T 735 265 L 895 125"
                fill="none"
                stroke="#D6D0C4"
                strokeWidth="6"
                strokeDasharray="10 6"
              />
              <path
                d="M 425 515 Q 640 480 875 525"
                fill="none"
                stroke="#D6D0C4"
                strokeWidth="6"
                strokeDasharray="10 6"
              />
              <path
                d="M 425 515 Q 485 430 560 335"
                fill="none"
                stroke="#E2DDD2"
                strokeWidth="4"
              />

              {/* Sacred Godavari River Flowing East */}
              <path
                d="M 85 385 Q 240 420 400 375 T 575 315 T 770 250 T 970 295"
                fill="none"
                stroke="#9EC5D6"
                strokeWidth="18"
                strokeLinecap="round"
              />
              <path
                d="M 85 385 Q 240 420 400 375 T 575 315 T 770 250 T 970 295"
                fill="none"
                stroke="#5F9BB6"
                strokeWidth="3"
                strokeLinecap="round"
                opacity="0.65"
              />

              {/* Active Smart Navigation Line */}
              {originNode.id !== destNode.id && (
                <line
                  x1={originNode.x}
                  y1={originNode.y}
                  x2={destNode.x}
                  y2={destNode.y}
                  stroke="#D95F02"
                  strokeWidth="4"
                  strokeDasharray="8 6"
                />
              )}

              {/* Zone Labels */}
              <text x="80" y="265" fontSize="13" fontWeight="700" fill="#64748B">
                TRIMBAKESHWAR
              </text>
              <text x="530" y="185" fontSize="13" fontWeight="700" fill="#64748B">
                PANCHAVATI &amp; NASHIK CORE
              </text>
              <text x="720" y="575" fontSize="12" fontWeight="700" fill="#64748B">
                NASHIK ROAD RAIL CORRIDOR
              </text>

              {/* Clickable POI Pins */}
              {filteredPlaces.map((place) => {
                const isSelected = place.id === selectedPlace.id;
                const isEndpoint =
                  place.id === originNode.id || place.id === destNode.id;
                const showLabel =
                  isSelected ||
                  isEndpoint ||
                  category !== 'all' ||
                  searchQuery.trim().length > 0 ||
                  ANCHOR_LABEL_IDS.has(place.id);
                const labelBelow =
                  place.id === 'ramkund' ||
                  place.id === 'ahilyabai-ghat' ||
                  place.id === 'trimbak-shuttle' ||
                  place.id === 'lost-found-panchavati';
                const fill = CATEGORY_COLORS[place.category];
                const labelText =
                  SHORT_LABELS[place.id] ?? place.name.replace(/ \(.*\)/, '');

                return (
                  <g
                    key={place.id}
                    transform={`translate(${place.x}, ${place.y})`}
                    onClick={() => handleSelectPin(place)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`${place.name} (${place.zone})`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelectPin(place);
                      }
                    }}
                  >
                    {isSelected && (
                      <circle
                        r="21"
                        fill={fill}
                        opacity="0.18"
                        stroke={fill}
                        strokeWidth="2"
                      />
                    )}
                    <circle
                      r={isSelected ? 12 : 8.5}
                      fill={fill}
                      stroke="#FFFFFF"
                      strokeWidth="2.5"
                    />
                    {showLabel && (
                      <text
                        y={labelBelow ? (isSelected ? 27 : 22) : (isSelected ? -18 : -13)}
                        textAnchor="middle"
                        fontSize={isSelected ? '12' : '10.5'}
                        fontWeight={isSelected ? '700' : '600'}
                        fill="#0B1F3A"
                        stroke="#F5F2EB"
                        strokeWidth="3.5"
                        paintOrder="stroke"
                        className="pointer-events-none"
                      >
                        {labelText}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Map Legend Strip */}
          <div className="px-4 py-3 bg-white border-t border-stone-200 flex flex-wrap items-center gap-4 text-xs text-slate-600">
            {[
              { color: CATEGORY_COLORS.ghat, label: m.ghatsFilter },
              { color: CATEGORY_COLORS.temple, label: m.templesFilter },
              { color: CATEGORY_COLORS.accommodation, label: m.stayFilter },
              { color: CATEGORY_COLORS.transport, label: m.transportFilter },
              { color: CATEGORY_COLORS.emergency, label: m.emergencyFilter },
            ].map((leg) => (
              <span key={leg.label} className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: leg.color }}
                  aria-hidden="true"
                />
                {leg.label}
              </span>
            ))}
          </div>
        </div>

        {/* Selected Location Inspector Card */}
        <aside className="lg:col-span-4 bg-white border border-stone-200 rounded-3xl p-6 space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#D95F02] uppercase tracking-wider">
                {selectedPlace.zone}
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#0D2C3A]">
                <span
                  className={`w-2 h-2 rounded-full ${crowdDot(selectedPlace.crowdLevel)}`}
                  aria-hidden="true"
                />
                {crowdText(selectedPlace.crowdLevel)} (~{selectedPlace.crowdWaitMins}m)
              </span>
            </div>
            <h2 className="font-display text-2xl font-semibold text-[#0D2C3A] leading-tight">
              {selectedPlace.name}
            </h2>
            {selectedPlace.nativeName && (
              <p className="text-xs font-medium text-slate-500">
                {selectedPlace.nativeName}
              </p>
            )}
            <p className="text-sm text-slate-600 leading-relaxed">
              {selectedPlace.description}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            {selectedPlace.accessible && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-900 font-medium border border-emerald-200">
                <Accessibility className="w-3.5 h-3.5" aria-hidden="true" />
                {m.accessibleTag}
              </span>
            )}
            {selectedPlace.shuttleConnected && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 text-amber-900 font-medium border border-amber-200">
                <Bus className="w-3.5 h-3.5" aria-hidden="true" />
                {m.shuttleTag}
              </span>
            )}
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-[#0D2C3A] uppercase tracking-wider">
              {m.facilitiesTitle}
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {selectedPlace.facilities.map((fac) => (
                <span
                  key={fac}
                  className="px-2.5 py-1 rounded-lg bg-[#FAF8F4] border border-stone-200 text-xs text-slate-700"
                >
                  {fac}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-[#FAF8F4] border border-stone-200 rounded-2xl p-4 space-y-1">
            <h3 className="text-xs font-semibold text-[#0D2C3A]">
              {m.advisoryTitle}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {selectedPlace.advisoryNote}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onBookPassAtZone(selectedPlace.name)}
            className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#D95F02] hover:bg-[#C25200] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <QrCode className="w-4 h-4" aria-hidden="true" />
            <span>{m.bookPassAtZone}</span>
          </button>
        </aside>
      </div>

      {/* Smart Step-by-Step Navigation Planner */}
      <section className="bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Navigation className="w-5 h-5 text-[#D95F02]" aria-hidden="true" />
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0D2C3A]">
              {m.plannerTitle}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-600">{m.originLabel}</span>
            <select
              value={originId}
              onChange={(e) => setOriginId(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#FAF8F4] border border-stone-200 text-sm text-[#0B1F3A]"
            >
              {KUMBH_DIRECTORY_PLACES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.zone})
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-600">{m.destLabel}</span>
            <select
              value={destId}
              onChange={(e) => {
                setDestId(e.target.value);
                setSelectedPlaceId(e.target.value);
              }}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#FAF8F4] border border-stone-200 text-sm text-[#0B1F3A]"
            >
              {KUMBH_DIRECTORY_PLACES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.zone})
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-4 grid grid-cols-3 lg:grid-cols-1 gap-3">
            <div className="bg-[#FAF8F4] border border-stone-200 rounded-2xl p-4">
              <p className="text-[11px] text-slate-500">{m.distanceLabel}</p>
              <p className="font-mono text-xl font-semibold text-[#0D2C3A] tabular-nums">
                {routePlan.distanceKm} km
              </p>
            </div>
            <div className="bg-[#FAF8F4] border border-stone-200 rounded-2xl p-4">
              <p className="text-[11px] text-slate-500">{m.timeLabel}</p>
              <p className="font-mono text-xl font-semibold text-[#D95F02] tabular-nums">
                {routePlan.estimatedMinutes} min
              </p>
            </div>
            <div className="bg-[#FAF8F4] border border-stone-200 rounded-2xl p-4">
              <p className="text-[11px] text-slate-500">{m.modeLabel}</p>
              <p className="text-sm font-semibold text-[#0D2C3A] mt-0.5">
                {routePlan.mode}
              </p>
            </div>
          </div>

          <div className="lg:col-span-8 bg-[#FAF8F4] border border-stone-200 rounded-2xl p-5 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {m.routeStepsTitle}
            </h3>
            <ol className="space-y-3">
              {routePlan.steps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-[#0B1F3A]">
                  <span className="w-6 h-6 rounded-lg bg-[#0D2C3A] text-white text-xs font-mono font-semibold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
            <p className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 flex items-center gap-2">
              <Accessibility className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{routePlan.accessibilityNote}</span>
            </p>
          </div>
        </div>
      </section>

      {/* Directory List of Matching Locations */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredPlaces.map((place) => {
          const isSelected = place.id === selectedPlace.id;
          return (
            <button
              key={place.id}
              type="button"
              onClick={() => handleSelectPin(place)}
              className={`text-left rounded-2xl p-5 border transition-colors cursor-pointer space-y-2 ${
                isSelected
                  ? 'bg-[#0D2C3A] text-white border-[#0D2C3A]'
                  : 'bg-white text-[#0B1F3A] border-stone-200 hover:border-[#D95F02]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className={isSelected ? 'text-[#F4A261]' : 'text-[#D95F02] font-semibold'}>
                  {place.zone}
                </span>
                <span className={isSelected ? 'text-white/80' : 'text-slate-500'}>
                  ~{place.crowdWaitMins}m · {crowdText(place.crowdLevel)}
                </span>
              </div>
              <h3 className="text-base font-semibold">{place.name}</h3>
              <p
                className={`text-xs line-clamp-2 ${
                  isSelected ? 'text-white/80' : 'text-slate-600'
                }`}
              >
                {place.description}
              </p>
              <div
                className={`pt-2 flex items-center gap-1.5 text-xs font-semibold ${
                  isSelected ? 'text-[#F4A261]' : 'text-[#0D2C3A]'
                }`}
              >
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{place.distanceFromRamkundKm} km from Ramkund</span>
                <ArrowRight className="w-3.5 h-3.5 ml-auto" aria-hidden="true" />
              </div>
            </button>
          );
        })}
      </section>
    </div>
  );
}
