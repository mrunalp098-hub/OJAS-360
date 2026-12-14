import { onAuthStateChanged, type User } from 'firebase/auth';
import { useCallback, useEffect, useState } from 'react';
import { AboutKumbhPage } from './components/AboutKumbhPage';
import { AdminDashboardPage } from './components/AdminDashboardPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExperienceCentrePage } from './components/ExperienceCentrePage';
import { Footer } from './components/Footer';
import { HandholdingPage } from './components/HandholdingPage';
import { HomePage } from './components/HomePage';
import { ImportantDatesPage } from './components/ImportantDatesPage';
import { InternationalVisitorPage } from './components/InternationalVisitorPage';
import { Navbar } from './components/Navbar';
import { SchedulePage } from './components/SchedulePage';
import { VolunteerPage } from './components/VolunteerPage';
import {
  SEED_ANNOUNCEMENTS,
  SEED_EVENTS,
  SEED_EXPERIENCE_CENTRE,
  SEED_IMPORTANT_DATES,
  SEED_VOLUNTEERS,
} from './data/kumbhSeedData';
import { TRANSLATIONS } from './data/translations';
import { auth, isAdminUser } from './lib/firebase';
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
  NavRoute,
  VolunteerPublicProfile,
} from './types/kumbh';

export default function App() {
  const [route, setRoute] = useState<NavRoute>('home');
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [events, setEvents] = useState<KumbhEvent[]>(SEED_EVENTS);
  const [importantDates, setImportantDates] =
    useState<ImportantDateItem[]>(SEED_IMPORTANT_DATES);
  const [announcements, setAnnouncements] =
    useState<AnnouncementItem[]>(SEED_ANNOUNCEMENTS);
  const [volunteers, setVolunteers] =
    useState<VolunteerPublicProfile[]>(SEED_VOLUNTEERS);
  const [experienceCentre, setExperienceCentre] =
    useState<ExperienceCentreData>(SEED_EXPERIENCE_CENTRE);
  const [selectedEvent, setSelectedEvent] = useState<KumbhEvent | null>(null);

  const refreshPublicCatalog = useCallback(async () => {
    try {
      const [evRes, dateRes, annRes, volRes, ecRes] = await Promise.allSettled([
        fetchEvents(),
        fetchImportantDates(),
        fetchAnnouncements(),
        fetchPublicVolunteers(),
        fetchExperienceCentre(),
      ]);

      if (evRes.status === 'fulfilled' && evRes.value.length > 0) {
        setEvents(evRes.value);
      }
      if (dateRes.status === 'fulfilled' && dateRes.value.length > 0) {
        setImportantDates(dateRes.value);
      }
      if (annRes.status === 'fulfilled' && annRes.value.length > 0) {
        setAnnouncements(annRes.value);
      }
      if (volRes.status === 'fulfilled' && volRes.value.length > 0) {
        // Merge live volunteers with sample directory if desired, or prioritize live
        const liveIds = new Set(volRes.value.map((v) => v.id));
        const remainingSeeds = SEED_VOLUNTEERS.filter((s) => !liveIds.has(s.id));
        setVolunteers([...volRes.value, ...remainingSeeds]);
      }
      if (ecRes.status === 'fulfilled' && ecRes.value) {
        setExperienceCentre(ecRes.value);
      }
    } catch {
      // Fall back silently to bundled sample catalog
    }
  }, []);

  useEffect(() => {
    void refreshPublicCatalog();
  }, [refreshPublicCatalog]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const quickAdmin = isAdminUser(currentUser);
        setIsAdmin(quickAdmin);
        try {
          if (currentUser.email) {
            await syncUserProfile(
              currentUser.uid,
              currentUser.email,
              currentUser.displayName ?? '',
              language,
            );
          }
          if (!quickAdmin) {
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

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#0B1F3A]">
        <Navbar
          activeRoute={route}
          onNavigate={setRoute}
          language={language}
          onLanguageChange={setLanguage}
          t={t}
          user={user}
          isAdmin={isAdmin}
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
              onSelectEvent={setSelectedEvent}
            />
          )}

          {route === 'schedule' && (
            <SchedulePage
              events={events}
              selectedEvent={selectedEvent}
              onSelectEvent={setSelectedEvent}
            />
          )}

          {route === 'important-dates' && (
            <ImportantDatesPage dates={importantDates} />
          )}

          {route === 'volunteer' && (
            <VolunteerPage
              volunteers={volunteers}
              user={user}
              onVolunteerCreated={(newVol) =>
                setVolunteers((prev) => [newVol, ...prev])
              }
            />
          )}

          {route === 'international-visitors' && (
            <InternationalVisitorPage user={user} />
          )}

          {route === 'handholding' && <HandholdingPage user={user} />}

          {route === 'experience-centre' && (
            <ExperienceCentrePage
              data={experienceCentre}
              onNavigate={setRoute}
            />
          )}

          {route === 'about-kumbh' && (
            <AboutKumbhPage onNavigate={setRoute} />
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
          onLanguageChange={setLanguage}
          t={t}
        />
      </div>
    </ErrorBoundary>
  );
}
