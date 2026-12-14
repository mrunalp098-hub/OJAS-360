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
import { PilgrimChatbotWidget } from './components/PilgrimChatbotWidget';
import { SchedulePage } from './components/SchedulePage';
import { VolunteerPage } from './components/VolunteerPage';
import { SEED_EXPERIENCE_CENTRE } from './data/kumbhSeedData';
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
  NavRoute,
  VolunteerPublicProfile,
} from './types/kumbh';

export default function App() {
  const [route, setRoute] = useState<NavRoute>('home');
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [events, setEvents] = useState<KumbhEvent[]>([]);
  const [importantDates, setImportantDates] = useState<ImportantDateItem[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [volunteers, setVolunteers] = useState<VolunteerPublicProfile[]>([]);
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

      if (evRes.status === 'fulfilled') {
        setEvents(evRes.value);
      }
      if (dateRes.status === 'fulfilled') {
        setImportantDates(dateRes.value);
      }
      if (annRes.status === 'fulfilled') {
        setAnnouncements(annRes.value);
      }
      if (volRes.status === 'fulfilled') {
        setVolunteers(volRes.value);
      }
      if (ecRes.status === 'fulfilled' && ecRes.value) {
        setExperienceCentre(ecRes.value);
      }
    } catch {
      // Keep current state if offline or unavailable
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
        const quickAdmin = isAdminUser(currentUser);
        setIsAdmin(quickAdmin);
        try {
          if (currentUser.email && !currentUser.isAnonymous && currentUser.emailVerified) {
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
              user={user}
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
          onLanguageChange={setLanguage}
          t={t}
        />

        <PilgrimChatbotWidget
          t={t}
          language={language}
          events={events}
          importantDates={importantDates}
          announcements={announcements}
          onNavigate={setRoute}
        />
      </div>
    </ErrorBoundary>
  );
}
