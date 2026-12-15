import {
  Calendar,
  CheckCircle2,
  Download,
  MapPin,
  QrCode,
  Trash2,
  Users,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { KUMBH_DIRECTORY_PLACES } from '../data/kumbhDirectoryData';
import type { TranslationBundle } from '../data/translations';
import {
  createDigitalPass,
  fetchMyDigitalPasses,
  updateDigitalPassStatus,
} from '../services/kumbhService';
import type {
  DigitalPassFormInput,
  DigitalPassRecord,
  PassType,
} from '../types/kumbh';
import {
  buildRegistrationSlipText,
  generateRegistrationId,
  validateDigitalPassForm,
} from '../utils/platformLogic';
import { QrCodeSvg } from './QrCodeSvg';

interface BookingsPageProps {
  t: TranslationBundle;
  user: User | null;
  presetSector?: string;
}

const LOCAL_PASSES_KEY = 'ojas_digital_passes_v1';

function readLocalPasses(): DigitalPassRecord[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_PASSES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalPasses(passes: DigitalPassRecord[]) {
  try {
    window.localStorage.setItem(LOCAL_PASSES_KEY, JSON.stringify(passes.slice(0, 30)));
  } catch {
    // Ignore quota limits
  }
}

export function BookingsPage({ t, user, presetSector }: BookingsPageProps) {
  const b = t.superApp.bookingsPage;
  const venueOptions = [
    ...KUMBH_DIRECTORY_PLACES.filter(
      (p) => p.category === 'ghat' || p.category === 'temple' || p.category === 'transport',
    ).map((p) => p.name),
    'Kumbh Experience Centre',
  ];

  const [form, setForm] = useState<DigitalPassFormInput>({
    pilgrimName: user?.displayName ?? '',
    passType: 'Snan Slot',
    sectorLocation: presetSector || 'Ramkund Ghat',
    scheduledDate: '2027-08-15',
    timeSlot: '06:00 AM - 08:00 AM',
    groupSize: 2,
  });

  useEffect(() => {
    if (presetSector) {
      setForm((prev) => ({ ...prev, sectorLocation: presetSector }));
    }
  }, [presetSector]);

  const [passes, setPasses] = useState<DigitalPassRecord[]>(() =>
    typeof window !== 'undefined' ? readLocalPasses() : [],
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!user || user.isAnonymous) return;
    let active = true;
    fetchMyDigitalPasses(user.uid)
      .then((cloudPasses) => {
        if (!active) return;
        const localPasses = readLocalPasses();
        const mergedMap = new Map<string, DigitalPassRecord>();
        for (const p of cloudPasses) mergedMap.set(p.passId, p);
        for (const p of localPasses) {
          if (!mergedMap.has(p.passId)) mergedMap.set(p.passId, p);
        }
        const merged = Array.from(mergedMap.values());
        setPasses(merged);
        writeLocalPasses(merged);
      })
      .catch(() => {
        // Keep local offline cache silently
      });
    return () => {
      active = false;
    };
  }, [user]);

  const passTypeOptions: { value: PassType; label: string }[] = [
    { value: 'Snan Slot', label: b.passTypes.snan },
    { value: 'Peak Shuttle', label: b.passTypes.shuttle },
    { value: 'Experience Centre', label: b.passTypes.centre },
    { value: 'Ghat Darshan', label: b.passTypes.darshan },
  ];

  const slotOptions = [
    '05:00 AM - 06:30 AM',
    '06:00 AM - 08:00 AM',
    '09:00 AM - 11:00 AM',
    '04:00 PM - 06:00 PM',
    '06:30 PM - 08:30 PM (Evening Aarti)',
  ];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback('');
    const validationErrors = validateDigitalPassForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setSubmitting(true);

    let createdRecord: DigitalPassRecord | null = null;
    if (user && !user.isAnonymous) {
      try {
        createdRecord = await createDigitalPass(user.uid, form);
      } catch {
        // Fall through to local offline pass generation if network/permissions unavailable
      }
    }

    if (!createdRecord) {
      const passId = generateRegistrationId('PAS');
      createdRecord = {
        id: `local_${Date.now()}`,
        passId,
        ownerUid: user?.uid ?? 'offline-guest',
        pilgrimName: form.pilgrimName.trim(),
        passType: form.passType,
        sectorLocation: form.sectorLocation.trim(),
        scheduledDate: form.scheduledDate,
        timeSlot: form.timeSlot,
        groupSize: Number(form.groupSize),
        qrToken: `OJAS360|${passId}|${form.passType}|${form.scheduledDate}`,
        status: 'Active',
      };
    }

    const updated = [createdRecord, ...passes];
    setPasses(updated);
    writeLocalPasses(updated);
    setSubmitting(false);
    setFeedback(createdRecord.passId);
  };

  const handleCancelPass = async (pass: DigitalPassRecord) => {
    const updated = passes.map((p) =>
      p.passId === pass.passId ? { ...p, status: 'Cancelled' as const } : p,
    );
    setPasses(updated);
    writeLocalPasses(updated);

    if (user && !user.isAnonymous && !pass.id.startsWith('local_')) {
      try {
        await updateDigitalPassStatus(pass.id, 'Cancelled');
      } catch {
        // Offline / local pass updated cleanly
      }
    }
  };

  const handleDownloadSlip = (pass: DigitalPassRecord) => {
    const content = buildRegistrationSlipText({
      title: `QR Digital Pass — ${pass.passType}`,
      registrationId: pass.passId,
      lines: [
        ['Pilgrim Name', pass.pilgrimName],
        ['Sector / Venue', pass.sectorLocation],
        ['Date', pass.scheduledDate],
        ['Time Window', pass.timeSlot],
        ['Group Size', String(pass.groupSize)],
        ['Status', pass.status],
        ['QR Token', pass.qrToken],
      ],
      disclaimer:
        'Present this Pass ID or QR code in the OJAS 360 app at the ghat holding gate or shuttle bay.',
    });
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${pass.passId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-[1280px] mx-auto px-3.5 sm:px-6 py-6 sm:py-10 space-y-10">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#D95F02]">
          <QrCode className="w-4 h-4" aria-hidden="true" />
          <span>{t.superApp.superHome.heroEyebrow}</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0D2C3A]">
          {b.title}
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">{b.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Create Digital QR Pass Form */}
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="lg:col-span-5 bg-white border border-stone-200 rounded-3xl p-6 space-y-4"
        >
          <h2 className="font-display text-2xl font-semibold text-[#0D2C3A]">
            {b.formTitle}
          </h2>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-600">
              {b.pilgrimNameLabel}
            </span>
            <input
              type="text"
              value={form.pilgrimName}
              onChange={(e) => setForm({ ...form, pilgrimName: e.target.value })}
              placeholder={b.pilgrimNamePlaceholder}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#FAF8F4] border border-stone-200 text-sm text-[#0B1F3A]"
            />
            {errors.pilgrimName && (
              <p className="text-xs text-rose-700">{errors.pilgrimName}</p>
            )}
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-600">
              {b.passTypeLabel}
            </span>
            <select
              value={form.passType}
              onChange={(e) =>
                setForm({ ...form, passType: e.target.value as PassType })
              }
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#FAF8F4] border border-stone-200 text-sm text-[#0B1F3A]"
            >
              {passTypeOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-600">
              {b.locationLabel}
            </span>
            <select
              value={form.sectorLocation}
              onChange={(e) => setForm({ ...form, sectorLocation: e.target.value })}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#FAF8F4] border border-stone-200 text-sm text-[#0B1F3A]"
            >
              {venueOptions.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-600">
                {b.dateLabel}
              </span>
              <input
                type="date"
                value={form.scheduledDate}
                onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#FAF8F4] border border-stone-200 text-sm text-[#0B1F3A]"
              />
              {errors.scheduledDate && (
                <p className="text-xs text-rose-700">{errors.scheduledDate}</p>
              )}
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-600">
                {b.groupSizeLabel}
              </span>
              <input
                type="number"
                min={1}
                max={20}
                value={form.groupSize}
                onChange={(e) =>
                  setForm({ ...form, groupSize: Math.max(1, Number(e.target.value) || 1) })
                }
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#FAF8F4] border border-stone-200 text-sm text-[#0B1F3A]"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-600">
              {b.slotLabel}
            </span>
            <select
              value={form.timeSlot}
              onChange={(e) => setForm({ ...form, timeSlot: e.target.value })}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#FAF8F4] border border-stone-200 text-sm text-[#0B1F3A]"
            >
              {slotOptions.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </label>

          {feedback && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 flex items-center gap-2.5 text-xs text-emerald-900">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                QR Pass Ready: <strong className="font-mono">{feedback}</strong>
              </span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#D95F02] hover:bg-[#C25200] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
          >
            {submitting ? b.generatingBtn : b.generateBtn}
          </button>

          <p className="text-[11px] text-slate-500 leading-relaxed">
            {b.offlineSavedNote}
          </p>
        </form>

        {/* Active Digital QR Passes List */}
        <section className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0D2C3A]">
            {b.myPassesTitle}
          </h2>

          {passes.length === 0 ? (
            <div className="bg-white border border-stone-200 rounded-3xl p-8 text-center space-y-2">
              <QrCode className="w-8 h-8 text-[#D95F02] mx-auto" aria-hidden="true" />
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                {b.emptyPasses}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {passes.map((pass) => {
                const isCancelled = pass.status === 'Cancelled';
                return (
                  <article
                    key={pass.passId}
                    className={`bg-white border rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row items-center sm:items-stretch gap-5 ${
                      isCancelled ? 'border-stone-200 opacity-70' : 'border-stone-200'
                    }`}
                  >
                    <div className="flex flex-col items-center gap-2 shrink-0">
                      <QrCodeSvg
                        value={pass.qrToken}
                        sizePx={132}
                        label={`Digital pass QR ${pass.passId}`}
                      />
                      <span className="font-mono text-[11px] font-semibold text-[#0D2C3A]">
                        {pass.passId}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between space-y-3 w-full">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#D95F02]">
                            {pass.passType}
                          </span>
                          <span
                            className={`text-xs font-semibold px-2.5 py-0.5 rounded-lg ${
                              isCancelled
                                ? 'bg-stone-100 text-slate-500'
                                : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            }`}
                          >
                            {isCancelled ? b.statusCancelled : b.statusActive}
                          </span>
                        </div>
                        <h3 className="text-lg font-semibold text-[#0D2C3A] truncate">
                          {pass.pilgrimName}
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-600 pt-1">
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-[#D95F02] shrink-0" aria-hidden="true" />
                            <span className="truncate">{pass.sectorLocation}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Users className="w-3.5 h-3.5 text-[#D95F02] shrink-0" aria-hidden="true" />
                            <span>{pass.groupSize}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5 sm:col-span-2">
                            <Calendar className="w-3.5 h-3.5 text-[#D95F02] shrink-0" aria-hidden="true" />
                            <span>
                              {pass.scheduledDate} · {pass.timeSlot}
                            </span>
                          </span>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2">
                        <p className="text-[11px] text-slate-500">{b.qrHint}</p>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleDownloadSlip(pass)}
                            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FAF8F4] hover:bg-stone-100 border border-stone-200 text-xs font-semibold text-[#0D2C3A] inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{b.downloadSlip}</span>
                          </button>
                          {!isCancelled && (
                            <button
                              type="button"
                              onClick={() => void handleCancelPass(pass)}
                              className="min-h-[38px] px-3 py-1.5 rounded-xl border border-stone-200 hover:bg-rose-50 hover:text-rose-700 text-xs font-medium text-slate-600 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{b.cancelPass}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
