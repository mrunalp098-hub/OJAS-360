import {
  Compass,
  ExternalLink,
  Globe,
  Grid2x2,
  Home,
  MessageSquareText,
  QrCode,
  UserRound,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { SUPPORTED_LANGUAGES } from '../data/superAppPack';
import type { TranslationBundle } from '../data/translations';
import type { LanguageCode, NavRoute } from '../types/kumbh';

interface NavbarProps {
  activeRoute: NavRoute;
  onNavigate: (route: NavRoute) => void;
  language: LanguageCode;
  onOpenLanguageModal: () => void;
  onOpenAiGuide: () => void;
  t: TranslationBundle;
  user: User | null;
  authError?: string;
  onDismissAuthError?: () => void;
}

const SERVICE_CHILD_ROUTES = new Set<NavRoute>([
  'services',
  'schedule',
  'important-dates',
  'volunteer',
  'international-visitors',
  'handholding',
  'experience-centre',
  'about-kumbh',
]);

export function Navbar({
  activeRoute,
  onNavigate,
  language,
  onOpenLanguageModal,
  onOpenAiGuide,
  t,
  user,
  authError,
  onDismissAuthError,
}: NavbarProps) {
  const b = t.superApp.bottomNav;
  const activeLangMeta = SUPPORTED_LANGUAGES.find((l) => l.code === language);

  const resolvedTab: NavRoute =
    activeRoute === 'admin'
      ? 'profile'
      : SERVICE_CHILD_ROUTES.has(activeRoute)
        ? 'services'
        : activeRoute;

  const desktopTabs: { route: NavRoute; label: string; icon: typeof Home }[] = [
    { route: 'home', label: b.home, icon: Home },
    { route: 'map', label: b.map, icon: Compass },
    { route: 'services', label: b.services, icon: Grid2x2 },
    { route: 'bookings', label: b.bookings, icon: QrCode },
    { route: 'profile', label: b.profile, icon: UserRound },
  ];

  return (
    <>
      {/* Sticky Super-App Header (52px mobile, 68px desktop) */}
      <header className="sticky top-0 z-40 bg-[#FAF8F4]/95 backdrop-blur-md border-b border-stone-200/90">
        <div className="max-w-[1280px] mx-auto px-3.5 sm:px-6 h-[52px] lg:h-[68px] flex items-center justify-between gap-3">
          {/* Zone 1: Serene OJAS 360 Identity */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D95F02]"
          >
            <span className="w-8 h-8 rounded-xl bg-[#0D2C3A] text-[#F4A261] flex items-center justify-center font-display font-bold text-lg leading-none">
              ओ
            </span>
            <span className="font-display text-2xl sm:text-[28px] font-bold tracking-tight leading-none text-[#0D2C3A]">
              {t.brandTitle.replace(' 360', '')}
              {t.brandTitle.includes('360') && (
                <span className="text-[#D95F02] ml-1">360</span>
              )}
            </span>
          </button>

          {/* Zone 2: Desktop 5-Pillar Super-App Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1 bg-stone-100/80 border border-stone-200/80 rounded-2xl p-1"
          >
            {desktopTabs.map((item) => {
              const Icon = item.icon;
              const isActive = resolvedTab === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => onNavigate(item.route)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#0D2C3A] font-semibold shadow-2xs border border-stone-200/70'
                      : 'text-slate-600 hover:text-[#0D2C3A]'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${isActive ? 'text-[#D95F02]' : 'text-slate-400'}`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Global Select Language Button + AI Guide + Profile Chip */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenLanguageModal}
              aria-label={t.superApp.selectLanguage.modalTitle}
              className="h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-xl bg-white hover:bg-stone-50 border border-stone-200 text-[#0D2C3A] inline-flex items-center gap-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Globe className="w-4 h-4 text-[#D95F02] shrink-0" aria-hidden="true" />
              <span className="max-w-[90px] sm:max-w-[140px] truncate">
                {activeLangMeta?.nativeName ?? 'English'}
              </span>
              <span className="hidden xl:inline text-slate-400 font-normal">
                · {t.superApp.selectLanguage.buttonLabel}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenAiGuide}
              aria-label={t.chatbot.launcherAria}
              className="lg:hidden h-9 w-9 rounded-xl bg-[#0D2C3A] text-white inline-flex items-center justify-center cursor-pointer"
            >
              <MessageSquareText className="w-4 h-4 text-[#F4A261]" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="hidden sm:inline-flex h-10 px-3 rounded-xl bg-[#0D2C3A] hover:bg-[#133D4F] text-white items-center gap-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <UserRound className="w-3.5 h-3.5 text-[#F4A261]" aria-hidden="true" />
              <span className="max-w-[110px] truncate">
                {user && !user.isAnonymous
                  ? user.displayName?.split(' ')[0] || b.profile
                  : b.profile}
              </span>
            </button>
          </div>
        </div>
      </header>

      {authError && (
        <div
          role="alert"
          className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-xs text-amber-950"
        >
          <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-3">
            <span>{authError}</span>
            <div className="flex items-center gap-3 shrink-0">
              <a
                href={typeof window !== 'undefined' ? window.location.href : '#'}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#0D2C3A] underline"
              >
                <span>{t.navbar.openNewTab}</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              {onDismissAuthError && (
                <button
                  type="button"
                  onClick={onDismissAuthError}
                  className="font-semibold text-amber-900 hover:underline cursor-pointer"
                >
                  {t.navbar.dismiss}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
