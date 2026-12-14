import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildLostFoundAssistanceDetails,
  buildRegistrationSlipText,
  buildSosAssistanceDetails,
  filterEvents,
  filterVolunteers,
  generateRegistrationId,
  getCountdownParts,
  mapSosTypeToAssistanceCategory,
  maskPassportNumber,
  matchFaqAssistant,
  sanitizeCsvCell,
  serializeToCsv,
  validateInternationalVisitorForm,
  validateLostFoundQuickForm,
  validateSosQuickForm,
  validateVolunteerForm,
} from './platformLogic';
import type { FaqEntry, KumbhEvent, VolunteerPublicProfile } from '../types/kumbh';

test('generateRegistrationId formats predictable prefixes', () => {
  const fixedDate = new Date('2027-07-14T10:00:00Z');
  assert.equal(
    generateRegistrationId('VOL', fixedDate, 'AB12'),
    'KMN-VOL-2707-AB12',
  );
  assert.equal(
    generateRegistrationId('INT', fixedDate, '9Z7Q'),
    'KMN-INT-2707-9Z7Q',
  );
});

test('maskPassportNumber hides all but last 4 characters', () => {
  assert.equal(maskPassportNumber('P1234567'), '••••4567');
  assert.equal(maskPassportNumber('AB12'), '••••');
});

test('getCountdownParts computes remaining days/hours/minutes/seconds', () => {
  const now = new Date('2027-07-14T00:00:00Z');
  const target = '2027-07-15T02:03:04Z';
  const parts = getCountdownParts(target, now);
  assert.deepEqual(parts, {
    days: 1,
    hours: 2,
    minutes: 3,
    seconds: 4,
    isPast: false,
  });

  const past = getCountdownParts('2026-01-01T00:00:00Z', now);
  assert.equal(past.isPast, true);
  assert.equal(past.days, 0);
});

test('filterEvents respects published, category, location, and search', () => {
  const sample: KumbhEvent[] = [
    {
      id: '1',
      title: 'Morning Godavari Aarti',
      category: 'Religious Ceremony',
      date: '2027-08-01',
      startTime: '06:00',
      location: 'Ramkund Ghat',
      description: 'Riverside morning ritual.',
      verificationStatus: 'Awaiting Official Confirmation',
      published: true,
    },
    {
      id: '2',
      title: 'Unpublished Draft Briefing',
      category: 'Civic Briefing',
      date: '2027-08-02',
      startTime: '10:00',
      location: 'Tapovan',
      description: 'Draft civic schedule.',
      verificationStatus: 'Tentative Draft',
      published: false,
    },
  ];
  assert.equal(filterEvents(sample, {}).length, 1);
  assert.equal(filterEvents(sample, { includeUnpublished: true }).length, 2);
  assert.equal(filterEvents(sample, { location: 'Ramkund Ghat' }).length, 1);
  assert.equal(filterEvents(sample, { search: 'aarti' }).length, 1);
});

test('filterVolunteers filters by language, area, status, and search', () => {
  const vols: VolunteerPublicProfile[] = [
    {
      id: 'v1',
      registrationId: 'KMN-VOL-2612-AA11',
      ownerUid: 'u1',
      fullName: 'Aarav Kulkarni',
      city: 'Nashik',
      state: 'Maharashtra',
      languagesKnown: ['Marathi', 'Hindi', 'English'],
      skills: ['First Aid', 'Crowd Guidance'],
      areaOfInterest: 'Medical Support',
      preferredDates: 'Aug 2027',
      availableSlots: 'Morning (06:00 - 12:00)',
      assignedDepartment: 'Medical Desk',
      status: 'Approved',
    },
  ];
  assert.equal(filterVolunteers(vols, { language: 'Marathi' }).length, 1);
  assert.equal(filterVolunteers(vols, { status: 'Pending' }).length, 0);
  assert.equal(filterVolunteers(vols, { search: 'kulkarni' }).length, 1);
});

test('validateVolunteerForm enforces age >= 18 and consent', () => {
  const errors = validateVolunteerForm({
    fullName: 'A',
    age: 16,
    mobileNumber: '123',
    email: 'bad-email',
    city: '',
    state: '',
    languagesKnown: [],
    skills: [],
    areaOfInterest: '',
    preferredDates: '',
    availableSlots: '',
    emergencyContact: '',
    address: '123',
    consentAccepted: false,
  });
  assert.ok(errors.fullName);
  assert.ok(errors.age);
  assert.ok(errors.email);
  assert.ok(errors.consentAccepted);
});

test('validateInternationalVisitorForm blocks departure before arrival', () => {
  const errors = validateInternationalVisitorForm({
    fullNamePassport: 'Elena Rostova',
    nationality: 'France',
    countryOfResidence: 'France',
    email: 'elena@example.org',
    mobileWithCountryCode: '+33 612345678',
    passportNumber: 'FR998877',
    visaType: 'Tourist e-Visa',
    visaStatus: 'e-Visa Granted',
    indiaArrivalDate: '2027-08-10',
    indiaDepartureDate: '2027-08-05',
    nashikArrivalDate: '2027-08-11',
    nashikDepartureDate: '2027-08-09',
    visitorCount: 2,
    emergencyContact: '+33 600000000',
    languagePreference: 'English',
    privacyConsent: true,
  });
  assert.ok(errors.indiaDepartureDate);
  assert.ok(errors.nashikDepartureDate);
});

test('serializeToCsv neutralizes CSV formula injection', () => {
  assert.equal(sanitizeCsvCell('=CMD()'), `"'=CMD()"`);
  const csv = serializeToCsv(
    [{ name: '=1+1', city: 'Nashik, MH' }],
    [
      { key: 'name', header: 'Name' },
      { key: 'city', header: 'City' },
    ],
  );
  assert.ok(csv.includes(`"'=1+1","Nashik, MH"`));
});

test('matchFaqAssistant retrieves verified FAQ in English and Devanagari or safe fallback', () => {
  const faqs: FaqEntry[] = [
    {
      id: 'f1',
      category: 'Travel',
      question: 'How do I reach Nashik by train?',
      answer: 'Nashik Road Railway Station connects to Mumbai, Pune, and Delhi.',
      keywords: ['train', 'railway', 'reach nashik', 'नाशिक'],
    },
    {
      id: 'f2',
      category: 'Official Dates',
      question: 'Are 2027 Shahi Snan dates final?',
      answer: 'Sample placeholder awaiting Maharashtra Government notification.',
      keywords: ['shahi snan', 'शाही स्नान', 'तिथि'],
    },
  ];
  const hit = matchFaqAssistant('Which railway station for Nashik?', faqs);
  assert.equal(hit.matched?.id, 'f1');

  const hindiHit = matchFaqAssistant('क्या शाही स्नान की तिथि तय है?', faqs);
  assert.equal(hindiHit.matched?.id, 'f2');

  const miss = matchFaqAssistant('quantum entanglement schedule', faqs);
  assert.equal(miss.matched, null);
  assert.ok(miss.fallbackMessage.includes('never invents'));
});

test('buildRegistrationSlipText renders readable confirmation slip', () => {
  const slip = buildRegistrationSlipText({
    title: 'Volunteer Seva Confirmation',
    registrationId: 'KMN-VOL-2707-AB12',
    lines: [
      ['Full Name', 'Ananya Kulkarni'],
      ['City', 'Nashik'],
    ],
  });
  assert.ok(slip.includes('OJAS 360 — Simhastha Kumbh Mela Nashik 2027'));
  assert.ok(slip.includes('Registration ID: KMN-VOL-2707-AB12'));
  assert.ok(slip.includes('Full Name: Ananya Kulkarni'));
});

test('SOS quick form validation, mapping, and Firestore-compatible payload builder', () => {
  assert.equal(mapSosTypeToAssistanceCategory('Medical Emergency'), 'Medical Guidance');
  assert.equal(mapSosTypeToAssistanceCategory('Senior / Mobility Urgent'), 'Senior Citizen');
  assert.equal(mapSosTypeToAssistanceCategory('Crowd / Security Distress'), 'General');

  const invalid = validateSosQuickForm({
    requesterName: 'A',
    urgencyType: 'Medical Emergency',
    locationSector: '',
    contactPhone: '123',
    notes: 'hi',
  });
  assert.ok(invalid.requesterName);
  assert.ok(invalid.locationSector);
  assert.ok(invalid.contactPhone);
  assert.ok(invalid.notes);

  const validInput = {
    requesterName: 'Suresh Patil',
    urgencyType: 'Medical Emergency' as const,
    locationSector: 'Ramkund Ghat',
    contactPhone: '+91 9823000000',
    notes: 'Pilgrim dizzy near Gate 2 hydration post',
  };
  assert.deepEqual(validateSosQuickForm(validInput), {});

  const details = buildSosAssistanceDetails(validInput);
  assert.ok(details.startsWith('[EMERGENCY SOS - Medical Emergency]'));
  assert.ok(details.includes('Ramkund Ghat'));
  assert.ok(details.length >= 10 && details.length <= 1000);
});

test('Lost & Found quick form validation and structured details builder', () => {
  const invalid = validateLostFoundQuickForm({
    reporterName: '',
    reportType: 'Missing Person',
    subjectNameOrItem: '',
    lastSeenLocation: '',
    contactPhone: '12',
    description: 'no',
  });
  assert.ok(invalid.reporterName);
  assert.ok(invalid.subjectNameOrItem);
  assert.ok(invalid.lastSeenLocation);
  assert.ok(invalid.contactPhone);
  assert.ok(invalid.description);

  const validInput = {
    reporterName: 'Kavita Deshpande',
    reportType: 'Missing Person' as const,
    subjectNameOrItem: 'Elderly companion near holding gate',
    lastSeenLocation: 'Panchavati Sector B',
    contactPhone: '',
    description: 'Wearing white kurta and orange shawl, last seen around 08:30 AM',
  };
  assert.deepEqual(validateLostFoundQuickForm(validInput), {});

  const details = buildLostFoundAssistanceDetails(validInput);
  assert.ok(details.startsWith('[LOST & FOUND - Missing Person]'));
  assert.ok(details.includes('Contact: Not provided'));
  assert.ok(details.includes('Panchavati Sector B'));
  assert.ok(details.length >= 10 && details.length <= 1000);
});

