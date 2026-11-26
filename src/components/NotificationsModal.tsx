import { useEffect, useState } from 'react';
import { Bell, BellOff, BellRing, Send, X } from 'lucide-react';
import { CinemaItem, Locale } from '../types/cinema';
import { TranslationStrings } from '../i18n/translations';
import {
  BrowserNotificationState,
  formatShortReleaseDate,
  getCountdownParts,
  getNotificationState,
  requestBrowserNotificationPermission,
  triggerNativeNotification,
} from '../utils/releaseCalendar';

interface NotificationsModalProps {
  isOpen: boolean;
  items: CinemaItem[];
  remindedIds: string[];
  locale: Locale;
  t: TranslationStrings;
  onClose: () => void;
  onToggleReminder: (item: CinemaItem) => void;
  onSelectItem: (item: CinemaItem) => void;
  onNotifyToast: (message: string) => void;
}

export function NotificationsModal({
  isOpen,
  items,
  remindedIds,
  locale,
  t,
  onClose,
  onToggleReminder,
  onSelectItem,
  onNotifyToast,
}: NotificationsModalProps) {
  const [permState, setPermState] = useState<BrowserNotificationState>(() =>
    getNotificationState(),
  );

  useEffect(() => {
    if (isOpen) {
      setPermState(getNotificationState());
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const nowMs = Date.now();
  const subscribedItems = items
    .filter((item) => remindedIds.includes(item.id) && Boolean(item.releaseDate))
    .sort(
      (a, b) =>
        new Date(a.releaseDate!).getTime() - new Date(b.releaseDate!).getTime(),
    );

  const handleRequestPush = async () => {
    const next = await requestBrowserNotificationPermission();
    setPermState(next);
    if (next === 'granted') {
      triggerNativeNotification(
        t.notifications.testSentTitle,
        t.notifications.testSentBody,
      );
      onNotifyToast(t.notifications.testSentBody);
    }
  };

  const handleTestPush = () => {
    const sentNative = triggerNativeNotification(
      t.notifications.testSentTitle,
      t.notifications.testSentBody,
    );
    onNotifyToast(
      sentNative
        ? t.notifications.testSentTitle
        : t.notifications.testSentBody,
    );
  };

  const statusText =
    permState === 'granted'
      ? t.notifications.pushGranted
      : permState === 'denied'
        ? t.notifications.pushBlocked
        : permState === 'unsupported'
          ? t.notifications.pushUnsupported
          : t.notifications.pushDefault;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="notifications-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 dark:bg-black/85 backdrop-blur-xl"
    >
      <button
        type="button"
        aria-label={t.infoModal.close}
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />

      <div className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white/95 dark:bg-[#09090B]/95 backdrop-blur-2xl border border-black/[0.1] dark:border-white/[0.1] p-6 text-[#141416] dark:text-[#F5F5F7]">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2
              id="notifications-modal-title"
              className="font-display text-lg font-semibold"
            >
              {t.notifications.title}
            </h2>
            <p className="text-xs text-[#5C5D66] dark:text-[#9899A2] mt-1">
              {t.notifications.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.infoModal.close}
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl bg-black/[0.05] hover:bg-black/[0.1] dark:bg-white/[0.06] dark:hover:bg-white/[0.12] border border-black/[0.08] dark:border-white/[0.1] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Browser Push Status Card */}
        <div className="rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.08] dark:border-white/[0.08] p-4 mb-5 space-y-3">
          <div className="flex items-center gap-2.5">
            <BellRing
              className="w-4 h-4 text-[#C78516] dark:text-[#E5A93C] shrink-0"
              aria-hidden="true"
            />
            <span className="text-sm font-semibold">
              {t.notifications.pushTitle}
            </span>
          </div>

          <p className="text-xs text-[#5C5D66] dark:text-[#9899A2] leading-relaxed">
            {statusText}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {permState === 'default' && (
              <button
                type="button"
                onClick={handleRequestPush}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#C78516] hover:bg-[#B27410] dark:bg-[#E5A93C] dark:hover:bg-[#EBB652] text-white dark:text-black text-xs font-semibold transition-colors cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.notifications.enablePush}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleTestPush}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-black/[0.05] hover:bg-black/[0.1] dark:bg-white/[0.07] dark:hover:bg-white/[0.13] border border-black/[0.08] dark:border-white/[0.1] text-xs font-medium transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.notifications.testPush}</span>
            </button>
          </div>
        </div>

        {/* Subscribed Releases List */}
        <div>
          <h3 className="text-xs font-semibold text-[#5C5D66] dark:text-[#9899A2] mb-3">
            {t.notifications.activeReminders} ({subscribedItems.length})
          </h3>

          {subscribedItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-black/[0.12] dark:border-white/[0.12] p-6 text-center text-xs text-[#5C5D66] dark:text-[#9899A2]">
              {t.notifications.noReminders}
            </div>
          ) : (
            <div className="space-y-2.5">
              {subscribedItems.map((item) => {
                const countdown = getCountdownParts(
                  item.releaseDate!,
                  nowMs,
                  locale,
                );
                return (
                  <div
                    key={item.id}
                    className="rounded-xl bg-black/[0.03] dark:bg-white/[0.035] border border-black/[0.08] dark:border-white/[0.08] p-3 flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectItem(item);
                      }}
                      className="min-w-0 text-left cursor-pointer group"
                    >
                      <p className="text-[11px] font-mono tabular-nums text-[#B6760D] dark:text-[#E5A93C] mb-0.5">
                        {formatShortReleaseDate(item.releaseDate!, locale)} ·{' '}
                        {countdown.label}
                      </p>
                      <p className="text-sm font-medium truncate group-hover:text-[#C78516] dark:group-hover:text-[#E5A93C] transition-colors">
                        {item.title}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleReminder(item)}
                      aria-label={t.notifications.reminderRemovedToast}
                      className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl bg-black/[0.05] hover:bg-black/[0.1] dark:bg-white/[0.06] dark:hover:bg-white/[0.12] text-[#5C5D66] dark:text-[#9899A2] shrink-0 cursor-pointer"
                    >
                      <BellOff className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
