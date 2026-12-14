import type { LanguageCode, NavRoute } from '../types/kumbh';
import type { TranslationBundle } from '../data/translations';

interface FooterProps {
  onNavigate: (route: NavRoute) => void;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  t: TranslationBundle;
}

export function Footer({
  onNavigate,
  language,
  onLanguageChange,
  t,
}: FooterProps) {
  const go = (route: NavRoute) => {
    onNavigate(route);
  };

  return (
    <footer className="bg-[#0B1F3A] text-white border-t border-white/10 mt-20">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/15">
          <div className="md:col-span-5 space-y-4">
            <div className="space-y-1">
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white leading-none">
                {t.brandTitle.replace(' 360', '')}
                {t.brandTitle.includes('360') && (
                  <span className="text-[#F4A261] ml-1.5">360</span>
                )}
              </h2>
              <p className="text-xs font-medium text-[#F4A261]">
                Simhastha Kumbh Mela · Nashik 2027
              </p>
            </div>
            <p className="text-sm text-white/75 leading-relaxed max-w-md">
              {t.visionTagline} A centralized civic-grade digital experience hub for
              pilgrims, international guests, volunteers, and event coordinators in
              Nashik and Trimbakeshwar, Maharashtra.
            </p>
            <p className="text-xs text-[#F4A261]">
              {t.common.sampleNotice}
            </p>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-semibold tracking-wider text-white/60">
              Platform Directory
            </h3>
            <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm">
              <button type="button" onClick={() => go('home')} className="text-left text-white/80 hover:text-white cursor-pointer">
                {t.nav.home}
              </button>
              <button type="button" onClick={() => go('schedule')} className="text-left text-white/80 hover:text-white cursor-pointer">
                {t.nav.schedule}
              </button>
              <button type="button" onClick={() => go('important-dates')} className="text-left text-white/80 hover:text-white cursor-pointer">
                {t.nav.importantDates}
              </button>
              <button type="button" onClick={() => go('volunteer')} className="text-left text-white/80 hover:text-white cursor-pointer">
                {t.nav.volunteer}
              </button>
              <button type="button" onClick={() => go('international-visitors')} className="text-left text-white/80 hover:text-white cursor-pointer">
                {t.nav.internationalVisitors}
              </button>
              <button type="button" onClick={() => go('handholding')} className="text-left text-white/80 hover:text-white cursor-pointer">
                {t.nav.handholding}
              </button>
              <button type="button" onClick={() => go('experience-centre')} className="text-left text-white/80 hover:text-white cursor-pointer">
                {t.nav.experienceCentre}
              </button>
              <button type="button" onClick={() => go('about-kumbh')} className="text-left text-white/80 hover:text-white cursor-pointer">
                {t.nav.aboutKumbh}
              </button>
            </div>
          </div>

          <div className="md:col-span-3 space-y-4">
            <h3 className="text-xs font-semibold tracking-wider text-white/60">
              Emergency & Language
            </h3>
            <div className="text-sm text-white/80 space-y-1 tabular-nums">
              <p>National Emergency: 112</p>
              <p>Ambulance Helpline: 108</p>
              <p>Police Assistance: 100</p>
            </div>
            <div className="pt-2 flex items-center gap-2">
              {(['en', 'hi', 'mr'] as LanguageCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onLanguageChange(code)}
                  className={`px-2.5 py-1 text-xs rounded border transition-colors cursor-pointer ${
                    language === code
                      ? 'bg-[#D95F02] border-[#D95F02] text-white font-semibold'
                      : 'border-white/25 text-white/75 hover:border-white/60'
                  }`}
                >
                  {code === 'en' ? 'English' : code === 'hi' ? 'हिन्दी' : 'मराठी'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/60">
          <p>
            OJAS 360 · Simhastha Kumbh Mela Nashik 2027 · Digital Experience & Assistance Platform
          </p>
          <button
            type="button"
            onClick={() => go('admin')}
            className="text-white/75 hover:text-white underline underline-offset-4 cursor-pointer"
          >
            {t.nav.adminLogin}
          </button>
        </div>
      </div>
    </footer>
  );
}
