import {
  Accessibility,
  CheckCircle2,
  Globe,
  LogIn,
  LogOut,
  RefreshCw,
  ShieldCheck,
  UserRound,
  Wifi,
} from 'lucide-react';
import { useState } from 'react';
import type { User } from 'firebase/auth';
import { SUPPORTED_LANGUAGES } from '../data/superAppPack';
import type { TranslationBundle } from '../data/translations';
import { signInWithGoogle, signOutUser } from '../lib/firebase';
import type { LanguageCode, NavRoute } from '../types/kumbh';
import { PWAInstallButton } from './PWAInstallButton';

interface ProfilePageProps {
  t: TranslationBundle;
  user: User | null;
  isAdmin: boolean;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  onOpenLanguageModal: () => void;
  onNavigate: (route: NavRoute) => void;
  onRefreshSync: () => Promise<void>;
  onAuthError: (msg: string) => void;
}

export function ProfilePage({
  t,
  user,
  isAdmin,
  language,
  onLanguageChange,
  onOpenLanguageModal,
  onNavigate,
  onRefreshSync,
  onAuthError,
}: ProfilePageProps) {
  const p = t.superApp.profilePage;
  const activeLang = SUPPORTED_LANGUAGES.find((l) => l.code === language);
  const [signingIn, setSigningIn] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const handleSignIn = async () => {
    onAuthError('');
    setSigningIn(true);
    const res = await signInWithGoogle();
    setSigningIn(false);
    if (res.error) onAuthError(res.error);
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
    } catch {
      // Ignore transient sign-out failure
    }
  };

  const handleRefresh = async () => {
    setSyncing(true);
    await onRefreshSync();
    setSyncing(false);
  };

  return (
    <div className="max-w-[1280px] mx-auto px-3.5 sm:px-6 py-6 sm:py-10 space-y-8">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#D95F02]">
          <UserRound className="w-4 h-4" aria-hidden="true" />
          <span>{t.superApp.superHome.heroEyebrow}</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0D2C3A]">
          {p.title}
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">{p.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 1. Account & Cloud Sync */}
        <section className="bg-white border border-stone-200 rounded-3xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#D95F02]">{p.accountTitle}</p>
            {user && !user.isAnonymous ? (
              <div className="space-y-1">
                <h2 className="font-display text-2xl font-semibold text-[#0D2C3A]">
                  {user.displayName || user.email}
                </h2>
                <p className="text-xs text-slate-600">
                  {p.signedInLabel} · {user.email}
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                <h2 className="font-display text-2xl font-semibold text-[#0D2C3A]">
                  {p.guestModeLabel}
                </h2>
                <p className="text-xs text-slate-600">
                  {t.superApp.bookingsPage.offlineSavedNote}
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            {user && !user.isAnonymous ? (
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="min-h-[44px] px-5 py-2 rounded-xl border border-stone-200 hover:bg-stone-50 text-[#0D2C3A] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>{p.signOutBtn}</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={signingIn}
                onClick={() => void handleSignIn()}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-[#0D2C3A] hover:bg-[#133D4F] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <LogIn className="w-4 h-4 text-[#F4A261]" aria-hidden="true" />
                <span>{p.signInBtn}</span>
              </button>
            )}
          </div>
        </section>

        {/* 2. Global Website Language Selector */}
        <section className="bg-white border border-stone-200 rounded-3xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#D95F02]">
              <Globe className="w-4 h-4" aria-hidden="true" />
              <span>{p.langTitle}</span>
            </div>
            <h2 className="font-display text-2xl font-semibold text-[#0D2C3A]">
              {activeLang?.nativeName} ({activeLang?.englishName})
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">{p.langDesc}</p>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {(['en', 'mr', 'hi', 'gu', 'ta', 'te'] as LanguageCode[]).map((code) => {
                const item = SUPPORTED_LANGUAGES.find((l) => l.code === code)!;
                const active = language === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onLanguageChange(code)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0D2C3A] text-white border-[#0D2C3A]'
                        : 'bg-[#FAF8F4] text-[#0B1F3A] border-stone-200 hover:border-[#D95F02]'
                    }`}
                  >
                    {item.nativeName}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={onOpenLanguageModal}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#D95F02] hover:bg-[#C25200] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Globe className="w-4 h-4" aria-hidden="true" />
              <span>{p.chooseLangBtn} (11 Languages)</span>
            </button>
          </div>
        </section>

        {/* 3. Offline Access & PWA Cache */}
        <section className="bg-white border border-stone-200 rounded-3xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#D95F02]">
                <Wifi className="w-4 h-4" aria-hidden="true" />
                {p.offlineTitle}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                {p.offlineActive}
              </span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">{p.offlineDesc}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={syncing}
              onClick={() => void handleRefresh()}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#FAF8F4] hover:bg-stone-100 border border-stone-200 text-xs font-semibold text-[#0D2C3A] inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{p.refreshCacheBtn}</span>
            </button>
            <PWAInstallButton
              installLabel={t.superApp.offline.installApp}
              installedLabel={t.superApp.offline.installedLabel}
            />
          </div>
        </section>

        {/* 4. Accessibility & Admin Portal */}
        <section className="space-y-4">
          <div className="bg-white border border-stone-200 rounded-3xl p-6 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#D95F02]">
                <Accessibility className="w-4 h-4" aria-hidden="true" />
                <span>{p.accessibilityTitle}</span>
              </div>
              <p className="text-sm text-slate-600">{p.accessibilityDesc}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('handholding')}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FAF8F4] hover:bg-stone-100 border border-stone-200 text-xs font-semibold text-[#0D2C3A] shrink-0 cursor-pointer"
            >
              {t.nav.handholding}
            </button>
          </div>

          <div className="bg-white border border-stone-200 rounded-3xl p-6 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0D2C3A]">
                <ShieldCheck className="w-4 h-4 text-[#D95F02]" aria-hidden="true" />
                <span>{p.adminTitle}</span>
              </div>
              <p className="text-sm text-slate-600">{p.adminDesc}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0D2C3A] hover:bg-[#133D4F] text-white text-xs font-semibold shrink-0 cursor-pointer"
            >
              {isAdmin ? t.nav.adminConsole : p.openAdminBtn}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
