import {
  AlertCircle,
  Building2,
  CalendarDays,
  Flame,
  MessageSquareText,
  RotateCcw,
  Send,
  TrainFront,
  X,
} from 'lucide-react';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import type { TranslationBundle } from '../data/translations';
import type {
  AnnouncementItem,
  ImportantDateItem,
  KumbhEvent,
  LanguageCode,
  NavRoute,
} from '../types/kumbh';
import {
  parseAssistantLines,
  type AssistantHistoryTurn,
} from '../utils/assistantLogic';

interface PilgrimChatbotWidgetProps {
  t: TranslationBundle;
  language: LanguageCode;
  events: KumbhEvent[];
  importantDates: ImportantDateItem[];
  announcements: AnnouncementItem[];
  onNavigate: (route: NavRoute) => void;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

const TOPIC_ICON_MAP = {
  accommodation: Building2,
  rituals: Flame,
  'shahi-snan': CalendarDays,
  transport: TrainFront,
} as const;

export function PilgrimChatbotWidget({
  t,
  language,
  events,
  importantDates,
  announcements,
  onNavigate,
  isOpen: controlledOpen,
  onOpenChange,
}: PilgrimChatbotWidgetProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = controlledOpen ?? internalOpen;
  const setIsOpen = (next: boolean) => {
    setInternalOpen(next);
    onOpenChange?.(next);
  };
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [failedPrompt, setFailedPrompt] = useState<string | null>(null);

  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const portalContext = useMemo(
    () => ({
      events: events
        .filter((ev) => ev.published)
        .slice(0, 12)
        .map((ev) => ({
          title: ev.title,
          date: ev.date,
          startTime: ev.startTime,
          location: ev.location,
          category: ev.category,
          verificationStatus: ev.verificationStatus,
        })),
      importantDates: importantDates
        .slice(0, 12)
        .map((dt) => ({
          title: dt.title,
          date: dt.dateLabel || dt.isoDate,
          category: dt.type,
          significance: dt.summary,
          verificationStatus: dt.verificationStatus,
        })),
      announcementTitles: announcements
        .filter((ann) => ann.published)
        .slice(0, 6)
        .map((ann) => ann.title),
    }),
    [events, importantDates, announcements],
  );

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages, isLoading, errorMessage, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 50);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setInternalOpen(false);
        onOpenChange?.(false);
        launcherRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onOpenChange]);

  const sendMessage = async (rawQuestion: string, isRetry = false) => {
    const cleanQuestion = rawQuestion.trim();
    if (!cleanQuestion || isLoading) return;

    const priorHistory: AssistantHistoryTurn[] = (
      isRetry ? messages.slice(0, -1) : messages
    )
      .slice(-10)
      .map((msg) => ({
        role: msg.role,
        text: msg.text,
      }));

    setErrorMessage(null);
    setFailedPrompt(null);

    if (!isRetry) {
      setMessages((prev) => [
        ...prev,
        {
          id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: 'user',
          text: cleanQuestion,
        },
      ]);
      setInputValue('');
    }

    setIsLoading(true);
    const streamMessageId = `model-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    let hasInsertedStreamBubble = false;

    const appendDelta = (delta: string) => {
      if (!hasInsertedStreamBubble) {
        hasInsertedStreamBubble = true;
        setMessages((prev) => [
          ...prev,
          { id: streamMessageId, role: 'model', text: delta },
        ]);
      } else {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === streamMessageId
              ? { ...msg, text: msg.text + delta }
              : msg,
          ),
        );
      }
    };

    try {
      const response = await fetch('/api/pilgrim-assistant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: cleanQuestion,
          language,
          history: priorHistory,
          portalContext,
        }),
      });

      const contentType = response.headers.get('content-type') || '';

      if (!response.ok || contentType.includes('application/json')) {
        const payload = (await response.json().catch(() => ({}))) as {
          reply?: string;
          error?: string;
        };

        if (!response.ok || !payload.reply) {
          setErrorMessage(
            payload.error ||
              'Unable to reach the Pilgrim AI Assistant right now. Please try again.',
          );
          setFailedPrompt(cleanQuestion);
          return;
        }

        appendDelta(payload.reply);
        return;
      }

      if (!response.body) {
        setErrorMessage(
          'Unable to read streaming response from the Pilgrim AI Assistant.',
        );
        setFailedPrompt(cleanQuestion);
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let streamError: string | null = null;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';

        for (const evt of events) {
          const dataLines = evt
            .split('\n')
            .filter((line) => line.startsWith('data:'))
            .map((line) => line.slice(5).trim());
          if (dataLines.length === 0) continue;

          try {
            const parsed = JSON.parse(dataLines.join('\n')) as {
              delta?: string;
              error?: string;
            };
            if (parsed.error) {
              streamError = parsed.error;
            } else if (parsed.delta) {
              appendDelta(parsed.delta);
            }
          } catch {
            // Skip malformed SSE line
          }
        }
      }

      if (streamError) {
        setErrorMessage(streamError);
        setFailedPrompt(cleanQuestion);
      } else if (!hasInsertedStreamBubble) {
        setErrorMessage(
          'The AI assistant returned an empty reply. Please try asking your question again.',
        );
        setFailedPrompt(cleanQuestion);
      }
    } catch {
      setErrorMessage(
        'Network error while contacting the Pilgrim AI Assistant. Please verify your connection and retry.',
      );
      setFailedPrompt(cleanQuestion);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void sendMessage(inputValue);
  };

  const handleClearChat = () => {
    setMessages([]);
    setErrorMessage(null);
    setFailedPrompt(null);
    setInputValue('');
    inputRef.current?.focus();
  };

  const handleQuickNavigate = (route: NavRoute) => {
    onNavigate(route);
    setIsOpen(false);
  };

  return (
    <>
      {!isOpen && (
        <button
          ref={launcherRef}
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={t.chatbot.launcherAria}
          className="hidden lg:inline-flex fixed bottom-6 right-6 z-40 h-11 px-4 items-center gap-2.5 rounded-full bg-[#0D2C3A] hover:bg-[#133A4C] text-white border border-[#D95F02]/75 shadow-lg transition-colors cursor-pointer whitespace-nowrap"
        >
          <MessageSquareText className="w-4 h-4 text-[#F4A261] shrink-0" aria-hidden="true" />
          <span className="text-xs font-semibold tracking-wide">
            {t.chatbot.launcherLabel}
          </span>
        </button>
      )}

      {isOpen && (
        <section
          role="dialog"
          aria-modal="false"
          aria-labelledby="pilgrim-chatbot-title"
          className="fixed bottom-20 lg:bottom-4 right-3 left-3 sm:left-auto sm:right-4 sm:w-[420px] h-[min(560px,calc(100dvh-6.5rem))] lg:h-[min(600px,calc(100dvh-2rem))] z-50 flex flex-col bg-white border border-stone-300 rounded-2xl shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <header className="bg-[#0B1F3A] text-white px-4 py-3.5 border-b-2 border-[#D95F02] flex items-center justify-between gap-3 shrink-0">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <MessageSquareText
                  className="w-4 h-4 text-[#F4A261] shrink-0"
                  aria-hidden="true"
                />
                <h2
                  id="pilgrim-chatbot-title"
                  className="font-display text-lg font-semibold leading-tight truncate"
                >
                  {t.chatbot.title}
                </h2>
              </div>
              <p className="text-[11px] text-white/75 truncate mt-0.5">
                {t.chatbot.subtitle}
              </p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearChat}
                  title={t.chatbot.clearLabel}
                  aria-label={t.chatbot.clearLabel}
                  className="p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  launcherRef.current?.focus();
                }}
                aria-label={t.chatbot.closeAria}
                className="p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Guardrail Bar */}
          <div className="bg-[#FAF9F6] border-b border-stone-200 px-4 py-2 text-[11px] text-slate-600 leading-snug shrink-0">
            {t.chatbot.guardrailNotice}
          </div>

          {/* Conversation Stream */}
          <div
            ref={scrollContainerRef}
            aria-live="polite"
            className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-[#FAF9F6]/60"
          >
            {/* Welcome & 4 Domain Topic Buttons */}
            <div className="bg-white border border-stone-200 rounded-xl p-4 space-y-3">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#D95F02]">
                  {t.chatbot.welcomeTitle}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {t.chatbot.welcomeBody}
                </p>
              </div>

              <div className="space-y-2 pt-1">
                <p className="text-[11px] font-semibold text-[#0B1F3A]">
                  {t.chatbot.topicsLabel}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {t.chatbot.topics.map((topic) => {
                    const Icon = TOPIC_ICON_MAP[topic.id];
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        disabled={isLoading}
                        onClick={() => void sendMessage(topic.prompt)}
                        className="flex items-center gap-2 px-3 py-2 text-left text-xs font-medium text-[#0B1F3A] bg-[#FAF9F6] hover:bg-stone-100 border border-stone-200 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Icon
                          className="w-3.5 h-3.5 text-[#D95F02] shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate">{topic.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 border-t border-stone-100 flex flex-wrap items-center gap-3 text-[11px] font-medium">
                <button
                  type="button"
                  onClick={() => handleQuickNavigate('schedule')}
                  className="text-[#0B1F3A] hover:text-[#D95F02] underline underline-offset-2 cursor-pointer"
                >
                  {t.chatbot.quickNavSchedule}
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickNavigate('important-dates')}
                  className="text-[#0B1F3A] hover:text-[#D95F02] underline underline-offset-2 cursor-pointer"
                >
                  {t.chatbot.quickNavDates}
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickNavigate('handholding')}
                  className="text-[#0B1F3A] hover:text-[#D95F02] underline underline-offset-2 cursor-pointer"
                >
                  {t.chatbot.quickNavHandholding}
                </button>
              </div>
            </div>

            {/* Messages */}
            {messages.map((msg) => {
              if (msg.role === 'user') {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[85%] bg-[#0B1F3A] text-white px-3.5 py-2.5 rounded-xl text-xs sm:text-sm leading-relaxed">
                      {msg.text}
                    </div>
                  </div>
                );
              }

              const parsedLines = parseAssistantLines(msg.text);
              const bulletLines = parsedLines.filter((l) => l.type === 'bullet');
              const paragraphLines = parsedLines.filter(
                (l) => l.type === 'paragraph',
              );

              return (
                <div key={msg.id} className="flex justify-start">
                  <div className="max-w-[92%] bg-white border border-stone-200 text-slate-700 px-3.5 py-3 rounded-xl text-xs sm:text-sm leading-relaxed space-y-2">
                    {parsedLines.map((line, idx) =>
                      line.type === 'bullet' ? (
                        <div key={idx} className="flex items-start gap-2">
                          <span
                            className="text-[#D95F02] font-bold mt-0.5 shrink-0"
                            aria-hidden="true"
                          >
                            •
                          </span>
                          <span>
                            {line.segments.map((seg, sIdx) =>
                              seg.bold ? (
                                <strong
                                  key={sIdx}
                                  className="font-semibold text-[#0B1F3A]"
                                >
                                  {seg.text}
                                </strong>
                              ) : (
                                <span key={sIdx}>{seg.text}</span>
                              ),
                            )}
                          </span>
                        </div>
                      ) : (
                        <p key={idx}>
                          {line.segments.map((seg, sIdx) =>
                            seg.bold ? (
                              <strong
                                key={sIdx}
                                className="font-semibold text-[#0B1F3A]"
                              >
                                {seg.text}
                              </strong>
                            ) : (
                              <span key={sIdx}>{seg.text}</span>
                            ),
                          )}
                        </p>
                      ),
                    )}
                    {bulletLines.length === 0 && paragraphLines.length === 0 && (
                      <p>{msg.text}</p>
                    )}
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex justify-start">
                <div
                  role="status"
                  className="bg-white border border-stone-200 text-slate-600 px-3.5 py-2.5 rounded-xl text-xs"
                >
                  {t.chatbot.thinkingText}
                </div>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="bg-amber-50 border border-amber-200 text-amber-950 rounded-xl p-3.5 space-y-2 text-xs"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle
                    className="w-4 h-4 text-[#D95F02] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span className="leading-relaxed">{errorMessage}</span>
                </div>
                {failedPrompt && (
                  <button
                    type="button"
                    onClick={() => void sendMessage(failedPrompt, true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    <span>{t.chatbot.retryLabel}</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Composer */}
          <form
            onSubmit={handleSubmit}
            className="bg-white border-t border-stone-200 p-3 flex items-center gap-2 shrink-0"
          >
            <label htmlFor="pilgrim-chatbot-input" className="sr-only">
              {t.chatbot.inputPlaceholder}
            </label>
            <input
              ref={inputRef}
              id="pilgrim-chatbot-input"
              type="text"
              maxLength={600}
              value={inputValue}
              onChange={(event) => setInputValue(event.target.value)}
              placeholder={t.chatbot.inputPlaceholder}
              disabled={isLoading}
              className="flex-1 min-w-0 px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0B1F3A] disabled:bg-stone-50"
            />
            <button
              type="submit"
              disabled={isLoading || !inputValue.trim()}
              className="h-9 px-3.5 inline-flex items-center gap-1.5 bg-[#D95F02] hover:bg-[#C25200] disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.chatbot.sendLabel}</span>
            </button>
          </form>
        </section>
      )}
    </>
  );
}
