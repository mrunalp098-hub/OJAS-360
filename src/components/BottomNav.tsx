import { Compass, Grid2x2, Home, QrCode, UserRound } from 'lucide-react';
import type { TranslationBundle } from '../data/translations';
import type { NavRoute } from '../types/kumbh';

interface BottomNavProps {
  activeRoute: NavRoute;
  onNavigate: (route: NavRoute) => void;
  t: TranslationBundle;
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

export function BottomNav({ activeRoute, onNavigate, t }: BottomNavProps) {
  const b = t.superApp.bottomNav;
  const resolvedTab: NavRoute =
    activeRoute === 'admin'
      ? 'profile'
      : SERVICE_CHILD_ROUTES.has(activeRoute)
        ? 'services'
        : activeRoute;

  const tabs: { route: NavRoute; label: string; icon: typeof Home }[] = [
    { route: 'home', label: b.home, icon: Home },
    { route: 'map', label: b.map, icon: Compass },
    { route: 'services', label: b.services, icon: Grid2x2 },
    { route: 'bookings', label: b.bookings, icon: QrCode },
    { route: 'profile', label: b.profile, icon: UserRound },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t border-stone-200 px-1 flex items-center justify-around"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = resolvedTab === tab.route;
        return (
          <button
            key={tab.route}
            type="button"
            onClick={() => onNavigate(tab.route)}
            aria-current={isActive ? 'page' : undefined}
            className={`min-w-[56px] h-12 flex-1 flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
              isActive
                ? 'text-[#0D2C3A] font-semibold'
                : 'text-slate-500 hover:text-[#0B1F3A]'
            }`}
          >
            <span
              className={`w-8 h-6 flex items-center justify-center rounded-lg transition-colors ${
                isActive ? 'bg-[#D95F02]/12 text-[#D95F02]' : ''
              }`}
            >
              <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
            </span>
            <span className="text-[11px] leading-none truncate max-w-[72px]">
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
