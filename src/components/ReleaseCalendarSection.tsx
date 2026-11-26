import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  BellRing,
  CalendarPlus,
  ExternalLink,
  Film,
  Play,
} from 'lucide-react';
import { CinemaItem, Locale } from '../types/cinema';
import { TranslationStrings } from '../i18n/translations';
import {
  formatShortReleaseDate,
  getCountdownParts,
  getGoogleCalendarUrl,
} from '../utils/releaseCalendar';
import { getYouTubeThumbnailUrl } from '../utils/youtube';

interface ReleaseCalendarSectionProps {
  items: CinemaItem[];
  remindedIds: string[];
  locale: Locale;
  t: TranslationStrings;
  onSelectItem: (item: CinemaItem) => void;
  onToggleReminder: (item: CinemaItem) => void;
  onExportIcs: (item: CinemaItem) => void;
  onOpenNotifications: () => void;
}

export function ReleaseCalendarSection({
  items,
  remindedIds,
  locale,
  t,
  onSelectItem,
  onToggleReminder,
  onExportIcs,
  onOpenNotifications,
}: ReleaseCalendarSectionProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());

  const scheduledItems = useMemo(() => {
    return items
      .filter((item) => Boolean(item.releaseDate))
      .sort(
        (a, b) =>
          new Date(a.releaseDate!).getTime() -
          new Date(b.releaseDate!).getTime(),
      );
  }, [items]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  if (scheduledItems.length === 0) return null;

  return (
    <section
      id="release-calendar"
      aria-labelledby="calendar-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
        <div>
          <h2
            id="calendar-heading"
            className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#141416] dark:text-[#F5F5F7]"
          >
            {t.calendar.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#5C5D66] dark:text-[#9899A2] mt-1">
            {t.calendar.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNotifications}
          className="min-h-[40px] self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-black/[0.05] hover:bg-black/[0.1] dark:bg-white/[0.06] dark:hover:bg-white/[0.12] border border-black/[0.09] dark:border-white/[0.11] text-xs font-medium text-[#141416] dark:text-[#F5F5F7] backdrop-blur-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BellRing
            className="w-4 h-4 text-[#C78516] dark:text-[#E5A93C]"
            aria-hidden="true"
          />
          <span>
            {t.calendar.notificationsBtn} ({remindedIds.length})
          </span>
        </button>
      </div>

      {/* Compact grid of upcoming episode releases without the large month calendar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {scheduledItems.map((item) => {
          const countdown = getCountdownParts(
            item.releaseDate!,
            nowMs,
            locale,
          );
          const isReminded = remindedIds.includes(item.id);
          const thumb =
            item.posterUrl || getYouTubeThumbnailUrl(item.youtubeId);

          return (
            <article
              key={item.id}
              className="group rounded-2xl bg-white/80 hover:bg-white dark:bg-white/[0.035] dark:hover:bg-white/[0.06] backdrop-blur-md border border-black/[0.08] dark:border-white/[0.09] shadow-[0_10px_28px_-16px_rgba(0,0,0,0.1)] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.07)] p-3 sm:p-3.5 transition-colors flex flex-col justify-between gap-3"
            >
              <div className="flex items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onSelectItem(item)}
                  aria-label={`${t.hero.watchNow}: ${item.title}`}
                  className="relative w-28 sm:w-36 aspect-video rounded-xl overflow-hidden bg-black shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C78516] dark:focus-visible:ring-[#E5A93C]"
                >
                  {thumb ? (
                    <img
                      src={thumb}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="block w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-[#141416]">
                      <Film
                        className="w-5 h-5 text-[#9899A2]"
                        aria-hidden="true"
                      />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/25 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                    <span className="w-8 h-8 rounded-full bg-black/70 backdrop-blur-md border border-white/[0.2] flex items-center justify-center text-white">
                      <Play
                        className="w-3.5 h-3.5 fill-current translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] sm:text-xs text-[#5C5D66] dark:text-[#9899A2] mb-1">
                    <span className="font-mono tabular-nums text-[#B6760D] dark:text-[#E5A93C] font-medium">
                      {formatShortReleaseDate(item.releaseDate!, locale)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {t.calendar.countdownPrefix}: {countdown.label}
                    </span>
                  </div>

                  <h3 className="text-sm sm:text-base font-semibold text-[#141416] dark:text-[#F5F5F7] line-clamp-1">
                    <button
                      type="button"
                      onClick={() => onSelectItem(item)}
                      className="text-left hover:text-[#C78516] dark:hover:text-[#E5A93C] transition-colors cursor-pointer"
                    >
                      {item.title}
                    </button>
                  </h3>

                  <p className="text-xs text-[#5C5D66] dark:text-[#9899A2] line-clamp-1 mt-0.5">
                    {t.card.categories[item.category]} · {item.genre}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-black/[0.06] dark:border-white/[0.07]">
                <button
                  type="button"
                  onClick={() => onToggleReminder(item)}
                  aria-pressed={isReminded}
                  className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    isReminded
                      ? 'bg-[#C78516]/15 border-[#C78516]/45 text-[#B6760D] dark:bg-[#E5A93C]/15 dark:border-[#E5A93C]/45 dark:text-[#E5A93C]'
                      : 'bg-black/[0.04] hover:bg-black/[0.08] border-black/[0.08] text-[#141416] dark:bg-white/[0.05] dark:hover:bg-white/[0.1] dark:border-white/[0.1] dark:text-[#F5F5F7]'
                  }`}
                >
                  {isReminded ? (
                    <BellRing className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {isReminded ? t.calendar.reminded : t.calendar.remindMe}
                  </span>
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onExportIcs(item)}
                    title={t.infoModal.addToCalendar}
                    aria-label={`${t.infoModal.addToCalendar}: ${item.title}`}
                    className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-black/[0.04] hover:bg-black/[0.08] border border-black/[0.08] text-[#141416] dark:bg-white/[0.05] dark:hover:bg-white/[0.1] dark:border-white/[0.1] dark:text-[#F5F5F7] text-xs font-mono inline-flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.calendar.exportIcs}</span>
                  </button>

                  <a
                    href={getGoogleCalendarUrl(item)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${t.calendar.googleCal}: ${item.title}`}
                    className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-black/[0.04] hover:bg-black/[0.08] border border-black/[0.08] text-[#141416] dark:bg-white/[0.05] dark:hover:bg-white/[0.1] dark:border-white/[0.1] dark:text-[#F5F5F7] text-xs font-medium inline-flex items-center gap-1 transition-colors"
                  >
                    <span>{t.calendar.googleCal}</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
