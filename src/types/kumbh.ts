export type LanguageCode = 'en' | 'hi' | 'mr';

export type NavRoute =
  | 'home'
  | 'schedule'
  | 'important-dates'
  | 'volunteer'
  | 'international-visitors'
  | 'handholding'
  | 'experience-centre'
  | 'about-kumbh'
  | 'admin';

export type EventCategory =
  | 'Shahi Snan'
  | 'Religious Ceremony'
  | 'Cultural Program'
  | 'Spiritual Discourse'
  | 'Civic Briefing';

export type VerificationStatus =
  | 'SAMPLE / Awaiting Official Confirmation'
  | 'Awaiting Official Confirmation'
  | 'Tentative Draft'
  | 'Verified';

export interface KumbhEvent {
  id: string;
  title: string;
  category: EventCategory;
  date: string; // YYYY-MM-DD
  startTime: string;
  endTime?: string;
  location: string;
  description: string;
  verificationStatus: 'SAMPLE / Awaiting Official Confirmation' | 'Tentative Draft' | 'Verified';
  published: boolean;
  isTodayDemo?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ImportantDateType =
  | 'Major Bathing Date'
  | 'Ceremony'
  | 'Religious Event'
  | 'Cultural Event'
  | 'Registration Deadline'
  | 'Public Advisory';

export interface ImportantDateItem {
  id: string;
  title: string;
  dateLabel: string;
  isoDate: string;
  type: ImportantDateType;
  summary: string;
  verificationStatus: 'SAMPLE / Awaiting Official Confirmation' | 'Awaiting Official Confirmation' | 'Verified';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type AnnouncementSeverity = 'Info' | 'Advisory' | 'Urgent';

export interface AnnouncementItem {
  id: string;
  title: string;
  body: string;
  severity: AnnouncementSeverity;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type VolunteerStatus =
  | 'Pending'
  | 'Approved'
  | 'Assigned'
  | 'Active'
  | 'Completed';

export interface VolunteerPublicProfile {
  id: string;
  registrationId: string;
  ownerUid: string;
  fullName: string;
  city: string;
  state: string;
  languagesKnown: string[];
  skills: string[];
  areaOfInterest: string;
  preferredDates: string;
  availableSlots: string;
  assignedDepartment: string;
  status: VolunteerStatus;
  experienceSummary?: string;
  profilePhotoUrl?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface VolunteerPrivatePii {
  ownerUid: string;
  age: number;
  gender?: string;
  mobileNumber: string;
  email: string;
  address: string;
  emergencyContact: string;
  consentAccepted: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface VolunteerFormInput {
  fullName: string;
  profilePhotoUrl?: string;
  age: number | '';
  gender?: string;
  mobileNumber: string;
  email: string;
  city: string;
  state: string;
  languagesKnown: string[];
  skills: string[];
  areaOfInterest: string;
  preferredDates: string;
  availableSlots: string;
  emergencyContact: string;
  experienceSummary?: string;
  address: string;
  consentAccepted: boolean;
}

export type VisaStatus =
  | 'Applied'
  | 'Approved'
  | 'Valid Multiple-Entry'
  | 'e-Visa Granted'
  | 'Pending';

export type VisitorRegistrationStatus =
  | 'Registered'
  | 'Verified by Desk'
  | 'Assistance Assigned';

export interface InternationalVisitorRecord {
  id: string;
  registrationId: string;
  ownerUid: string;
  fullNamePassport: string;
  nationality: string;
  countryOfResidence: string;
  email: string;
  mobileWithCountryCode: string;
  passportNumber: string;
  visaType: string;
  visaStatus: VisaStatus;
  visaValidFrom?: string;
  visaValidTo?: string;
  indiaArrivalDate: string;
  indiaDepartureDate: string;
  nashikArrivalDate: string;
  nashikDepartureDate: string;
  visitorCount: number;
  accommodationName?: string;
  accommodationAddress?: string;
  emergencyContact: string;
  languagePreference: string;
  specialAssistance?: string;
  documentReferenceName?: string;
  privacyConsent: boolean;
  status: VisitorRegistrationStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface InternationalVisitorFormInput {
  fullNamePassport: string;
  nationality: string;
  countryOfResidence: string;
  email: string;
  mobileWithCountryCode: string;
  passportNumber: string;
  visaType: string;
  visaStatus: VisaStatus;
  visaValidFrom?: string;
  visaValidTo?: string;
  indiaArrivalDate: string;
  indiaDepartureDate: string;
  nashikArrivalDate: string;
  nashikDepartureDate: string;
  visitorCount: number;
  accommodationName?: string;
  accommodationAddress?: string;
  emergencyContact: string;
  languagePreference: string;
  specialAssistance?: string;
  documentReferenceName?: string;
  privacyConsent: boolean;
}

export interface ExperienceCentreData {
  id: string;
  overview: string;
  locationAddress: string;
  openingHours: string;
  contactInfo: string;
  facilitiesSummary?: string;
  exhibitionsSummary?: string;
  guidelinesSummary?: string;
  statusNote: string;
  updatedAt?: unknown;
}

export type AssistanceCategory =
  | 'Senior Citizen'
  | 'Differently-Abled'
  | 'Medical Guidance'
  | 'Lost & Found'
  | 'International Support'
  | 'General';

export interface AssistanceRequestRecord {
  id: string;
  requestId: string;
  ownerUid: string;
  requesterName: string;
  category: AssistanceCategory;
  details: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FaqEntry {
  id: string;
  category: string;
  question: string;
  answer: string;
  keywords: string[];
}
