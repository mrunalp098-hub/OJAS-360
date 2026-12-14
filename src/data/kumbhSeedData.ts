import type {
  AnnouncementItem,
  ExperienceCentreData,
  FaqEntry,
  ImportantDateItem,
  KumbhEvent,
  VolunteerPublicProfile,
} from '../types/kumbh';

export const LEGACY_SEED_EVENT_IDS = new Set([
  'evt_flag_hoisting',
  'evt_godavari_aarti',
  'evt_pilgrim_briefing',
  'evt_first_amrit_snan',
  'evt_maharashtra_cultural',
  'evt_second_amrit_snan',
]);

export const LEGACY_SEED_DATE_IDS = new Set([
  'date_vol_reg',
  'date_opening',
  'date_snan_1',
  'date_intl_desk',
  'date_snan_2',
  'date_closing',
]);

export const LEGACY_SEED_ANNOUNCEMENT_IDS = new Set([
  'ann_official_dates_notice',
  'ann_volunteer_drive',
  'ann_intl_advisory',
]);

export const LEGACY_SEED_VOLUNTEER_IDS = new Set([
  'vol_demo_1',
  'vol_demo_2',
  'vol_demo_3',
  'vol_demo_4',
]);

export const SEED_EVENTS: KumbhEvent[] = [];

export const SEED_IMPORTANT_DATES: ImportantDateItem[] = [];

export const SEED_ANNOUNCEMENTS: AnnouncementItem[] = [];

export const SEED_VOLUNTEERS: VolunteerPublicProfile[] = [];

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
      'Official 2027 event dates, Shahi Snan schedules, and Experience Centre operating hours are awaiting official notification and will be published here once confirmed by the Nashik Simhastha Kumbh Mela Authority and Akhara Parishad.',
    keywords: ['date', 'dates', 'official', 'shahi snan', 'amrit snan', 'schedule', 'final', 'confirmed', 'तिथि', 'तारखा', 'शाही स्नान', 'वेळापत्रक', 'समय'],
  },
  {
    id: 'faq_reach_nashik',
    category: 'Travel & Transit',
    question: 'How can pilgrims reach Nashik by rail, road, and air?',
    answer:
      'By Rail: Nashik Road Railway Station (NK) is on the Central Railway mainline connecting Mumbai, Pune, Delhi, and Howrah. By Air: Nashik Airport (Ozar / ISK) operates regional flights, while Mumbai (BOM, ~170 km) and Pune (PNQ, ~210 km) serve international arrivals. By Road: NH-60 and the Samruddhi Mahamarg connect Nashik to Mumbai, Pune, and Nagpur; dedicated outer shuttle zones are planned during peak bathing days.',
    keywords: ['reach', 'nashik', 'train', 'railway', 'airport', 'flight', 'bus', 'road', 'travel', 'mumbai', 'pune', 'रेल', 'विमान', 'नाशिक', 'प्रवास'],
  },
  {
    id: 'faq_ghats',
    category: 'Ghats & Sacred Sites',
    question: 'Which are the primary bathing ghats in Nashik and Trimbakeshwar?',
    answer:
      'In Nashik city, Ramkund on the Godavari River (Panchavati) is the principal sacred bathing ghat, flanked by Godavari Ghat, Ahilyabai Holkar Ghat, and Tapovan. Approximately 28 km west lies Trimbakeshwar, home to the Jyotirlinga temple and Kushavarta Kund.',
    keywords: ['ghat', 'ghats', 'ramkund', 'panchavati', 'tapovan', 'trimbakeshwar', 'kushavarta', 'godavari', 'bathing', 'घाट', 'रामकुंड', 'गोदावरी', 'त्र्यंबकेश्वर'],
  },
  {
    id: 'faq_international_visa',
    category: 'International Visitors',
    question: 'Does registering as an International Visitor grant an Indian visa or guaranteed accommodation?',
    answer:
      'No. International Visitor Registration on this platform is strictly an event information and local assistance registration. It is NOT a visa application, does NOT confer immigration approval, and does NOT guarantee entry or hotel accommodation. Visitors must obtain a valid Indian visa through official Government of India channels.',
    keywords: ['visa', 'passport', 'international', 'foreign', 'immigration', 'hotel', 'accommodation', 'guarantee', 'वीज़ा', 'व्हिसा', 'पासपोर्ट', 'आंतरराष्ट्रीय'],
  },
  {
    id: 'faq_senior_accessibility',
    category: 'Accessibility & Senior Care',
    question: 'What assistance is planned for senior citizens and differently-abled pilgrims?',
    answer:
      'Dedicated wheelchair-accessible approach lanes, battery-operated shuttle corridors near outer holding zones, shaded rest pavilions, and trained volunteer escorts are planned. Visitors needing support can submit an Assistance Request on the Handholding page.',
    keywords: ['senior', 'elderly', 'wheelchair', 'disabled', 'differently-abled', 'accessibility', 'escort', 'mobility', 'वरिष्ठ', 'ज्येष्ठ', 'दिव्यांग', 'व्हीलचेअर'],
  },
  {
    id: 'faq_medical_emergency',
    category: 'Medical & Emergency',
    question: 'Where do I find medical help or report a lost family member?',
    answer:
      'For immediate emergencies in India, dial 112 (National Emergency), 108 (Ambulance), or 100 (Police). During the Mela, sector medical booths and centralized Khoya-Paya (Lost & Found) helpdesks operate near Ramkund, Panchavati, and major transit hubs. Always carry an ID card with emergency contact details.',
    keywords: ['medical', 'hospital', 'ambulance', 'emergency', 'lost', 'found', 'police', '112', '108', 'doctor', 'चिकित्सा', 'रुग्णालय', 'वैद्यकीय', 'हरवले'],
  },
  {
    id: 'faq_volunteer_privacy',
    category: 'Volunteering',
    question: 'Is my phone number or home address shown publicly if I register as a volunteer?',
    answer:
      'No. The public Volunteer Directory only displays your name, city/state, languages, skills, availability, assigned department, status, and Registration ID. Mobile numbers, email addresses, residential addresses, and emergency contacts are isolated and restricted solely to authorized administrators.',
    keywords: ['volunteer', 'privacy', 'phone', 'address', 'directory', 'pii', 'register', 'registration', 'seva', 'स्वयंसेवक', 'नोंदणी', 'पंजीकरण'],
  },
  {
    id: 'faq_experience_centre',
    category: 'Experience Centre',
    question: 'What is the Kumbh Experience Centre and what are its opening hours?',
    answer:
      'The Kumbh Experience Centre is envisioned as a curated civic, cultural, and digital orientation pavilion introducing pilgrims to the astronomy, Godavari river heritage, and living traditions of Simhastha. Exact precinct address, opening hours, and photography guidelines are currently marked Awaiting Official Confirmation.',
    keywords: ['experience centre', 'exhibition', 'pavilion', 'museum', 'photography', 'camera', 'hours', 'timing', 'अनुभव केंद्र', 'प्रदर्शन'],
  },
  {
    id: 'faq_facilities_water',
    category: 'Pilgrim Facilities',
    question: 'What hydration, sanitation, and cloakroom guidance applies on peak Snan days?',
    answer:
      'Pilgrims are advised to carry refillable water bottles for sector hydration kiosks, keep valuables minimal (using official cloakrooms only), follow one-way pedestrian corridor signage near Ramkund and Panchavati, and wear comfortable walking footwear.',
    keywords: ['water', 'drinking', 'toilet', 'sanitation', 'cloakroom', 'luggage', 'bag', 'footwear', 'पानी', 'पाणी', 'स्वच्छता'],
  },
  {
    id: 'faq_languages_support',
    category: 'Languages & Helpdesk',
    question: 'Which languages are supported on OJAS 360 and at Nashik pilgrim desks?',
    answer:
      'OJAS 360 supports English, Hindi (हिन्दी), and Marathi (मराठी) across the portal. Multilingual volunteer guides and International Visitor Desk coordinators also assist pilgrims in Gujarati, Kannada, Tamil, Telugu, Bengali, French, German, Spanish, and Japanese.',
    keywords: ['language', 'hindi', 'marathi', 'english', 'translator', 'interpreter', 'ojas', 'भाषा', 'हिंदी', 'मराठी', 'ओजस'],
  },
];
