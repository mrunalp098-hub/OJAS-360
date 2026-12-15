import { Globe } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../data/superAppPack';
import type { TranslationBundle } from '../data/translations';
import type { LanguageCode, NavRoute } from '../types/kumbh';

interface FooterProps {
  onNavigate: (route: NavRoute) => void;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  onOpenLanguageModal: () => void;
  t: TranslationBundle;
}

export function Footer({
  onNavigate,
  language,
  onLanguageChange,
  onOpenLanguageModal,
  t,
}: FooterProps) {
  const b = t.superApp.bottomNav;
  const activeLang = SUPPORTED_LANGUAGES.find((l) => l.code === language);

  return (
    <footer className="bg-[#0D2C3A] text-white border-t border-white/10 mt-16 pb-20 lg:pb-0">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/15">
          <div className="md:col-span-5 space-y-3">
            <h2 className="font-display text-3xl font-bold tracking-tight text-white leading-none">
              {t.brandTitle.replace(' 360', '')}
              {t.brandTitle.includes('360') && (
                <span className="text-[#F4A261] ml-1.5">360</span>
              )}
            </h2>
            <p className="text-xs font-medium text-[#F4A261]">
              {t.superApp.superHome.heroEyebrow}
            </p>
            <p className="text-sm text-white/75 leading-relaxed max-w-md">
              {t.superApp.visionTagline}
            </p>
            <p className="text-xs text-[#F4A261]">{t.common.officialNotice}</p>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-semibold tracking-wider text-white/60">
              {t.footer.directoryTitle}
            </h3>
            <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm">
              <button type="button" onClick={() => onNavigate('home')} className="text-left text-white/80 hover:text-white cursor-pointer">
                {b.home}
              </button>
              <button type="button" onClick={() => onNavigate('map')} className="text-left text-white/80 hover:text-white cursor-pointer">
                {b.map}
              </button>
              <button type="button" onClick={() => onNavigate('services')} className="text-left text-white/80 hover:text-white cursor-pointer">
                {b.services}
              </button>
              <button type="button" onClick={() => onNavigate('bookings')} className="text-left text-white/80 hover:text-white cursor-pointer">
                {b.bookings}
              </button>
              <button type="button" onClick={() => onNavigate('schedule')} className="text-left text-white/80 hover:text-white cursor-pointer">
                {t.nav.schedule}
              </button>
              <button type="button" onClick={() => onNavigate('important-dates')} className="text-left text-white/80 hover:text-white cursor-pointer">
                {t.nav.importantDates}
              </button>
              <button type="button" onClick={() => onNavigate('volunteer')} className="text-left text-white/80 hover:text-white cursor-pointer">
                {t.nav.volunteer}
              </button>
              <button type="button" onClick={() => onNavigate('handholding')} className="text-left text-white/80 hover:text-white cursor-pointer">
                {t.nav.handholding}
              </button>
            </div>
          </div>

          <div className="md:col-span-3 space-y-4">
            <h3 className="text-xs font-semibold tracking-wider text-white/60">
              {t.footer.emergencyTitle}
            </h3>
            <div className="text-sm text-white/80 space-y-1 tabular-nums">
              <p>{t.footer.nationalEmergency}</p>
              <p>{t.footer.ambulance}</p>
              <p>{t.footer.police}</p>
            </div>

            <div className="space-y-2 pt-1">
              <div className="flex flex-wrap gap-1.5">
                {(['en', 'mr', 'hi'] as LanguageCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onLanguageChange(code)}
                    className={`px-2.5 py-1 text-xs rounded-lg border transition-colors cursor-pointer ${
                      language === code
                        ? 'bg-[#D95F02] border-[#D95F02] text-white font-semibold'
                        : 'border-white/25 text-white/80 hover:border-white/60'
                    }`}
                  >
                    {code === 'en' ? 'English' : code === 'hi' ? 'हिन्दी' : 'मराठी'}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={onOpenLanguageModal}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-[#F4A261]" aria-hidden="true" />
                <span>
                  {t.superApp.selectLanguage.modalTitle} ({activeLang?.nativeName})
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/60">
          <p>{t.footer.copyright}</p>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="text-white/75 hover:text-white underline underline-offset-4 cursor-pointer"
          >
            {t.nav.adminLogin}
          </button>
        </div>
      </div>
    </footer>
  );
}
