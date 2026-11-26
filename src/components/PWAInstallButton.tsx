import { useState } from 'react';
import { Check, Download, Share, Smartphone, X } from 'lucide-react';
import { TranslationStrings } from '../i18n/translations';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  t: TranslationStrings;
  variant?: 'compact' | 'card';
}

export function PWAInstallButton({
  t,
  variant = 'compact',
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  const iosGuideModal = showIOSGuide ? (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-ios-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 dark:bg-black/85 backdrop-blur-xl"
    >
      <button
        type="button"
        aria-label={t.pwa.close}
        onClick={() => setShowIOSGuide(false)}
        className="absolute inset-0 cursor-default"
      />
      <div className="relative z-10 w-full max-w-sm rounded-2xl bg-white/95 dark:bg-[#09090B]/95 backdrop-blur-2xl border border-black/[0.1] dark:border-white/[0.12] p-6 text-[#141416] dark:text-[#F5F5F7]">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="inline-flex items-center gap-2">
            <Share
              className="w-4 h-4 text-[#C78516] dark:text-[#E5A93C]"
              aria-hidden="true"
            />
            <h3 id="pwa-ios-title" className="font-display text-base font-semibold">
              {t.pwa.iosTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowIOSGuide(false)}
            aria-label={t.pwa.close}
            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg bg-black/[0.05] hover:bg-black/[0.1] dark:bg-white/[0.06] dark:hover:bg-white/[0.12] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        <div className="space-y-2 text-xs sm:text-sm text-[#5C5D66] dark:text-[#9899A2] leading-relaxed">
          <p>{t.pwa.iosStep1}</p>
          <p>{t.pwa.iosStep2}</p>
        </div>
        <button
          type="button"
          onClick={() => setShowIOSGuide(false)}
          className="mt-5 w-full min-h-[40px] rounded-xl bg-black/[0.06] hover:bg-black/[0.1] dark:bg-white/[0.08] dark:hover:bg-white/[0.14] text-xs font-semibold cursor-pointer"
        >
          {t.pwa.close}
        </button>
      </div>
    </div>
  ) : null;

  if (variant === 'card') {
    if (!isInstalled && !isInstallable && !isIOS) {
      return null;
    }

    return (
      <>
        <div className="pt-4 border-t border-black/[0.07] dark:border-white/[0.07]">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-sm font-semibold mb-0.5">
                {t.pwa.installHeading}
              </h3>
              <p className="text-xs text-[#5C5D66] dark:text-[#9899A2]">
                {t.pwa.installDesc}
              </p>
            </div>

            {isInstalled ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 shrink-0">
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.pwa.installedBadge}</span>
              </span>
            ) : isInstallable ? (
              <button
                type="button"
                onClick={() => void install()}
                className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#C78516] hover:bg-[#B27410] dark:bg-[#E5A93C] dark:hover:bg-[#EBB652] text-white dark:text-black text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.pwa.installBtn}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowIOSGuide(true)}
                className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-black/[0.05] hover:bg-black/[0.1] dark:bg-white/[0.06] dark:hover:bg-white/[0.12] border border-black/[0.08] dark:border-white/[0.1] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.pwa.iosBtn}</span>
              </button>
            )}
          </div>
        </div>
        {iosGuideModal}
      </>
    );
  }

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        aria-label={t.pwa.installBtn}
        className="min-h-[40px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium bg-[#C78516]/12 hover:bg-[#C78516]/20 border border-[#C78516]/35 text-[#A76D0C] dark:bg-[#E5A93C]/14 dark:hover:bg-[#E5A93C]/22 dark:border-[#E5A93C]/35 dark:text-[#E5A93C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">{t.pwa.installShort}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label={t.pwa.iosBtn}
          className="min-h-[40px] inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium bg-black/[0.04] hover:bg-black/[0.08] dark:bg-white/[0.06] dark:hover:bg-white/[0.12] border border-black/[0.08] dark:border-white/[0.1] text-[#141416] dark:text-[#F5F5F7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">{t.pwa.installShort}</span>
        </button>
        {iosGuideModal}
      </>
    );
  }

  return null;
}
