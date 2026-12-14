import { Menu, X, Globe, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import type { User } from 'firebase/auth';
import type { LanguageCode, NavRoute } from '../types/kumbh';
import type { TranslationBundle } from '../data/translations';

interface NavbarProps {
  activeRoute: NavRoute;
  onNavigate: (route: NavRoute) => void;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  t: TranslationBundle;
  user: User | null;
  isAdmin: boolean;
}

export function Navbar({
  activeRoute,
  onNavigate,
  language,
  onLanguageChange,
  t,
  user,
  isAdmin,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { route: NavRoute; label: string }[] = [
    { route: 'home', label: t.nav.home },
    { route: 'schedule', label: t.nav.schedule },
    { route: 'important-dates', label: t.nav.importantDates },
    { route: 'volunteer', label: t.nav.volunteer },
    { route: 'international-visitors', label: t.nav.internationalVisitors },
    { route: 'handholding', label: t.nav.handholding },
    { route: 'experience-centre', label: t.nav.experienceCentre },
    { route: 'about-kumbh', label: t.nav.aboutKumbh },
  ];

  const handleNavClick = (route: NavRoute) => {
    onNavigate(route);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Non-sticky civic language & status strip */}
      <div className="bg-[#0B1F3A] text-white/90 text-xs border-b border-white/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-4">
          <p className="truncate text-white/80">
            <span className="sm:hidden">OJAS 360 · Nashik 2027</span>
            <span className="hidden sm:inline">{t.visionTagline}</span>
          </p>
          <div className="flex items-center gap-4 shrink-0">
            <div className="flex items-center gap-1.5" role="group" aria-label="Language selection">
              <Globe className="w-3.5 h-3.5 text-[#F4A261]" aria-hidden="true" />
              {(['en', 'hi', 'mr'] as LanguageCode[]).map((code, idx) => (
                <span key={code} className="inline-flex items-center">
                  {idx > 0 && (
                    <span className="text-white/30 mx-1" aria-hidden="true">
                      /
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => onLanguageChange(code)}
                    className={`px-1 py-0.5 whitespace-nowrap shrink-0 cursor-pointer ${
                      language === code
                        ? 'text-white font-semibold underline underline-offset-4 decoration-[#D95F02]'
                        : 'text-white/70 hover:text-white'
                    }`}
                  >
                    {code === 'en' ? 'EN' : code === 'hi' ? 'हिन्दी' : 'मराठी'}
                  </button>
                </span>
              ))}
            </div>
            {user && (
              <span className="hidden sm:inline text-white/70 truncate max-w-[160px]">
                {user.email}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Sticky 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-stone-200">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-[72px] sm:h-20 flex items-center justify-between gap-4">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="inline-flex items-baseline whitespace-nowrap shrink-0 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D95F02]"
          >
            <span className="font-display text-[32px] sm:text-[40px] font-bold tracking-tight leading-none text-[#0B1F3A]">
              {t.brandTitle.replace(' 360', '')}
              {t.brandTitle.includes('360') && (
                <span className="text-[#D95F02] ml-1.5">360</span>
              )}
            </span>
            <span className="hidden md:inline text-xs font-sans font-medium text-slate-500 border-l border-stone-300 pl-3 ml-3">
              Nashik 2027
            </span>
          </button>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden xl:flex items-center gap-4 text-[13px] font-medium text-slate-600"
          >
            {navItems.map((item) => {
              const isActive = activeRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNavClick(item.route)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`py-2 whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    isActive
                      ? 'text-[#0B1F3A] font-semibold border-[#D95F02]'
                      : 'border-transparent hover:text-[#0B1F3A] hover:border-stone-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNavClick('admin')}
              className={`hidden sm:inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeRoute === 'admin'
                  ? 'bg-[#D95F02] text-white'
                  : 'bg-[#0B1F3A] text-white hover:bg-[#163156]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isAdmin ? 'Admin Console' : t.nav.adminLogin}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="xl:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-stone-200 text-[#0B1F3A] hover:bg-stone-100 transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Tablet / Mobile Navigation Drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="xl:hidden bg-white border-t border-stone-200 px-4 py-4 space-y-1 max-h-[80vh] overflow-y-auto"
          >
            {navItems.map((item) => {
              const isActive = activeRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNavClick(item.route)}
                  className={`w-full text-left px-3 py-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#FAF9F6] text-[#D95F02] font-semibold border border-stone-200'
                      : 'text-slate-700 hover:bg-stone-50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <div className="pt-3 border-t border-stone-200">
              <button
                type="button"
                onClick={() => handleNavClick('admin')}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>{isAdmin ? 'Admin Console' : t.nav.adminLogin}</span>
              </button>
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
