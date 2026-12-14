import {
  Accessibility,
  CheckCircle2,
  Compass,
  ExternalLink,
  HeartHandshake,
  HelpCircle,
  Hospital,
  MapPin,
  MessageSquare,
  PhoneCall,
  Send,
  Train,
} from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { VERIFIED_FAQS } from '../data/kumbhSeedData';
import type {
  AssistanceCategory,
  AssistanceRequestRecord,
  FaqEntry,
} from '../types/kumbh';
import type { TranslationBundle } from '../data/translations';
import { matchFaqAssistant } from '../utils/platformLogic';
import {
  createAssistanceRequest,
  fetchMyAssistanceRequests,
} from '../services/kumbhService';
import { ensurePilgrimSession, signInWithGoogle } from '../lib/firebase';

interface HandholdingPageProps {
  t: TranslationBundle;
  user: User | null;
}

interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
  sourceTitle?: string;
}

export function HandholdingPage({ t, user }: HandholdingPageProps) {
  const [faqQuery, setFaqQuery] = useState('');
  const [assistantInput, setAssistantInput] = useState('');
  const [chatHistory, setChatHistory] = useState<ChatTurn[]>([
    {
      role: 'assistant',
      text: 'Namaste. I am the OJAS 360 Informational Assistant. I answer strictly using verified pilgrim guidance and FAQ content, and I never invent official 2027 dates or schedules. Ask me about reaching Nashik, ghats, medical aid, accessibility, or international visitor registration.',
    },
  ]);

  const chatContainerRef = useRef<HTMLDivElement | null>(null);

  // Assistance request form
  const [reqName, setReqName] = useState('');
  const [reqCategory, setReqCategory] = useState<AssistanceCategory>('Senior Citizen');
  const [reqDetails, setReqDetails] = useState('');
  const [reqSubmitting, setReqSubmitting] = useState(false);
  const [reqConfirmId, setReqConfirmId] = useState<string | null>(null);
  const [reqError, setReqError] = useState('');
  const [authError, setAuthError] = useState('');
  const [myRequests, setMyRequests] = useState<AssistanceRequestRecord[]>([]);

  useEffect(() => {
    if (!user) {
      setMyRequests([]);
      return;
    }
    fetchMyAssistanceRequests(user.uid)
      .then((rows) => setMyRequests(rows))
      .catch(() => setMyRequests([]));
  }, [user]);

  useEffect(() => {
    const el = chatContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [chatHistory]);

  const filteredFaqs = VERIFIED_FAQS.filter((f) => {
    const q = faqQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      f.question.toLowerCase().includes(q) ||
      f.answer.toLowerCase().includes(q) ||
      f.category.toLowerCase().includes(q) ||
      f.keywords.some((kw) => kw.toLowerCase().includes(q))
    );
  });

  const askAssistant = (questionText: string) => {
    const clean = questionText.trim();
    if (!clean) return;
    const result = matchFaqAssistant(clean, VERIFIED_FAQS);
    const reply: ChatTurn = result.matched
      ? {
          role: 'assistant',
          text: result.matched.answer,
          sourceTitle: `Verified FAQ · ${result.matched.category}`,
        }
      : {
          role: 'assistant',
          text: result.fallbackMessage,
          sourceTitle: 'Informational Assistant Guardrail',
        };
    setChatHistory((prev) => [
      ...prev,
      { role: 'user', text: clean },
      reply,
    ]);
    setAssistantInput('');
  };

  const handleAssistantSubmit = (e: FormEvent) => {
    e.preventDefault();
    askAssistant(assistantInput);
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    const res = await signInWithGoogle();
    if (res.error) {
      setAuthError(res.error);
    }
  };

  const handleRequestSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setReqError('');
    setAuthError('');
    if (reqName.trim().length < 2) {
      setReqError('Please enter your full name.');
      return;
    }
    if (reqDetails.trim().length < 10) {
      setReqError('Please describe the assistance needed (at least 10 characters).');
      return;
    }

    setReqSubmitting(true);
    try {
      const session = user ? { user } : await ensurePilgrimSession();
      if (!session.user) {
        setReqError(
          session.error ??
            'Please sign in with Google to submit a tracked assistance request.',
        );
        return;
      }

      const activeUser = session.user;
      const res = await createAssistanceRequest(
        activeUser.uid,
        reqName,
        reqCategory,
        reqDetails,
      );
      setReqConfirmId(res.requestId);
      setMyRequests((prev) => [
        {
          id: res.id,
          requestId: res.requestId,
          ownerUid: activeUser.uid,
          requesterName: reqName.trim(),
          category: reqCategory,
          details: reqDetails.trim(),
          status: 'Open',
        },
        ...prev,
      ]);
      setReqName('');
      setReqDetails('');
    } catch (err) {
      setReqError(err instanceof Error ? err.message : 'Submission failed.');
    } finally {
      setReqSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-14">
      {/* Header */}
      <div className="pb-8 border-b border-stone-200">
        <div className="space-y-3 max-w-3xl">
          <p className="text-xs font-medium text-[#D95F02]">
            {t.handholdingPage.kicker}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#0B1F3A]">
            {t.handholdingPage.title}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            {t.handholdingPage.subtitle}
          </p>
        </div>
      </div>

      {/* Emergency Contact Directory */}
      <section className="bg-[#0B1F3A] text-white rounded-xl p-7 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-medium text-[#F4A261]">
              <PhoneCall className="w-4 h-4" aria-hidden="true" />
              <span>{t.handholdingPage.emergencyKicker}</span>
            </div>
            <h2 className="font-display text-3xl font-semibold">
              {t.handholdingPage.emergencyTitle}
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            {[
              { code: '112', label: 'National Emergency' },
              { code: '108', label: 'Ambulance' },
              { code: '100', label: 'Police Assistance' },
              { code: '101', label: 'Fire & Rescue' },
            ].map((item) => (
              <div
                key={item.code}
                className="bg-white/10 border border-white/15 rounded-lg px-4 py-3"
              >
                <div className="font-mono text-2xl font-semibold tabular-nums text-white">
                  {item.code}
                </div>
                <div className="text-[11px] text-white/75">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Handholding Guides Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <article className="bg-white border border-stone-200 rounded-xl p-6 space-y-3">
          <Compass className="w-5 h-5 text-[#D95F02]" aria-hidden="true" />
          <h2 className="font-display text-2xl font-semibold text-[#0B1F3A]">
            Step-by-Step Preparation
          </h2>
          <ul className="text-sm text-slate-600 space-y-2 list-disc list-inside leading-relaxed">
            <li>Carry government photo ID and printed emergency contacts.</li>
            <li>Wear comfortable footwear suited for long pedestrian corridors.</li>
            <li>Keep hydration bottles, prescribed medicines, and light rain gear.</li>
            <li>Verify official ghat timings on this portal before peak Snan days.</li>
          </ul>
        </article>

        <article className="bg-white border border-stone-200 rounded-xl p-6 space-y-3">
          <Train className="w-5 h-5 text-[#D95F02]" aria-hidden="true" />
          <h2 className="font-display text-2xl font-semibold text-[#0B1F3A]">
            How to Reach Nashik & Transit
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            <strong>Rail:</strong> Nashik Road Railway Station (NK) connects to
            Mumbai, Pune, and Delhi. <strong>Air:</strong> Nashik Ozar Airport
            (ISK) or Mumbai (BOM, ~170 km). <strong>Road:</strong> NH-60 and
            Samruddhi Mahamarg; outer park-and-shuttle zones operate on peak days.
          </p>
        </article>

        <article className="bg-white border border-stone-200 rounded-xl p-6 space-y-3">
          <MapPin className="w-5 h-5 text-[#D95F02]" aria-hidden="true" />
          <h2 className="font-display text-2xl font-semibold text-[#0B1F3A]">
            Ghat & Important Locations
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            <strong>Ramkund & Panchavati:</strong> Principal Godavari bathing
            ghat. <strong>Tapovan & Ahilyabai Holkar Ghat:</strong> Extended
            riverfront corridors. <strong>Trimbakeshwar (28 km):</strong>{' '}
            Kushavarta Kund and Jyotirlinga precinct.
          </p>
        </article>

        <article className="bg-white border border-stone-200 rounded-xl p-6 space-y-3">
          <Hospital className="w-5 h-5 text-[#D95F02]" aria-hidden="true" />
          <h2 className="font-display text-2xl font-semibold text-[#0B1F3A]">
            Medical & Lost-and-Found
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Sector medical booths provide primary triage, hydration support, and
            ambulance dispatch. Centralized Khoya-Paya (Lost & Found) centers
            coordinate reunifications near Ramkund, Panchavati, and bus/rail
            holding hubs.
          </p>
        </article>

        <article className="bg-white border border-stone-200 rounded-xl p-6 space-y-3">
          <Accessibility className="w-5 h-5 text-[#D95F02]" aria-hidden="true" />
          <h2 className="font-display text-2xl font-semibold text-[#0B1F3A]">
            Senior & Differently-Abled Care
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Step-free access corridors, wheelchair assistance desks, shaded rest
            areas, and volunteer escorts are planned along key holding sectors.
            Submit an assistance request below to register special mobility
            needs.
          </p>
        </article>

        <article className="bg-white border border-stone-200 rounded-xl p-6 space-y-3">
          <HeartHandshake className="w-5 h-5 text-[#D95F02]" aria-hidden="true" />
          <h2 className="font-display text-2xl font-semibold text-[#0B1F3A]">
            Accommodation & Intl. Support
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Use official Maharashtra Tourism (MTDC) listings and verified
            registered lodges. International pilgrims can register language and
            local orientation needs in the International Visitors module.
          </p>
        </article>
      </section>

      {/* Conversational Informational Assistant + Special Assistance Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Future-Ready Informational Assistant (Verified FAQ Grounded) */}
        <section className="lg:col-span-7 bg-white border border-stone-200 rounded-xl p-6 sm:p-7 space-y-5">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-stone-200">
            <div>
              <p className="text-xs font-medium text-[#D95F02]">
                {t.handholdingPage.assistantKicker}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1F3A]">
                {t.handholdingPage.assistantTitle}
              </h2>
            </div>
            <MessageSquare className="w-5 h-5 text-[#0B1F3A] shrink-0" aria-hidden="true" />
          </div>

          <div
            ref={chatContainerRef}
            className="space-y-3 max-h-[340px] overflow-y-auto pr-1"
            aria-live="polite"
          >
            {chatHistory.map((turn, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-xl text-sm leading-relaxed ${
                  turn.role === 'user'
                    ? 'bg-[#0B1F3A] text-white ml-8'
                    : 'bg-[#FAF9F6] border border-stone-200 text-slate-700 mr-8'
                }`}
              >
                {turn.sourceTitle && (
                  <p className="text-[11px] font-semibold text-[#D95F02] mb-1">
                    {turn.sourceTitle}
                  </p>
                )}
                <p>{turn.text}</p>
              </div>
            ))}
          </div>

          {/* Quick Prompt Chips */}
          <div className="flex flex-wrap gap-2">
            {[
              'How to reach Nashik by train?',
              'Are 2027 Shahi Snan dates final?',
              'What about senior citizen assistance?',
              'Does visitor registration grant a visa?',
            ].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => askAssistant(q)}
                className="px-3 py-1.5 text-xs font-medium bg-stone-100 hover:bg-stone-200 text-[#0B1F3A] rounded-lg transition-colors cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          <form onSubmit={handleAssistantSubmit} className="flex gap-2">
            <label htmlFor="assistant-input" className="sr-only">
              Ask a question to the informational assistant
            </label>
            <input
              id="assistant-input"
              type="text"
              value={assistantInput}
              onChange={(e) => setAssistantInput(e.target.value)}
              placeholder="Ask about ghats, rail/air transit, medical help (EN/HI/MR)..."
              className="flex-1 px-3.5 py-2.5 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#D95F02] hover:bg-[#C25200] text-white text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.handholdingPage.askButton}</span>
            </button>
          </form>
        </section>

        {/* Submit Handholding / Accessibility Request */}
        <section className="lg:col-span-5 bg-white border border-stone-200 rounded-xl p-6 sm:p-7 space-y-5">
          <div>
            <p className="text-xs font-medium text-[#D95F02]">
              {t.handholdingPage.requestKicker}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1F3A]">
              {t.handholdingPage.requestTitle}
            </h2>
          </div>

          {reqConfirmId && (
            <div role="status" className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 flex items-start gap-2.5 text-xs text-emerald-900">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Request recorded with ID{' '}
                <strong className="font-mono">{reqConfirmId}</strong>.
              </span>
            </div>
          )}

          {!user && (
            <div className="bg-[#FAF9F6] border border-stone-200 rounded-lg p-4 space-y-2.5">
              <p className="text-xs text-slate-600">
                Submit immediately as a guest session, or optionally sign in with
                Google to sync tracked assistance requests.
              </p>
              <button
                type="button"
                onClick={() => void handleGoogleSignIn()}
                className="px-4 py-2 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                {t.common.signInGoogle}
              </button>
              {authError && (
                <div role="alert" className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded p-2.5 flex flex-wrap items-center justify-between gap-2">
                  <span>{authError}</span>
                  <a
                    href={typeof window !== 'undefined' ? window.location.href : '#'}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold underline"
                  >
                    <span>{t.navbar.openNewTab}</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleRequestSubmit} className="space-y-4">
            <div>
              <label htmlFor="req-name" className="block text-xs font-semibold text-[#0B1F3A] mb-1">
                Pilgrim / Requester Name *
              </label>
              <input
                id="req-name"
                type="text"
                value={reqName}
                onChange={(e) => setReqName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
              />
            </div>

            <div>
              <label htmlFor="req-cat" className="block text-xs font-semibold text-[#0B1F3A] mb-1">
                Assistance Category *
              </label>
              <select
                id="req-cat"
                value={reqCategory}
                onChange={(e) => setReqCategory(e.target.value as AssistanceCategory)}
                className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg bg-white focus:outline-none focus:border-[#0B1F3A]"
              >
                <option value="Senior Citizen">Senior Citizen</option>
                <option value="Differently-Abled">Differently-Abled</option>
                <option value="Medical Guidance">Medical Guidance</option>
                <option value="Lost & Found">Lost & Found</option>
                <option value="International Support">International Support</option>
                <option value="General">General</option>
              </select>
            </div>

            <div>
              <label htmlFor="req-details" className="block text-xs font-semibold text-[#0B1F3A] mb-1">
                Details & Preferred Dates *
              </label>
              <textarea
                id="req-details"
                rows={3}
                value={reqDetails}
                onChange={(e) => setReqDetails(e.target.value)}
                placeholder="Describe mobility, language, or medical assistance required..."
                className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
              />
            </div>

            {reqError && (
              <p role="alert" className="text-xs text-red-700">
                {reqError}
              </p>
            )}

            <button
              type="submit"
              disabled={reqSubmitting}
              className="w-full py-2.5 bg-[#0B1F3A] hover:bg-[#163156] disabled:opacity-60 text-white text-xs font-semibold rounded-lg cursor-pointer"
            >
              {reqSubmitting ? t.common.loading : t.handholdingPage.requestButton}
            </button>
          </form>

          {myRequests.length > 0 && (
            <div className="pt-4 border-t border-stone-200 space-y-2.5">
              <h3 className="text-xs font-semibold text-[#0B1F3A]">
                {t.handholdingPage.myRequestsTitle} ({myRequests.length})
              </h3>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {myRequests.map((req) => (
                  <div
                    key={req.id}
                    className="p-3 bg-[#FAF9F6] border border-stone-200 rounded-lg text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-semibold text-[#D95F02]">
                        {req.requestId}
                      </span>
                      <span className="font-semibold text-[#0B1F3A]">
                        {req.status}
                      </span>
                    </div>
                    <p className="text-slate-700">
                      {req.category} · {req.requesterName}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Verified FAQs */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[#D95F02]" aria-hidden="true" />
            <h2 className="font-display text-3xl font-semibold text-[#0B1F3A]">
              {t.handholdingPage.faqTitle}
            </h2>
          </div>
          <input
            type="search"
            value={faqQuery}
            onChange={(e) => setFaqQuery(e.target.value)}
            placeholder="Filter FAQs..."
            aria-label="Filter frequently asked questions"
            className="w-full sm:w-64 px-3.5 py-2 text-sm border border-stone-200 rounded-lg bg-white focus:outline-none focus:border-[#0B1F3A]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredFaqs.map((faq: FaqEntry) => (
            <article
              key={faq.id}
              className="bg-white border border-stone-200 rounded-xl p-6 space-y-2"
            >
              <p className="text-xs font-medium text-[#D95F02]">
                {faq.category}
              </p>
              <h3 className="text-base font-semibold text-[#0B1F3A]">
                {faq.question}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {faq.answer}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
