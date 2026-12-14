import {
  CheckCircle2,
  Download,
  ExternalLink,
  Lock,
  Search,
  Shield,
  UserCheck,
  Users,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import type {
  VolunteerFormInput,
  VolunteerPublicProfile,
  VolunteerStatus,
} from '../types/kumbh';
import type { TranslationBundle } from '../data/translations';
import {
  buildRegistrationSlipText,
  filterVolunteers,
  validateVolunteerForm,
} from '../utils/platformLogic';
import {
  createVolunteerRegistration,
  fetchMyVolunteerRegistrations,
} from '../services/kumbhService';
import { ensurePilgrimSession, signInWithGoogle } from '../lib/firebase';

interface VolunteerPageProps {
  t: TranslationBundle;
  volunteers: VolunteerPublicProfile[];
  user: User | null;
  onVolunteerCreated: (newVolunteer: VolunteerPublicProfile) => void;
}

const LANGUAGE_OPTIONS = [
  'Marathi',
  'Hindi',
  'English',
  'Gujarati',
  'Kannada',
  'Tamil',
  'Telugu',
  'Bengali',
  'French',
  'Japanese',
];

const SKILL_OPTIONS = [
  'First Aid',
  'Medical Triage',
  'Crowd Coordination',
  'Multilingual Interpretation',
  'Senior Citizen Mobility',
  'Lost & Found Assistance',
  'Digital Wayfinding',
  'Water & Sanitation Logistics',
  'Information Kiosk',
];

const AREAS_OF_INTEREST = [
  'Medical & First-Aid Support',
  'International Visitor Desk',
  'Senior & Accessibility Care',
  'Ghat Information & Hydration',
  'Lost & Found Coordination',
  'Cultural & Experience Centre Support',
];

const STATUSES: ('All' | VolunteerStatus)[] = [
  'All',
  'Pending',
  'Approved',
  'Assigned',
  'Active',
  'Completed',
];

const INITIAL_FORM: VolunteerFormInput = {
  fullName: '',
  profilePhotoUrl: '',
  age: '',
  gender: '',
  mobileNumber: '',
  email: '',
  city: '',
  state: '',
  languagesKnown: ['English'],
  skills: ['Information Kiosk'],
  areaOfInterest: AREAS_OF_INTEREST[0],
  preferredDates: '',
  availableSlots: 'Morning (06:00 - 14:00)',
  emergencyContact: '',
  experienceSummary: '',
  address: '',
  consentAccepted: false,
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

export function VolunteerPage({
  t,
  volunteers,
  user,
  onVolunteerCreated,
}: VolunteerPageProps) {
  const [activeTab, setActiveTab] = useState<'register' | 'directory'>('register');
  const [form, setForm] = useState<VolunteerFormInput>(INITIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [authError, setAuthError] = useState('');
  const [lastSubmitted, setLastSubmitted] = useState<VolunteerPublicProfile | null>(null);
  const [myApplications, setMyApplications] = useState<VolunteerPublicProfile[]>([]);

  // Directory filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [areaFilter, setAreaFilter] = useState<string>('All');
  const [langFilter, setLangFilter] = useState<string>('All');

  useEffect(() => {
    if (!user) {
      setMyApplications([]);
      return;
    }
    fetchMyVolunteerRegistrations(user.uid)
      .then((rows) => setMyApplications(rows))
      .catch(() => setMyApplications([]));
  }, [user]);

  const filteredDirectory = useMemo(
    () =>
      filterVolunteers(volunteers, {
        search,
        status: statusFilter,
        areaOfInterest: areaFilter,
        language: langFilter,
      }),
    [volunteers, search, statusFilter, areaFilter, langFilter],
  );

  const toggleArrayItem = (
    field: 'languagesKnown' | 'skills',
    value: string,
  ) => {
    setForm((prev) => {
      const exists = prev[field].includes(value);
      const next = exists
        ? prev[field].filter((item) => item !== value)
        : [...prev[field], value];
      return { ...prev, [field]: next };
    });
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    const res = await signInWithGoogle();
    if (res.error) {
      setAuthError(res.error);
    }
  };

  const handleDownloadSlip = (vol: VolunteerPublicProfile) => {
    const text = buildRegistrationSlipText({
      title: 'Volunteer Seva Registration Confirmation',
      registrationId: vol.registrationId,
      lines: [
        ['Full Name', vol.fullName],
        ['City / State', `${vol.city}, ${vol.state}`],
        ['Area of Interest', vol.areaOfInterest],
        ['Assigned Department', vol.assignedDepartment],
        ['Status', vol.status],
        ['Preferred Dates', vol.preferredDates],
        ['Time Slots', vol.availableSlots],
        ['Languages', vol.languagesKnown.join(', ')],
        ['Skills', vol.skills.join(', ')],
      ],
      disclaimer:
        'Your personal contact details are protected and restricted to authorized administrators.',
    });
    downloadTextSlip(`ojas360-volunteer-${vol.registrationId}.txt`, text);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setAuthError('');
    const validationErrors = validateVolunteerForm(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      const session = user ? { user } : await ensurePilgrimSession();
      if (!session.user) {
        setSubmitError(
          session.error ??
            'Please sign in with Google above before submitting your volunteer application.',
        );
        return;
      }

      const activeUser = session.user;
      const result = await createVolunteerRegistration(activeUser.uid, form);
      const newPublicProfile: VolunteerPublicProfile = {
        id: result.id,
        registrationId: result.registrationId,
        ownerUid: activeUser.uid,
        fullName: form.fullName.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        languagesKnown: form.languagesKnown,
        skills: form.skills,
        areaOfInterest: form.areaOfInterest,
        preferredDates: form.preferredDates.trim(),
        availableSlots: form.availableSlots,
        assignedDepartment: 'Unassigned',
        status: 'Pending',
        experienceSummary: form.experienceSummary?.trim() || '',
        profilePhotoUrl: form.profilePhotoUrl?.trim() || '',
      };
      onVolunteerCreated(newPublicProfile);
      setMyApplications((prev) => [newPublicProfile, ...prev]);
      setLastSubmitted(newPublicProfile);
      setForm(INITIAL_FORM);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to submit volunteer registration.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      {/* Header & Section Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-stone-200">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-[#D95F02]">
            {t.volunteerPage.kicker}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#0B1F3A]">
            {t.volunteerPage.title}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            {t.volunteerPage.subtitle}
          </p>
        </div>

        <div
          className="inline-flex items-center p-1 bg-stone-100 border border-stone-200 rounded-lg self-start shrink-0"
          role="tablist"
          aria-label="Volunteer portal sections"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'register'}
            onClick={() => setActiveTab('register')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'register'
                ? 'bg-white text-[#0B1F3A] shadow-sm'
                : 'text-slate-600 hover:text-[#0B1F3A]'
            }`}
          >
            <UserCheck className="w-4 h-4" aria-hidden="true" />
            <span>{t.volunteerPage.tabRegister}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'directory'}
            onClick={() => setActiveTab('directory')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'directory'
                ? 'bg-white text-[#0B1F3A] shadow-sm'
                : 'text-slate-600 hover:text-[#0B1F3A]'
            }`}
          >
            <Users className="w-4 h-4" aria-hidden="true" />
            <span>
              {t.volunteerPage.tabDirectory} ({volunteers.length})
            </span>
          </button>
        </div>
      </div>

      {activeTab === 'register' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 bg-white border border-stone-200 rounded-xl p-6 sm:p-8 space-y-6">
            {lastSubmitted && (
              <div
                role="status"
                className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 flex items-start gap-3"
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-2 flex-1">
                  <p className="text-sm font-semibold text-emerald-900">
                    Volunteer Application Submitted Successfully
                  </p>
                  <p className="text-xs text-emerald-800">
                    Your unique Volunteer Registration ID is{' '}
                    <span className="font-mono font-semibold">
                      {lastSubmitted.registrationId}
                    </span>
                    . Status is currently Pending administrative review.
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => handleDownloadSlip(lastSubmitted)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.volunteerPage.downloadSlip}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('directory')}
                      className="text-xs font-semibold text-[#0B1F3A] underline cursor-pointer"
                    >
                      View in Volunteer Directory
                    </button>
                  </div>
                </div>
              </div>
            )}

            {!user && (
              <div className="bg-[#FAF9F6] border border-stone-200 rounded-xl p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-[#0B1F3A]">
                      Instant Registration or Optional Google Sign-In
                    </p>
                    <p className="text-xs text-slate-600">
                      Submit immediately as a guest session, or sign in with Google
                      to link your application across devices.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleGoogleSignIn()}
                    className="px-4 py-2.5 bg-[#0B1F3A] hover:bg-[#163156] text-white text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="vol-fullname" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="vol-fullname"
                    type="text"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                    placeholder="Enter full name"
                  />
                  {errors.fullName && <p className="text-xs text-red-700 mt-1">{errors.fullName}</p>}
                </div>

                <div>
                  <label htmlFor="vol-photo" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Profile Photo URL (Optional)
                  </label>
                  <input
                    id="vol-photo"
                    type="url"
                    value={form.profilePhotoUrl}
                    onChange={(e) => setForm({ ...form, profilePhotoUrl: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                    placeholder="https://..."
                  />
                </div>

                <div>
                  <label htmlFor="vol-age" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Age (18–95) *
                  </label>
                  <input
                    id="vol-age"
                    type="number"
                    min={18}
                    max={95}
                    value={form.age}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        age: e.target.value === '' ? '' : Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                  />
                  {errors.age && <p className="text-xs text-red-700 mt-1">{errors.age}</p>}
                </div>

                <div>
                  <label htmlFor="vol-gender" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Gender (Optional)
                  </label>
                  <select
                    id="vol-gender"
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg bg-white focus:outline-none focus:border-[#0B1F3A]"
                  >
                    <option value="">Prefer not to say</option>
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Non-binary">Non-binary</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="vol-mobile" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Mobile Number (Protected) *
                  </label>
                  <input
                    id="vol-mobile"
                    type="tel"
                    value={form.mobileNumber}
                    onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                    placeholder="+91 98XXXXXXXX"
                  />
                  {errors.mobileNumber && <p className="text-xs text-red-700 mt-1">{errors.mobileNumber}</p>}
                </div>

                <div>
                  <label htmlFor="vol-email" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Email Address (Protected) *
                  </label>
                  <input
                    id="vol-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                    placeholder="volunteer@example.org"
                  />
                  {errors.email && <p className="text-xs text-red-700 mt-1">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="vol-city" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    City *
                  </label>
                  <input
                    id="vol-city"
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                    placeholder="Nashik"
                  />
                  {errors.city && <p className="text-xs text-red-700 mt-1">{errors.city}</p>}
                </div>

                <div>
                  <label htmlFor="vol-state" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    State *
                  </label>
                  <input
                    id="vol-state"
                    type="text"
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                    placeholder="Maharashtra"
                  />
                  {errors.state && <p className="text-xs text-red-700 mt-1">{errors.state}</p>}
                </div>
              </div>

              {/* Languages Known */}
              <fieldset className="space-y-2">
                <legend className="text-xs font-semibold text-[#0B1F3A]">
                  Languages Known *
                </legend>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {LANGUAGE_OPTIONS.map((lang) => (
                    <label
                      key={lang}
                      className="flex items-center gap-2 text-xs text-slate-700 bg-[#FAF9F6] border border-stone-200 rounded-lg px-3 py-2 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={form.languagesKnown.includes(lang)}
                        onChange={() => toggleArrayItem('languagesKnown', lang)}
                      />
                      <span>{lang}</span>
                    </label>
                  ))}
                </div>
                {errors.languagesKnown && <p className="text-xs text-red-700">{errors.languagesKnown}</p>}
              </fieldset>

              {/* Skills */}
              <fieldset className="space-y-2">
                <legend className="text-xs font-semibold text-[#0B1F3A]">
                  Skills & Training *
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {SKILL_OPTIONS.map((skill) => (
                    <label
                      key={skill}
                      className="flex items-center gap-2 text-xs text-slate-700 bg-[#FAF9F6] border border-stone-200 rounded-lg px-3 py-2 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={form.skills.includes(skill)}
                        onChange={() => toggleArrayItem('skills', skill)}
                      />
                      <span>{skill}</span>
                    </label>
                  ))}
                </div>
                {errors.skills && <p className="text-xs text-red-700">{errors.skills}</p>}
              </fieldset>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="vol-area" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Area of Interest *
                  </label>
                  <select
                    id="vol-area"
                    value={form.areaOfInterest}
                    onChange={(e) => setForm({ ...form, areaOfInterest: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg bg-white focus:outline-none focus:border-[#0B1F3A]"
                  >
                    {AREAS_OF_INTEREST.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="vol-dates" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Preferred Volunteering Dates *
                  </label>
                  <input
                    id="vol-dates"
                    type="text"
                    value={form.preferredDates}
                    onChange={(e) => setForm({ ...form, preferredDates: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                    placeholder="e.g. Aug 1 – Aug 15, 2027"
                  />
                  {errors.preferredDates && <p className="text-xs text-red-700 mt-1">{errors.preferredDates}</p>}
                </div>

                <div>
                  <label htmlFor="vol-slots" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Available Time Slots *
                  </label>
                  <select
                    id="vol-slots"
                    value={form.availableSlots}
                    onChange={(e) => setForm({ ...form, availableSlots: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg bg-white focus:outline-none focus:border-[#0B1F3A]"
                  >
                    <option value="Morning (06:00 - 14:00)">Morning (06:00 - 14:00)</option>
                    <option value="Afternoon / Evening (14:00 - 22:00)">Afternoon / Evening (14:00 - 22:00)</option>
                    <option value="Night Shift (22:00 - 06:00)">Night Shift (22:00 - 06:00)</option>
                    <option value="Full Day Flexible">Full Day Flexible</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="vol-emergency" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Emergency Contact (Name & Phone, Protected) *
                  </label>
                  <input
                    id="vol-emergency"
                    type="text"
                    value={form.emergencyContact}
                    onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                    placeholder="Contact name · +91 phone number"
                  />
                  {errors.emergencyContact && <p className="text-xs text-red-700 mt-1">{errors.emergencyContact}</p>}
                </div>

                <div>
                  <label htmlFor="vol-address" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Residential Address (Protected) *
                  </label>
                  <input
                    id="vol-address"
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                    placeholder="Street, city, and state"
                  />
                  {errors.address && <p className="text-xs text-red-700 mt-1">{errors.address}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="vol-experience" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                  Previous Volunteering Experience (Optional)
                </label>
                <textarea
                  id="vol-experience"
                  rows={3}
                  value={form.experienceSummary}
                  onChange={(e) => setForm({ ...form, experienceSummary: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                  placeholder="Briefly describe prior community service, NSS/NCC, or medical volunteering..."
                />
              </div>

              <div className="bg-[#FAF9F6] border border-stone-200 rounded-lg p-4 space-y-2">
                <label className="flex items-start gap-3 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.consentAccepted}
                    onChange={(e) =>
                      setForm({ ...form, consentAccepted: e.target.checked })
                    }
                    className="mt-0.5"
                  />
                  <span>
                    I consent to the processing of my volunteer application for
                    Simhastha Kumbh Mela Nashik 2027 coordination. I understand
                    my mobile number, email, address, and emergency contact are
                    restricted to authorized administrators only.
                  </span>
                </label>
                {errors.consentAccepted && (
                  <p className="text-xs text-red-700">{errors.consentAccepted}</p>
                )}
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
                  ? t.volunteerPage.submittingButton
                  : t.volunteerPage.submitButton}
              </button>
            </form>
          </div>

          {/* Privacy & Status Guide Sidebar */}
          <aside className="lg:col-span-4 space-y-5">
            {myApplications.length > 0 && (
              <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-3">
                <h2 className="text-sm font-semibold text-[#0B1F3A]">
                  {t.volunteerPage.myRegistrations} ({myApplications.length})
                </h2>
                <div className="space-y-3">
                  {myApplications.map((app) => (
                    <div
                      key={app.id}
                      className="p-3.5 bg-[#FAF9F6] border border-stone-200 rounded-lg space-y-1.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-[#D95F02]">
                          {app.registrationId}
                        </span>
                        <span className="font-semibold text-[#0B1F3A]">
                          {app.status}
                        </span>
                      </div>
                      <p className="font-medium text-[#0B1F3A]">{app.fullName}</p>
                      <p className="text-slate-600">{app.areaOfInterest}</p>
                      <button
                        type="button"
                        onClick={() => handleDownloadSlip(app)}
                        className="inline-flex items-center gap-1 text-[#0B1F3A] font-semibold underline cursor-pointer pt-1"
                      >
                        <Download className="w-3 h-3" aria-hidden="true" />
                        <span>{t.volunteerPage.downloadSlip}</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-[#0B1F3A] text-white rounded-xl p-6 space-y-3">
              <Lock className="w-5 h-5 text-[#F4A261]" aria-hidden="true" />
              <h2 className="font-display text-2xl font-semibold">
                Strict Volunteer Privacy
              </h2>
              <p className="text-xs text-white/80 leading-relaxed">
                Your phone number, email address, residential address, and
                emergency contact are stored in a restricted subcollection
                accessible only to you and verified administrators.
              </p>
            </div>

            <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-3">
              <Shield className="w-5 h-5 text-[#D95F02]" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-[#0B1F3A]">
                Application Lifecycle
              </h3>
              <ol className="text-xs text-slate-600 space-y-2 list-decimal list-inside">
                <li>Pending — Application received with unique Registration ID</li>
                <li>Approved — Verified by coordination desk</li>
                <li>Assigned — Allocated to ghat or visitor sector</li>
                <li>Active — On-duty during assigned Simhastha window</li>
                <li>Completed — Service hours recorded</li>
              </ol>
            </div>
          </aside>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Directory Filters */}
          <div className="bg-white border border-stone-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor="dir-search" className="block text-xs font-medium text-slate-600 mb-1.5">
                Search Directory
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  id="dir-search"
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Name, ID, city, skill..."
                  className="w-full pl-9 pr-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="dir-status" className="block text-xs font-medium text-slate-600 mb-1.5">
                Status
              </label>
              <select
                id="dir-status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg bg-white focus:outline-none focus:border-[#0B1F3A]"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="dir-area" className="block text-xs font-medium text-slate-600 mb-1.5">
                Area of Interest
              </label>
              <select
                id="dir-area"
                value={areaFilter}
                onChange={(e) => setAreaFilter(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg bg-white focus:outline-none focus:border-[#0B1F3A]"
              >
                <option value="All">All Areas</option>
                {AREAS_OF_INTEREST.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="dir-lang" className="block text-xs font-medium text-slate-600 mb-1.5">
                Language
              </label>
              <select
                id="dir-lang"
                value={langFilter}
                onChange={(e) => setLangFilter(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg bg-white focus:outline-none focus:border-[#0B1F3A]"
              >
                <option value="All">All Languages</option>
                {LANGUAGE_OPTIONS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Public Volunteer Directory Grid (No PII) */}
          {volunteers.length === 0 ? (
            <div className="bg-white border border-stone-200 rounded-xl p-10 text-center space-y-3">
              <p className="text-sm font-medium text-slate-600">
                {t.volunteerPage.emptyDirectory}
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('register')}
                className="px-4 py-2 bg-[#D95F02] hover:bg-[#C25200] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                {t.volunteerPage.registerNowButton}
              </button>
            </div>
          ) : filteredDirectory.length === 0 ? (
            <div className="bg-white border border-stone-200 rounded-xl p-10 text-center text-sm text-slate-600">
              No volunteers match the selected filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredDirectory.map((vol) => (
                <article
                  key={vol.id}
                  className="bg-white border border-stone-200 rounded-xl p-6 space-y-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      {vol.profilePhotoUrl ? (
                        <img
                          src={vol.profilePhotoUrl}
                          alt={vol.fullName}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-full object-cover border border-stone-200"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-[#0B1F3A] text-white flex items-center justify-center font-semibold text-sm shrink-0">
                          {vol.fullName
                            .split(' ')
                            .map((n) => n[0])
                            .slice(0, 2)
                            .join('')}
                        </div>
                      )}
                      <div>
                        <h2 className="text-base font-semibold text-[#0B1F3A]">
                          {vol.fullName}
                        </h2>
                        <p className="text-xs text-slate-500">
                          {vol.city}, {vol.state} ·{' '}
                          <span className="font-mono">{vol.registrationId}</span>
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-semibold whitespace-nowrap ${
                        vol.status === 'Active' || vol.status === 'Approved'
                          ? 'text-emerald-700'
                          : vol.status === 'Assigned'
                            ? 'text-[#0B1F3A]'
                            : vol.status === 'Pending'
                              ? 'text-[#D95F02]'
                              : 'text-slate-600'
                      }`}
                    >
                      {vol.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3.5 text-xs leading-relaxed pt-3 border-t border-stone-100">
                    <div>
                      <span className="text-slate-400 block">Assigned Department</span>
                      <span className="font-medium text-[#0B1F3A]">
                        {vol.assignedDepartment}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Availability</span>
                      <span className="font-medium text-[#0B1F3A]">
                        {vol.preferredDates} · {vol.availableSlots}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Languages</span>
                      <span className="text-slate-700">
                        {vol.languagesKnown.join(', ')}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Skills</span>
                      <span className="text-slate-700">
                        {vol.skills.join(', ')}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
