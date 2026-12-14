import {
  Download,
  ExternalLink,
  Eye,
  LogOut,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import type {
  AnnouncementItem,
  AnnouncementSeverity,
  AssistanceRequestRecord,
  EventCategory,
  ExperienceCentreData,
  ImportantDateItem,
  ImportantDateType,
  InternationalVisitorRecord,
  KumbhEvent,
  VerificationStatus,
  VisitorRegistrationStatus,
  VolunteerPrivatePii,
  VolunteerPublicProfile,
  VolunteerStatus,
} from '../types/kumbh';
import {
  fetchAllAssistanceRequestsAdmin,
  fetchAllInternationalVisitorsAdmin,
  fetchVolunteerPrivatePii,
  purgeLegacySeedCatalogFromFirestore,
  removeAnnouncement,
  removeEvent,
  removeImportantDate,
  saveAnnouncement,
  saveEvent,
  saveExperienceCentre,
  saveImportantDate,
  updateAssistanceRequestStatus,
  updateInternationalVisitorStatus,
  updateVolunteerAdminStatus,
} from '../services/kumbhService';
import { PRIMARY_ADMIN_EMAIL, signInWithGoogle, signOutUser } from '../lib/firebase';
import { maskPassportNumber, serializeToCsv } from '../utils/platformLogic';

interface AdminDashboardPageProps {
  user: User | null;
  isAdmin: boolean;
  events: KumbhEvent[];
  importantDates: ImportantDateItem[];
  announcements: AnnouncementItem[];
  volunteers: VolunteerPublicProfile[];
  experienceCentre: ExperienceCentreData;
  onRefreshAll: () => Promise<void>;
}

type AdminTab =
  | 'overview'
  | 'events'
  | 'dates'
  | 'volunteers'
  | 'visitors'
  | 'announcements'
  | 'centre';

function triggerCsvDownload(filename: string, csvText: string) {
  const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function AdminDashboardPage({
  user,
  isAdmin,
  events,
  importantDates,
  announcements,
  volunteers,
  experienceCentre,
  onRefreshAll,
}: AdminDashboardPageProps) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [visitors, setVisitors] = useState<InternationalVisitorRecord[]>([]);
  const [assistanceReqs, setAssistanceReqs] = useState<AssistanceRequestRecord[]>([]);
  const [loadingAdminData, setLoadingAdminData] = useState(false);
  const [actionMsg, setActionMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [authError, setAuthError] = useState('');

  // Volunteer PII inspector
  const [selectedVolPii, setSelectedVolPii] = useState<{
    vol: VolunteerPublicProfile;
    pii: VolunteerPrivatePii | null;
  } | null>(null);
  const [volEdits, setVolEdits] = useState<
    Record<string, { status: VolunteerStatus; department: string }>
  >({});

  // Event form state
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [evTitle, setEvTitle] = useState('');
  const [evCategory, setEvCategory] = useState<EventCategory>('Religious Ceremony');
  const [evDate, setEvDate] = useState('2027-08-02');
  const [evStart, setEvStart] = useState('06:00');
  const [evEnd, setEvEnd] = useState('08:00');
  const [evLoc, setEvLoc] = useState('Ramkund Ghat');
  const [evDesc, setEvDesc] = useState('');
  const [evStatus, setEvStatus] = useState<VerificationStatus>('Awaiting Official Confirmation');
  const [evPublished, setEvPublished] = useState(true);

  // Important Date form state
  const [editingDateId, setEditingDateId] = useState<string | null>(null);
  const [dateTitle, setDateTitle] = useState('');
  const [dateLabel, setDateLabel] = useState('');
  const [dateIso, setDateIso] = useState('2027-08-02');
  const [dateType, setDateType] = useState<ImportantDateType>('Major Bathing Date');
  const [dateSummary, setDateSummary] = useState('');

  // Announcement form state
  const [editingAnnId, setEditingAnnId] = useState<string | null>(null);
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [annSeverity, setAnnSeverity] = useState<AnnouncementSeverity>('Info');

  // Experience Centre form state
  const [ecForm, setEcForm] = useState(experienceCentre);

  useEffect(() => {
    setEcForm(experienceCentre);
  }, [experienceCentre]);

  const loadProtectedAdminCollections = async () => {
    if (!user || !isAdmin) return;
    setLoadingAdminData(true);
    try {
      const [intlRows, reqRows] = await Promise.all([
        fetchAllInternationalVisitorsAdmin(),
        fetchAllAssistanceRequestsAdmin(),
      ]);
      setVisitors(intlRows);
      setAssistanceReqs(reqRows);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to fetch admin records.',
      );
    } finally {
      setLoadingAdminData(false);
    }
  };

  useEffect(() => {
    if (user && isAdmin) {
      void purgeLegacySeedCatalogFromFirestore()
        .then(() => onRefreshAll())
        .catch(() => {});
      void loadProtectedAdminCollections();
    }
  }, [user, isAdmin]);

  const handleAdminGoogleSignIn = async () => {
    setAuthError('');
    const res = await signInWithGoogle();
    if (res.error) {
      setAuthError(res.error);
    }
  };

  if (!user || user.isAnonymous) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-white border border-stone-200 rounded-xl p-8 space-y-5">
          <ShieldCheck className="w-8 h-8 text-[#0B1F3A]" aria-hidden="true" />
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#D95F02]">
              Role-Based Access Control
            </p>
            <h1 className="font-display text-3xl font-semibold text-[#0B1F3A]">
              Administrator Login
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Sign in with your verified administrator Google account to manage
              Kumbh schedules, approve volunteers, review protected visitor
              records, publish announcements, and export CSV reports.
            </p>
          </div>
          {authError && (
            <div
              role="alert"
              className="bg-amber-50 border border-amber-200 rounded-lg p-3.5 text-xs text-amber-950 space-y-2"
            >
              <p>{authError}</p>
              <a
                href={typeof window !== 'undefined' ? window.location.href : '#'}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#0B1F3A] underline"
              >
                <span>Open OJAS 360 in New Browser Tab</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
          )}
          <button
            type="button"
            onClick={() => void handleAdminGoogleSignIn()}
            className="w-full py-3 bg-[#0B1F3A] hover:bg-[#163156] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Sign in with Google
          </button>
          <p className="text-xs text-slate-500">
            Authorized administrator: <span className="font-mono">{PRIMARY_ADMIN_EMAIL}</span>
          </p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-white border border-red-200 rounded-xl p-8 space-y-5">
          <ShieldAlert className="w-8 h-8 text-red-700" aria-hidden="true" />
          <div className="space-y-2">
            <h1 className="font-display text-3xl font-semibold text-[#0B1F3A]">
              Administrator Access Restricted
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Signed in as <span className="font-mono">{user.email}</span>. This
              account does not hold administrative privileges for OJAS 360 —
              Kumbh Nashik 2027 operations.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sign out & switch account</span>
          </button>
        </div>
      </div>
    );
  }

  const pendingVolCount = volunteers.filter((v) => v.status === 'Pending').length;
  const approvedVolCount = volunteers.filter((v) =>
    ['Approved', 'Assigned', 'Active'].includes(v.status),
  ).length;
  const upcomingCount = events.filter((e) => e.published).length;

  const notify = (msg: string) => {
    setErrorMsg('');
    setActionMsg(msg);
  };

  const handleSaveEvent = async (e: FormEvent) => {
    e.preventDefault();
    if (evTitle.trim().length < 3 || evDesc.trim().length < 10) {
      setErrorMsg('Event title (min 3 chars) and description (min 10 chars) are required.');
      return;
    }
    try {
      await saveEvent(
        {
          title: evTitle,
          category: evCategory,
          date: evDate,
          startTime: evStart,
          endTime: evEnd,
          location: evLoc,
          description: evDesc,
          verificationStatus: evStatus,
          published: evPublished,
        },
        editingEventId ?? undefined,
      );
      setEditingEventId(null);
      setEvTitle('');
      setEvDesc('');
      await onRefreshAll();
      notify('Event saved to Firestore.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save event.');
    }
  };

  const handleSaveDate = async (e: FormEvent) => {
    e.preventDefault();
    if (dateTitle.trim().length < 3 || dateSummary.trim().length < 5) {
      setErrorMsg('Date title and summary are required.');
      return;
    }
    try {
      await saveImportantDate(
        {
          title: dateTitle,
          dateLabel: dateLabel || dateIso,
          isoDate: dateIso,
          type: dateType,
          summary: dateSummary,
          verificationStatus: 'Awaiting Official Confirmation',
        },
        editingDateId ?? undefined,
      );
      setEditingDateId(null);
      setDateTitle('');
      setDateLabel('');
      setDateSummary('');
      await onRefreshAll();
      notify('Important date saved.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save date.');
    }
  };

  const handleSaveAnnouncement = async (e: FormEvent) => {
    e.preventDefault();
    if (annTitle.trim().length < 3 || annBody.trim().length < 5) {
      setErrorMsg('Announcement title and message are required.');
      return;
    }
    try {
      await saveAnnouncement(
        {
          title: annTitle,
          body: annBody,
          severity: annSeverity,
          published: true,
        },
        editingAnnId ?? undefined,
      );
      setEditingAnnId(null);
      setAnnTitle('');
      setAnnBody('');
      await onRefreshAll();
      notify('Announcement saved.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save announcement.');
    }
  };

  const handleSaveCentre = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await saveExperienceCentre({
        overview: ecForm.overview,
        locationAddress: ecForm.locationAddress,
        openingHours: ecForm.openingHours,
        contactInfo: ecForm.contactInfo,
        facilitiesSummary: ecForm.facilitiesSummary,
        exhibitionsSummary: ecForm.exhibitionsSummary,
        guidelinesSummary: ecForm.guidelinesSummary,
        statusNote: ecForm.statusNote,
      });
      await onRefreshAll();
      notify('Experience Centre details updated.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update Experience Centre.');
    }
  };

  const handleInspectVolunteerPii = async (vol: VolunteerPublicProfile) => {
    try {
      const pii = await fetchVolunteerPrivatePii(vol.id);
      setSelectedVolPii({ vol, pii });
    } catch {
      setSelectedVolPii({ vol, pii: null });
    }
  };

  const handleVolunteerUpdate = async (vol: VolunteerPublicProfile) => {
    const edit = volEdits[vol.id] ?? {
      status: vol.status,
      department: vol.assignedDepartment,
    };
    try {
      await updateVolunteerAdminStatus(vol.id, edit.status, edit.department);
      await onRefreshAll();
      notify(`Updated ${vol.fullName} (${edit.status}).`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update volunteer.');
    }
  };

  const handleExportVolunteersCsv = () => {
    const csv = serializeToCsv(
      volunteers.map((v) => ({
        registrationId: v.registrationId,
        fullName: v.fullName,
        city: v.city,
        state: v.state,
        areaOfInterest: v.areaOfInterest,
        assignedDepartment: v.assignedDepartment,
        status: v.status,
        languagesKnown: v.languagesKnown,
        skills: v.skills,
        preferredDates: v.preferredDates,
      })),
      [
        { key: 'registrationId', header: 'Registration ID' },
        { key: 'fullName', header: 'Full Name' },
        { key: 'city', header: 'City' },
        { key: 'state', header: 'State' },
        { key: 'areaOfInterest', header: 'Area of Interest' },
        { key: 'assignedDepartment', header: 'Assigned Department' },
        { key: 'status', header: 'Status' },
        { key: 'languagesKnown', header: 'Languages' },
        { key: 'skills', header: 'Skills' },
        { key: 'preferredDates', header: 'Preferred Dates' },
      ],
    );
    triggerCsvDownload('ojas360-kumbh-nashik-2027-volunteers.csv', csv);
  };

  const handleExportVisitorsCsv = () => {
    const csv = serializeToCsv(
      visitors.map((v) => ({
        registrationId: v.registrationId,
        fullNamePassport: v.fullNamePassport,
        nationality: v.nationality,
        countryOfResidence: v.countryOfResidence,
        email: v.email,
        mobileWithCountryCode: v.mobileWithCountryCode,
        passportMasked: maskPassportNumber(v.passportNumber),
        visaType: v.visaType,
        visaStatus: v.visaStatus,
        nashikArrivalDate: v.nashikArrivalDate,
        nashikDepartureDate: v.nashikDepartureDate,
        visitorCount: v.visitorCount,
        status: v.status,
      })),
      [
        { key: 'registrationId', header: 'Registration ID' },
        { key: 'fullNamePassport', header: 'Full Name' },
        { key: 'nationality', header: 'Nationality' },
        { key: 'countryOfResidence', header: 'Residence' },
        { key: 'email', header: 'Email' },
        { key: 'mobileWithCountryCode', header: 'Mobile' },
        { key: 'passportMasked', header: 'Passport (Masked)' },
        { key: 'visaType', header: 'Visa Type' },
        { key: 'visaStatus', header: 'Visa Status' },
        { key: 'nashikArrivalDate', header: 'Nashik Arrival' },
        { key: 'nashikDepartureDate', header: 'Nashik Departure' },
        { key: 'visitorCount', header: 'Visitors' },
        { key: 'status', header: 'Desk Status' },
      ],
    );
    triggerCsvDownload('ojas360-kumbh-nashik-2027-international-visitors.csv', csv);
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Top Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-stone-200">
        <div>
          <p className="text-xs font-medium text-[#D95F02]">
            Protected Command Console · {user.email}
          </p>
          <h1 className="font-display text-4xl font-semibold text-[#0B1F3A]">
            Admin Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={async () => {
              await onRefreshAll();
              await loadProtectedAdminCollections();
              notify('Refreshed live catalog & registrations.');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-stone-300 hover:border-[#0B1F3A] text-[#0B1F3A] text-xs font-semibold rounded-lg cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Refresh Data</span>
          </button>
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Total Intl. Visitors', value: visitors.length },
          { label: 'Total Volunteers', value: volunteers.length },
          { label: 'Pending Volunteers', value: pendingVolCount },
          { label: 'Approved / Active', value: approvedVolCount },
          { label: 'Published Events', value: upcomingCount },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white border border-stone-200 rounded-xl p-5"
          >
            <p className="text-xs text-slate-500">{kpi.label}</p>
            <p className="font-mono text-2xl font-semibold text-[#0B1F3A] tabular-nums mt-1">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {actionMsg && (
        <div role="status" className="bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3 text-xs text-emerald-900">
          {actionMsg}
        </div>
      )}
      {errorMsg && (
        <div role="alert" className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-xs text-red-800">
          {errorMsg}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-stone-200 pb-3">
        {(
          [
            { id: 'overview', label: 'Overview & CSV Exports' },
            { id: 'events', label: 'Events' },
            { id: 'dates', label: 'Important Dates' },
            { id: 'volunteers', label: 'Volunteers' },
            { id: 'visitors', label: 'Intl. Visitors' },
            { id: 'announcements', label: 'Announcements' },
            { id: 'centre', label: 'Experience Centre' },
          ] as { id: AdminTab; label: string }[]
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              tab === item.id
                ? 'bg-[#0B1F3A] text-white'
                : 'bg-white border border-stone-200 text-slate-700 hover:border-[#0B1F3A]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#0B1F3A]">
              Registration CSV Exports
            </h2>
            <p className="text-sm text-slate-600">
              Download sanitized CSV exports of registered volunteers and
              international visitors for offline sector coordination.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleExportVolunteersCsv}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#D95F02] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Export Volunteers CSV</span>
              </button>
              <button
                type="button"
                onClick={handleExportVisitorsCsv}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Export Intl. Visitors CSV</span>
              </button>
            </div>
          </div>

          <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#0B1F3A]">
              Pilgrim Assistance Requests ({assistanceReqs.length})
            </h2>
            {loadingAdminData ? (
              <p className="text-xs text-slate-500">Loading requests...</p>
            ) : assistanceReqs.length === 0 ? (
              <p className="text-xs text-slate-500">
                No assistance requests submitted yet.
              </p>
            ) : (
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {assistanceReqs.map((req) => (
                  <div
                    key={req.id}
                    className="p-3.5 border border-stone-200 rounded-lg text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#0B1F3A]">
                        {req.requesterName} · {req.category}
                      </span>
                      <select
                        aria-label={`Update status for ${req.requestId}`}
                        value={req.status}
                        onChange={async (e) => {
                          try {
                            await updateAssistanceRequestStatus(
                              req.id,
                              e.target.value as 'Open' | 'In Progress' | 'Resolved',
                            );
                            await loadProtectedAdminCollections();
                            notify(`Updated request ${req.requestId}.`);
                          } catch (err) {
                            setErrorMsg(
                              err instanceof Error
                                ? err.message
                                : 'Failed to update assistance request.',
                            );
                          }
                        }}
                        className="px-2 py-1 border border-stone-200 rounded bg-white text-xs"
                      >
                        <option value="Open">Open</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </div>
                    <p className="text-slate-600">{req.details}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'events' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveEvent}
            className="lg:col-span-5 bg-white border border-stone-200 rounded-xl p-6 space-y-4"
          >
            <h2 className="font-display text-2xl font-semibold text-[#0B1F3A]">
              {editingEventId ? 'Edit Event' : 'Add New Event'}
            </h2>
            <input
              type="text"
              placeholder="Event Title"
              value={evTitle}
              onChange={(e) => setEvTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={evCategory}
                onChange={(e) => setEvCategory(e.target.value as EventCategory)}
                className="px-3 py-2 text-sm border border-stone-200 rounded-lg bg-white"
              >
                <option value="Shahi Snan">Shahi Snan</option>
                <option value="Religious Ceremony">Religious Ceremony</option>
                <option value="Cultural Program">Cultural Program</option>
                <option value="Spiritual Discourse">Spiritual Discourse</option>
                <option value="Civic Briefing">Civic Briefing</option>
              </select>
              <input
                type="date"
                value={evDate}
                onChange={(e) => setEvDate(e.target.value)}
                className="px-3 py-2 text-sm border border-stone-200 rounded-lg"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Start Time (06:00)"
                value={evStart}
                onChange={(e) => setEvStart(e.target.value)}
                className="px-3 py-2 text-sm border border-stone-200 rounded-lg"
              />
              <input
                type="text"
                placeholder="End Time (08:00)"
                value={evEnd}
                onChange={(e) => setEvEnd(e.target.value)}
                className="px-3 py-2 text-sm border border-stone-200 rounded-lg"
              />
            </div>
            <input
              type="text"
              placeholder="Location / Ghat"
              value={evLoc}
              onChange={(e) => setEvLoc(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg"
            />
            <select
              value={evStatus}
              onChange={(e) => setEvStatus(e.target.value as VerificationStatus)}
              className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg bg-white"
            >
              <option value="Awaiting Official Confirmation">
                Awaiting Official Confirmation
              </option>
              <option value="Tentative Draft">Tentative Draft</option>
              <option value="Verified">Verified</option>
            </select>
            <textarea
              rows={3}
              placeholder="Event Description"
              value={evDesc}
              onChange={(e) => setEvDesc(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg"
            />
            <label className="flex items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={evPublished}
                onChange={(e) => setEvPublished(e.target.checked)}
              />
              <span>Publish on public timetable</span>
            </label>
            <div className="flex gap-2">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#D95F02] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>{editingEventId ? 'Update Event' : 'Save Event'}</span>
              </button>
              {editingEventId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingEventId(null);
                    setEvTitle('');
                    setEvDesc('');
                  }}
                  className="px-4 py-2.5 border border-stone-200 text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {events.length === 0 ? (
              <div className="bg-white border border-stone-200 rounded-xl p-8 text-sm text-slate-600">
                No events saved yet. Use the form on the left to add and publish official events.
              </div>
            ) : events.map((ev) => (
              <div
                key={ev.id}
                className="bg-white border border-stone-200 rounded-xl p-4 flex items-start justify-between gap-4"
              >
                <div>
                  <p className="text-xs text-slate-500 font-mono">
                    {ev.date} · {ev.startTime} · {ev.published ? 'Published' : 'Draft'}
                  </p>
                  <h3 className="text-sm font-semibold text-[#0B1F3A]">
                    {ev.title}
                  </h3>
                  <p className="text-xs text-slate-600">{ev.location}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingEventId(ev.id);
                      setEvTitle(ev.title);
                      setEvCategory(ev.category);
                      setEvDate(ev.date);
                      setEvStart(ev.startTime);
                      setEvEnd(ev.endTime ?? '');
                      setEvLoc(ev.location);
                      setEvDesc(ev.description);
                      setEvStatus(ev.verificationStatus);
                      setEvPublished(ev.published);
                    }}
                    className="px-2.5 py-1.5 border border-stone-200 text-xs font-medium rounded hover:border-[#0B1F3A] cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${ev.title}`}
                    onClick={async () => {
                      try {
                        await removeEvent(ev.id);
                        await onRefreshAll();
                        notify('Event deleted.');
                      } catch (err) {
                        setErrorMsg(
                          err instanceof Error ? err.message : 'Failed to delete event.',
                        );
                      }
                    }}
                    className="p-1.5 text-red-700 hover:bg-red-50 rounded cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'dates' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveDate}
            className="lg:col-span-5 bg-white border border-stone-200 rounded-xl p-6 space-y-4"
          >
            <h2 className="font-display text-2xl font-semibold text-[#0B1F3A]">
              {editingDateId ? 'Edit Important Date' : 'Add Important Date'}
            </h2>
            <input
              type="text"
              placeholder="Milestone Title"
              value={dateTitle}
              onChange={(e) => setDateTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg"
            />
            <input
              type="text"
              placeholder="Display Label (e.g. August 2027)"
              value={dateLabel}
              onChange={(e) => setDateLabel(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="date"
                value={dateIso}
                onChange={(e) => setDateIso(e.target.value)}
                className="px-3 py-2 text-sm border border-stone-200 rounded-lg"
              />
              <select
                value={dateType}
                onChange={(e) => setDateType(e.target.value as ImportantDateType)}
                className="px-3 py-2 text-sm border border-stone-200 rounded-lg bg-white"
              >
                <option value="Major Bathing Date">Major Bathing Date</option>
                <option value="Ceremony">Ceremony</option>
                <option value="Religious Event">Religious Event</option>
                <option value="Cultural Event">Cultural Event</option>
                <option value="Registration Deadline">Registration Deadline</option>
                <option value="Public Advisory">Public Advisory</option>
              </select>
            </div>
            <textarea
              rows={3}
              placeholder="Summary"
              value={dateSummary}
              onChange={(e) => setDateSummary(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-4 py-2.5 bg-[#D95F02] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                {editingDateId ? 'Update Important Date' : 'Add Important Date'}
              </button>
              {editingDateId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingDateId(null);
                    setDateTitle('');
                    setDateLabel('');
                    setDateSummary('');
                  }}
                  className="px-4 py-2.5 border border-stone-200 text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {importantDates.length === 0 ? (
              <div className="bg-white border border-stone-200 rounded-xl p-8 text-sm text-slate-600">
                No important dates saved yet. Use the form on the left to publish milestone dates.
              </div>
            ) : importantDates.map((d) => (
              <div
                key={d.id}
                className="bg-white border border-stone-200 rounded-xl p-4 flex items-start justify-between gap-4"
              >
                <div>
                  <p className="text-xs font-mono text-[#D95F02]">
                    {d.dateLabel} · {d.type}
                  </p>
                  <h3 className="text-sm font-semibold text-[#0B1F3A]">
                    {d.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">{d.summary}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingDateId(d.id);
                      setDateTitle(d.title);
                      setDateLabel(d.dateLabel);
                      setDateIso(d.isoDate);
                      setDateType(d.type);
                      setDateSummary(d.summary);
                    }}
                    className="px-2.5 py-1.5 border border-stone-200 text-xs font-medium rounded hover:border-[#0B1F3A] cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${d.title}`}
                    onClick={async () => {
                      try {
                        await removeImportantDate(d.id);
                        await onRefreshAll();
                        notify('Important date removed.');
                      } catch (err) {
                        setErrorMsg(
                          err instanceof Error
                            ? err.message
                            : 'Failed to remove important date.',
                        );
                      }
                    }}
                    className="p-1.5 text-red-700 hover:bg-red-50 rounded cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'volunteers' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-display text-2xl font-semibold text-[#0B1F3A]">
              Manage Volunteer Applications
            </h2>
            <button
              type="button"
              onClick={handleExportVolunteersCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>

          {selectedVolPii && (
            <div className="bg-[#FAF9F6] border border-[#0B1F3A]/30 rounded-xl p-5 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#0B1F3A]">
                  Protected PII Record — {selectedVolPii.vol.fullName} (
                  {selectedVolPii.vol.registrationId})
                </h3>
                <button
                  type="button"
                  onClick={() => setSelectedVolPii(null)}
                  className="text-xs text-[#D95F02] font-semibold cursor-pointer"
                >
                  Close
                </button>
              </div>
              {selectedVolPii.pii ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-700">
                  <p>Mobile: {selectedVolPii.pii.mobileNumber}</p>
                  <p>Email: {selectedVolPii.pii.email}</p>
                  <p>Age: {selectedVolPii.pii.age}</p>
                  <p className="sm:col-span-2">Address: {selectedVolPii.pii.address}</p>
                  <p>Emergency: {selectedVolPii.pii.emergencyContact}</p>
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  No separate PII subcollection record stored for this entry.
                </p>
              )}
            </div>
          )}

          <div className="space-y-3">
            {volunteers.length === 0 ? (
              <div className="bg-white border border-stone-200 rounded-xl p-8 text-sm text-slate-600">
                No volunteer applications submitted yet.
              </div>
            ) : volunteers.map((vol) => {
              const current = volEdits[vol.id] ?? {
                status: vol.status,
                department: vol.assignedDepartment,
              };
              return (
                <div
                  key={vol.id}
                  className="bg-white border border-stone-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <p className="font-mono text-xs text-[#D95F02]">
                      {vol.registrationId} · {vol.city}, {vol.state}
                    </p>
                    <h3 className="text-base font-semibold text-[#0B1F3A]">
                      {vol.fullName}
                    </h3>
                    <p className="text-xs text-slate-600">
                      Interest: {vol.areaOfInterest} · Languages:{' '}
                      {vol.languagesKnown.join(', ')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleInspectVolunteerPii(vol)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 border border-stone-200 text-xs font-medium rounded-lg cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Contact PII</span>
                    </button>

                    <input
                      type="text"
                      aria-label={`Assign department for ${vol.fullName}`}
                      value={current.department}
                      onChange={(e) =>
                        setVolEdits((prev) => ({
                          ...prev,
                          [vol.id]: { ...current, department: e.target.value },
                        }))
                      }
                      className="px-2.5 py-1.5 text-xs border border-stone-200 rounded-lg w-44"
                      placeholder="Assigned Department"
                    />

                    <select
                      aria-label={`Status for ${vol.fullName}`}
                      value={current.status}
                      onChange={(e) =>
                        setVolEdits((prev) => ({
                          ...prev,
                          [vol.id]: {
                            ...current,
                            status: e.target.value as VolunteerStatus,
                          },
                        }))
                      }
                      className="px-2.5 py-1.5 text-xs border border-stone-200 rounded-lg bg-white"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Approved">Approved</option>
                      <option value="Assigned">Assigned</option>
                      <option value="Active">Active</option>
                      <option value="Completed">Completed</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => void handleVolunteerUpdate(vol)}
                      className="px-3.5 py-1.5 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'visitors' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-display text-2xl font-semibold text-[#0B1F3A]">
              International Visitor Registrations ({visitors.length})
            </h2>
            <button
              type="button"
              onClick={handleExportVisitorsCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>

          {visitors.length === 0 ? (
            <div className="bg-white border border-stone-200 rounded-xl p-8 text-sm text-slate-600">
              No international visitor registrations recorded yet.
            </div>
          ) : (
            <div className="space-y-3">
              {visitors.map((vis) => (
                <div
                  key={vis.id}
                  className="bg-white border border-stone-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1 text-xs">
                    <p className="font-mono text-[#D95F02]">
                      {vis.registrationId} · Passport:{' '}
                      {maskPassportNumber(vis.passportNumber)} · Visa:{' '}
                      {vis.visaType} ({vis.visaStatus})
                    </p>
                    <h3 className="text-base font-semibold text-[#0B1F3A]">
                      {vis.fullNamePassport} ({vis.nationality})
                    </h3>
                    <p className="text-slate-600">
                      Nashik: {vis.nashikArrivalDate} → {vis.nashikDepartureDate} ·{' '}
                      {vis.email} · {vis.mobileWithCountryCode}
                    </p>
                    {vis.documentReferenceName && (
                      <p className="text-slate-500">
                        Document Ref: {vis.documentReferenceName}
                      </p>
                    )}
                  </div>

                  <select
                    aria-label={`Desk status for ${vis.fullNamePassport}`}
                    value={vis.status}
                    onChange={async (e) => {
                      try {
                        await updateInternationalVisitorStatus(
                          vis.id,
                          e.target.value as VisitorRegistrationStatus,
                        );
                        await loadProtectedAdminCollections();
                        notify(`Updated visitor status for ${vis.fullNamePassport}.`);
                      } catch (err) {
                        setErrorMsg(
                          err instanceof Error
                            ? err.message
                            : 'Failed to update visitor status.',
                        );
                      }
                    }}
                    className="px-3 py-2 text-xs border border-stone-200 rounded-lg bg-white self-start"
                  >
                    <option value="Registered">Registered</option>
                    <option value="Verified by Desk">Verified by Desk</option>
                    <option value="Assistance Assigned">Assistance Assigned</option>
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'announcements' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveAnnouncement}
            className="lg:col-span-5 bg-white border border-stone-200 rounded-xl p-6 space-y-4"
          >
            <h2 className="font-display text-2xl font-semibold text-[#0B1F3A]">
              {editingAnnId ? 'Edit Announcement' : 'Publish Announcement'}
            </h2>
            <input
              type="text"
              placeholder="Announcement Title"
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg"
            />
            <select
              value={annSeverity}
              onChange={(e) => setAnnSeverity(e.target.value as AnnouncementSeverity)}
              className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg bg-white"
            >
              <option value="Info">Info</option>
              <option value="Advisory">Advisory</option>
              <option value="Urgent">Urgent</option>
            </select>
            <textarea
              rows={4}
              placeholder="Bulletin body..."
              value={annBody}
              onChange={(e) => setAnnBody(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-4 py-2.5 bg-[#D95F02] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                {editingAnnId ? 'Update Announcement' : 'Publish Announcement'}
              </button>
              {editingAnnId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingAnnId(null);
                    setAnnTitle('');
                    setAnnBody('');
                  }}
                  className="px-4 py-2.5 border border-stone-200 text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {announcements.length === 0 ? (
              <div className="bg-white border border-stone-200 rounded-xl p-8 text-sm text-slate-600">
                No public bulletins published yet.
              </div>
            ) : announcements.map((a) => (
              <div
                key={a.id}
                className="bg-white border border-stone-200 rounded-xl p-4 flex items-start justify-between gap-4"
              >
                <div>
                  <p className="text-xs font-semibold text-[#D95F02]">
                    {a.severity}
                  </p>
                  <h3 className="text-sm font-semibold text-[#0B1F3A]">
                    {a.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">{a.body}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingAnnId(a.id);
                      setAnnTitle(a.title);
                      setAnnBody(a.body);
                      setAnnSeverity(a.severity);
                    }}
                    className="px-2.5 py-1.5 border border-stone-200 text-xs font-medium rounded hover:border-[#0B1F3A] cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${a.title}`}
                    onClick={async () => {
                      try {
                        await removeAnnouncement(a.id);
                        await onRefreshAll();
                        notify('Announcement removed.');
                      } catch (err) {
                        setErrorMsg(
                          err instanceof Error
                            ? err.message
                            : 'Failed to remove announcement.',
                        );
                      }
                    }}
                    className="p-1.5 text-red-700 hover:bg-red-50 rounded cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'centre' && (
        <form
          onSubmit={handleSaveCentre}
          className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8 space-y-4 max-w-3xl"
        >
          <h2 className="font-display text-2xl font-semibold text-[#0B1F3A]">
            Update Kumbh Experience Centre Details
          </h2>
          <div>
            <label className="block text-xs font-semibold text-[#0B1F3A] mb-1">
              Status Note
            </label>
            <input
              type="text"
              value={ecForm.statusNote}
              onChange={(e) => setEcForm({ ...ecForm, statusNote: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B1F3A] mb-1">
              Overview
            </label>
            <textarea
              rows={3}
              value={ecForm.overview}
              onChange={(e) => setEcForm({ ...ecForm, overview: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0B1F3A] mb-1">
                Location Address
              </label>
              <input
                type="text"
                value={ecForm.locationAddress}
                onChange={(e) =>
                  setEcForm({ ...ecForm, locationAddress: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B1F3A] mb-1">
                Opening Hours
              </label>
              <input
                type="text"
                value={ecForm.openingHours}
                onChange={(e) =>
                  setEcForm({ ...ecForm, openingHours: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B1F3A] mb-1">
              Contact Info
            </label>
            <input
              type="text"
              value={ecForm.contactInfo}
              onChange={(e) => setEcForm({ ...ecForm, contactInfo: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B1F3A] mb-1">
              Facilities Summary
            </label>
            <textarea
              rows={2}
              value={ecForm.facilitiesSummary ?? ''}
              onChange={(e) =>
                setEcForm({ ...ecForm, facilitiesSummary: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B1F3A] mb-1">
              Exhibitions Summary
            </label>
            <textarea
              rows={2}
              value={ecForm.exhibitionsSummary ?? ''}
              onChange={(e) =>
                setEcForm({ ...ecForm, exhibitionsSummary: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B1F3A] mb-1">
              Guidelines Summary
            </label>
            <textarea
              rows={2}
              value={ecForm.guidelinesSummary ?? ''}
              onChange={(e) =>
                setEcForm({ ...ecForm, guidelinesSummary: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg cursor-pointer"
          >
            Save Experience Centre Info
          </button>
        </form>
      )}
    </div>
  );
}
