import type { LanguageCode } from '../types/kumbh';

export interface ServiceCardTranslation {
  title: string;
  desc: string;
}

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
    adminConsole: string;
  };
  navbar: {
    signIn: string;
    signOut: string;
    guestActive: string;
    openNewTab: string;
    dismiss: string;
  };
  hero: {
    kicker: string;
    headline: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    countdownLabel: string;
    countdownDisclaimer: string;
    countdownPending: string;
    days: string;
    hours: string;
    minutes: string;
    seconds: string;
  };
  home: {
    emergencyBanner: string;
    bulletinSource: string;
    ecosystemLabel: string;
    servicesSubtitle: string;
    openModule: string;
    services: ServiceCardTranslation[];
    todayScheduleTitle: string;
    upcomingKicker: string;
    upcomingEventsTitle: string;
    keyMilestonesTitle: string;
    noAnnouncements: string;
    noTodaySchedule: string;
    noUpcomingEvents: string;
    noKeyDates: string;
    civicSevaLabel: string;
    volunteerCtaTitle: string;
    volunteerCtaBody: string;
    volunteerCtaButton: string;
    globalPilgrimLabel: string;
    intlCtaTitle: string;
    intlCtaBody: string;
    intlLegalShort: string;
    intlCtaButton: string;
    centreTitle: string;
    proposedLocation: string;
    openingHours: string;
    centreButton: string;
    viewAllSchedule: string;
    viewAllDates: string;
    quickServicesTitle: string;
    announcementsTitle: string;
  };
  footer: {
    description: string;
    directoryTitle: string;
    emergencyTitle: string;
    nationalEmergency: string;
    ambulance: string;
    police: string;
    copyright: string;
  };
  schedulePage: {
    kicker: string;
    title: string;
    subtitle: string;
    listView: string;
    calendarView: string;
    searchLabel: string;
    categoryLabel: string;
    locationLabel: string;
    dateLabel: string;
    viewDetails: string;
    close: string;
    emptyTitle: string;
    emptyBody: string;
    noEventsPublishedTitle: string;
    noEventsPublishedBody: string;
  };
  importantDatesPage: {
    kicker: string;
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyBody: string;
  };
  volunteerPage: {
    kicker: string;
    title: string;
    subtitle: string;
    tabRegister: string;
    tabDirectory: string;
    submitButton: string;
    submittingButton: string;
    downloadSlip: string;
    myRegistrations: string;
    emptyDirectory: string;
    registerNowButton: string;
  };
  internationalPage: {
    kicker: string;
    title: string;
    subtitle: string;
    tabRegister: string;
    tabDashboard: string;
    tabGuidance: string;
    legalHeading: string;
    submitButton: string;
    submittingButton: string;
    downloadSlip: string;
  };
  handholdingPage: {
    kicker: string;
    title: string;
    subtitle: string;
    emergencyKicker: string;
    emergencyTitle: string;
    assistantKicker: string;
    assistantTitle: string;
    askButton: string;
    requestKicker: string;
    requestTitle: string;
    requestButton: string;
    myRequestsTitle: string;
    faqTitle: string;
  };
  experienceCentrePage: {
    title: string;
    locationTitle: string;
    hoursTitle: string;
    contactTitle: string;
    exhibitionsTitle: string;
    facilitiesTitle: string;
    guidelinesTitle: string;
    transitButton: string;
  };
  aboutPage: {
    kicker: string;
    title: string;
    subtitle: string;
    pilgrimGuideButton: string;
    importantDatesButton: string;
  };
  common: {
    officialNotice: string;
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
      adminConsole: 'Admin Console',
    },
    navbar: {
      signIn: 'Sign in',
      signOut: 'Sign out',
      guestActive: 'Guest Session Active',
      openNewTab: 'Open in New Tab',
      dismiss: 'Dismiss',
    },
    hero: {
      kicker: 'Simhastha Kumbh Mela · Nashik & Trimbakeshwar · Maharashtra',
      headline: 'Experience Kumbh Mela Nashik 2027',
      subtitle:
        'A unified digital information, scheduling, volunteer coordination, and pilgrim assistance hub for devotees, international visitors, and civic organizers.',
      primaryCta: 'Explore Timetable',
      secondaryCta: 'Pilgrim Handholding',
      countdownLabel: 'Countdown to Simhastha 2027',
      countdownDisclaimer:
        'Live countdown activates automatically once official 2027 commencement dates are published by authorized coordinators.',
      countdownPending: 'Official commencement date to be announced',
      days: 'Days',
      hours: 'Hours',
      minutes: 'Minutes',
      seconds: 'Seconds',
    },
    home: {
      emergencyBanner: 'Emergency Helpline: 112 · Ambulance: 108',
      bulletinSource: 'Official Portal Bulletin',
      ecosystemLabel: 'Centralized Pilgrim Ecosystem',
      servicesSubtitle:
        'Navigate core services designed for seamless movement across Nashik ghats, transit hubs, and registration desks.',
      openModule: 'Open module',
      services: [
        {
          title: 'Timetable & Snan Calendar',
          desc: 'Browse rituals, cultural programs, and ghat-wise schedules.',
        },
        {
          title: 'Important Bathing Dates',
          desc: 'Review milestone observances, deadlines, and official notices.',
        },
        {
          title: 'Volunteer Seva Portal',
          desc: 'Apply for pilgrim assistance duties or browse the verified directory.',
        },
        {
          title: 'International Visitor Desk',
          desc: 'Submit travel dates and language needs for local orientation.',
        },
        {
          title: 'Pilgrim Handholding',
          desc: 'How to reach Nashik, medical camps, senior care, and verified FAQs.',
        },
        {
          title: 'Kumbh Experience Centre',
          desc: 'Explore planned heritage exhibitions, facilities, and visitor rules.',
        },
      ],
      todayScheduleTitle: "Today's Schedule",
      upcomingKicker: 'Ceremonies · Snan · Cultural Programs',
      upcomingEventsTitle: 'Upcoming Observances & Programs',
      keyMilestonesTitle: 'Key Milestone Dates',
      noAnnouncements: 'No official public bulletins have been published yet.',
      noTodaySchedule: 'No programs scheduled for today yet.',
      noUpcomingEvents:
        'No upcoming events published yet. Official schedules will appear here once published.',
      noKeyDates:
        'Important dates are awaiting official notification from the Nashik administration.',
      civicSevaLabel: 'Civic & Seva Participation',
      volunteerCtaTitle: 'Serve at the Godavari Ghats — Volunteer Seva',
      volunteerCtaBody:
        'Join medical, multilingual interpretation, crowd guidance, and elder-care teams across Nashik and Trimbakeshwar.',
      volunteerCtaButton: 'Register as Volunteer',
      globalPilgrimLabel: 'Global Pilgrim Assistance',
      intlCtaTitle: 'International Visitor Information Desk',
      intlCtaBody:
        'Submit your travel itinerary and language needs for local orientation and multilingual pilgrim support.',
      intlLegalShort:
        'Informational registration only — not a visa application or accommodation guarantee.',
      intlCtaButton: 'Register Travel Details',
      centreTitle: 'Kumbh Experience Centre',
      proposedLocation: 'Proposed Location',
      openingHours: 'Opening Hours',
      centreButton: 'View Centre Information',
      viewAllSchedule: 'Open Full Calendar',
      viewAllDates: 'View Dates Timeline',
      quickServicesTitle: 'Pilgrim & Visitor Digital Services',
      announcementsTitle: 'Public Bulletins & Advisories',
    },
    footer: {
      description:
        'A centralized civic-grade digital experience hub for pilgrims, international guests, volunteers, and event coordinators in Nashik and Trimbakeshwar, Maharashtra.',
      directoryTitle: 'Platform Directory',
      emergencyTitle: 'Emergency & Language',
      nationalEmergency: 'National Emergency: 112',
      ambulance: 'Ambulance Helpline: 108',
      police: 'Police Assistance: 100',
      copyright:
        'OJAS 360 · Simhastha Kumbh Mela Nashik 2027 · Digital Experience & Assistance Platform',
    },
    schedulePage: {
      kicker: 'Simhastha 2027 Timetable · Live Schedule',
      title: 'Kumbh Mela Schedule & Timetable',
      subtitle:
        'Explore religious ceremonies, Shahi Snan / Amrit Snan dates, cultural programs, and civic briefings published by authorized event coordinators.',
      listView: 'List View',
      calendarView: 'Calendar View',
      searchLabel: 'Search Events',
      categoryLabel: 'Category',
      locationLabel: 'Location / Ghat',
      dateLabel: 'Date',
      viewDetails: 'View Event Details',
      close: 'Close',
      emptyTitle: 'No scheduled events match your filters',
      emptyBody: 'Try clearing the date or category filter to view all published programs.',
      noEventsPublishedTitle: 'Official Timetable Awaiting Publication',
      noEventsPublishedBody:
        'No events have been published yet. Official 2027 ceremonies, Shahi Snan timings, and cultural programs will appear here as soon as administrators publish them.',
    },
    importantDatesPage: {
      kicker: 'Official Milestone Timeline · Simhastha 2027',
      title: 'Important Kumbh Mela Dates',
      subtitle:
        'Key bathing observances, ceremonial openings, cultural milestones, and registration deadlines published by the administration.',
      emptyTitle: 'Official Dates Awaiting Notification',
      emptyBody:
        'No important dates have been published yet. Verified bathing dates, ceremony milestones, and registration cutoffs will appear here once published.',
    },
    volunteerPage: {
      kicker: 'Volunteer Management System · Nashik & Trimbakeshwar',
      title: 'Volunteer Seva Portal',
      subtitle:
        'Register to serve pilgrims during Simhastha 2027 or search the verified public Volunteer Directory. Personal contact details, addresses, and emergency contacts are never exposed publicly.',
      tabRegister: 'A. Registration Form',
      tabDirectory: 'B. Volunteer Directory',
      submitButton: 'Submit Volunteer Registration',
      submittingButton: 'Submitting Application...',
      downloadSlip: 'Download Registration Slip (.txt)',
      myRegistrations: 'My Volunteer Applications',
      emptyDirectory: 'No volunteers have registered in the directory yet.',
      registerNowButton: 'Open Registration Form',
    },
    internationalPage: {
      kicker: 'Global Pilgrim Coordination · Informational Registration Only',
      title: 'International Visitor Assistance',
      subtitle:
        'Register travel itineraries, language preferences, and assistance needs to help Nashik hospitality desks coordinate multilingual orientation.',
      tabRegister: 'Registration Form',
      tabDashboard: 'My Dashboard',
      tabGuidance: 'Travel & Stay Guidance',
      legalHeading: 'Important Legal & Immigration Notice',
      submitButton: 'Submit Visitor Information',
      submittingButton: 'Submitting Registration...',
      downloadSlip: 'Download Confirmation Slip (.txt)',
    },
    handholdingPage: {
      kicker: 'Pilgrim Handholding & Support Ecosystem',
      title: 'Pilgrim Assistance & First-Time Guide',
      subtitle:
        'Step-by-step preparation, transit routes to Nashik, ghat orientation, medical and emergency directories, accessibility support, and our verified FAQ informational assistant.',
      emergencyKicker: 'Emergency Contact Directory (India)',
      emergencyTitle: 'Immediate Helpline Numbers',
      assistantKicker: 'Informational Assistant · Verified FAQ Module',
      assistantTitle: 'Ask Pilgrim Assistance',
      askButton: 'Ask',
      requestKicker: 'Direct Support Desk',
      requestTitle: 'Request Special Assistance',
      requestButton: 'Submit Assistance Request',
      myRequestsTitle: 'My Tracked Assistance Requests',
      faqTitle: 'Frequently Asked Questions',
    },
    experienceCentrePage: {
      title: 'Kumbh Experience Centre',
      locationTitle: 'Centre Location & Address',
      hoursTitle: 'Opening Hours',
      contactTitle: 'Contact Information',
      exhibitionsTitle: 'Exhibition & Cultural Details',
      facilitiesTitle: 'Digital Interactive & Visitor Facilities',
      guidelinesTitle: 'Photography & Visitor Guidelines',
      transitButton: 'View Nashik Transit Guidance',
    },
    aboutPage: {
      kicker: 'Heritage & Sacred Geography · Nashik & Trimbakeshwar',
      title: 'About Simhastha Kumbh Mela Nashik',
      subtitle:
        'Held once every twelve years when Jupiter (Brihaspati) enters the zodiac sign of Leo (Simha), the Nashik-Trimbakeshwar Simhastha Kumbh Mela unites millions of devotees along the sacred Godavari River.',
      pilgrimGuideButton: 'Open Pilgrim Guide',
      importantDatesButton: 'Important Dates',
    },
    common: {
      officialNotice: 'Official Schedules Subject to Gazette Confirmation',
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
      adminConsole: 'प्रशासन कंसोल',
    },
    navbar: {
      signIn: 'साइन इन',
      signOut: 'साइन आउट',
      guestActive: 'अतिथि सत्र सक्रिय',
      openNewTab: 'नए टैब में खोलें',
      dismiss: 'बंद करें',
    },
    hero: {
      kicker: 'सिंहस्थ कुंभ मेला · नाशिक एवं त्र्यंबकेश्वर · महाराष्ट्र',
      headline: 'सिंहस्थ कुंभ मेला नाशिक 2027 का अनुभव करें',
      subtitle:
        'तीर्थयात्रियों, अंतर्राष्ट्रीय आगंतुकों, स्वयंसेवकों और आयोजकों के लिए एक केंद्रीकृत डिजिटल सूचना एवं सहायता मंच।',
      primaryCta: 'समय-सारणी देखें',
      secondaryCta: 'यात्री सहायता मार्गदर्शिका',
      countdownLabel: 'सिंहस्थ 2027 उलटी गिनती',
      countdownDisclaimer:
        'महाराष्ट्र शासन द्वारा आधिकारिक आरंभ तिथि घोषित होते ही लाइव काउंटडाउन प्रारंभ होगा।',
      countdownPending: 'आधिकारिक आरंभ तिथि शीघ्र घोषित की जाएगी',
      days: 'दिन',
      hours: 'घंटे',
      minutes: 'मिनट',
      seconds: 'सेकंड',
    },
    home: {
      emergencyBanner: 'आपातकालीन हेल्पलाइन: 112 · एम्बुलेंस: 108',
      bulletinSource: 'आधिकारिक पोर्टल बुलेटिन',
      ecosystemLabel: 'केंद्रीकृत तीर्थयात्री डिजिटल तंत्र',
      servicesSubtitle:
        'नाशिक घाटों, परिवहन केंद्रों और पंजीकरण सहायता डेस्क के लिए प्रमुख डिजिटल सेवाएँ।',
      openModule: 'सेवा खोलें',
      services: [
        {
          title: 'समय-सारणी एवं स्नान कैलेंडर',
          desc: 'धार्मिक अनुष्ठान, सांस्कृतिक कार्यक्रम और घाटवार समय-सारणी देखें।',
        },
        {
          title: 'प्रमुख स्नान एवं महत्वपूर्ण तिथियाँ',
          desc: 'शाही स्नान तिथियाँ, पंजीकरण अंतिम तिथियाँ और सार्वजनिक सूचनाएँ पढ़ें।',
        },
        {
          title: 'स्वयंसेवक सेवा पोर्टल',
          desc: 'तीर्थयात्री सेवा के लिए आवेदन करें या सत्यापित स्वयंसेवक निर्देशिका देखें।',
        },
        {
          title: 'अंतर्राष्ट्रीय यात्री सहायता डेस्क',
          desc: 'स्थानीय मार्गदर्शन और बहुभाषी सहायता हेतु अपनी यात्रा जानकारी दर्ज करें।',
        },
        {
          title: 'यात्री सहायता एवं मार्गदर्शिका',
          desc: 'नाशिक पहुँच मार्ग, चिकित्सा शिविर, वरिष्ठ नागरिक सेवा और सत्यापित FAQ।',
        },
        {
          title: 'कुंभ अनुभव केंद्र',
          desc: 'प्रस्तावित सांस्कृतिक प्रदर्शनी, सुविधाएँ और आगंतुक दिशानिर्देश जानें।',
        },
      ],
      todayScheduleTitle: 'आज की समय-सारणी',
      upcomingKicker: 'अनुष्ठान · शाही स्नान · सांस्कृतिक कार्यक्रम',
      upcomingEventsTitle: 'आगामी प्रमुख कार्यक्रम',
      keyMilestonesTitle: 'प्रमुख मील का पत्थर तिथियाँ',
      noAnnouncements: 'अभी तक कोई सार्वजनिक सूचना प्रकाशित नहीं हुई है।',
      noTodaySchedule: 'आज के लिए कोई कार्यक्रम सूचीबद्ध नहीं है।',
      noUpcomingEvents: 'अभी तक कोई आगामी कार्यक्रम प्रकाशित नहीं हुआ है।',
      noKeyDates: 'प्रमुख तिथियाँ नाशिक प्रशासन की आधिकारिक घोषणा की प्रतीक्षा में हैं।',
      civicSevaLabel: 'नागरिक एवं सेवा सहभागिता',
      volunteerCtaTitle: 'गोदावरी घाट पर सेवा — स्वयंसेवक पंजीकरण',
      volunteerCtaBody:
        'चिकित्सा सहायता, बहुभाषी मार्गदर्शन, भीड़ प्रबंधन और वरिष्ठ नागरिक सेवा दलों से जुड़ें।',
      volunteerCtaButton: 'स्वयंसेवक पंजीकरण करें',
      globalPilgrimLabel: 'वैश्विक तीर्थयात्री सहायता',
      intlCtaTitle: 'अंतर्राष्ट्रीय यात्री सूचना पंजीकरण',
      intlCtaBody:
        'स्थानीय सहायता और बहुभाषी मार्गदर्शन हेतु अपनी यात्रा जानकारी साझा करें।',
      intlLegalShort:
        'यह केवल सूचना पंजीकरण है — वीज़ा आवेदन या आवास गारंटी नहीं है।',
      intlCtaButton: 'यात्रा विवरण दर्ज करें',
      centreTitle: 'कुंभ अनुभव केंद्र',
      proposedLocation: 'प्रस्तावित स्थान',
      openingHours: 'खुलने का समय',
      centreButton: 'केंद्र की जानकारी देखें',
      viewAllSchedule: 'पूर्ण कैलेंडर देखें',
      viewAllDates: 'तिथि समयरेखा देखें',
      quickServicesTitle: 'तीर्थयात्री एवं आगंतुक डिजिटल सेवाएँ',
      announcementsTitle: 'सार्वजनिक सूचनाएँ एवं परामर्श',
    },
    footer: {
      description:
        'नाशिक और त्र्यंबकेश्वर, महाराष्ट्र में तीर्थयात्रियों, अंतर्राष्ट्रीय अतिथियों, स्वयंसेवकों और समन्वयकों के लिए एक केंद्रीकृत डिजिटल सहायता मंच।',
      directoryTitle: 'प्लेटफ़ॉर्म निर्देशिका',
      emergencyTitle: 'आपातकालीन नंबर एवं भाषा',
      nationalEmergency: 'राष्ट्रीय आपातकाल: 112',
      ambulance: 'एम्बुलेंस हेल्पलाइन: 108',
      police: 'पुलिस सहायता: 100',
      copyright:
        'ओजस 360 · सिंहस्थ कुंभ मेला नाशिक 2027 · डिजिटल अनुभव एवं सहायता मंच',
    },
    schedulePage: {
      kicker: 'सिंहस्थ 2027 समय-सारणी · लाइव पोर्टल',
      title: 'कुंभ मेला समय-सारणी एवं कैलेंडर',
      subtitle:
        'अधिकृत समन्वयकों द्वारा प्रकाशित धार्मिक अनुष्ठान, शाही स्नान / अमृत स्नान तिथियाँ, सांस्कृतिक संध्या और नागरिक सूचना सत्र देखें।',
      listView: 'सूची दृश्य',
      calendarView: 'कैलेंडर दृश्य',
      searchLabel: 'कार्यक्रम खोजें',
      categoryLabel: 'श्रेणी',
      locationLabel: 'स्थान / घाट',
      dateLabel: 'तिथि',
      viewDetails: 'पूर्ण विवरण देखें',
      close: 'बंद करें',
      emptyTitle: 'चयनित फ़िल्टर से कोई कार्यक्रम नहीं मिला',
      emptyBody: 'सभी प्रकाशित कार्यक्रम देखने के लिए तिथि या श्रेणी फ़िल्टर रीसेट करें।',
      noEventsPublishedTitle: 'आधिकारिक समय-सारणी प्रकाशन की प्रतीक्षा में',
      noEventsPublishedBody:
        'अभी कोई कार्यक्रम प्रकाशित नहीं हुआ है। प्रशासकों द्वारा जारी किए जाने पर 2027 के कार्यक्रम यहाँ दिखाई देंगे।',
    },
    importantDatesPage: {
      kicker: 'आधिकारिक तिथि समयरेखा · सिंहस्थ 2027',
      title: 'महत्वपूर्ण कुंभ मेला तिथियाँ',
      subtitle:
        'प्रमुख स्नान तिथियाँ, उद्घाटन समारोह, सांस्कृतिक कार्यक्रम और पंजीकरण समय-सीमाएँ।',
      emptyTitle: 'आधिकारिक तिथियाँ अधिसूचना की प्रतीक्षा में',
      emptyBody:
        'अभी कोई महत्वपूर्ण तिथि प्रकाशित नहीं हुई है। सत्यापित तिथियाँ घोषित होते ही यहाँ दिखाई देंगी।',
    },
    volunteerPage: {
      kicker: 'स्वयंसेवक प्रबंधन प्रणाली · नाशिक एवं त्र्यंबकेश्वर',
      title: 'स्वयंसेवक सेवा पोर्टल',
      subtitle:
        'सिंहस्थ 2027 में सेवा के लिए पंजीकरण करें या सार्वजनिक स्वयंसेवक निर्देशिका खोजें। व्यक्तिगत फ़ोन नंबर, पता और आपातकालीन संपर्क सार्वजनिक नहीं किए जाते।',
      tabRegister: 'अ. पंजीकरण फ़ॉर्म',
      tabDirectory: 'ब. स्वयंसेवक निर्देशिका',
      submitButton: 'स्वयंसेवक आवेदन जमा करें',
      submittingButton: 'आवेदन जमा हो रहा है...',
      downloadSlip: 'पंजीकरण रसीद डाउनलोड करें (.txt)',
      myRegistrations: 'मेरे स्वयंसेवक आवेदन',
      emptyDirectory: 'अभी निर्देशिका में कोई स्वयंसेवक पंजीकृत नहीं है।',
      registerNowButton: 'पंजीकरण फ़ॉर्म खोलें',
    },
    internationalPage: {
      kicker: 'वैश्विक यात्री समन्वय · केवल सूचनात्मक पंजीकरण',
      title: 'अंतर्राष्ट्रीय यात्री सहायता',
      subtitle:
        'नाशिक अतिथि डेस्क द्वारा बहुभाषी मार्गदर्शन हेतु अपनी यात्रा तिथियाँ, भाषा प्राथमिकता और सहायता आवश्यकताएँ दर्ज करें।',
      tabRegister: 'पंजीकरण फ़ॉर्म',
      tabDashboard: 'मेरा डैशबोर्ड',
      tabGuidance: 'यात्रा एवं आवास मार्गदर्शन',
      legalHeading: 'महत्वपूर्ण कानूनी एवं आव्रजन सूचना',
      submitButton: 'यात्री जानकारी दर्ज करें',
      submittingButton: 'पंजीकरण जमा हो रहा है...',
      downloadSlip: 'पुष्टि रसीद डाउनलोड करें (.txt)',
    },
    handholdingPage: {
      kicker: 'तीर्थयात्री सहायता एवं मार्गदर्शन तंत्र',
      title: 'यात्री सहायता एवं प्रथम बार आगंतुक मार्गदर्शिका',
      subtitle:
        'चरणबद्ध तैयारी, नाशिक पहुँच मार्ग, घाट जानकारी, चिकित्सा एवं आपातकालीन निर्देशिका, दिव्यांग सहायता और सत्यापित FAQ सहायक।',
      emergencyKicker: 'आपातकालीन संपर्क निर्देशिका (भारत)',
      emergencyTitle: 'तत्काल हेल्पलाइन नंबर',
      assistantKicker: 'सूचनात्मक सहायक · सत्यापित FAQ मॉड्यूल',
      assistantTitle: 'यात्री सहायता से पूछें',
      askButton: 'पूछें',
      requestKicker: 'प्रत्यक्ष सहायता डेस्क',
      requestTitle: 'विशेष सहायता अनुरोध दर्ज करें',
      requestButton: 'सहायता अनुरोध भेजें',
      myRequestsTitle: 'मेरे ट्रैक किए गए सहायता अनुरोध',
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न (FAQ)',
    },
    experienceCentrePage: {
      title: 'कुंभ अनुभव केंद्र',
      locationTitle: 'केंद्र का स्थान एवं पता',
      hoursTitle: 'खुलने का समय',
      contactTitle: 'संपर्क जानकारी',
      exhibitionsTitle: 'प्रदर्शनी एवं सांस्कृतिक विवरण',
      facilitiesTitle: 'डिजिटल अनुभव एवं यात्री सुविधाएँ',
      guidelinesTitle: 'फ़ोटोग्राफ़ी एवं आगंतुक दिशानिर्देश',
      transitButton: 'नाशिक परिवहन मार्गदर्शन देखें',
    },
    aboutPage: {
      kicker: 'विरासत एवं पावन भूगोल · नाशिक एवं त्र्यंबकेश्वर',
      title: 'सिंहस्थ कुंभ मेला नाशिक परिचय',
      subtitle:
        'जब बृहस्पति सिंह राशि में प्रवेश करते हैं तब प्रत्येक बारह वर्षों में आयोजित नाशिक-त्र्यंबकेश्वर सिंहस्थ कुंभ मेला पावन गोदावरी तट पर करोड़ों श्रद्धालुओं को जोड़ता है।',
      pilgrimGuideButton: 'यात्री मार्गदर्शिका खोलें',
      importantDatesButton: 'प्रमुख तिथियाँ',
    },
    common: {
      officialNotice: 'आधिकारिक अनुसूचियाँ राजपत्र पुष्टि के अधीन हैं',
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
      adminConsole: 'प्रशासन कन्सोल',
    },
    navbar: {
      signIn: 'साइन इन',
      signOut: 'साइन आउट',
      guestActive: 'अतिथी सत्र सुरू',
      openNewTab: 'नवीन टॅबमध्ये उघडा',
      dismiss: 'बंद करा',
    },
    hero: {
      kicker: 'सिंहस्थ कुंभमेळा · नाशिक व त्र्यंबकेश्वर · महाराष्ट्र',
      headline: 'सिंहस्थ कुंभमेळा नाशिक 2027 चा अनुभव घ्या',
      subtitle:
        'भाविक, आंतरराष्ट्रीय पर्यटक, स्वयंसेवक आणि आयोजकांसाठी एकसंध डिजिटल माहिती व सहाय्य व्यासपीठ.',
      primaryCta: 'वेळापत्रक पहा',
      secondaryCta: 'भाविक सहाय्य केंद्र',
      countdownLabel: 'सिंहस्थ 2027 उलटगणती',
      countdownDisclaimer:
        'महाराष्ट्र शासनाकडून अधिकृत प्रारंभ तारीख जाहीर होताच थेट उलटगणती सुरू होईल.',
      countdownPending: 'अधिकृत प्रारंभ तारीख लवकरच जाहीर होईल',
      days: 'दिवस',
      hours: 'तास',
      minutes: 'मिनिटे',
      seconds: 'सेकंद',
    },
    home: {
      emergencyBanner: 'तातडीची मदत: 112 · रुग्णवाहिका: 108',
      bulletinSource: 'अधिकृत पोर्टल सूचना',
      ecosystemLabel: 'एकसंध भाविक डिजिटल सेवा प्रणाली',
      servicesSubtitle:
        'नाशिक घाट, वाहतूक केंद्रे आणि नोंदणी कक्षांसाठी सुलभ डिजिटल सेवा.',
      openModule: 'विभाग उघडा',
      services: [
        {
          title: 'वेळापत्रक आणि स्नान दिनदर्शिका',
          desc: 'धार्मिक विधी, सांस्कृतिक कार्यक्रम आणि घाटनिहाय वेळापत्रक पहा.',
        },
        {
          title: 'महत्त्वाच्या पर्वणी व स्नान तारखा',
          desc: 'शाही स्नान तारखा, नोंदणी मुदत आणि जाहीर सूचना पहा.',
        },
        {
          title: 'स्वयंसेवक सेवा पोर्टल',
          desc: 'भाविक सेवेसाठी अर्ज करा किंवा प्रमाणित स्वयंसेवक यादी पहा.',
        },
        {
          title: 'आंतरराष्ट्रीय प्रवासी सहाय्य कक्ष',
          desc: 'स्थानिक समन्वय व भाषा मदतीसाठी प्रवास माहिती नोंदवा.',
        },
        {
          title: 'भाविक सहाय्य आणि मार्गदर्शिका',
          desc: 'नाशिक प्रवास मार्ग, वैद्यकीय मदत, ज्येष्ठ नागरिक सेवा आणि प्रश्नोत्तरे.',
        },
        {
          title: 'कुंभ अनुभव केंद्र',
          desc: 'नियोजित सांस्कृतिक प्रदर्शने, सुविधा आणि नियम जाणून घ्या.',
        },
      ],
      todayScheduleTitle: 'आजचे वेळापत्रक',
      upcomingKicker: 'धार्मिक विधी · शाही स्नान · सांस्कृतिक कार्यक्रम',
      upcomingEventsTitle: 'आगामी धार्मिक व सांस्कृतिक कार्यक्रम',
      keyMilestonesTitle: 'प्रमुख टप्पे आणि तारखा',
      noAnnouncements: 'अद्याप कोणतीही जाहीर सूचना प्रसिद्ध झालेली नाही.',
      noTodaySchedule: 'आजसाठी कोणताही कार्यक्रम नियोजित नाही.',
      noUpcomingEvents: 'अद्याप कोणतेही आगामी कार्यक्रम प्रसिद्ध झालेले नाहीत.',
      noKeyDates: 'महत्त्वाच्या तारखा नाशिक प्रशासनाच्या अधिकृत घोषणेच्या प्रतीक्षेत आहेत.',
      civicSevaLabel: 'नागरी आणि सेवा सहभाग',
      volunteerCtaTitle: 'गोदावरी घाटावर सेवा — स्वयंसेवक नोंदणी',
      volunteerCtaBody:
        'वैद्यकीय मदत, बहुभाषिक मार्गदर्शन, ज्येष्ठ नागरिक सहाय्य आणि व्यवस्थापन सेवेत सहभागी व्हा.',
      volunteerCtaButton: 'स्वयंसेवक नोंदणी करा',
      globalPilgrimLabel: 'जागतिक भाविक सहाय्य',
      intlCtaTitle: 'आंतरराष्ट्रीय प्रवासी माहिती नोंदणी',
      intlCtaBody:
        'स्थानिक समन्वय आणि भाषा सहाय्यासाठी प्रवासाची माहिती नोंदवा.',
      intlLegalShort:
        'ही केवळ माहिती नोंदणी आहे — व्हिसा अर्ज किंवा निवासाची हमी नाही.',
      intlCtaButton: 'प्रवास तपशील नोंदवा',
      centreTitle: 'कुंभ अनुभव केंद्र',
      proposedLocation: 'नियोजित ठिकाण',
      openingHours: 'वेळ',
      centreButton: 'केंद्राची माहिती पहा',
      viewAllSchedule: 'संपूर्ण वेळापत्रक पहा',
      viewAllDates: 'तारखांची कालरेषा पहा',
      quickServicesTitle: 'भाविक आणि प्रवासी डिजिटल सेवा',
      announcementsTitle: 'जाहीर सूचना आणि तातडीचे अपडेट्स',
    },
    footer: {
      description:
        'नाशिक व त्र्यंबकेश्वर, महाराष्ट्र येथे येणाऱ्या भाविक, आंतरराष्ट्रीय पाहुणे, स्वयंसेवक आणि संयोजकांसाठी एकत्रित डिजिटल माहिती व्यासपीठ.',
      directoryTitle: 'व्यासपीठ विभाग',
      emergencyTitle: 'आपत्कालीन क्रमांक व भाषा',
      nationalEmergency: 'राष्ट्रीय आपत्कालीन सेवा: 112',
      ambulance: 'रुग्णवाहिका मदत: 108',
      police: 'पोलीस सहाय्य: 100',
      copyright:
        'ओजस 360 · सिंहस्थ कुंभमेळा नाशिक 2027 · डिजिटल अनुभव व सहाय्य व्यासपीठ',
    },
    schedulePage: {
      kicker: 'सिंहस्थ 2027 वेळापत्रक · थेट व्यासपीठ',
      title: 'कुंभमेळा वेळापत्रक आणि दिनदर्शिका',
      subtitle:
        'अधिकृत संयोजकांनी प्रसिद्ध केलेले धार्मिक विधी, शाही स्नान / अमृत स्नान तारखा, सांस्कृतिक कार्यक्रम आणि नागरी सूचना सत्रे पहा.',
      listView: 'यादी दृश्य',
      calendarView: 'दिनदर्शिका दृश्य',
      searchLabel: 'कार्यक्रम शोधा',
      categoryLabel: 'प्रकार',
      locationLabel: 'ठिकाण / घाट',
      dateLabel: 'तारीख',
      viewDetails: 'तपशील पहा',
      close: 'बंद करा',
      emptyTitle: 'निवडलेल्या निकषांनुसार कार्यक्रम आढळले नाहीत',
      emptyBody: 'सर्व प्रसिद्ध कार्यक्रम पाहण्यासाठी तारीख किंवा प्रकार फिल्टर रीसेट करा.',
      noEventsPublishedTitle: 'अधिकृत वेळापत्रक प्रकाशनाच्या प्रतीक्षेत',
      noEventsPublishedBody:
        'अद्याप कोणताही कार्यक्रम प्रसिद्ध झालेला नाही. प्रशासनाने प्रसिद्ध करताच 2027 चे कार्यक्रम येथे दिसतील.',
    },
    importantDatesPage: {
      kicker: 'अधिकृत कालरेषा · सिंहस्थ 2027',
      title: 'महत्त्वाच्या कुंभमेळा तारखा',
      subtitle:
        'प्रमुख स्नान पर्वण्या, उद्घाटन सोहळे, सांस्कृतिक कार्यक्रम आणि नोंदणी मुदती.',
      emptyTitle: 'अधिकृत तारखा अधिसूचनेच्या प्रतीक्षेत',
      emptyBody:
        'अद्याप कोणत्याही महत्त्वाच्या तारखा प्रसिद्ध झालेल्या नाहीत. अधिकृत तारखा जाहीर होताच येथे दिसतील.',
    },
    volunteerPage: {
      kicker: 'स्वयंसेवक व्यवस्थापन प्रणाली · नाशिक व त्र्यंबकेश्वर',
      title: 'स्वयंसेवक सेवा पोर्टल',
      subtitle:
        'सिंहस्थ 2027 मध्ये सेवेसाठी नोंदणी करा किंवा प्रमाणित सार्वजनिक स्वयंसेवक यादी शोधा. वैयक्तिक फोन नंबर, पत्ता आणि आपत्कालीन संपर्क कधीही जाहीर केले जात नाहीत.',
      tabRegister: 'अ. नोंदणी अर्ज',
      tabDirectory: 'ब. स्वयंसेवक यादी',
      submitButton: 'स्वयंसेवक नोंदणी सबमिट करा',
      submittingButton: 'नोंदणी पाठवली जात आहे...',
      downloadSlip: 'नोंदणी पावती डाउनलोड करा (.txt)',
      myRegistrations: 'माझे स्वयंसेवक अर्ज',
      emptyDirectory: 'अद्याप यादीमध्ये कोणतेही स्वयंसेवक नोंदणीकृत नाहीत.',
      registerNowButton: 'नोंदणी अर्ज उघडा',
    },
    internationalPage: {
      kicker: 'आंतरराष्ट्रीय भाविक समन्वय · केवळ माहिती नोंदणी',
      title: 'आंतरराष्ट्रीय प्रवासी सहाय्य',
      subtitle:
        'नाशिक स्वागत कक्षातर्फे बहुभाषिक मार्गदर्शनासाठी तुमचे प्रवास वेळापत्रक, भाषा पसंती आणि विशेष सहाय्य गरजा नोंदवा.',
      tabRegister: 'नोंदणी अर्ज',
      tabDashboard: 'माझा डॅशबोर्ड',
      tabGuidance: 'प्रवास व निवास मार्गदर्शन',
      legalHeading: 'महत्त्वाची कायदेशीर व इमिग्रेशन सूचना',
      submitButton: 'प्रवासी माहिती सबमिट करा',
      submittingButton: 'नोंदणी जतन केली जात आहे...',
      downloadSlip: 'नोंदणी पावती डाउनलोड करा (.txt)',
    },
    handholdingPage: {
      kicker: 'भाविक सहाय्य व मार्गदर्शन प्रणाली',
      title: 'भाविक सहाय्य व प्रथम-वेळ मार्गदर्शिका',
      subtitle:
        'टप्प्याटप्प्याने पूर्वतयारी, नाशिक प्रवास मार्ग, घाट माहिती, वैद्यकीय व आपत्कालीन सेवा, दिव्यांग सहाय्य आणि प्रमाणित प्रश्नोत्तर सहाय्यक.',
      emergencyKicker: 'आपत्कालीन संपर्क निर्देशिका (भारत)',
      emergencyTitle: 'तातडीचे हेल्पलाइन क्रमांक',
      assistantKicker: 'माहिती सहाय्यक · प्रमाणित FAQ विभाग',
      assistantTitle: 'भाविक सहाय्यकाला विचारा',
      askButton: 'विचारा',
      requestKicker: 'थेट मदत कक्ष',
      requestTitle: 'विशेष सहाय्याची विनंती नोंदवा',
      requestButton: 'मदत विनंती पाठवा',
      myRequestsTitle: 'माझ्या नोंदवलेल्या मदत विनंत्या',
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न (FAQ)',
    },
    experienceCentrePage: {
      title: 'कुंभ अनुभव केंद्र',
      locationTitle: 'केंद्राचे ठिकाण व पत्ता',
      hoursTitle: 'सुरू राहण्याची वेळ',
      contactTitle: 'संपर्क माहिती',
      exhibitionsTitle: 'प्रदर्शन व सांस्कृतिक तपशील',
      facilitiesTitle: 'डिजिटल अनुभव व प्रवासी सुविधा',
      guidelinesTitle: 'छायाचित्रण व अभ्यागत नियम',
      transitButton: 'नाशिक प्रवास मार्गदर्शन पहा',
    },
    aboutPage: {
      kicker: 'वारसा व पवित्र भूगोल · नाशिक व त्र्यंबकेश्वर',
      title: 'सिंहस्थ कुंभमेळा नाशिक माहिती',
      subtitle:
        'दर बारा वर्षांनी गुरु ग्रहाच्या सिंह राशीतील प्रवेशावेळी साजरा होणारा नाशिक-त्र्यंबकेश्वर सिंहस्थ कुंभमेळा पवित्र गोदावरी तीरावर लाखो भाविकांना एकत्र आणतो.',
      pilgrimGuideButton: 'भाविक मार्गदर्शिका उघडा',
      importantDatesButton: 'महत्त्वाच्या तारखा',
    },
    common: {
      officialNotice: 'अधिकृत वेळापत्रक राजपत्र पुष्टीच्या अधीन',
      awaitingConfirmation: 'अधिकृत पुष्टीच्या प्रतीक्षेत',
      signInGoogle: 'Google ने साइन इन करा',
      signOut: 'साइन आउट',
      loading: 'लोड होत आहे...',
      search: 'शोधा',
      resetFilters: 'रीसेट',
    },
  },
};
