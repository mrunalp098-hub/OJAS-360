export type LanguageCode =
  | 'en'
  | 'hi'
  | 'mr'
  | 'gu'
  | 'ta'
  | 'te'
  | 'kn'
  | 'bn'
  | 'fr'
  | 'es'
  | 'ja';

export type NavRoute =
  | 'home'
  | 'map'
  | 'services'
  | 'bookings'
  | 'profile'
  | 'schedule'
  | 'important-dates'
  | 'volunteer'
  | 'international-visitors'
  | 'handholding'
  | 'experience-centre'
  | 'about-kumbh'
  | 'admin';

export type MapCategory =
  | 'all'
  | 'ghat'
  | 'temple'
  | 'accommodation'
  | 'transport'
  | 'emergency';

export type CrowdLevel = 'Low' | 'Moderate' | 'High';

export interface KumbhPlaceNode {
  id: string;
  name: string;
  nativeName?: string;
  category: Exclude<MapCategory, 'all'>;
  zone: 'Nashik Core' | 'Panchavati' | 'Outer Transit' | 'Trimbakeshwar';
  x: number; // 0..1000 SVG map X
  y: number; // 0..600 SVG map Y
  crowdLevel: CrowdLevel;
  crowdWaitMins: number;
  accessible: boolean;
  shuttleConnected: boolean;
  distanceFromRamkundKm: number;
  walkMinsFromNearestHub: number;
  nearestHubId: string;
  facilities: string[];
  description: string;
  advisoryNote: string;
}

export type PassType =
  | 'Snan Slot'
  | 'Peak Shuttle'
  | 'Experience Centre'
  | 'Ghat Darshan';

export type DigitalPassStatus = 'Active' | 'Used' | 'Cancelled';

export interface DigitalPassRecord {
  id: string;
  passId: string;
  ownerUid: string;
  pilgrimName: string;
  passType: PassType;
  sectorLocation: string;
  scheduledDate: string;
  timeSlot: string;
  groupSize: number;
  qrToken: string;
  status: DigitalPassStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DigitalPassFormInput {
  pilgrimName: string;
  passType: PassType;
  sectorLocation: string;
  scheduledDate: string;
  timeSlot: string;
  groupSize: number;
}

export type EventCategory =
  | 'Shahi Snan'
  | 'Religious Ceremony'
  | 'Cultural Program'
  | 'Spiritual Discourse'
  | 'Civic Briefing';

export type VerificationStatus =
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
  verificationStatus: VerificationStatus;
  published: boolean;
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
  verificationStatus: VerificationStatus;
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
