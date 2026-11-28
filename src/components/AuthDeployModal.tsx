import { useEffect, useState } from 'react';
import {
  Check,
  ExternalLink,
  LogOut,
  Moon,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import { AuthUser, Locale, ThemeMode } from '../types/cinema';
import { TranslationStrings } from '../i18n/translations';
import { isSupabaseConfigured } from '../lib/supabaseClient';
import { PWAInstallButton } from './PWAInstallButton';

export type ProfileModalTab = 'profile' | 'settings';

interface AuthDeployModalProps {
  isOpen: boolean;
  initialTab?: ProfileModalTab;
  user: AuthUser | null;
  savedCount: number;
  theme: ThemeMode;
  locale: Locale;
  isAuthenticating: boolean;
  authError: string | null;
  pendingOAuthUrl: string | null;
  t: TranslationStrings;
  onClose: () => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onChangeLocale: (locale: Locale) => void;
  onGoogleSignIn: (previewAsAdmin?: boolean) => void;
  onSignOut: () => void;
  onOpenAdmin: () => void;
}

const LOCALE_OPTIONS: { id: Locale; label: string; nativeName: string }[] = [
  { id: 'kg', label: 'KG', nativeName: 'Кыргызча' },
  { id: 'ru', label: 'RU', nativeName: 'Русский' },
  { id: 'en', label: 'EN', nativeName: 'English' },
];

export function AuthDeployModal({
  isOpen,
  initialTab = 'profile',
  user,
  savedCount,
  theme,
  locale,
  isAuthenticating,
  authError,
  pendingOAuthUrl,
  t,
  onClose,
  onChangeTheme,
  onChangeLocale,
  onGoogleSignIn,
  onSignOut,
  onOpenAdmin,
}: AuthDeployModalProps) {
  const [tab, setTab] = useState<ProfileModalTab>(initialTab);
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setAvatarFailed(false);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.avatarUrl]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const supabaseReady = isSupabaseConfigured();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 dark:bg-black/85 backdrop-blur-xl"
    >
      <button
        type="button"
        aria-label={t.theater.close}
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />

      <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white/95 dark:bg-[#09090B]/95 backdrop-blur-2xl border border-black/[0.1] dark:border-white/[0.1] p-6 text-[#141416] dark:text-[#F5F5F7]">
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2
            id="auth-modal-title"
            className="font-display text-lg font-semibold"
          >
            {t.profileModal.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.theater.close}
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl bg-black/[0.05] hover:bg-black/[0.1] dark:bg-white/[0.06] dark:hover:bg-white/[0.12] border border-black/[0.08] dark:border-white/[0.1] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* 2-Tab Segmented Navigation */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-black/[0.04] dark:bg-white/[0.04] border border-black/[0.07] dark:border-white/[0.08] mb-5">
          <button
            type="button"
            onClick={() => setTab('profile')}
            className={`min-h-[38px] rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              tab === 'profile'
                ? 'bg-white dark:bg-white/[0.12] text-[#141416] dark:text-[#F5F5F7] shadow-sm dark:shadow-none'
                : 'text-[#5C5D66] dark:text-[#9899A2] hover:text-[#141416] dark:hover:text-[#F5F5F7]'
            }`}
          >
            {t.profileModal.tabProfile}
          </button>
          <button
            type="button"
            onClick={() => setTab('settings')}
            className={`min-h-[38px] rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              tab === 'settings'
                ? 'bg-white dark:bg-white/[0.12] text-[#141416] dark:text-[#F5F5F7] shadow-sm dark:shadow-none'
                : 'text-[#5C5D66] dark:text-[#9899A2] hover:text-[#141416] dark:hover:text-[#F5F5F7]'
            }`}
          >
            {t.profileModal.tabSettings}
          </button>
        </div>

        {tab === 'profile' && (
          <div className="space-y-4">
            {user ? (
              <div className="space-y-3">
                <div className="rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.08] dark:border-white/[0.08] p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    {user.avatarUrl && !avatarFailed ? (
                      <img
                        src={user.avatarUrl}
                        alt={user.fullName}
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarFailed(true)}
                        className="w-11 h-11 rounded-full object-cover border border-black/[0.12] dark:border-white/[0.16] shrink-0"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-[#C78516]/15 dark:bg-[#E5A93C]/20 border border-[#C78516]/40 dark:border-[#E5A93C]/40 flex items-center justify-center font-display text-sm font-semibold text-[#B6760D] dark:text-[#E5A93C] shrink-0">
                        {user.avatarInitials}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">
                        {user.fullName}
                      </p>
                      <p className="text-xs text-[#5C5D66] dark:text-[#9899A2] truncate">
                        {user.email} · {t.profileModal.savedCount}: {savedCount}
                        {user.isAdmin ? ` · ${t.profileModal.adminBadge}` : ''}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onSignOut}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-black/[0.06] hover:bg-black/[0.1] dark:bg-white/[0.06] dark:hover:bg-white/[0.12] text-xs font-medium shrink-0 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.profileModal.signOut}</span>
                  </button>
                </div>

                {user.isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAdmin();
                    }}
                    className="w-full min-h-[46px] inline-flex items-center justify-center gap-2.5 px-5 py-2.5 rounded-xl bg-[#C78516] hover:bg-[#B27410] dark:bg-[#E5A93C] dark:hover:bg-[#EBB652] text-white dark:text-black text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                    <span>{t.profileModal.openAdminPanel}</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {isAuthenticating ? (
                  <div
                    role="status"
                    aria-live="polite"
                    aria-busy="true"
                    className="rounded-xl border border-black/[0.08] dark:border-white/[0.08] p-4"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-11 h-11 rounded-full skeleton-shimmer shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3.5 w-2/3 rounded-md skeleton-shimmer" />
                        <div className="h-3 w-1/2 rounded-md skeleton-shimmer" />
                      </div>
                    </div>
                    <p className="mt-3 text-xs text-[#5C5D66] dark:text-[#9899A2]">
                      {t.profileModal.signingInGoogle}
                    </p>
                  </div>
                ) : (
                  <>
                    <p className="text-sm text-[#5C5D66] dark:text-[#9899A2] leading-relaxed">
                      {t.profileModal.signInDescription}
                    </p>

                    <button
                      type="button"
                      onClick={() => onGoogleSignIn(false)}
                      className="w-full min-h-[46px] inline-flex items-center justify-center gap-3 px-5 py-2.5 rounded-xl bg-[#141416] hover:bg-black text-white dark:bg-[#F5F5F7] dark:hover:bg-white dark:text-black text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                      <span>{t.profileModal.continueGoogle}</span>
                    </button>
                  </>
                )}

                {pendingOAuthUrl && (
                  <div className="rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.09] dark:border-white/[0.1] p-3.5 space-y-2.5">
                    <p className="text-xs text-[#5C5D66] dark:text-[#9899A2] leading-relaxed">
                      {t.profileModal.popupWaiting}
                    </p>
                    <a
                      href={pendingOAuthUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full min-h-[40px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#C78516] hover:bg-[#B27410] dark:bg-[#E5A93C] dark:hover:bg-[#EBB652] text-white dark:text-black text-xs font-semibold transition-colors"
                    >
                      <span>{t.profileModal.openGoogleTab}</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                )}

                {authError && (
                  <p
                    role="alert"
                    className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300 leading-relaxed"
                  >
                    {authError}
                  </p>
                )}

                {!supabaseReady && (
                  <button
                    type="button"
                    onClick={() => onGoogleSignIn(true)}
                    className="w-full min-h-[44px] inline-flex items-center justify-center gap-2.5 px-4 py-2 rounded-xl bg-black/[0.04] hover:bg-black/[0.08] dark:bg-white/[0.05] dark:hover:bg-white/[0.1] border border-black/[0.09] dark:border-white/[0.1] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Shield className="w-4 h-4 text-[#C78516] dark:text-[#E5A93C]" aria-hidden="true" />
                    <span>{t.profileModal.continueAdminPreview}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {tab === 'settings' && (
          <div className="space-y-6">
            {/* Theme Switcher: Light / AMOLED */}
            <div>
              <h3 className="text-sm font-semibold mb-1">
                {t.profileModal.themeHeading}
              </h3>
              <p className="text-xs text-[#5C5D66] dark:text-[#9899A2] mb-3">
                {t.profileModal.themeSubheading}
              </p>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onChangeTheme('light')}
                  aria-pressed={theme === 'light'}
                  className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    theme === 'light'
                      ? 'bg-[#C78516]/10 border-[#C78516] text-[#141416]'
                      : 'bg-black/[0.03] hover:bg-black/[0.06] border-black/[0.08] text-[#5C5D66] dark:bg-white/[0.03] dark:hover:bg-white/[0.06] dark:border-white/[0.08] dark:text-[#9899A2]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="w-8 h-8 rounded-lg bg-[#F6F5F2] border border-black/[0.12] flex items-center justify-center text-[#141416]">
                      <Sun className="w-4 h-4" aria-hidden="true" />
                    </span>
                    {theme === 'light' && (
                      <Check
                        className="w-4 h-4 text-[#C78516]"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <p className="text-sm font-semibold text-[#141416] dark:text-[#F5F5F7]">
                    {t.profileModal.themeLight}
                  </p>
                  <p className="text-[11px] text-[#5C5D66] dark:text-[#9899A2] mt-0.5">
                    {t.profileModal.themeLightDesc}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => onChangeTheme('amoled')}
                  aria-pressed={theme === 'amoled'}
                  className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    theme === 'amoled'
                      ? 'bg-[#E5A93C]/12 border-[#E5A93C] text-[#F5F5F7]'
                      : 'bg-black/[0.03] hover:bg-black/[0.06] border-black/[0.08] text-[#5C5D66] dark:bg-white/[0.03] dark:hover:bg-white/[0.06] dark:border-white/[0.08] dark:text-[#9899A2]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="w-8 h-8 rounded-lg bg-black border border-white/[0.16] flex items-center justify-center text-[#F5F5F7]">
                      <Moon className="w-4 h-4" aria-hidden="true" />
                    </span>
                    {theme === 'amoled' && (
                      <Check
                        className="w-4 h-4 text-[#E5A93C]"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <p className="text-sm font-semibold text-[#141416] dark:text-[#F5F5F7]">
                    {t.profileModal.themeAmoled}
                  </p>
                  <p className="text-[11px] text-[#5C5D66] dark:text-[#9899A2] mt-0.5">
                    {t.profileModal.themeAmoledDesc}
                  </p>
                </button>
              </div>
            </div>

            {/* Language Switcher: KG / RU / EN */}
            <div className="pt-4 border-t border-black/[0.07] dark:border-white/[0.07]">
              <h3 className="text-sm font-semibold mb-1">
                {t.profileModal.languageHeading}
              </h3>
              <p className="text-xs text-[#5C5D66] dark:text-[#9899A2] mb-3">
                {t.profileModal.languageSubheading}
              </p>

              <div className="grid grid-cols-3 gap-2.5">
                {LOCALE_OPTIONS.map((opt) => {
                  const isActive = locale === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChangeLocale(opt.id)}
                      aria-pressed={isActive}
                      className={`min-h-[56px] px-3 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#C78516]/12 border-[#C78516] dark:bg-[#E5A93C]/15 dark:border-[#E5A93C]'
                          : 'bg-black/[0.03] hover:bg-black/[0.06] border-black/[0.08] dark:bg-white/[0.03] dark:hover:bg-white/[0.06] dark:border-white/[0.08]'
                      }`}
                    >
                      <span className="block font-mono text-xs font-semibold text-[#B6760D] dark:text-[#E5A93C]">
                        {opt.label}
                      </span>
                      <span className="block text-xs font-medium mt-0.5 text-[#141416] dark:text-[#F5F5F7]">
                        {opt.nativeName}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <PWAInstallButton t={t} variant="card" />
          </div>
        )}

      </div>
    </div>
  );
}
