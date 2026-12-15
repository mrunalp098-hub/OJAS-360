import { onAuthStateChanged, type User } from 'firebase/auth';
import { useCallback, useEffect, useState } from 'react';
import { AboutKumbhPage } from './components/AboutKumbhPage';
import { AdminDashboardPage } from './components/AdminDashboardPage';
import { BookingsPage } from './components/BookingsPage';
import { BottomNav } from './components/BottomNav';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExperienceCentrePage } from './components/ExperienceCentrePage';
import { Footer } from './components/Footer';
import { HandholdingPage } from './components/HandholdingPage';
import { HomePage } from './components/HomePage';
import { ImportantDatesPage } from './components/ImportantDatesPage';
import { InternationalVisitorPage } from './components/InternationalVisitorPage';
import { LanguageSelectorModal } from './components/LanguageSelectorModal';
import { MapPage } from './components/MapPage';
import { Navbar } from './components/Navbar';
import { OfflineBanner } from './components/OfflineBanner';
import { PilgrimChatbotWidget } from './components/PilgrimChatbotWidget';
import { ProfilePage } from './components/ProfilePage';
import { SchedulePage } from './components/SchedulePage';
import { ServicesPage } from './components/ServicesPage';
import { VolunteerPage } from './components/VolunteerPage';
import { SEED_EXPERIENCE_CENTRE } from './data/kumbhSeedData';
import { SUPPORTED_LANGUAGES } from './data/superAppPack';
import { TRANSLATIONS } from './data/translations';
import { auth, completeRedirectSignIn, isAdminUser } from './lib/firebase';
import {
  checkIsAdminInDb,
  fetchAnnouncements,
  fetchEvents,
  fetchExperienceCentre,
  fetchImportantDates,
  fetchPublicVolunteers,
  syncUserProfile,
} from './services/kumbhService';
import type {
  AnnouncementItem,
  ExperienceCentreData,
  ImportantDateItem,
  KumbhEvent,
  LanguageCode,
  MapCategory,
  NavRoute,
  VolunteerPublicProfile,
} from './types/kumbh';

const LANGUAGE_STORAGE_KEY = 'ojas_language_v1';
const CATALOG_CACHE_KEY = 'ojas_offline_catalog_v1';

interface CachedCatalogPayload {
  events?: KumbhEvent[];
  importantDates?: ImportantDateItem[];
  announcements?: AnnouncementItem[];
  volunteers?: VolunteerPublicProfile[];
  experienceCentre?: ExperienceCentreData;
}

function getInitialLanguage(): LanguageCode {
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved && SUPPORTED_LANGUAGES.some((lang) => lang.code === saved)) {
      return saved as LanguageCode;
    }
  } catch {
    // Ignore storage read error
  }
  return 'en';
}

function readOfflineCatalog(): CachedCatalogPayload {
  try {
    const raw = window.localStorage.getItem(CATALOG_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as CachedCatalogPayload;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeOfflineCatalog(payload: CachedCatalogPayload) {
  try {
    window.localStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota error
  }
}

export default function App() {
  const initialCache = readOfflineCatalog();

  const [route, setRoute] = useState<NavRoute>('home');
  const [language, setLanguage] = useState<LanguageCode>(getInitialLanguage);
  const [languageModalOpen, setLanguageModalOpen] = useState(false);
  const [aiGuideOpen, setAiGuideOpen] = useState(false);
  const [authError, setAuthError] = useState('');

  const [mapCategory, setMapCategory] = useState<MapCategory>('all');
  const [mapFocusId, setMapFocusId] = useState<string | undefined>(undefined);
  const [bookingPresetSector, setBookingPresetSector] = useState<
    string | undefined
  >(undefined);

  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [events, setEvents] = useState<KumbhEvent[]>(initialCache.events ?? []);
  const [importantDates, setImportantDates] = useState<ImportantDateItem[]>(
    initialCache.importantDates ?? [],
  );
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(
    initialCache.announcements ?? [],
  );
  const [volunteers, setVolunteers] = useState<VolunteerPublicProfile[]>(
    initialCache.volunteers ?? [],
  );
  const [experienceCentre, setExperienceCentre] =
    useState<ExperienceCentreData>(
      initialCache.experienceCentre ?? SEED_EXPERIENCE_CENTRE,
    );
  const [selectedEvent, setSelectedEvent] = useState<KumbhEvent | null>(null);

  const handleLanguageChange = useCallback((nextLang: LanguageCode) => {
    setLanguage(nextLang);
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage write error
    }
    document.documentElement.lang = nextLang;
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const refreshPublicCatalog = useCallback(async () => {
    try {
      const [evRes, dateRes, annRes, volRes, ecRes] = await Promise.allSettled([
        fetchEvents(),
        fetchImportantDates(),
        fetchAnnouncements(),
        fetchPublicVolunteers(),
        fetchExperienceCentre(),
      ]);

      const nextCache: CachedCatalogPayload = { ...readOfflineCatalog() };

      if (evRes.status === 'fulfilled') {
        setEvents(evRes.value);
        nextCache.events = evRes.value;
      }
      if (dateRes.status === 'fulfilled') {
        setImportantDates(dateRes.value);
        nextCache.importantDates = dateRes.value;
      }
      if (annRes.status === 'fulfilled') {
        setAnnouncements(annRes.value);
        nextCache.announcements = annRes.value;
      }
      if (volRes.status === 'fulfilled') {
        setVolunteers(volRes.value);
        nextCache.volunteers = volRes.value;
      }
      if (ecRes.status === 'fulfilled' && ecRes.value) {
        setExperienceCentre(ecRes.value);
        nextCache.experienceCentre = ecRes.value;
      }

      writeOfflineCatalog(nextCache);
    } catch {
      // Keep cached catalog state if offline or unavailable
    }
  }, []);

  useEffect(() => {
    void refreshPublicCatalog();
    void completeRedirectSignIn();
  }, [refreshPublicCatalog]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setAuthError('');
        const quickAdmin = isAdminUser(currentUser);
        setIsAdmin(quickAdmin);
        try {
          if (
            currentUser.email &&
            !currentUser.isAnonymous &&
            currentUser.emailVerified
          ) {
            await syncUserProfile(
              currentUser.uid,
              currentUser.email,
              currentUser.displayName ?? '',
              language,
            );
          }
          if (!quickAdmin && !currentUser.isAnonymous) {
            const dbAdmin = await checkIsAdminInDb(
              currentUser.uid,
              currentUser.email,
            );
            setIsAdmin(dbAdmin);
          }
        } catch {
          // Keep signed-in state without blocking UI
        }
      } else {
        setIsAdmin(false);
      }
    });
    return unsubscribe;
  }, [language]);

  const t = TRANSLATIONS[language];

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [route]);

  const handleOpenMapCategory = useCallback(
    (category: MapCategory, focusPlaceId?: string) => {
      setMapCategory(category);
      setMapFocusId(focusPlaceId);
      setRoute('map');
    },
    [],
  );

  const handleOpenBookingsPreset = useCallback((sector?: string) => {
    setBookingPresetSector(sector);
    setRoute('bookings');
  }, []);

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#0B1F3A]">
        <OfflineBanner message={t.superApp.offline.offlineBanner} />

        <Navbar
          activeRoute={route}
          onNavigate={setRoute}
          language={language}
          onOpenLanguageModal={() => setLanguageModalOpen(true)}
          onOpenAiGuide={() => setAiGuideOpen(true)}
          t={t}
          user={user}
          authError={authError}
          onDismissAuthError={() => setAuthError('')}
        />

        <main className="flex-1">
          {route === 'home' && (
            <HomePage
              t={t}
              events={events}
              importantDates={importantDates}
              announcements={announcements}
              experienceCentre={experienceCentre}
              onNavigate={setRoute}
              onOpenMapCategory={handleOpenMapCategory}
              onOpenBookingsPreset={handleOpenBookingsPreset}
              onOpenAiGuide={() => setAiGuideOpen(true)}
              onSelectEvent={setSelectedEvent}
            />
          )}

          {route === 'map' && (
            <MapPage
              key={`${mapCategory}-${mapFocusId ?? 'default'}`}
              t={t}
              initialCategory={mapCategory}
              initialFocusId={mapFocusId}
              onBookPassAtZone={handleOpenBookingsPreset}
            />
          )}

          {route === 'services' && (
            <ServicesPage
              t={t}
              onNavigate={setRoute}
              onOpenMapCategory={handleOpenMapCategory}
              onOpenBookingsPreset={handleOpenBookingsPreset}
              onOpenAiGuide={() => setAiGuideOpen(true)}
            />
          )}

          {route === 'bookings' && (
            <BookingsPage
              t={t}
              user={user}
              presetSector={bookingPresetSector}
            />
          )}

          {route === 'profile' && (
            <ProfilePage
              t={t}
              user={user}
              isAdmin={isAdmin}
              language={language}
              onLanguageChange={handleLanguageChange}
              onOpenLanguageModal={() => setLanguageModalOpen(true)}
              onNavigate={setRoute}
              onRefreshSync={refreshPublicCatalog}
              onAuthError={setAuthError}
            />
          )}

          {route === 'schedule' && (
            <SchedulePage
              t={t}
              events={events}
              selectedEvent={selectedEvent}
              onSelectEvent={setSelectedEvent}
            />
          )}

          {route === 'important-dates' && (
            <ImportantDatesPage t={t} dates={importantDates} />
          )}

          {route === 'volunteer' && (
            <VolunteerPage
              t={t}
              volunteers={volunteers}
              user={user}
              onVolunteerCreated={(newVol) =>
                setVolunteers((prev) => [newVol, ...prev])
              }
            />
          )}

          {route === 'international-visitors' && (
            <InternationalVisitorPage t={t} user={user} />
          )}

          {route === 'handholding' && <HandholdingPage t={t} user={user} />}

          {route === 'experience-centre' && (
            <ExperienceCentrePage
              t={t}
              data={experienceCentre}
              onNavigate={setRoute}
            />
          )}

          {route === 'about-kumbh' && (
            <AboutKumbhPage t={t} onNavigate={setRoute} />
          )}

          {route === 'admin' && (
            <AdminDashboardPage
              user={user}
              isAdmin={isAdmin}
              events={events}
              importantDates={importantDates}
              announcements={announcements}
              volunteers={volunteers}
              experienceCentre={experienceCentre}
              onRefreshAll={refreshPublicCatalog}
            />
          )}
        </main>

        <Footer
          onNavigate={setRoute}
          language={language}
          onLanguageChange={handleLanguageChange}
          onOpenLanguageModal={() => setLanguageModalOpen(true)}
          t={t}
        />

        <BottomNav activeRoute={route} onNavigate={setRoute} t={t} />

        <LanguageSelectorModal
          isOpen={languageModalOpen}
          onClose={() => setLanguageModalOpen(false)}
          language={language}
          onSelectLanguage={handleLanguageChange}
          t={t}
        />

        <PilgrimChatbotWidget
          t={t}
          language={language}
          events={events}
          importantDates={importantDates}
          announcements={announcements}
          onNavigate={setRoute}
          isOpen={aiGuideOpen}
          onOpenChange={setAiGuideOpen}
        />
      </div>
    </ErrorBoundary>
  );
}
