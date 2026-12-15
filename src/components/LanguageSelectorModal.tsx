import { Check, Globe, X } from 'lucide-react';
import { useEffect } from 'react';
import { SUPPORTED_LANGUAGES } from '../data/superAppPack';
import type { TranslationBundle } from '../data/translations';
import type { LanguageCode } from '../types/kumbh';

interface LanguageSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: LanguageCode;
  onSelectLanguage: (code: LanguageCode) => void;
  t: TranslationBundle;
}

export function LanguageSelectorModal({
  isOpen,
  onClose,
  language,
  onSelectLanguage,
  t,
}: LanguageSelectorModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const indianLanguages = SUPPORTED_LANGUAGES.filter((l) => l.region === 'Indian');
  const globalLanguages = SUPPORTED_LANGUAGES.filter((l) => l.region === 'International');
  const copy = t.superApp.selectLanguage;

  const handleChoose = (code: LanguageCode) => {
    onSelectLanguage(code);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="language-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0B1F3A]/55 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl bg-[#FAF8F4] border border-stone-200 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[88dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#0D2C3A] text-white px-6 py-5 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[#F4A261] text-xs font-semibold">
              <Globe className="w-4 h-4" aria-hidden="true" />
              <span>OJAS 360 · 11 Languages</span>
            </div>
            <h2
              id="language-modal-title"
              className="font-display text-2xl sm:text-3xl font-semibold text-white leading-tight"
            >
              {copy.modalTitle}
            </h2>
            <p className="text-xs sm:text-sm text-white/80">
              {copy.modalSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.closeBtn}
            className="w-11 h-11 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {copy.indianGroup}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {indianLanguages.map((lang) => {
                const isSelected = language === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => handleChoose(lang.code)}
                    className={`min-h-[56px] px-3.5 py-2.5 rounded-2xl border text-left transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                      isSelected
                        ? 'bg-[#0D2C3A] text-white border-[#0D2C3A]'
                        : 'bg-white text-[#0B1F3A] border-stone-200 hover:border-[#D95F02]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{lang.nativeName}</p>
                      <p
                        className={`text-[11px] truncate ${
                          isSelected ? 'text-white/75' : 'text-slate-500'
                        }`}
                      >
                        {lang.englishName}
                      </p>
                    </div>
                    {isSelected && (
                      <Check className="w-4 h-4 text-[#F4A261] shrink-0" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {copy.globalGroup}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {globalLanguages.map((lang) => {
                const isSelected = language === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => handleChoose(lang.code)}
                    className={`min-h-[56px] px-3.5 py-2.5 rounded-2xl border text-left transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                      isSelected
                        ? 'bg-[#0D2C3A] text-white border-[#0D2C3A]'
                        : 'bg-white text-[#0B1F3A] border-stone-200 hover:border-[#D95F02]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{lang.nativeName}</p>
                      <p
                        className={`text-[11px] truncate ${
                          isSelected ? 'text-white/75' : 'text-slate-500'
                        }`}
                      >
                        {lang.englishName}
                      </p>
                    </div>
                    {isSelected && (
                      <Check className="w-4 h-4 text-[#F4A261] shrink-0" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="px-6 py-3.5 bg-white border-t border-stone-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-6 rounded-xl bg-[#D95F02] hover:bg-[#C25200] text-white text-sm font-semibold cursor-pointer"
          >
            {copy.closeBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
