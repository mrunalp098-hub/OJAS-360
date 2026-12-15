import type { LanguageCode } from '../types/kumbh';

export type AssistantChatRole = 'user' | 'model';

export interface AssistantHistoryTurn {
  role: AssistantChatRole;
  text: string;
}

export interface AssistantPortalEventSummary {
  title: string;
  date: string;
  startTime: string;
  location: string;
  category: string;
  verificationStatus: string;
}

export interface AssistantPortalDateSummary {
  title: string;
  date: string;
  category: string;
  significance: string;
  verificationStatus: string;
}

export interface AssistantPortalContext {
  events: AssistantPortalEventSummary[];
  importantDates: AssistantPortalDateSummary[];
  announcementTitles: string[];
}

export interface ValidatedAssistantRequest {
  message: string;
  language: LanguageCode;
  history: AssistantHistoryTurn[];
  portalContext: AssistantPortalContext;
}

export type ValidationResult =
  | { ok: true; data: ValidatedAssistantRequest }
  | { ok: false; status: number; error: string };

export interface ParsedSegment {
  text: string;
  bold: boolean;
}

export interface ParsedLine {
  type: 'paragraph' | 'bullet';
  segments: ParsedSegment[];
}

const VALID_LANGUAGES = new Set<LanguageCode>([
  'en',
  'hi',
  'mr',
  'gu',
  'ta',
  'te',
  'kn',
  'bn',
  'fr',
  'es',
  'ja',
]);
const MAX_MESSAGE_CHARS = 600;
const MAX_HISTORY_TURNS = 10;
const MAX_HISTORY_TEXT_CHARS = 1500;
const MAX_PORTAL_EVENTS = 12;
const MAX_PORTAL_DATES = 12;
const MAX_ANNOUNCEMENT_TITLES = 6;

function clampString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export function validateAssistantRequest(rawBody: unknown): ValidationResult {
  if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
    return {
      ok: false,
      status: 400,
      error: 'Request body must be a JSON object.',
    };
  }

  const body = rawBody as Record<string, unknown>;
  const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';
  if (!rawMessage) {
    return {
      ok: false,
      status: 400,
      error: 'Please enter a question before sending.',
    };
  }
  if (rawMessage.length > MAX_MESSAGE_CHARS) {
    return {
      ok: false,
      status: 400,
      error: `Question exceeds the ${MAX_MESSAGE_CHARS}-character limit.`,
    };
  }

  const language: LanguageCode =
    typeof body.language === 'string' && VALID_LANGUAGES.has(body.language as LanguageCode)
      ? (body.language as LanguageCode)
      : 'en';

  const parsedHistory: AssistantHistoryTurn[] = [];
  if (Array.isArray(body.history)) {
    for (const item of body.history) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
      const turn = item as Record<string, unknown>;
      const role: AssistantChatRole | null =
        turn.role === 'user' || turn.role === 'model' ? turn.role : null;
      const text = clampString(turn.text, MAX_HISTORY_TEXT_CHARS);
      if (role && text) {
        parsedHistory.push({ role, text });
      }
    }
  }
  const history = parsedHistory.slice(-MAX_HISTORY_TURNS);

  const portalContext: AssistantPortalContext = {
    events: [],
    importantDates: [],
    announcementTitles: [],
  };

  if (body.portalContext && typeof body.portalContext === 'object' && !Array.isArray(body.portalContext)) {
    const ctx = body.portalContext as Record<string, unknown>;

    if (Array.isArray(ctx.events)) {
      for (const ev of ctx.events.slice(0, MAX_PORTAL_EVENTS)) {
        if (!ev || typeof ev !== 'object' || Array.isArray(ev)) continue;
        const row = ev as Record<string, unknown>;
        const title = clampString(row.title, 140);
        const date = clampString(row.date, 40);
        if (!title || !date) continue;
        portalContext.events.push({
          title,
          date,
          startTime: clampString(row.startTime, 24),
          location: clampString(row.location, 100),
          category: clampString(row.category, 60),
          verificationStatus: clampString(row.verificationStatus, 60),
        });
      }
    }

    if (Array.isArray(ctx.importantDates)) {
      for (const dt of ctx.importantDates.slice(0, MAX_PORTAL_DATES)) {
        if (!dt || typeof dt !== 'object' || Array.isArray(dt)) continue;
        const row = dt as Record<string, unknown>;
        const title = clampString(row.title, 140);
        const date = clampString(row.date, 40);
        if (!title || !date) continue;
        portalContext.importantDates.push({
          title,
          date,
          category: clampString(row.category, 60),
          significance: clampString(row.significance, 180),
          verificationStatus: clampString(row.verificationStatus, 60),
        });
      }
    }

    if (Array.isArray(ctx.announcementTitles)) {
      for (const title of ctx.announcementTitles.slice(0, MAX_ANNOUNCEMENT_TITLES)) {
        const cleanTitle = clampString(title, 140);
        if (cleanTitle) {
          portalContext.announcementTitles.push(cleanTitle);
        }
      }
    }
  }

  return {
    ok: true,
    data: {
      message: rawMessage,
      language,
      history,
      portalContext,
    },
  };
}

export function buildPilgrimSystemInstruction(
  language: LanguageCode,
  portalContext: AssistantPortalContext,
): string {
  const languageLabels: Record<LanguageCode, string> = {
    en: 'English',
    hi: 'Hindi (हिन्दी)',
    mr: 'Marathi (मराठी)',
    gu: 'Gujarati (ગુજરાતી)',
    ta: 'Tamil (தமிழ்)',
    te: 'Telugu (తెలుగు)',
    kn: 'Kannada (ಕನ್ನಡ)',
    bn: 'Bengali (বাংলা)',
    fr: 'French (Français)',
    es: 'Spanish (Español)',
    ja: 'Japanese (日本語)',
  };

  const languageDirective =
    language === 'en'
      ? 'Primary portal language is English. Respond in clear, respectful English unless the pilgrim writes in another language, in which case match their language.'
      : `Primary portal language is ${languageLabels[language]}. Respond in clear, natural, respectful ${languageLabels[language]} unless the pilgrim explicitly writes in English or another language, in which case match their language.`;

  const publishedDatesSection =
    portalContext.importantDates.length > 0
      ? portalContext.importantDates
          .map(
            (d) =>
              `- ${d.title} | Date: ${d.date} | Category: ${d.category || 'Milestone'} | Status: ${d.verificationStatus || 'Published'} | Note: ${d.significance || 'N/A'}`,
          )
          .join('\n')
      : 'None published yet on the live portal.';

  const publishedEventsSection =
    portalContext.events.length > 0
      ? portalContext.events
          .map(
            (ev) =>
              `- ${ev.title} | Date: ${ev.date} ${ev.startTime || ''} | Ghat/Location: ${ev.location || 'Nashik'} | Category: ${ev.category || 'Program'} | Status: ${ev.verificationStatus || 'Published'}`,
          )
          .join('\n')
      : 'None published yet on the live portal.';

  const announcementsSection =
    portalContext.announcementTitles.length > 0
      ? portalContext.announcementTitles.map((t) => `- ${t}`).join('\n')
      : 'No active public bulletins published yet.';

  return [
    'You are the OJAS 360 Pilgrim AI Guide for Simhastha Kumbh Mela Nashik & Trimbakeshwar 2027.',
    languageDirective,
    '',
    'CORE DOMAIN KNOWLEDGE & GUARDRAILS:',
    '1. SHAHI SNAN / AMRIT SNAN DATES (CRITICAL ACCURACY RULE):',
    '   - NEVER invent, guess, or fabricate specific calendar dates, muhurat timings, or timetable slots for 2027.',
    '   - Only cite dates that explicitly appear in the LIVE PUBLISHED PORTAL DATA below, and always mention their verification status.',
    '   - If no live Shahi Snan or ceremony dates are listed below, clearly state that official 2027 Shahi Snan (Amrit Snan) dates and timings are awaiting official notification by the Nashik Simhastha Kumbh Mela Authority, Maharashtra Government, and Akhara Parishad, and direct the pilgrim to check the Schedule or Important Dates section on OJAS 360.',
    '',
    '2. ACCOMMODATION & VISITOR REGISTRATION:',
    '   - Advise pilgrims to use official Maharashtra Tourism (MTDC) listings, Nashik civic tent-city announcements, and verified registered lodges/dharamshalas/ashrams.',
    '   - Warn against unverified street brokers or unofficial advance booking links.',
    '   - For international visitors: clarify that OJAS 360 International Visitor Registration provides multilingual local orientation only; it is NOT a visa application and does NOT guarantee hotel accommodation or entry.',
    '',
    '3. RITUALS & BATHING GHATS:',
    '   - Nashik principal ghats along the Godavari River: Ramkund (Panchavati — primary bathing ghat), Godavari Ghat, Ahilyabai Holkar Ghat, and Tapovan.',
    '   - Trimbakeshwar (~28 km west of Nashik): Kushavarta Kund and Shri Trimbakeshwar Jyotirlinga temple.',
    '   - Key observances: Parvani / Amrit Snan (traditional Akhara processions followed by general pilgrim bathing), Sankalp & Godavari Aarti, Tarpan/Pind Daan rituals at designated ghat zones.',
    '   - Practical etiquette: wear comfortable footwear for pedestrian holding corridors (use official cloakrooms/footwear stands near ghats), carry minimal valuables, keep refillable water bottles, and obey one-way ghat crowd lanes.',
    '',
    '4. LOCAL TRANSPORT & REACHING NASHIK:',
    '   - Rail: Nashik Road Railway Station (NK) on the Central Railway mainline connecting Mumbai, Pune, Delhi, and Howrah.',
    '   - Air: Nashik Airport (Ozar / ISK) for regional flights; Mumbai Chhatrapati Shivaji Maharaj International Airport (BOM, ~170 km) and Pune Airport (PNQ, ~210 km) for international/long-haul arrivals.',
    '   - Road: NH-60 (Nashik-Pune / Nashik-Mumbai corridors) and Hindu Hrudaysamrat Balasaheb Thackeray Maharashtra Samruddhi Mahamarg.',
    '   - Local Peak-Day Movement: Expect outer vehicle parking / park-and-shuttle holding hubs around Nashik on peak Snan days, dedicated shuttle buses toward Trimbakeshwar (28 km), and battery shuttle / wheelchair-accessible corridors for senior citizens and differently-abled pilgrims.',
    '',
    '5. EMERGENCY & LOST-AND-FOUND:',
    '   - Immediate Indian helplines: 112 (National Emergency), 108 (Ambulance), 100 (Police), 101 (Fire & Rescue).',
    '   - Pilgrims can view medical booths, Khoya-Paya (Lost & Found) desks, and submit requests under Services -> Handholding Desk or Emergency Services.',
    '',
    'LIVE PUBLISHED PORTAL DATA:',
    'Important Dates:',
    publishedDatesSection,
    '',
    'Published Schedule Events:',
    publishedEventsSection,
    '',
    'Public Bulletins:',
    announcementsSection,
    '',
    'RESPONSE STYLE:',
    '- Be calm, helpful, concise, and practical (typically 3-6 short bullets or 2-3 brief paragraphs).',
    '- Output plain text or simple "-" bullets. Do not include HTML tags or tables.',
    '- Stay focused on Simhastha Kumbh Mela Nashik/Trimbakeshwar pilgrim assistance (accommodation, rituals/ghats, Shahi Snan dates status, local transport, safety/accessibility).',
  ].join('\n');
}

function splitBoldSegments(line: string): ParsedSegment[] {
  const segments: ParsedSegment[] = [];
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  for (const part of parts) {
    if (!part) continue;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      segments.push({ text: part.slice(2, -2), bold: true });
    } else {
      segments.push({ text: part.replace(/\*\*/g, ''), bold: false });
    }
  }
  return segments.length > 0 ? segments : [{ text: line, bold: false }];
}

export function parseAssistantLines(rawText: string): ParsedLine[] {
  const lines = rawText
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  return lines.map((line) => {
    const bulletMatch = line.match(/^(?:[-*•]|\d+\.)\s+(.*)$/);
    if (bulletMatch && bulletMatch[1]) {
      return {
        type: 'bullet',
        segments: splitBoldSegments(bulletMatch[1]),
      };
    }
    const cleanHeading = line.replace(/^#{1,4}\s+/, '');
    return {
      type: 'paragraph',
      segments: splitBoldSegments(cleanHeading),
    };
  });
}
