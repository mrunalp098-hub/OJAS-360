import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Compass,
  ExternalLink,
  PhoneCall,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import type { TranslationBundle } from '../data/translations';
import { ensurePilgrimSession, signInWithGoogle } from '../lib/firebase';
import { createAssistanceRequest } from '../services/kumbhService';
import type { NavRoute } from '../types/kumbh';
import {
  buildLostFoundAssistanceDetails,
  buildSosAssistanceDetails,
  mapSosTypeToAssistanceCategory,
  validateLostFoundQuickForm,
  validateSosQuickForm,
  type LostFoundReportType,
  type SosUrgencyType,
} from '../utils/platformLogic';

interface EmergencyQuickWidgetProps {
  t: TranslationBundle;
  user: User | null;
  onNavigate: (route: NavRoute) => void;
}

const OTHER_SECTOR_VALUE = '__other__';

export function EmergencyQuickWidget({
  t,
  user,
  onNavigate,
}: EmergencyQuickWidgetProps) {
  const q = t.quickEmergency;

  const sectorChoices = [
    { value: 'Ramkund Ghat', label: q.sectorOptions.ramkund },
    { value: 'Panchavati Sector', label: q.sectorOptions.panchavati },
    { value: 'Tapovan Ghat', label: q.sectorOptions.tapovan },
    { value: 'Trimbakeshwar / Kushavarta', label: q.sectorOptions.trimbakeshwar },
    { value: 'Nashik Road Railway Station', label: q.sectorOptions.railway },
    { value: OTHER_SECTOR_VALUE, label: q.otherSectorOption },
  ];

  // --- Immediate Emergency SOS state ---
  const [urgencyType, setUrgencyType] = useState<SosUrgencyType>('Medical Emergency');
  const [sosName, setSosName] = useState('');
  const [sosSectorSelect, setSosSectorSelect] = useState('');
  const [sosCustomSector, setSosCustomSector] = useState('');
  const [sosPhone, setSosPhone] = useState('');
  const [sosNotes, setSosNotes] = useState('');
  const [sosFieldErrors, setSosFieldErrors] = useState<Record<string, string>>({});
  const [sosSubmitError, setSosSubmitError] = useState('');
  const [sosSubmitting, setSosSubmitting] = useState(false);
  const [sosConfirmedId, setSosConfirmedId] = useState<string | null>(null);
  const [sosNeedsSignIn, setSosNeedsSignIn] = useState(false);

  // --- Khoya-Paya / Lost & Found state ---
  const [reportType, setReportType] = useState<LostFoundReportType>('Missing Person');
  const [lostReporter, setLostReporter] = useState('');
  const [lostSubject, setLostSubject] = useState('');
  const [lostLocationSelect, setLostLocationSelect] = useState('');
  const [lostCustomLocation, setLostCustomLocation] = useState('');
  const [lostPhone, setLostPhone] = useState('');
  const [lostDesc, setLostDesc] = useState('');
  const [lostFieldErrors, setLostFieldErrors] = useState<Record<string, string>>({});
  const [lostSubmitError, setLostSubmitError] = useState('');
  const [lostSubmitting, setLostSubmitting] = useState(false);
  const [lostConfirmedId, setLostConfirmedId] = useState<string | null>(null);
  const [lostNeedsSignIn, setLostNeedsSignIn] = useState(false);
  const [authActionError, setAuthActionError] = useState('');

  const handleGoogleSignIn = async () => {
    setAuthActionError('');
    const res = await signInWithGoogle();
    if (res.error) {
      setAuthActionError(res.error);
    } else if (res.user) {
      setSosNeedsSignIn(false);
      setLostNeedsSignIn(false);
      setSosSubmitError('');
      setLostSubmitError('');
    }
  };

  const resolvedSosSector =
    sosSectorSelect === OTHER_SECTOR_VALUE ? sosCustomSector : sosSectorSelect;
  const resolvedLostLocation =
    lostLocationSelect === OTHER_SECTOR_VALUE ? lostCustomLocation : lostLocationSelect;

  const handleSosSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSosSubmitError('');

    const input = {
      requesterName: sosName,
      urgencyType,
      locationSector: resolvedSosSector,
      contactPhone: sosPhone,
      notes: sosNotes,
    };

    const errs = validateSosQuickForm(input);
    setSosFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSosSubmitting(true);
    setSosNeedsSignIn(false);
    try {
      const session = user ? { user } : await ensurePilgrimSession();
      if (!session.user) {
        setSosNeedsSignIn(true);
        setSosSubmitError(
          session.error ?? 'Unable to open pilgrim session. Please dial 112 or 108 directly.',
        );
        return;
      }

      const category = mapSosTypeToAssistanceCategory(urgencyType);
      const details = buildSosAssistanceDetails(input);
      const res = await createAssistanceRequest(
        session.user.uid,
        sosName,
        category,
        details,
      );
      setSosConfirmedId(res.requestId);
      setSosName('');
      setSosSectorSelect('');
      setSosCustomSector('');
      setSosPhone('');
      setSosNotes('');
      setSosFieldErrors({});
    } catch {
      setSosSubmitError(
        'Unable to submit SOS alert right now. For immediate emergencies, please dial 112 or 108.',
      );
    } finally {
      setSosSubmitting(false);
    }
  };

  const handleLostFoundSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLostSubmitError('');

    const input = {
      reporterName: lostReporter,
      reportType,
      subjectNameOrItem: lostSubject,
      lastSeenLocation: resolvedLostLocation,
      contactPhone: lostPhone,
      description: lostDesc,
    };

    const errs = validateLostFoundQuickForm(input);
    setLostFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLostSubmitting(true);
    setLostNeedsSignIn(false);
    try {
      const session = user ? { user } : await ensurePilgrimSession();
      if (!session.user) {
        setLostNeedsSignIn(true);
        setLostSubmitError(
          session.error ?? 'Unable to open pilgrim session. Please visit Handholding Desk.',
        );
        return;
      }

      const details = buildLostFoundAssistanceDetails(input);
      const res = await createAssistanceRequest(
        session.user.uid,
        lostReporter,
        'Lost & Found',
        details,
      );
      setLostConfirmedId(res.requestId);
      setLostReporter('');
      setLostSubject('');
      setLostLocationSelect('');
      setLostCustomLocation('');
      setLostPhone('');
      setLostDesc('');
      setLostFieldErrors({});
    } catch {
      setLostSubmitError(
        'Unable to submit Lost & Found report right now. Please visit the nearest Khoya-Paya booth or call 112.',
      );
    } finally {
      setLostSubmitting(false);
    }
  };

  const helplines = [
    { code: '112', label: q.helpline112, urgent: true },
    { code: '108', label: q.helpline108, urgent: true },
    { code: '100', label: q.helpline100, urgent: false },
    { code: '101', label: q.helpline101, urgent: false },
  ];

  const urgencyChoices: { value: SosUrgencyType; label: string }[] = [
    { value: 'Medical Emergency', label: q.sosMedical },
    { value: 'Crowd / Security Distress', label: q.sosSecurity },
    { value: 'Senior / Mobility Urgent', label: q.sosSenior },
  ];

  return (
    <section
      aria-labelledby="quick-emergency-heading"
      className="scroll-mt-24 max-w-[1280px] mx-auto px-4 sm:px-6"
    >
      {/* Header + Direct Dial Helplines */}
      <div className="space-y-6 mb-7">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B91C1C]">
              <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{q.kicker}</span>
            </p>
            <h2
              id="quick-emergency-heading"
              className="font-display text-3xl sm:text-4xl font-semibold text-[#0B1F3A]"
            >
              {q.title}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{q.subtitle}</p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('handholding')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1F3A] hover:text-[#D95F02] transition-colors self-start lg:self-end cursor-pointer whitespace-nowrap"
          >
            <Compass className="w-4 h-4 text-[#D95F02]" aria-hidden="true" />
            <span>{q.openHandholdingDesk}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* One-Tap National & Medical Helplines */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {helplines.map((line) => (
            <a
              key={line.code}
              href={`tel:${line.code}`}
              className={`group flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 transition-colors ${
                line.urgent
                  ? 'bg-[#FEF2F2] border-red-200 hover:border-[#B91C1C] text-[#0B1F3A]'
                  : 'bg-white border-stone-200 hover:border-[#0B1F3A] text-[#0B1F3A]'
              }`}
            >
              <div className="min-w-0">
                <div className="font-mono text-2xl font-bold tabular-nums leading-none text-[#0B1F3A]">
                  {line.code}
                </div>
                <div className="text-xs font-medium text-slate-700 mt-1 truncate">
                  {line.label}
                </div>
              </div>
              <div className="flex flex-col items-end shrink-0">
                <span
                  className={`inline-flex items-center justify-center w-8 h-8 rounded-lg ${
                    line.urgent
                      ? 'bg-[#B91C1C] text-white'
                      : 'bg-[#0B1F3A] text-white'
                  }`}
                >
                  <PhoneCall className="w-4 h-4" aria-hidden="true" />
                </span>
                <span className="text-[11px] font-semibold text-slate-600 mt-1">
                  {q.tapToDial}
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>

      {/* Dual Interactive Forms: Emergency SOS & Khoya-Paya (Lost & Found) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Card 1: Immediate Emergency SOS */}
        <div className="lg:col-span-6 bg-white border border-red-200 rounded-xl overflow-hidden flex flex-col">
          <div className="bg-[#FEF2F2] border-b border-red-200 px-6 py-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#B91C1C] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="text-lg font-semibold text-[#0B1F3A]">{q.sosTitle}</h3>
              <p className="text-xs text-slate-700 mt-0.5">{q.sosSubtitle}</p>
            </div>
          </div>

          <div className="p-6 flex-1 flex flex-col">
            {sosConfirmedId ? (
              <div
                role="status"
                className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 space-y-4 my-auto"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-emerald-950">
                      {q.sosConfirmTitle}
                    </p>
                    <p className="font-mono text-lg font-bold text-[#0B1F3A] tabular-nums">
                      {sosConfirmedId}
                    </p>
                    <p className="text-xs text-emerald-900 leading-relaxed">
                      {q.sosConfirmBody}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigate('handholding')}
                    className="px-4 py-2 bg-[#0B1F3A] hover:bg-[#163156] text-white text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    {q.openHandholdingDesk}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSosConfirmedId(null)}
                    className="px-4 py-2 bg-white border border-stone-300 hover:bg-stone-50 text-[#0B1F3A] text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    {q.fileAnother}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSosSubmit} noValidate className="flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-4">
                  <div>
                    <span className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                      {q.sosUrgencyLabel}
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {urgencyChoices.map((choice) => {
                        const active = urgencyType === choice.value;
                        return (
                          <button
                            key={choice.value}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setUrgencyType(choice.value)}
                            className={`px-3 py-2 text-xs font-semibold rounded-lg border text-left transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#B91C1C] border-[#B91C1C] text-white'
                                : 'bg-[#FAF9F6] border-stone-200 text-[#0B1F3A] hover:border-red-300'
                            }`}
                          >
                            {choice.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="sos-caller-name"
                        className="block text-xs font-semibold text-[#0B1F3A] mb-1"
                      >
                        {q.sosNameLabel}
                      </label>
                      <input
                        id="sos-caller-name"
                        type="text"
                        value={sosName}
                        onChange={(e) => setSosName(e.target.value)}
                        placeholder={q.sosNamePlaceholder}
                        aria-invalid={Boolean(sosFieldErrors.requesterName)}
                        className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                      />
                      {sosFieldErrors.requesterName && (
                        <p role="alert" className="text-xs text-red-700 mt-1">
                          {sosFieldErrors.requesterName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="sos-phone"
                        className="block text-xs font-semibold text-[#0B1F3A] mb-1"
                      >
                        {q.sosPhoneLabel}
                      </label>
                      <input
                        id="sos-phone"
                        type="tel"
                        value={sosPhone}
                        onChange={(e) => setSosPhone(e.target.value)}
                        placeholder={q.sosPhonePlaceholder}
                        aria-invalid={Boolean(sosFieldErrors.contactPhone)}
                        className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                      />
                      {sosFieldErrors.contactPhone && (
                        <p role="alert" className="text-xs text-red-700 mt-1">
                          {sosFieldErrors.contactPhone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="sos-sector"
                      className="block text-xs font-semibold text-[#0B1F3A] mb-1"
                    >
                      {q.sosSectorLabel}
                    </label>
                    <select
                      id="sos-sector"
                      value={sosSectorSelect}
                      onChange={(e) => setSosSectorSelect(e.target.value)}
                      aria-invalid={Boolean(sosFieldErrors.locationSector)}
                      className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg bg-white focus:outline-none focus:border-[#0B1F3A]"
                    >
                      <option value="">{q.selectLocationPrompt}</option>
                      {sectorChoices.map((sec) => (
                        <option key={sec.value} value={sec.value}>
                          {sec.label}
                        </option>
                      ))}
                    </select>
                    {sosSectorSelect === OTHER_SECTOR_VALUE && (
                      <input
                        id="sos-custom-sector"
                        type="text"
                        value={sosCustomSector}
                        onChange={(e) => setSosCustomSector(e.target.value)}
                        placeholder={q.sosCustomSectorPlaceholder}
                        aria-label={q.sosCustomSectorPlaceholder}
                        className="mt-2 w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                      />
                    )}
                    {sosFieldErrors.locationSector && (
                      <p role="alert" className="text-xs text-red-700 mt-1">
                        {sosFieldErrors.locationSector}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="sos-notes"
                      className="block text-xs font-semibold text-[#0B1F3A] mb-1"
                    >
                      {q.sosNotesLabel}
                    </label>
                    <textarea
                      id="sos-notes"
                      rows={2}
                      value={sosNotes}
                      onChange={(e) => setSosNotes(e.target.value)}
                      placeholder={q.sosNotesPlaceholder}
                      aria-invalid={Boolean(sosFieldErrors.notes)}
                      className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                    />
                    {sosFieldErrors.notes && (
                      <p role="alert" className="text-xs text-red-700 mt-1">
                        {sosFieldErrors.notes}
                      </p>
                    )}
                  </div>

                  {sosSubmitError && (
                    <div role="alert" className="text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg p-3 space-y-2">
                      <p>{sosSubmitError}</p>
                      <div className="flex flex-wrap items-center gap-2">
                        {sosNeedsSignIn && !user && (
                          <button
                            type="button"
                            onClick={() => void handleGoogleSignIn()}
                            className="px-3 py-1.5 bg-[#0B1F3A] hover:bg-[#163156] text-white text-xs font-semibold rounded-md cursor-pointer"
                          >
                            {t.common.signInGoogle}
                          </button>
                        )}
                        <a
                          href="tel:112"
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#B91C1C] text-white text-xs font-semibold rounded-md"
                        >
                          <PhoneCall className="w-3 h-3" aria-hidden="true" />
                          <span>112</span>
                        </a>
                      </div>
                      {authActionError && (
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-amber-900">
                          <span>{authActionError}</span>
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
                </div>

                <div className="space-y-2 mt-auto pt-1">
                  <button
                    type="submit"
                    disabled={sosSubmitting}
                    className="w-full py-2.5 px-4 bg-[#B91C1C] hover:bg-[#991B1B] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    {sosSubmitting ? q.sosSubmitting : q.sosSubmit}
                  </button>
                  <p className="text-[11px] text-slate-500 text-center">
                    {q.sosLifeThreatNote}
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Card 2: Khoya-Paya · Lost & Found Desk */}
        <div className="lg:col-span-6 bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col">
          <div className="bg-[#0B1F3A] text-white px-6 py-4 flex items-start gap-3">
            <Search className="w-5 h-5 text-[#F4A261] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="text-lg font-semibold text-white">{q.lostTitle}</h3>
              <p className="text-xs text-white/75 mt-0.5">{q.lostSubtitle}</p>
            </div>
          </div>

          <div className="p-6 flex-1 flex flex-col">
            {lostConfirmedId ? (
              <div
                role="status"
                className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 space-y-4 my-auto"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-emerald-950">
                      {q.lostConfirmTitle}
                    </p>
                    <p className="font-mono text-lg font-bold text-[#0B1F3A] tabular-nums">
                      {lostConfirmedId}
                    </p>
                    <p className="text-xs text-emerald-900 leading-relaxed">
                      {q.lostConfirmBody}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigate('handholding')}
                    className="px-4 py-2 bg-[#0B1F3A] hover:bg-[#163156] text-white text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    {q.openHandholdingDesk}
                  </button>
                  <button
                    type="button"
                    onClick={() => setLostConfirmedId(null)}
                    className="px-4 py-2 bg-white border border-stone-300 hover:bg-stone-50 text-[#0B1F3A] text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    {q.fileAnother}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleLostFoundSubmit} noValidate className="flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-4">
                  <div>
                    <span className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                      {q.lostTypeLabel}
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(
                        [
                          { value: 'Missing Person', label: q.lostTypePerson },
                          { value: 'Lost Item', label: q.lostTypeItem },
                        ] as const
                      ).map((opt) => {
                        const active = reportType === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setReportType(opt.value)}
                            className={`px-3 py-2 text-xs font-semibold rounded-lg border text-left transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#0B1F3A] border-[#0B1F3A] text-white'
                                : 'bg-[#FAF9F6] border-stone-200 text-[#0B1F3A] hover:border-[#0B1F3A]/50'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="lost-reporter-name"
                        className="block text-xs font-semibold text-[#0B1F3A] mb-1"
                      >
                        {q.lostReporterLabel}
                      </label>
                      <input
                        id="lost-reporter-name"
                        type="text"
                        value={lostReporter}
                        onChange={(e) => setLostReporter(e.target.value)}
                        placeholder={q.lostReporterPlaceholder}
                        aria-invalid={Boolean(lostFieldErrors.reporterName)}
                        className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                      />
                      {lostFieldErrors.reporterName && (
                        <p role="alert" className="text-xs text-red-700 mt-1">
                          {lostFieldErrors.reporterName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="lost-phone"
                        className="block text-xs font-semibold text-[#0B1F3A] mb-1"
                      >
                        {q.lostPhoneLabel}
                      </label>
                      <input
                        id="lost-phone"
                        type="tel"
                        value={lostPhone}
                        onChange={(e) => setLostPhone(e.target.value)}
                        placeholder={q.sosPhonePlaceholder}
                        aria-invalid={Boolean(lostFieldErrors.contactPhone)}
                        className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                      />
                      {lostFieldErrors.contactPhone && (
                        <p role="alert" className="text-xs text-red-700 mt-1">
                          {lostFieldErrors.contactPhone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="lost-subject"
                        className="block text-xs font-semibold text-[#0B1F3A] mb-1"
                      >
                        {reportType === 'Missing Person'
                          ? q.lostSubjectPersonLabel
                          : q.lostSubjectItemLabel}
                      </label>
                      <input
                        id="lost-subject"
                        type="text"
                        value={lostSubject}
                        onChange={(e) => setLostSubject(e.target.value)}
                        placeholder={
                          reportType === 'Missing Person'
                            ? q.lostSubjectPersonPlaceholder
                            : q.lostSubjectItemPlaceholder
                        }
                        aria-invalid={Boolean(lostFieldErrors.subjectNameOrItem)}
                        className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                      />
                      {lostFieldErrors.subjectNameOrItem && (
                        <p role="alert" className="text-xs text-red-700 mt-1">
                          {lostFieldErrors.subjectNameOrItem}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="lost-location"
                        className="block text-xs font-semibold text-[#0B1F3A] mb-1"
                      >
                        {q.lostLocationLabel}
                      </label>
                      <select
                        id="lost-location"
                        value={lostLocationSelect}
                        onChange={(e) => setLostLocationSelect(e.target.value)}
                        aria-invalid={Boolean(lostFieldErrors.lastSeenLocation)}
                        className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg bg-white focus:outline-none focus:border-[#0B1F3A]"
                      >
                        <option value="">{q.selectLocationPrompt}</option>
                        {sectorChoices.map((sec) => (
                          <option key={sec.value} value={sec.value}>
                            {sec.label}
                          </option>
                        ))}
                      </select>
                      {lostFieldErrors.lastSeenLocation && (
                        <p role="alert" className="text-xs text-red-700 mt-1">
                          {lostFieldErrors.lastSeenLocation}
                        </p>
                      )}
                    </div>
                  </div>

                  {lostLocationSelect === OTHER_SECTOR_VALUE && (
                    <input
                      id="lost-custom-location"
                      type="text"
                      value={lostCustomLocation}
                      onChange={(e) => setLostCustomLocation(e.target.value)}
                      placeholder={q.sosCustomSectorPlaceholder}
                      aria-label={q.sosCustomSectorPlaceholder}
                      className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                    />
                  )}

                  <div>
                    <label
                      htmlFor="lost-desc"
                      className="block text-xs font-semibold text-[#0B1F3A] mb-1"
                    >
                      {q.lostDescLabel}
                    </label>
                    <textarea
                      id="lost-desc"
                      rows={2}
                      value={lostDesc}
                      onChange={(e) => setLostDesc(e.target.value)}
                      placeholder={q.lostDescPlaceholder}
                      aria-invalid={Boolean(lostFieldErrors.description)}
                      className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                    />
                    {lostFieldErrors.description && (
                      <p role="alert" className="text-xs text-red-700 mt-1">
                        {lostFieldErrors.description}
                      </p>
                    )}
                  </div>

                  {lostSubmitError && (
                    <div role="alert" className="text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg p-3 space-y-2">
                      <p>{lostSubmitError}</p>
                      {lostNeedsSignIn && !user && (
                        <button
                          type="button"
                          onClick={() => void handleGoogleSignIn()}
                          className="px-3 py-1.5 bg-[#0B1F3A] hover:bg-[#163156] text-white text-xs font-semibold rounded-md cursor-pointer"
                        >
                          {t.common.signInGoogle}
                        </button>
                      )}
                      {authActionError && (
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-amber-900">
                          <span>{authActionError}</span>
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
                </div>

                <div className="space-y-2 mt-auto pt-1">
                  <button
                    type="submit"
                    disabled={lostSubmitting}
                    className="w-full py-2.5 px-4 bg-[#D95F02] hover:bg-[#C25200] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    {lostSubmitting ? q.lostSubmitting : q.lostSubmit}
                  </button>
                  <p className="text-[11px] text-slate-500 text-center">
                    {q.lostDeskNote}
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
