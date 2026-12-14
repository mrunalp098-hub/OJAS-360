import type {
  AnnouncementItem,
  ExperienceCentreData,
  FaqEntry,
  ImportantDateItem,
  KumbhEvent,
  VolunteerPublicProfile,
} from '../types/kumbh';

// Placeholder target date clearly labeled as awaiting official gazette confirmation
export const KUMBH_TARGET_SAMPLE_ISO = '2027-07-14T05:30:00+05:30';

export const SEED_EVENTS: KumbhEvent[] = [
  {
    id: 'evt_flag_hoisting',
    title: 'Dhwajarohan (Ceremonial Flag Hoisting)',
    category: 'Religious Ceremony',
    date: '2027-07-14',
    startTime: '06:00',
    endTime: '08:00',
    location: 'Ramkund Ghat',
    description:
      'Sample ceremonial opening ritual at Ramkund marking the commencement of Simhastha observances. Exact muhurat and schedule await official Akhara and district confirmation.',
    verificationStatus: 'SAMPLE / Awaiting Official Confirmation',
    published: true,
    isTodayDemo: true,
  },
  {
    id: 'evt_godavari_aarti',
    title: 'Evening Godavari Maha Aarti',
    category: 'Spiritual Discourse',
    date: '2027-07-14',
    startTime: '18:30',
    endTime: '19:45',
    location: 'Ramkund Ghat',
    description:
      'Daily evening riverside prayer and lamp offering along the historic steps of Ramkund. Open to registered pilgrims and local devotees.',
    verificationStatus: 'SAMPLE / Awaiting Official Confirmation',
    published: true,
    isTodayDemo: true,
  },
  {
    id: 'evt_pilgrim_briefing',
    title: 'International Pilgrim & Volunteer Orientation',
    category: 'Civic Briefing',
    date: '2027-07-14',
    startTime: '10:30',
    endTime: '12:00',
    location: 'Panchavati Sector Desk',
    description:
      'Multilingual civic briefing covering ghat pedestrian corridors, hydration kiosks, medical camps, and lost-and-found reporting protocols.',
    verificationStatus: 'Tentative Draft',
    published: true,
    isTodayDemo: true,
  },
  {
    id: 'evt_first_amrit_snan',
    title: 'First Shahi Snan / Amrit Snan (Sample)',
    category: 'Shahi Snan',
    date: '2027-08-02',
    startTime: '04:00',
    endTime: '14:00',
    location: 'Ramkund & Kushavarta Kund',
    description:
      'Sample schedule for the first royal bathing procession. Official Akhara procession timings, sector routes, and bathing slots will be published upon Maharashtra Government & Akhara Parishad confirmation.',
    verificationStatus: 'SAMPLE / Awaiting Official Confirmation',
    published: true,
  },
  {
    id: 'evt_maharashtra_cultural',
    title: 'Sahyadri Folk & Classical Heritage Evening',
    category: 'Cultural Program',
    date: '2027-08-04',
    startTime: '19:00',
    endTime: '21:30',
    location: 'Tapovan Cultural Pavilion',
    description:
      'Sample evening showcase featuring Maharashtra Abhang, Powada, and classical vocal traditions celebrating Nashik’s spiritual heritage.',
    verificationStatus: 'Tentative Draft',
    published: true,
  },
  {
    id: 'evt_second_amrit_snan',
    title: 'Second Shahi Snan / Amrit Snan (Sample)',
    category: 'Shahi Snan',
    date: '2027-08-31',
    startTime: '04:00',
    endTime: '14:00',
    location: 'Ramkund Ghat',
    description:
      'Sample placeholder for the second major Amrit Snan observance. Official dates and crowd-movement advisories are awaiting formal notification.',
    verificationStatus: 'SAMPLE / Awaiting Official Confirmation',
    published: true,
  },
];

export const SEED_IMPORTANT_DATES: ImportantDateItem[] = [
  {
    id: 'date_vol_reg',
    title: 'Volunteer Seva Priority Registration Window',
    dateLabel: 'Jan – May 2027 (Sample)',
    isoDate: '2027-05-31',
    type: 'Registration Deadline',
    summary:
      'Sample window for civic, medical, and multilingual volunteer applications ahead of sector training and duty roster allocation.',
    verificationStatus: 'Awaiting Official Confirmation',
  },
  {
    id: 'date_opening',
    title: 'Simhastha Kumbh Mela Commencement',
    dateLabel: 'July 2027 (Sample)',
    isoDate: '2027-07-14',
    type: 'Ceremony',
    summary:
      'Traditional Dhwajarohan ceremony initiating the Simhastha cycle in Nashik and Trimbakeshwar. Official muhurat awaiting gazette publication.',
    verificationStatus: 'SAMPLE / Awaiting Official Confirmation',
  },
  {
    id: 'date_snan_1',
    title: 'First Shahi Snan / Amrit Snan',
    dateLabel: 'August 2027 (Sample)',
    isoDate: '2027-08-02',
    type: 'Major Bathing Date',
    summary:
      'Sample bathing date entry. Exact planetary alignment dates and Akhara bathing sequence will be updated once officially ratified.',
    verificationStatus: 'SAMPLE / Awaiting Official Confirmation',
  },
  {
    id: 'date_intl_desk',
    title: 'International Visitor Information Advisory Cutoff',
    dateLabel: '15 Days Prior to Arrival (Recommended)',
    isoDate: '2027-07-01',
    type: 'Public Advisory',
    summary:
      'International visitors are encouraged to submit travel dates and language preferences early for desk readiness. Note: This is informational only and not a visa or entry permit.',
    verificationStatus: 'Awaiting Official Confirmation',
  },
  {
    id: 'date_snan_2',
    title: 'Second Shahi Snan / Amrit Snan',
    dateLabel: 'August / September 2027 (Sample)',
    isoDate: '2027-08-31',
    type: 'Major Bathing Date',
    summary:
      'Sample major bathing observance along the Godavari Ghats. Subject to official Panchang and administration schedule.',
    verificationStatus: 'SAMPLE / Awaiting Official Confirmation',
  },
  {
    id: 'date_closing',
    title: 'Simhastha Closing Ceremony (Dhwaj Avataran)',
    dateLabel: 'August 2028 (Sample)',
    isoDate: '2028-08-11',
    type: 'Ceremony',
    summary:
      'Sample closing observance concluding the twelve-month Simhastha Parva cycle. Official closing date awaiting administration confirmation.',
    verificationStatus: 'SAMPLE / Awaiting Official Confirmation',
  },
];

export const SEED_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: 'ann_official_dates_notice',
    title: 'Official Dates & Timetables Notice',
    body: 'All 2027 Shahi Snan dates, ghat timings, and Experience Centre operating hours currently displayed on this portal are sample placeholders awaiting official notification from the Nashik Simhastha Kumbh Mela Authority.',
    severity: 'Advisory',
    published: true,
  },
  {
    id: 'ann_volunteer_drive',
    title: 'Multilingual & Medical Volunteer Intake Open',
    body: 'Applications are open for trained first-aid responders, Marathi/Hindi/English guides, and international visitor desk coordinators. Personal contact details remain strictly confidential.',
    severity: 'Info',
    published: true,
  },
  {
    id: 'ann_intl_advisory',
    title: 'Important Notice for International Pilgrims',
    body: 'International Visitor Registration on this platform supports local coordination and assistance only. It does not constitute an Indian visa, immigration clearance, or accommodation guarantee.',
    severity: 'Urgent',
    published: true,
  },
];

export const SEED_VOLUNTEERS: VolunteerPublicProfile[] = [
  {
    id: 'vol_demo_1',
    registrationId: 'KMN-VOL-2612-N101',
    ownerUid: 'seed_system',
    fullName: 'Dr. Madhuri Deshmukh',
    city: 'Nashik',
    state: 'Maharashtra',
    languagesKnown: ['Marathi', 'Hindi', 'English'],
    skills: ['Medical Triage', 'First Aid', 'Crowd Coordination'],
    areaOfInterest: 'Medical & First-Aid Support',
    preferredDates: 'July – September 2027',
    availableSlots: 'Morning (05:00 - 13:00)',
    assignedDepartment: 'Ramkund Medical Sector (Sample)',
    status: 'Approved',
    experienceSummary: '12 years community public health & civic mela relief coordination.',
  },
  {
    id: 'vol_demo_2',
    registrationId: 'KMN-VOL-2612-N102',
    ownerUid: 'seed_system',
    fullName: 'Rohan Joshi',
    city: 'Pune',
    state: 'Maharashtra',
    languagesKnown: ['Marathi', 'Hindi', 'English', 'Japanese'],
    skills: ['Multilingual Interpretation', 'Digital Wayfinding'],
    areaOfInterest: 'International Visitor Desk',
    preferredDates: 'August 2027',
    availableSlots: 'Full Day Shift',
    assignedDepartment: 'International Pilgrim Desk (Sample)',
    status: 'Assigned',
    experienceSummary: 'Certified heritage guide and multilingual visitor liaison.',
  },
  {
    id: 'vol_demo_3',
    registrationId: 'KMN-VOL-2612-N103',
    ownerUid: 'seed_system',
    fullName: 'Sunita Shinde',
    city: 'Thane',
    state: 'Maharashtra',
    languagesKnown: ['Marathi', 'Hindi', 'Gujarati'],
    skills: ['Senior Citizen Mobility', 'Lost & Found Assistance'],
    areaOfInterest: 'Senior & Accessibility Care',
    preferredDates: 'July – August 2027',
    availableSlots: 'Evening (14:00 - 21:00)',
    assignedDepartment: 'Panchavati Mobility Corridor (Sample)',
    status: 'Active',
    experienceSummary: 'Led elder-care escort teams during 2015 Nashik Simhastha.',
  },
  {
    id: 'vol_demo_4',
    registrationId: 'KMN-VOL-2612-N104',
    ownerUid: 'seed_system',
    fullName: 'Vikramaditya Rao',
    city: 'Bengaluru',
    state: 'Karnataka',
    languagesKnown: ['English', 'Hindi', 'Kannada', 'Tamil'],
    skills: ['Water & Sanitation Logistics', 'Information Kiosk'],
    areaOfInterest: 'Ghat Information & Hydration',
    preferredDates: 'August – September 2027',
    availableSlots: 'Morning (05:00 - 13:00)',
    assignedDepartment: 'Unassigned',
    status: 'Pending',
    experienceSummary: 'Civic logistics volunteer with disaster management certification.',
  },
];

export const SEED_EXPERIENCE_CENTRE: ExperienceCentreData = {
  id: 'main',
  overview:
    'The Kumbh Experience Centre is envisioned as a curated civic, cultural, and digital orientation pavilion introducing pilgrims and global visitors to the astronomy, river heritage, and living traditions of Simhastha Kumbh Mela Nashik 2027.',
  locationAddress:
    'Awaiting Official Confirmation (Proposed Nashik Civic / Godavari Precinct)',
  openingHours: 'Awaiting Official Confirmation (Daily schedule to be notified)',
  contactInfo: 'Awaiting Official Confirmation · Inquiries via Handholding Desk',
  facilitiesSummary:
    'Planned facilities awaiting official confirmation: accessible walkways, multilingual audio guides, drinking water stations, orientation theatre, and pilgrim helpdesk.',
  exhibitionsSummary:
    'Curated thematic zones covering the Godavari Basin heritage, 12-year Simhastha celestial alignment, historic Akhara traditions, and sustainable sanitation & crowd-stewardship innovations.',
  guidelinesSummary:
    'Visitor photography rules, baggage screening norms, and timed entry slots are awaiting official administration confirmation.',
  statusNote: 'Awaiting Official Confirmation — Informational Preview Only',
};

export const VERIFIED_FAQS: FaqEntry[] = [
  {
    id: 'faq_official_dates',
    category: 'Official Dates',
    question: 'Are the 2027 Shahi Snan dates and timetables on this portal final?',
    answer:
      'No. All 2027 event dates, Shahi Snan schedules, and Experience Centre operating hours shown right now are clearly marked SAMPLE or Awaiting Official Confirmation until the Nashik Simhastha Kumbh Mela Authority and Akhara Parishad publish official notifications.',
    keywords: ['date', 'dates', 'official', 'shahi snan', 'amrit snan', 'schedule', 'final', 'confirmed'],
  },
  {
    id: 'faq_reach_nashik',
    category: 'Travel & Transit',
    question: 'How can pilgrims reach Nashik by rail, road, and air?',
    answer:
      'By Rail: Nashik Road Railway Station (NK) is on the Central Railway mainline connecting Mumbai, Pune, Delhi, and Howrah. By Air: Nashik Airport (Ozar / ISK) operates regional flights, while Mumbai (BOM, ~170 km) and Pune (PNQ, ~210 km) serve international arrivals. By Road: NH-60 and the Samruddhi Mahamarg connect Nashik to Mumbai, Pune, and Nagpur; dedicated outer shuttle zones are planned during peak bathing days.',
    keywords: ['reach', 'nashik', 'train', 'railway', 'airport', 'flight', 'bus', 'road', 'travel', 'mumbai', 'pune'],
  },
  {
    id: 'faq_ghats',
    category: 'Ghats & Sacred Sites',
    question: 'Which are the primary bathing ghats in Nashik and Trimbakeshwar?',
    answer:
      'In Nashik city, Ramkund on the Godavari River (Panchavati) is the principal sacred bathing ghat, flanked by Godavari Ghat, Ahilyabai Holkar Ghat, and Tapovan. Approximately 28 km west lies Trimbakeshwar, home to the Jyotirlinga temple and Kushavarta Kund.',
    keywords: ['ghat', 'ghats', 'ramkund', 'panchavati', 'tapovan', 'trimbakeshwar', 'kushavarta', 'godavari', 'bathing'],
  },
  {
    id: 'faq_international_visa',
    category: 'International Visitors',
    question: 'Does registering as an International Visitor grant an Indian visa or guaranteed accommodation?',
    answer:
      'No. International Visitor Registration on this platform is strictly an event information and local assistance registration. It is NOT a visa application, does NOT confer immigration approval, and does NOT guarantee entry or hotel accommodation. Visitors must obtain a valid Indian visa through official Government of India channels.',
    keywords: ['visa', 'passport', 'international', 'foreign', 'immigration', 'hotel', 'accommodation', 'guarantee'],
  },
  {
    id: 'faq_senior_accessibility',
    category: 'Accessibility & Senior Care',
    question: 'What assistance is planned for senior citizens and differently-abled pilgrims?',
    answer:
      'Dedicated wheelchair-accessible approach lanes, battery-operated shuttle corridors near outer holding zones, shaded rest pavilions, and trained volunteer escorts are planned. Visitors needing support can submit an Assistance Request on the Handholding page.',
    keywords: ['senior', 'elderly', 'wheelchair', 'disabled', 'differently-abled', 'accessibility', 'escort', 'mobility'],
  },
  {
    id: 'faq_medical_emergency',
    category: 'Medical & Emergency',
    question: 'Where do I find medical help or report a lost family member?',
    answer:
      'For immediate emergencies in India, dial 112 (National Emergency), 108 (Ambulance), or 100 (Police). During the Mela, sector medical booths and centralized Khoya-Paya (Lost & Found) helpdesks operate near Ramkund, Panchavati, and major transit hubs. Always carry an ID card with emergency contact details.',
    keywords: ['medical', 'hospital', 'ambulance', 'emergency', 'lost', 'found', 'police', '112', '108', 'doctor'],
  },
  {
    id: 'faq_volunteer_privacy',
    category: 'Volunteering',
    question: 'Is my phone number or home address shown publicly if I register as a volunteer?',
    answer:
      'No. The public Volunteer Directory only displays your name, city/state, languages, skills, availability, assigned department, status, and Registration ID. Mobile numbers, email addresses, residential addresses, and emergency contacts are isolated and restricted solely to authorized administrators.',
    keywords: ['volunteer', 'privacy', 'phone', 'address', 'directory', 'pii', 'register', 'registration'],
  },
];
