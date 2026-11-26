import { WifiOff } from 'lucide-react';
import { TranslationStrings } from '../i18n/translations';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface OfflineIndicatorProps {
  t: TranslationStrings;
}

export function OfflineIndicator({ t }: OfflineIndicatorProps) {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-5 z-50 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/95 dark:bg-[#09090B]/95 backdrop-blur-xl border border-[#C78516]/40 dark:border-[#E5A93C]/40 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.28)] text-xs font-semibold text-[#141416] dark:text-[#F5F5F7]"
    >
      <WifiOff
        className="w-4 h-4 text-[#C78516] dark:text-[#E5A93C] shrink-0"
        aria-hidden="true"
      />
      <span>{t.pwa.offlineNotice}</span>
    </div>
  );
}
