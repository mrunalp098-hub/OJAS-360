import type { NavRoute } from '../types/kumbh';
import type { TranslationBundle } from '../data/translations';

interface AboutKumbhPageProps {
  t: TranslationBundle;
  onNavigate: (route: NavRoute) => void;
}

export function AboutKumbhPage({ t, onNavigate }: AboutKumbhPageProps) {
  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">
      <div className="pb-8 border-b border-stone-200">
        <div className="space-y-3 max-w-3xl">
          <p className="text-xs font-medium text-[#D95F02]">
            {t.aboutPage.kicker}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#0B1F3A]">
            {t.aboutPage.title}
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            {t.aboutPage.subtitle}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-8 text-[15px] text-slate-700 leading-relaxed max-w-prose">
          <section className="space-y-3">
            <h2 className="font-display text-3xl font-semibold text-[#0B1F3A]">
              01. The Godavari & Ramkund Tradition
            </h2>
            <p>
              Originating at Brahmagiri Hill in Trimbakeshwar, the Godavari—often
              revered as the Dakshina Ganga—flows east through the historic
              temples and stone steps of Panchavati in Nashik. Ramkund, built in
              the late 17th century, remains the focal site for ceremonial bathing
              and ancestral observances.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-3xl font-semibold text-[#0B1F3A]">
              02. Twin Sacred Precincts
            </h2>
            <p>
              Unlike single-site gatherings, the Nashik Simhastha spans two
              historically linked centres: the Panchavati and Ramkund ghats in
              Nashik city, and Kushavarta Kund adjacent to the Trimbakeshwar
              Jyotirlinga shrine roughly 28 km away. Separate Akhara processions
              and civic corridors serve both precincts.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-3xl font-semibold text-[#0B1F3A]">
              03. {t.visionTagline}
            </h2>
            <p>
              Designed for clarity, accessibility, and civic trust, this digital
              platform consolidates timetables, multilingual assistance, volunteer
              coordination, and international visitor information in English,
              Hindi, and Marathi.
            </p>
          </section>
        </div>

        <aside className="lg:col-span-5 space-y-6">
          <div className="rounded-xl overflow-hidden border border-stone-200 bg-white">
            <img
              src="/src/assets/images/ghat_panchavati_heritage_1797235529442.jpg"
              alt="Sandstone temples and oil lamps along Panchavati Ghat in Nashik"
              referrerPolicy="no-referrer"
              className="w-full h-64 object-cover"
            />
            <div className="p-6 space-y-3">
              <p className="text-xs font-medium text-[#D95F02]">
                Panchavati & Ramkund Precinct
              </p>
              <p className="text-sm text-slate-600 leading-relaxed">
                Explore ghat-by-ghat access guidance, transit shuttles, and
                medical assistance in the Handholding guide.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('handholding')}
                  className="px-4 py-2 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  {t.aboutPage.pilgrimGuideButton}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('important-dates')}
                  className="px-4 py-2 border border-stone-300 text-[#0B1F3A] text-xs font-semibold rounded-lg cursor-pointer"
                >
                  {t.aboutPage.importantDatesButton}
                </button>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
