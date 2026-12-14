import type { LanguageCode } from '../types/kumbh';

export interface TranslationBundle {
  langLabel: string;
  brandTitle: string;
  visionTagline: string;
  nav: {
    home: string;
    schedule: string;
    importantDates: string;
    volunteer: string;
    internationalVisitors: string;
    handholding: string;
    experienceCentre: string;
    aboutKumbh: string;
    adminLogin: string;
  };
  hero: {
    kicker: string;
    headline: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    countdownLabel: string;
    countdownDisclaimer: string;
    days: string;
    hours: string;
    minutes: string;
    seconds: string;
  };
  home: {
    todayScheduleTitle: string;
    upcomingEventsTitle: string;
    quickServicesTitle: string;
    announcementsTitle: string;
    volunteerCtaTitle: string;
    volunteerCtaBody: string;
    volunteerCtaButton: string;
    intlCtaTitle: string;
    intlCtaBody: string;
    intlCtaButton: string;
    centreTitle: string;
    centreButton: string;
    viewAllSchedule: string;
    viewAllDates: string;
  };
  common: {
    sampleNotice: string;
    awaitingConfirmation: string;
    signInGoogle: string;
    signOut: string;
    loading: string;
    search: string;
    resetFilters: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationBundle> = {
  en: {
    langLabel: 'English',
    brandTitle: 'OJAS 360',
    visionTagline: 'One platform. Every pilgrim. Every experience.',
    nav: {
      home: 'Home',
      schedule: 'Schedule',
      importantDates: 'Important Dates',
      volunteer: 'Volunteer',
      internationalVisitors: 'Intl. Visitors',
      handholding: 'Handholding',
      experienceCentre: 'Experience Centre',
      aboutKumbh: 'About Kumbh',
      adminLogin: 'Admin Portal',
    },
    hero: {
      kicker: 'Simhastha Kumbh Mela · Nashik & Trimbakeshwar · Maharashtra',
      headline: 'Experience Kumbh Mela Nashik 2027',
      subtitle:
        'A unified digital information, scheduling, volunteer coordination, and pilgrim assistance hub for devotees, international visitors, and civic organizers.',
      primaryCta: 'Explore Timetable',
      secondaryCta: 'Pilgrim Handholding',
      countdownLabel: 'Countdown to Simhastha 2027 (Sample Reference Date)',
      countdownDisclaimer:
        'Sample reference countdown — official commencement date awaiting Maharashtra Government notification.',
      days: 'Days',
      hours: 'Hours',
      minutes: 'Minutes',
      seconds: 'Seconds',
    },
    home: {
      todayScheduleTitle: "Today's Sample Schedule",
      upcomingEventsTitle: 'Upcoming Observances & Programs',
      quickServicesTitle: 'Pilgrim & Visitor Digital Services',
      announcementsTitle: 'Public Bulletins & Advisories',
      volunteerCtaTitle: 'Serve at the Godavari Ghats — Volunteer Seva',
      volunteerCtaBody:
        'Join medical, multilingual interpretation, crowd guidance, and elder-care teams across Nashik and Trimbakeshwar.',
      volunteerCtaButton: 'Register as Volunteer',
      intlCtaTitle: 'International Visitor Information Desk',
      intlCtaBody:
        'Submit your travel itinerary and language needs for local orientation and multilingual pilgrim support.',
      intlCtaButton: 'Register Travel Details',
      centreTitle: 'Kumbh Experience Centre',
      centreButton: 'View Centre Information',
      viewAllSchedule: 'Open Full Calendar',
      viewAllDates: 'View Dates Timeline',
    },
    common: {
      sampleNotice: 'Sample Data — Awaiting Official Confirmation',
      awaitingConfirmation: 'Awaiting Official Confirmation',
      signInGoogle: 'Sign in with Google',
      signOut: 'Sign out',
      loading: 'Loading...',
      search: 'Search',
      resetFilters: 'Reset',
    },
  },
  hi: {
    langLabel: 'हिन्दी',
    brandTitle: 'ओजस 360',
    visionTagline: 'एक मंच। प्रत्येक तीर्थयात्री। प्रत्येक अनुभव।',
    nav: {
      home: 'मुख्य पृष्ठ',
      schedule: 'समय-सारणी',
      importantDates: 'प्रमुख तिथियाँ',
      volunteer: 'स्वयंसेवक',
      internationalVisitors: 'अंतर्राष्ट्रीय यात्री',
      handholding: 'यात्री सहायता',
      experienceCentre: 'अनुभव केंद्र',
      aboutKumbh: 'कुंभ परिचय',
      adminLogin: 'प्रशासन पोर्टल',
    },
    hero: {
      kicker: 'सिंहस्थ कुंभ मेला · नाशिक एवं त्र्यंबकेश्वर · महाराष्ट्र',
      headline: 'सिंहस्थ कुंभ मेला नाशिक 2027 का अनुभव करें',
      subtitle:
        'तीर्थयात्रियों, अंतर्राष्ट्रीय आगंतुकों, स्वयंसेवकों और आयोजकों के लिए एक केंद्रीकृत डिजिटल सूचना एवं सहायता मंच।',
      primaryCta: 'समय-सारणी देखें',
      secondaryCta: 'यात्री सहायता मार्गदर्शिका',
      countdownLabel: 'सिंहस्थ 2027 उलटी गिनती (नोट: नमूना संदर्भ तिथि)',
      countdownDisclaimer:
        'यह नमूना संदर्भ काउंटडाउन है — आधिकारिक तिथियों की घोषणा महाराष्ट्र शासन द्वारा की जाएगी।',
      days: 'दिन',
      hours: 'घंटे',
      minutes: 'मिनट',
      seconds: 'सेकंड',
    },
    home: {
      todayScheduleTitle: 'आज की नमूना समय-सारणी',
      upcomingEventsTitle: 'आगामी प्रमुख कार्यक्रम',
      quickServicesTitle: 'तीर्थयात्री एवं आगंतुक डिजिटल सेवाएँ',
      announcementsTitle: 'सार्वजनिक सूचनाएँ एवं परामर्श',
      volunteerCtaTitle: 'गोदावरी घाट पर सेवा — स्वयंसेवक पंजीकरण',
      volunteerCtaBody:
        'चिकित्सा सहायता, बहुभाषी मार्गदर्शन, भीड़ प्रबंधन और वरिष्ठ नागरिक सेवा दलों से जुड़ें।',
      volunteerCtaButton: 'स्वयंसेवक पंजीकरण करें',
      intlCtaTitle: 'अंतर्राष्ट्रीय यात्री सूचना पंजीकरण',
      intlCtaBody:
        'स्थानीय सहायता और बहुभाषी मार्गदर्शन हेतु अपनी यात्रा जानकारी साझा करें (यह वीज़ा आवेदन नहीं है)।',
      intlCtaButton: 'यात्रा विवरण दर्ज करें',
      centreTitle: 'कुंभ अनुभव केंद्र',
      centreButton: 'केंद्र की जानकारी देखें',
      viewAllSchedule: 'पूर्ण कैलेंडर देखें',
      viewAllDates: 'तिथि समयरेखा देखें',
    },
    common: {
      sampleNotice: 'नमूना डेटा — आधिकारिक पुष्टि की प्रतीक्षा',
      awaitingConfirmation: 'आधिकारिक पुष्टि की प्रतीक्षा है',
      signInGoogle: 'Google से साइन इन करें',
      signOut: 'साइन आउट',
      loading: 'लोड हो रहा है...',
      search: 'खोजें',
      resetFilters: 'रीसेट',
    },
  },
  mr: {
    langLabel: 'मराठी',
    brandTitle: 'ओजस 360',
    visionTagline: 'एक व्यासपीठ. प्रत्येक भाविक. प्रत्येक अनुभव.',
    nav: {
      home: 'मुख्यपृष्ठ',
      schedule: 'वेळापत्रक',
      importantDates: 'महत्त्वाच्या तारखा',
      volunteer: 'स्वयंसेवक',
      internationalVisitors: 'आंतरराष्ट्रीय प्रवासी',
      handholding: 'भाविक सहाय्य',
      experienceCentre: 'अनुभव केंद्र',
      aboutKumbh: 'कुंभ माहिती',
      adminLogin: 'प्रशासन पोर्टल',
    },
    hero: {
      kicker: 'सिंहस्थ कुंभमेळा · नाशिक व त्र्यंबकेश्वर · महाराष्ट्र',
      headline: 'सिंहस्थ कुंभमेळा नाशिक 2027 चा अनुभव घ्या',
      subtitle:
        'भाविक, आंतरराष्ट्रीय पर्यटक, स्वयंसेवक आणि आयोजकांसाठी एकसंध डिजिटल माहिती व सहाय्य व्यासपीठ.',
      primaryCta: 'वेळापत्रक पहा',
      secondaryCta: 'भाविक सहाय्य केंद्र',
      countdownLabel: 'सिंहस्थ 2027 उलटगणती (नमुना संदर्भ तारीख)',
      countdownDisclaimer:
        'ही नमुना संदर्भ उलटगणती आहे — अधिकृत तारखा महाराष्ट्र शासनाच्या अधिसूचनेनंतर जाहीर होतील.',
      days: 'दिवस',
      hours: 'तास',
      minutes: 'मिनिटे',
      seconds: 'सेकंद',
    },
    home: {
      todayScheduleTitle: 'आजचे नमुना वेळापत्रक',
      upcomingEventsTitle: 'आगामी धार्मिक व सांस्कृतिक कार्यक्रम',
      quickServicesTitle: 'भाविक आणि प्रवासी डिजिटल सेवा',
      announcementsTitle: 'जाहीर सूचना आणि तातडीचे अपडेट्स',
      volunteerCtaTitle: 'गोदावरी घाटावर सेवा — स्वयंसेवक नोंदणी',
      volunteerCtaBody:
        'वैद्यकीय मदत, बहुभाषिक मार्गदर्शन, ज्येष्ठ नागरिक सहाय्य आणि व्यवस्थापन सेवेत सहभागी व्हा.',
      volunteerCtaButton: 'स्वयंसेवक नोंदणी करा',
      intlCtaTitle: 'आंतरराष्ट्रीय प्रवासी माहिती नोंदणी',
      intlCtaBody:
        'स्थानिक समन्वय आणि भाषा सहाय्यासाठी प्रवासाची माहिती नोंदवा (हा व्हिसा अर्ज नाही).',
      intlCtaButton: 'प्रवास तपशील नोंदवा',
      centreTitle: 'कुंभ अनुभव केंद्र',
      centreButton: 'केंद्राची माहिती पहा',
      viewAllSchedule: 'संपूर्ण वेळापत्रक पहा',
      viewAllDates: 'तारखांची कालरेषा पहा',
    },
    common: {
      sampleNotice: 'नमुना माहिती — अधिकृत पुष्टीच्या प्रतीक्षेत',
      awaitingConfirmation: 'अधिकृत पुष्टीच्या प्रतीक्षेत',
      signInGoogle: 'Google ने साइन इन करा',
      signOut: 'साइन आउट',
      loading: 'लोड होत आहे...',
      search: 'शोधा',
      resetFilters: 'रीसेट',
    },
  },
};
