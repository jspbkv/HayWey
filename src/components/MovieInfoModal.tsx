import { useEffect, useState } from 'react';
import {
  Bell,
  BellRing,
  Bookmark,
  CalendarPlus,
  ChevronRight,
  Film,
  Play,
  Share2,
  X,
} from 'lucide-react';
import { CinemaItem, Locale, RatingStats } from '../types/cinema';
import { TranslationStrings } from '../i18n/translations';
import { getYouTubeThumbnailUrl } from '../utils/youtube';
import {
  formatShortReleaseDate,
  getCountdownParts,
} from '../utils/releaseCalendar';
import { StarRating } from './StarRating';

interface MovieInfoModalProps {
  item: CinemaItem | null;
  isSaved: boolean;
  isReminded: boolean;
  ratingStats?: RatingStats;
  locale: Locale;
  t: TranslationStrings;
  onClose: () => void;
  onWatch: (item: CinemaItem) => void;
  onNext: (currentItem: CinemaItem) => void;
  onToggleSave: (id: string) => void;
  onToggleReminder: (item: CinemaItem) => void;
  onExportIcs: (item: CinemaItem) => void;
  onShare: (item: CinemaItem) => void;
  onRate?: (videoId: string, rating: number) => void;
}

export function MovieInfoModal({
  item,
  isSaved,
  isReminded,
  ratingStats,
  locale,
  t,
  onClose,
  onWatch,
  onNext,
  onToggleSave,
  onToggleReminder,
  onExportIcs,
  onShare,
  onRate,
}: MovieInfoModalProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageLoaded(false);
    setImageFailed(false);
  }, [item?.id]);

  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        onNext(item);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, onClose, onNext]);

  if (!item) return null;

  const posterSrc = item.posterUrl || getYouTubeThumbnailUrl(item.youtubeId);
  const countdown = item.releaseDate
    ? getCountdownParts(item.releaseDate, Date.now(), locale)
    : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="movie-info-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 dark:bg-black/85 backdrop-blur-xl"
    >
      <button
        type="button"
        aria-label={t.infoModal.close}
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />

      <div className="relative z-10 w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white/95 dark:bg-[#09090B]/95 backdrop-blur-2xl border border-black/[0.1] dark:border-white/[0.12] shadow-[0_24px_64px_-20px_rgba(0,0,0,0.4)] text-[#141416] dark:text-[#F5F5F7]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 w-80 h-44 rounded-full bg-[#C78516]/[0.12] dark:bg-[#E5A93C]/[0.1] blur-[90px]"
        />

        {/* Hero Still Preview */}
        <div className="relative aspect-video bg-black overflow-hidden">
          {!imageLoaded && !imageFailed && (
            <div className="absolute inset-0 skeleton-shimmer" />
          )}

          {!imageFailed ? (
            <img
              key={posterSrc}
              src={posterSrc}
              alt={item.title}
              referrerPolicy="no-referrer"
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageFailed(true)}
              className={`block w-full h-full object-cover transition-[filter,opacity] duration-500 ${
                imageLoaded ? 'opacity-100 blur-0' : 'opacity-0 blur-md'
              }`}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#18181B] to-[#09090B]">
              <Film className="w-8 h-8 text-[#9899A2]" aria-hidden="true" />
              <span className="text-sm text-[#9899A2]">{item.title}</span>
            </div>
          )}

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent"
          />

          <button
            type="button"
            onClick={onClose}
            aria-label={t.infoModal.close}
            className="absolute top-3.5 right-3.5 min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl bg-black/55 hover:bg-black/80 backdrop-blur-md border border-white/[0.18] text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>

          <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-white/80 mb-1.5">
                <span>{t.card.categories[item.category]}</span>
                <span aria-hidden="true">·</span>
                <span>{item.genre}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{item.year}</span>
                {item.releaseDate && countdown && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#E5A93C] font-mono tabular-nums font-medium">
                      {formatShortReleaseDate(item.releaseDate, locale)} ({countdown.label})
                    </span>
                  </>
                )}
              </div>
              <h2
                id="movie-info-title"
                className="font-display text-xl sm:text-2xl font-semibold text-white leading-tight"
              >
                {item.title}
              </h2>
            </div>

            {item.duration && (
              <span className="px-2.5 py-1 rounded-md bg-black/75 backdrop-blur-md border border-white/[0.16] font-mono text-xs tabular-nums text-white shrink-0">
                {item.duration}
              </span>
            )}
          </div>
        </div>

        {/* Info Body + Actions */}
        <div className="relative p-5 sm:p-6 space-y-5">
          <p className="text-sm sm:text-[15px] text-[#5C5D66] dark:text-[#9899A2] leading-relaxed">
            {item.description}
          </p>

          <div className="grid grid-cols-3 gap-3 py-3.5 border-y border-black/[0.07] dark:border-white/[0.08] text-xs">
            <div>
              <span className="block text-[#5C5D66] dark:text-[#9899A2] mb-0.5">
                {t.infoModal.director}
              </span>
              <span className="font-medium text-[#141416] dark:text-[#F5F5F7]">
                {item.director}
              </span>
            </div>
            <div>
              <span className="block text-[#5C5D66] dark:text-[#9899A2] mb-0.5">
                {t.infoModal.duration}
              </span>
              <span className="font-mono tabular-nums font-medium text-[#141416] dark:text-[#F5F5F7]">
                {item.duration}
              </span>
            </div>
            <div>
              <span className="block text-[#5C5D66] dark:text-[#9899A2] mb-0.5">
                {t.infoModal.year}
              </span>
              <span className="font-mono tabular-nums font-medium text-[#141416] dark:text-[#F5F5F7]">
                {item.year}
              </span>
            </div>
          </div>

          {ratingStats && onRate && (
            <StarRating
              stats={ratingStats}
              t={t}
              onRate={(rating) => onRate(item.id, rating)}
            />
          )}

          <div className="flex flex-col gap-3 pt-1">
            {/* Secondary actions in a strict 2-column grid on mobile */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleSave(item.id)}
                className={`min-h-[42px] w-full sm:w-auto inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                  isSaved
                    ? 'bg-[#C78516]/15 border-[#C78516]/40 text-[#B6760D] dark:bg-[#E5A93C]/15 dark:border-[#E5A93C]/40 dark:text-[#E5A93C]'
                    : 'bg-black/[0.04] hover:bg-black/[0.08] border-black/[0.08] text-[#141416] dark:bg-white/[0.04] dark:hover:bg-white/[0.09] dark:border-white/[0.1] dark:text-[#F5F5F7]'
                }`}
              >
                <Bookmark
                  className={`w-4 h-4 shrink-0 ${isSaved ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
                <span className="truncate">
                  {isSaved ? t.infoModal.saved : t.infoModal.save}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onShare(item)}
                className="min-h-[42px] w-full sm:w-auto inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-black/[0.04] hover:bg-black/[0.08] border border-black/[0.08] text-[#141416] dark:bg-white/[0.04] dark:hover:bg-white/[0.09] dark:border-white/[0.1] dark:text-[#F5F5F7] text-xs font-medium transition-colors cursor-pointer"
              >
                <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{t.infoModal.share}</span>
              </button>

              {item.releaseDate && (
                <>
                  <button
                    type="button"
                    onClick={() => onToggleReminder(item)}
                    aria-pressed={isReminded}
                    className={`min-h-[42px] w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                      isReminded
                        ? 'bg-[#C78516]/15 border-[#C78516]/45 text-[#B6760D] dark:bg-[#E5A93C]/15 dark:border-[#E5A93C]/45 dark:text-[#E5A93C]'
                        : 'bg-black/[0.04] hover:bg-black/[0.08] border-black/[0.08] text-[#141416] dark:bg-white/[0.04] dark:hover:bg-white/[0.09] dark:border-white/[0.1] dark:text-[#F5F5F7]'
                    }`}
                  >
                    {isReminded ? (
                      <BellRing className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <Bell className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span className="truncate">
                      {isReminded
                        ? t.infoModal.reminded
                        : t.infoModal.remind}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onExportIcs(item)}
                    className="min-h-[42px] w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-black/[0.04] hover:bg-black/[0.08] border border-black/[0.08] text-[#141416] dark:bg-white/[0.04] dark:hover:bg-white/[0.09] dark:border-white/[0.1] dark:text-[#F5F5F7] text-xs font-medium transition-colors cursor-pointer"
                  >
                    <CalendarPlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{t.infoModal.addToCalendar}</span>
                  </button>
                </>
              )}
            </div>

            {/* Primary actions: strict symmetrical grid on mobile and desktop */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-3 border-t border-black/[0.07] dark:border-white/[0.08]">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] w-full inline-flex items-center justify-center px-4 py-2 rounded-xl bg-black/[0.05] hover:bg-black/[0.1] dark:bg-white/[0.06] dark:hover:bg-white/[0.12] border border-black/[0.08] dark:border-white/[0.1] text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
              >
                {t.infoModal.close}
              </button>

              <button
                type="button"
                onClick={() => onNext(item)}
                className="min-h-[44px] w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-black/[0.05] hover:bg-black/[0.1] dark:bg-white/[0.06] dark:hover:bg-white/[0.12] border border-black/[0.08] dark:border-white/[0.1] text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>{t.infoModal.next}</span>
                <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onWatch(item)}
                className="col-span-2 sm:col-span-1 min-h-[44px] w-full inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-[#C78516] hover:bg-[#B27410] dark:bg-[#E5A93C] dark:hover:bg-[#EBB652] text-white dark:text-black text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current shrink-0" aria-hidden="true" />
                <span>{t.infoModal.watch}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
