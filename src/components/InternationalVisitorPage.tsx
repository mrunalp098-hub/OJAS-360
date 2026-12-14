import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileUp,
  Globe2,
  Lock,
  Trash2,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import type {
  InternationalVisitorFormInput,
  InternationalVisitorRecord,
  VisaStatus,
} from '../types/kumbh';
import type { TranslationBundle } from '../data/translations';
import {
  buildRegistrationSlipText,
  maskPassportNumber,
  validateInternationalVisitorForm,
} from '../utils/platformLogic';
import {
  createInternationalVisitorRegistration,
  deleteInternationalVisitorRegistration,
  fetchMyInternationalRegistrations,
} from '../services/kumbhService';
import { ensurePilgrimSession, signInWithGoogle } from '../lib/firebase';

interface InternationalVisitorPageProps {
  t: TranslationBundle;
  user: User | null;
}

const VISA_STATUSES: VisaStatus[] = [
  'e-Visa Granted',
  'Valid Multiple-Entry',
  'Approved',
  'Applied',
  'Pending',
];

const INITIAL_FORM: InternationalVisitorFormInput = {
  fullNamePassport: '',
  nationality: '',
  countryOfResidence: '',
  email: '',
  mobileWithCountryCode: '',
  passportNumber: '',
  visaType: 'Tourist e-Visa',
  visaStatus: 'Applied',
  visaValidFrom: '',
  visaValidTo: '',
  indiaArrivalDate: '',
  indiaDepartureDate: '',
  nashikArrivalDate: '',
  nashikDepartureDate: '',
  visitorCount: 1,
  accommodationName: '',
  accommodationAddress: '',
  emergencyContact: '',
  languagePreference: 'English',
  specialAssistance: '',
  documentReferenceName: '',
  privacyConsent: false,
};

function downloadTextSlip(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function InternationalVisitorPage({
  t,
  user,
}: InternationalVisitorPageProps) {
  const [activeTab, setActiveTab] = useState<'register' | 'dashboard' | 'guidance'>('register');
  const [form, setForm] = useState<InternationalVisitorFormInput>(INITIAL_FORM);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [authError, setAuthError] = useState('');
  const [confirmedRegId, setConfirmedRegId] = useState<string | null>(null);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [deleteNotice, setDeleteNotice] = useState<string | null>(null);

  const [myRecords, setMyRecords] = useState<InternationalVisitorRecord[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!user) {
      setMyRecords([]);
      return;
    }
    setLoadingRecords(true);
    fetchMyInternationalRegistrations(user.uid)
      .then((rows) => setMyRecords(rows))
      .catch(() => setMyRecords([]))
      .finally(() => setLoadingRecords(false));
  }, [user]);

  const handleGoogleSignIn = async () => {
    setAuthError('');
    const res = await signInWithGoogle();
    if (res.error) {
      setAuthError(res.error);
    }
  };

  const handleDownloadSlip = (rec: InternationalVisitorRecord) => {
    const text = buildRegistrationSlipText({
      title: 'International Visitor Information Confirmation',
      registrationId: rec.registrationId,
      lines: [
        ['Full Name (Passport)', rec.fullNamePassport],
        ['Nationality / Residence', `${rec.nationality} / ${rec.countryOfResidence}`],
        ['Passport (Masked)', maskPassportNumber(rec.passportNumber)],
        ['Visa Type & Status', `${rec.visaType} (${rec.visaStatus})`],
        ['India Dates', `${rec.indiaArrivalDate} to ${rec.indiaDepartureDate}`],
        ['Nashik Dates', `${rec.nashikArrivalDate} to ${rec.nashikDepartureDate}`],
        ['Party Size', String(rec.visitorCount)],
        ['Language Preference', rec.languagePreference],
        ['Desk Status', rec.status],
      ],
      disclaimer:
        'NOTICE: This registration supports local orientation only. It is NOT an Indian visa, immigration approval, or accommodation guarantee.',
    });
    downloadTextSlip(`ojas360-visitor-${rec.registrationId}.txt`, text);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setAuthError('');
    setUploadNotice(null);
    setDeleteNotice(null);

    const validationErrors = validateInternationalVisitorForm(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      const session = user ? { user } : await ensurePilgrimSession();
      if (!session.user) {
        setSubmitError(
          session.error ??
            'Please sign in with Google to submit and manage your visitor registration.',
        );
        return;
      }

      const activeUser = session.user;
      const res = await createInternationalVisitorRegistration(
        activeUser.uid,
        form,
        selectedFile,
      );
      setConfirmedRegId(res.registrationId);
      if (res.uploadNotice) setUploadNotice(res.uploadNotice);

      const updated = await fetchMyInternationalRegistrations(activeUser.uid);
      setMyRecords(updated);
      setForm(INITIAL_FORM);
      setSelectedFile(null);
      setActiveTab('dashboard');
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to save registration.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteRecord = async (recordId: string, regId: string) => {
    setDeleteNotice(null);
    setSubmitError('');
    try {
      await deleteInternationalVisitorRegistration(recordId);
      setMyRecords((prev) => prev.filter((r) => r.id !== recordId));
      setDeleteNotice(`Registration ${regId} has been permanently deleted.`);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Failed to delete record.',
      );
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-stone-200">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-[#D95F02]">
            {t.internationalPage.kicker}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#0B1F3A]">
            {t.internationalPage.title}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            {t.internationalPage.subtitle}
          </p>
        </div>

        <div
          className="inline-flex items-center p-1 bg-stone-100 border border-stone-200 rounded-lg self-start shrink-0"
          role="tablist"
          aria-label="International visitor sections"
        >
          {[
            { id: 'register', label: t.internationalPage.tabRegister },
            { id: 'dashboard', label: `${t.internationalPage.tabDashboard} (${myRecords.length})` },
            { id: 'guidance', label: t.internationalPage.tabGuidance },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() =>
                setActiveTab(tab.id as 'register' | 'dashboard' | 'guidance')
              }
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-white text-[#0B1F3A] shadow-sm'
                  : 'text-slate-600 hover:text-[#0B1F3A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mandatory Non-Visa / Non-Guarantee Legal Disclaimer */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 flex items-start gap-3.5">
        <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-xs text-amber-950 leading-relaxed space-y-1">
          <p className="font-semibold">
            {t.internationalPage.legalHeading}
          </p>
          <p>
            This form is strictly an <strong>event visitor-information registration</strong>{' '}
            for local Nashik hospitality and language assistance. It is{' '}
            <strong>NOT a visa application or immigration approval</strong>, and
            submission <strong>never guarantees entry into India or hotel accommodation</strong>.
            All international visitors must secure a valid Indian visa via
            official Government of India missions or the authorized e-Visa portal.
          </p>
        </div>
      </div>

      {activeTab === 'register' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 bg-white border border-stone-200 rounded-xl p-6 sm:p-8 space-y-6">
            {!user && (
              <div className="bg-[#FAF9F6] border border-stone-200 rounded-xl p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-[#0B1F3A]">
                      Protected Private Session or Google Sign-In
                    </p>
                    <p className="text-xs text-slate-600">
                      Submit immediately with an isolated session, or sign in with
                      Google to access your dashboard across devices.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleGoogleSignIn()}
                    className="px-4 py-2.5 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {t.common.signInGoogle}
                  </button>
                </div>
                {authError && (
                  <div role="alert" className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-3 flex flex-wrap items-center justify-between gap-2">
                    <span>{authError}</span>
                    <a
                      href={typeof window !== 'undefined' ? window.location.href : '#'}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-semibold underline"
                    >
                      <span>{t.navbar.openNewTab}</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
              <h2 className="font-display text-2xl font-semibold text-[#0B1F3A]">
                01. Passport & Contact Identity
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="intl-name" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Full Name as per Passport *
                  </label>
                  <input
                    id="intl-name"
                    type="text"
                    value={form.fullNamePassport}
                    onChange={(e) => setForm({ ...form, fullNamePassport: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                  />
                  {errors.fullNamePassport && <p className="text-xs text-red-700 mt-1">{errors.fullNamePassport}</p>}
                </div>

                <div>
                  <label htmlFor="intl-passport" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Passport Number (Encrypted/Protected) *
                  </label>
                  <input
                    id="intl-passport"
                    type="text"
                    value={form.passportNumber}
                    onChange={(e) => setForm({ ...form, passportNumber: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg font-mono focus:outline-none focus:border-[#0B1F3A]"
                  />
                  {errors.passportNumber && <p className="text-xs text-red-700 mt-1">{errors.passportNumber}</p>}
                </div>

                <div>
                  <label htmlFor="intl-nationality" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Nationality *
                  </label>
                  <input
                    id="intl-nationality"
                    type="text"
                    value={form.nationality}
                    onChange={(e) => setForm({ ...form, nationality: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                  />
                  {errors.nationality && <p className="text-xs text-red-700 mt-1">{errors.nationality}</p>}
                </div>

                <div>
                  <label htmlFor="intl-residence" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Country of Residence *
                  </label>
                  <input
                    id="intl-residence"
                    type="text"
                    value={form.countryOfResidence}
                    onChange={(e) => setForm({ ...form, countryOfResidence: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                  />
                  {errors.countryOfResidence && <p className="text-xs text-red-700 mt-1">{errors.countryOfResidence}</p>}
                </div>

                <div>
                  <label htmlFor="intl-email" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    id="intl-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                  />
                  {errors.email && <p className="text-xs text-red-700 mt-1">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="intl-mobile" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Mobile Number with Country Code *
                  </label>
                  <input
                    id="intl-mobile"
                    type="tel"
                    value={form.mobileWithCountryCode}
                    onChange={(e) => setForm({ ...form, mobileWithCountryCode: e.target.value })}
                    placeholder="+44 7700 900077"
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                  />
                  {errors.mobileWithCountryCode && <p className="text-xs text-red-700 mt-1">{errors.mobileWithCountryCode}</p>}
                </div>
              </div>

              <h2 className="font-display text-2xl font-semibold text-[#0B1F3A] pt-2">
                02. Visa Details & Travel Dates
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="intl-visa-type" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Visa Type *
                  </label>
                  <input
                    id="intl-visa-type"
                    type="text"
                    value={form.visaType}
                    onChange={(e) => setForm({ ...form, visaType: e.target.value })}
                    placeholder="Tourist e-Visa / OCI / Regular Tourist"
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                  />
                  {errors.visaType && <p className="text-xs text-red-700 mt-1">{errors.visaType}</p>}
                </div>

                <div>
                  <label htmlFor="intl-visa-status" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Visa Status *
                  </label>
                  <select
                    id="intl-visa-status"
                    value={form.visaStatus}
                    onChange={(e) => setForm({ ...form, visaStatus: e.target.value as VisaStatus })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg bg-white focus:outline-none focus:border-[#0B1F3A]"
                  >
                    {VISA_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="intl-visa-from" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Visa Valid From
                  </label>
                  <input
                    id="intl-visa-from"
                    type="date"
                    value={form.visaValidFrom}
                    onChange={(e) => setForm({ ...form, visaValidFrom: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                  />
                </div>

                <div>
                  <label htmlFor="intl-visa-to" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Visa Valid Until
                  </label>
                  <input
                    id="intl-visa-to"
                    type="date"
                    value={form.visaValidTo}
                    onChange={(e) => setForm({ ...form, visaValidTo: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                  />
                </div>

                <div>
                  <label htmlFor="intl-india-arr" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Arrival Date in India *
                  </label>
                  <input
                    id="intl-india-arr"
                    type="date"
                    value={form.indiaArrivalDate}
                    onChange={(e) => setForm({ ...form, indiaArrivalDate: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                  />
                  {errors.indiaArrivalDate && <p className="text-xs text-red-700 mt-1">{errors.indiaArrivalDate}</p>}
                </div>

                <div>
                  <label htmlFor="intl-india-dep" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Departure Date from India *
                  </label>
                  <input
                    id="intl-india-dep"
                    type="date"
                    value={form.indiaDepartureDate}
                    onChange={(e) => setForm({ ...form, indiaDepartureDate: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                  />
                  {errors.indiaDepartureDate && <p className="text-xs text-red-700 mt-1">{errors.indiaDepartureDate}</p>}
                </div>

                <div>
                  <label htmlFor="intl-nashik-arr" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Expected Nashik Arrival Date *
                  </label>
                  <input
                    id="intl-nashik-arr"
                    type="date"
                    value={form.nashikArrivalDate}
                    onChange={(e) => setForm({ ...form, nashikArrivalDate: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                  />
                  {errors.nashikArrivalDate && <p className="text-xs text-red-700 mt-1">{errors.nashikArrivalDate}</p>}
                </div>

                <div>
                  <label htmlFor="intl-nashik-dep" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Expected Nashik Departure Date *
                  </label>
                  <input
                    id="intl-nashik-dep"
                    type="date"
                    value={form.nashikDepartureDate}
                    onChange={(e) => setForm({ ...form, nashikDepartureDate: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                  />
                  {errors.nashikDepartureDate && <p className="text-xs text-red-700 mt-1">{errors.nashikDepartureDate}</p>}
                </div>
              </div>

              <h2 className="font-display text-2xl font-semibold text-[#0B1F3A] pt-2">
                03. Stay, Group & Assistance Needs
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="intl-count" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Number of Visitors *
                  </label>
                  <input
                    id="intl-count"
                    type="number"
                    min={1}
                    max={50}
                    value={form.visitorCount}
                    onChange={(e) => setForm({ ...form, visitorCount: Number(e.target.value) || 1 })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                  />
                  {errors.visitorCount && <p className="text-xs text-red-700 mt-1">{errors.visitorCount}</p>}
                </div>

                <div>
                  <label htmlFor="intl-lang" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Language Preference *
                  </label>
                  <select
                    id="intl-lang"
                    value={form.languagePreference}
                    onChange={(e) => setForm({ ...form, languagePreference: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg bg-white focus:outline-none focus:border-[#0B1F3A]"
                  >
                    <option value="English">English</option>
                    <option value="Hindi">Hindi</option>
                    <option value="Marathi">Marathi</option>
                    <option value="French">French</option>
                    <option value="Spanish">Spanish</option>
                    <option value="German">German</option>
                    <option value="Japanese">Japanese</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="intl-hotel" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Hotel or Accommodation Name
                  </label>
                  <input
                    id="intl-hotel"
                    type="text"
                    value={form.accommodationName}
                    onChange={(e) => setForm({ ...form, accommodationName: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                  />
                </div>

                <div>
                  <label htmlFor="intl-hotel-addr" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Accommodation Address
                  </label>
                  <input
                    id="intl-hotel-addr"
                    type="text"
                    value={form.accommodationAddress}
                    onChange={(e) => setForm({ ...form, accommodationAddress: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="intl-emergency" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Emergency Contact (Name, Relationship & International Phone) *
                  </label>
                  <input
                    id="intl-emergency"
                    type="text"
                    value={form.emergencyContact}
                    onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                  />
                  {errors.emergencyContact && <p className="text-xs text-red-700 mt-1">{errors.emergencyContact}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="intl-assistance" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Special Assistance Requirements (Optional)
                  </label>
                  <textarea
                    id="intl-assistance"
                    rows={2}
                    value={form.specialAssistance}
                    onChange={(e) => setForm({ ...form, specialAssistance: e.target.value })}
                    placeholder="Wheelchair access, interpreter support, medical considerations..."
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="intl-doc" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Optional Travel Document Upload (PDF / JPG / PNG — Admin Access Only)
                  </label>
                  <div className="flex items-center gap-3 border border-dashed border-stone-300 rounded-lg p-3 bg-[#FAF9F6]">
                    <FileUp className="w-4 h-4 text-[#0B1F3A] shrink-0" aria-hidden="true" />
                    <input
                      id="intl-doc"
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
                      className="text-xs text-slate-600 w-full"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-[#FAF9F6] border border-stone-200 rounded-lg p-4 space-y-2">
                <label className="flex items-start gap-3 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.privacyConsent}
                    onChange={(e) => setForm({ ...form, privacyConsent: e.target.checked })}
                    className="mt-0.5"
                  />
                  <span>
                    I grant privacy consent for this event-information registration.
                    I understand this is not a visa or entry guarantee, that
                    document access is restricted to authorized administrators,
                    and that I can delete my data at any time from My Dashboard.
                  </span>
                </label>
                {errors.privacyConsent && <p className="text-xs text-red-700">{errors.privacyConsent}</p>}
              </div>

              {submitError && (
                <div role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                  {submitError}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 bg-[#D95F02] hover:bg-[#C25200] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                {submitting
                  ? t.internationalPage.submittingButton
                  : t.internationalPage.submitButton}
              </button>
            </form>
          </div>

          <aside className="lg:col-span-4 space-y-5">
            <div className="bg-[#0B1F3A] text-white rounded-xl p-6 space-y-3">
              <Lock className="w-5 h-5 text-[#F4A261]" aria-hidden="true" />
              <h2 className="font-display text-2xl font-semibold">
                Passport & Data Security
              </h2>
              <p className="text-xs text-white/80 leading-relaxed">
                International visitor records are strictly owner-scoped. No
                other pilgrim or public visitor can view your itinerary,
                passport number, or uploaded travel documents.
              </p>
            </div>
            <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-3 text-xs text-slate-600 leading-relaxed">
              <Globe2 className="w-5 h-5 text-[#D95F02]" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-[#0B1F3A]">
                Multilingual Orientation
              </h3>
              <p>
                Upon registration, you receive a unique Visitor Registration ID
                to present at the Nashik International Pilgrim Assistance Desk.
              </p>
            </div>
          </aside>
        </div>
      )}

      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {confirmedRegId && (
            <div role="status" className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-emerald-900">
                  Registration Confirmed — ID{' '}
                  <span className="font-mono">{confirmedRegId}</span>
                </p>
                <p className="text-xs text-emerald-800">
                  Please retain this reference ID for local hospitality desk
                  orientation. Remember: this does not replace official visa or
                  hotel booking confirmations.
                </p>
                {uploadNotice && (
                  <p className="text-xs text-emerald-700">{uploadNotice}</p>
                )}
              </div>
            </div>
          )}

          {deleteNotice && (
            <div role="status" className="bg-stone-100 border border-stone-300 rounded-xl p-4 text-xs text-[#0B1F3A] font-medium">
              {deleteNotice}
            </div>
          )}

          {!user ? (
            <div className="bg-white border border-stone-200 rounded-xl p-10 text-center space-y-4">
              <p className="text-base font-semibold text-[#0B1F3A]">
                Submit a registration above or sign in with Google to view your records
              </p>
              <button
                type="button"
                onClick={() => void handleGoogleSignIn()}
                className="px-5 py-2.5 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                {t.common.signInGoogle}
              </button>
              {authError && (
                <p role="alert" className="text-xs text-amber-900 max-w-md mx-auto">
                  {authError}
                </p>
              )}
            </div>
          ) : loadingRecords ? (
            <div className="bg-white border border-stone-200 rounded-xl p-8 text-sm text-slate-600">
              {t.common.loading}
            </div>
          ) : myRecords.length === 0 ? (
            <div className="bg-white border border-stone-200 rounded-xl p-10 text-center space-y-3">
              <p className="text-base font-semibold text-[#0B1F3A]">
                No international visitor registrations found for your session
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('register')}
                className="px-4 py-2 bg-[#D95F02] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Create New Registration
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {myRecords.map((rec) => {
                const isRevealed = Boolean(revealedIds[rec.id]);
                return (
                  <article
                    key={rec.id}
                    className="bg-white border border-stone-200 rounded-xl p-6 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-100">
                      <div>
                        <p className="font-mono text-xs text-[#D95F02] font-semibold">
                          {rec.registrationId}
                        </p>
                        <h2 className="font-display text-2xl font-semibold text-[#0B1F3A]">
                          {rec.fullNamePassport}
                        </h2>
                        <p className="text-xs text-slate-500">
                          {rec.nationality} · Status: {rec.status}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 self-start">
                        <button
                          type="button"
                          onClick={() => handleDownloadSlip(rec)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-stone-200 text-[#0B1F3A] hover:border-[#0B1F3A] text-xs font-semibold rounded-lg cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.internationalPage.downloadSlip}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void handleDeleteRecord(rec.id, rec.registrationId)
                          }
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Delete My Data</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                      <div>
                        <span className="text-slate-400 block">Passport Number</span>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="font-mono font-semibold text-[#0B1F3A]">
                            {isRevealed
                              ? rec.passportNumber
                              : maskPassportNumber(rec.passportNumber)}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedIds((p) => ({ ...p, [rec.id]: !isRevealed }))
                            }
                            aria-label={isRevealed ? 'Hide passport number' : 'Reveal passport number'}
                            className="text-slate-500 hover:text-[#0B1F3A] cursor-pointer"
                          >
                            {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Nashik Stay Dates</span>
                        <span className="font-mono text-[#0B1F3A]">
                          {rec.nashikArrivalDate} → {rec.nashikDepartureDate}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Language & Party Size</span>
                        <span className="text-[#0B1F3A]">
                          {rec.languagePreference} · {rec.visitorCount} visitor(s)
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'guidance' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-3">
            <h2 className="font-display text-2xl font-semibold text-[#0B1F3A]">
              Travel & Entry Guidance
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              International visitors typically arrive via Mumbai (BOM, ~170 km)
              or Pune (PNQ, ~210 km) international airports and connect to Nashik
              via expressway coach, rail (Nashik Road Station), or regional
              flights to Ozar Airport.
            </p>
          </section>
          <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-3">
            <h2 className="font-display text-2xl font-semibold text-[#0B1F3A]">
              Accommodation Information
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Book verified hotels, MTDC resorts, or registered pilgrim camps in
              advance directly with providers. Registration on this portal does
              not reserve or guarantee accommodation.
            </p>
          </section>
          <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-3">
            <h2 className="font-display text-2xl font-semibold text-[#0B1F3A]">
              Contact & Desk Assistance
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Bring a printed or digital copy of your Registration ID (`KMN-INT-...`),
              passport copy, and local emergency contact card. Dial 112 anywhere
              in India for urgent police, fire, or medical response.
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
