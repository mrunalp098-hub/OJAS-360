import type {
  FaqEntry,
  InternationalVisitorFormInput,
  KumbhEvent,
  VolunteerFormInput,
  VolunteerPublicProfile,
} from '../types/kumbh';

export function generateRegistrationId(
  prefix: 'VOL' | 'INT' | 'REQ',
  now: Date = new Date(),
  randomSuffix?: string,
): string {
  const yy = String(now.getUTCFullYear()).slice(-2);
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const suffix =
    randomSuffix ??
    Math.random().toString(36).substring(2, 6).toUpperCase();
  const cleanSuffix = suffix.replace(/[^A-Z0-9]/gi, '').toUpperCase().padEnd(4, 'X').slice(0, 6);
  return `KMN-${prefix}-${yy}${mm}-${cleanSuffix}`;
}

export function maskPassportNumber(passportNumber: string): string {
  const trimmed = passportNumber.trim();
  if (trimmed.length <= 4) {
    return '••••';
  }
  const visible = trimmed.slice(-4);
  return `${'•'.repeat(Math.max(4, trimmed.length - 4))}${visible}`;
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

export function getCountdownParts(
  targetIso: string,
  now: Date = new Date(),
): CountdownParts {
  const targetMs = new Date(targetIso).getTime();
  const diffMs = targetMs - now.getTime();
  if (Number.isNaN(targetMs) || diffMs <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, isPast: false };
}

export interface EventFilterCriteria {
  search?: string;
  category?: string;
  location?: string;
  date?: string;
  includeUnpublished?: boolean;
}

export function filterEvents(
  events: KumbhEvent[],
  criteria: EventFilterCriteria,
): KumbhEvent[] {
  const searchTerm = (criteria.search ?? '').trim().toLowerCase();
  return events.filter((ev) => {
    if (!criteria.includeUnpublished && !ev.published) return false;
    if (criteria.category && criteria.category !== 'All' && ev.category !== criteria.category) {
      return false;
    }
    if (criteria.location && criteria.location !== 'All' && ev.location !== criteria.location) {
      return false;
    }
    if (criteria.date && ev.date !== criteria.date) {
      return false;
    }
    if (searchTerm) {
      const haystack = `${ev.title} ${ev.location} ${ev.description} ${ev.category}`.toLowerCase();
      if (!haystack.includes(searchTerm)) return false;
    }
    return true;
  });
}

export interface VolunteerFilterCriteria {
  search?: string;
  status?: string;
  areaOfInterest?: string;
  language?: string;
}

export function filterVolunteers(
  volunteers: VolunteerPublicProfile[],
  criteria: VolunteerFilterCriteria,
): VolunteerPublicProfile[] {
  const searchTerm = (criteria.search ?? '').trim().toLowerCase();
  return volunteers.filter((v) => {
    if (criteria.status && criteria.status !== 'All' && v.status !== criteria.status) {
      return false;
    }
    if (
      criteria.areaOfInterest &&
      criteria.areaOfInterest !== 'All' &&
      v.areaOfInterest !== criteria.areaOfInterest
    ) {
      return false;
    }
    if (
      criteria.language &&
      criteria.language !== 'All' &&
      !v.languagesKnown.some((l) => l.toLowerCase() === criteria.language?.toLowerCase())
    ) {
      return false;
    }
    if (searchTerm) {
      const haystack = [
        v.fullName,
        v.registrationId,
        v.city,
        v.state,
        v.assignedDepartment,
        v.areaOfInterest,
        ...v.skills,
        ...v.languagesKnown,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(searchTerm)) return false;
    }
    return true;
  });
}

export function validateVolunteerForm(
  input: VolunteerFormInput,
): Record<string, string> {
  const errors: Record<string, string> = {};
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!input.fullName || input.fullName.trim().length < 2 || input.fullName.trim().length > 120) {
    errors.fullName = 'Please enter your full name (2–120 characters).';
  }
  const ageNum = typeof input.age === 'number' ? input.age : Number(input.age);
  if (!Number.isInteger(ageNum) || ageNum < 18 || ageNum > 95) {
    errors.age = 'Volunteers must be between 18 and 95 years old.';
  }
  if (!input.mobileNumber || input.mobileNumber.trim().length < 7 || input.mobileNumber.trim().length > 24) {
    errors.mobileNumber = 'Please enter a valid mobile number.';
  }
  if (!input.email || !emailRegex.test(input.email.trim()) || input.email.trim().length > 200) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!input.city || input.city.trim().length < 2) {
    errors.city = 'City is required.';
  }
  if (!input.state || input.state.trim().length < 2) {
    errors.state = 'State is required.';
  }
  if (!input.languagesKnown || input.languagesKnown.length === 0) {
    errors.languagesKnown = 'Select at least one language known.';
  }
  if (!input.skills || input.skills.length === 0) {
    errors.skills = 'Select at least one skill.';
  }
  if (!input.areaOfInterest || input.areaOfInterest.trim().length < 2) {
    errors.areaOfInterest = 'Please select an area of interest.';
  }
  if (!input.preferredDates || input.preferredDates.trim().length < 2) {
    errors.preferredDates = 'Preferred volunteering dates are required.';
  }
  if (!input.availableSlots || input.availableSlots.trim().length < 2) {
    errors.availableSlots = 'Available time slot is required.';
  }
  if (!input.emergencyContact || input.emergencyContact.trim().length < 5) {
    errors.emergencyContact = 'Emergency contact name and number are required.';
  }
  if (!input.address || input.address.trim().length < 5) {
    errors.address = 'Residential address is required (min 5 characters).';
  }
  if (!input.consentAccepted) {
    errors.consentAccepted = 'You must accept the volunteer code of conduct and privacy consent.';
  }
  return errors;
}

export function validateInternationalVisitorForm(
  input: InternationalVisitorFormInput,
): Record<string, string> {
  const errors: Record<string, string> = {};
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!input.fullNamePassport || input.fullNamePassport.trim().length < 2) {
    errors.fullNamePassport = 'Full name as per passport is required.';
  }
  if (!input.nationality || input.nationality.trim().length < 2) {
    errors.nationality = 'Nationality is required.';
  }
  if (!input.countryOfResidence || input.countryOfResidence.trim().length < 2) {
    errors.countryOfResidence = 'Country of residence is required.';
  }
  if (!input.email || !emailRegex.test(input.email.trim())) {
    errors.email = 'Valid email address is required.';
  }
  if (!input.mobileWithCountryCode || input.mobileWithCountryCode.trim().length < 7) {
    errors.mobileWithCountryCode = 'Mobile number with country code is required.';
  }
  if (!input.passportNumber || input.passportNumber.trim().length < 4 || input.passportNumber.trim().length > 30) {
    errors.passportNumber = 'Valid passport number (4–30 characters) is required.';
  }
  if (!input.visaType || input.visaType.trim().length < 2) {
    errors.visaType = 'Visa type is required.';
  }
  if (!input.indiaArrivalDate) {
    errors.indiaArrivalDate = 'India arrival date is required.';
  }
  if (!input.indiaDepartureDate) {
    errors.indiaDepartureDate = 'India departure date is required.';
  }
  if (!input.nashikArrivalDate) {
    errors.nashikArrivalDate = 'Expected Nashik arrival date is required.';
  }
  if (!input.nashikDepartureDate) {
    errors.nashikDepartureDate = 'Expected Nashik departure date is required.';
  }
  if (
    input.indiaArrivalDate &&
    input.indiaDepartureDate &&
    input.indiaDepartureDate < input.indiaArrivalDate
  ) {
    errors.indiaDepartureDate = 'India departure date cannot precede arrival date.';
  }
  if (
    input.nashikArrivalDate &&
    input.nashikDepartureDate &&
    input.nashikDepartureDate < input.nashikArrivalDate
  ) {
    errors.nashikDepartureDate = 'Nashik departure date cannot precede arrival date.';
  }
  if (!Number.isInteger(input.visitorCount) || input.visitorCount < 1 || input.visitorCount > 50) {
    errors.visitorCount = 'Number of visitors must be between 1 and 50.';
  }
  if (!input.emergencyContact || input.emergencyContact.trim().length < 5) {
    errors.emergencyContact = 'Emergency contact is required.';
  }
  if (!input.languagePreference || input.languagePreference.trim().length < 2) {
    errors.languagePreference = 'Language preference is required.';
  }
  if (!input.privacyConsent) {
    errors.privacyConsent = 'Privacy consent is required to register visitor details.';
  }
  return errors;
}

export function sanitizeCsvCell(value: unknown): string {
  const raw = value == null ? '' : String(value);
  // Neutralize CSV formula injection (=, +, -, @, tab, CR)
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  const escaped = neutralized.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function serializeToCsv<T extends Record<string, unknown>>(
  rows: T[],
  columns: { key: keyof T; header: string }[],
): string {
  const headerLine = columns.map((c) => sanitizeCsvCell(c.header)).join(',');
  const dataLines = rows.map((row) =>
    columns
      .map((c) => {
        const val = row[c.key];
        if (Array.isArray(val)) {
          return sanitizeCsvCell(val.join('; '));
        }
        return sanitizeCsvCell(val);
      })
      .join(','),
  );
  return [headerLine, ...dataLines].join('\r\n');
}

export function matchFaqAssistant(
  queryText: string,
  faqs: FaqEntry[],
): { matched: FaqEntry | null; related: FaqEntry[]; fallbackMessage: string } {
  const normalized = queryText.trim().toLowerCase();
  if (!normalized) {
    return {
      matched: null,
      related: faqs.slice(0, 3),
      fallbackMessage:
        'Please ask a question about reaching Nashik, ghat access, medical support, accessibility, international visitor registration, or official date status.',
    };
  }

  const tokens = normalized
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2);

  const scored = faqs
    .map((faq) => {
      let score = 0;
      const qLower = faq.question.toLowerCase();
      const aLower = faq.answer.toLowerCase();
      for (const kw of faq.keywords) {
        if (normalized.includes(kw.toLowerCase())) {
          score += 4;
        }
      }
      for (const token of tokens) {
        if (qLower.includes(token)) score += 2;
        if (aLower.includes(token)) score += 1;
      }
      return { faq, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    return {
      matched: null,
      related: faqs.slice(0, 3),
      fallbackMessage:
        'No verified FAQ entry directly matches that query yet. This informational assistant only answers from verified pilgrim guidance and never invents official dates or policies. You may browse the sections above or submit an Assistance Request for human support.',
    };
  }

  return {
    matched: scored[0].faq,
    related: scored.slice(1, 3).map((s) => s.faq),
    fallbackMessage: '',
  };
}

export function buildRegistrationSlipText(fields: {
  title: string;
  registrationId: string;
  lines: [string, string][];
  disclaimer?: string;
}): string {
  const divider = '--------------------------------------------------';
  const rows = fields.lines.map(([label, val]) => `${label}: ${val}`);
  return [
    `OJAS 360 — Simhastha Kumbh Mela Nashik 2027`,
    fields.title,
    divider,
    `Registration ID: ${fields.registrationId}`,
    ...rows,
    divider,
    fields.disclaimer ?? 'Keep this Registration ID for local desk coordination.',
  ].join('\n');
}

export type SosUrgencyType =
  | 'Medical Emergency'
  | 'Crowd / Security Distress'
  | 'Senior / Mobility Urgent';

export type LostFoundReportType = 'Missing Person' | 'Lost Item';

export interface SosQuickFormInput {
  requesterName: string;
  urgencyType: SosUrgencyType;
  locationSector: string;
  contactPhone?: string;
  notes: string;
}

export interface LostFoundQuickFormInput {
  reporterName: string;
  reportType: LostFoundReportType;
  subjectNameOrItem: string;
  lastSeenLocation: string;
  contactPhone?: string;
  description: string;
}

export function mapSosTypeToAssistanceCategory(
  urgencyType: SosUrgencyType,
): 'Medical Guidance' | 'General' | 'Senior Citizen' {
  switch (urgencyType) {
    case 'Medical Emergency':
      return 'Medical Guidance';
    case 'Senior / Mobility Urgent':
      return 'Senior Citizen';
    case 'Crowd / Security Distress':
    default:
      return 'General';
  }
}

export function buildSosAssistanceDetails(input: SosQuickFormInput): string {
  const phone = input.contactPhone?.trim() || 'Not provided';
  const formatted = `[EMERGENCY SOS - ${input.urgencyType}] Sector/Ghat: ${input.locationSector.trim()} | Contact: ${phone} | Situation: ${input.notes.trim()}`;
  return formatted.slice(0, 1000);
}

export function validateSosQuickForm(
  input: SosQuickFormInput,
): Record<string, string> {
  const errors: Record<string, string> = {};
  const cleanName = input.requesterName.trim();
  const cleanLocation = input.locationSector.trim();
  const cleanNotes = input.notes.trim();

  if (cleanName.length < 2 || cleanName.length > 120) {
    errors.requesterName = 'Please enter caller/pilgrim name (2–120 characters).';
  }
  if (cleanLocation.length < 2 || cleanLocation.length > 120) {
    errors.locationSector = 'Please select or enter the current ghat or sector.';
  }
  if (cleanNotes.length < 5) {
    errors.notes = 'Please briefly describe the emergency (at least 5 characters).';
  }
  if (input.contactPhone && input.contactPhone.trim().length > 0 && input.contactPhone.trim().length < 7) {
    errors.contactPhone = 'Enter a valid callback phone number or leave blank.';
  }
  return errors;
}

export function buildLostFoundAssistanceDetails(
  input: LostFoundQuickFormInput,
): string {
  const phone = input.contactPhone?.trim() || 'Not provided';
  const formatted = `[LOST & FOUND - ${input.reportType}] Subject/Item: ${input.subjectNameOrItem.trim()} | Last Seen: ${input.lastSeenLocation.trim()} | Contact: ${phone} | Details: ${input.description.trim()}`;
  return formatted.slice(0, 1000);
}

export function validateLostFoundQuickForm(
  input: LostFoundQuickFormInput,
): Record<string, string> {
  const errors: Record<string, string> = {};
  const cleanReporter = input.reporterName.trim();
  const cleanSubject = input.subjectNameOrItem.trim();
  const cleanLocation = input.lastSeenLocation.trim();
  const cleanDesc = input.description.trim();

  if (cleanReporter.length < 2 || cleanReporter.length > 120) {
    errors.reporterName = 'Please enter reporter name (2–120 characters).';
  }
  if (cleanSubject.length < 2 || cleanSubject.length > 120) {
    errors.subjectNameOrItem =
      input.reportType === 'Missing Person'
        ? 'Please enter the missing person’s name.'
        : 'Please enter the lost item or document name.';
  }
  if (cleanLocation.length < 2 || cleanLocation.length > 120) {
    errors.lastSeenLocation = 'Please enter the last seen ghat or transit sector.';
  }
  if (cleanDesc.length < 5) {
    errors.description = 'Please share identifying details (clothing, age, color, etc.).';
  }
  if (input.contactPhone && input.contactPhone.trim().length > 0 && input.contactPhone.trim().length < 7) {
    errors.contactPhone = 'Enter a valid callback phone number or leave blank.';
  }
  return errors;
}
