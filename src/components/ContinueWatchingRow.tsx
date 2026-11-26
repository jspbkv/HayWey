import { useState } from 'react';
import { Film, Play, RotateCcw } from 'lucide-react';
import { CinemaItem } from '../types/cinema';
import { TranslationStrings } from '../i18n/translations';
import { getYouTubeThumbnailUrl } from '../utils/youtube';

interface ContinueWatchingRowProps {
  historyItems: CinemaItem[];
  t: TranslationStrings;
  onResume: (item: CinemaItem) => void;
}

export function ContinueWatchingRow({
  historyItems,
  t,
  onResume,
}: ContinueWatchingRowProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  if (historyItems.length === 0) return null;

  const latest = historyItems[0];
  const others = historyItems.slice(1, 4);
  const latestThumb = latest.posterUrl || getYouTubeThumbnailUrl(latest.youtubeId);

  return (
    <section
      aria-labelledby="continue-watching-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10"
    >
      <div className="flex items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-2.5">
          <RotateCcw
            className="w-4 h-4 text-[#C78516] dark:text-[#E5A93C] shrink-0"
            aria-hidden="true"
          />
          <h2
            id="continue-watching-heading"
            className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#141416] dark:text-[#F5F5F7]"
          >
            {t.continueWatching.title}
          </h2>
        </div>
        <span className="text-xs text-[#5C5D66] dark:text-[#9899A2] hidden sm:inline">
          {t.continueWatching.watchedRecently}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Primary Resume Card for the most recent video */}
        <div
          className={`${
            others.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'
          } group rounded-2xl bg-white/85 hover:bg-white dark:bg-white/[0.04] dark:hover:bg-white/[0.065] backdrop-blur-md border border-black/[0.08] dark:border-white/[0.1] shadow-[0_12px_32px_-16px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] p-3 sm:p-4 transition-colors flex flex-col sm:flex-row items-stretch sm:items-center gap-4`}
        >
          <button
            type="button"
            onClick={() => onResume(latest)}
            aria-label={`${t.continueWatching.resume}: ${latest.title}`}
            className="relative w-full sm:w-52 aspect-video rounded-xl overflow-hidden bg-black shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C78516] dark:focus-visible:ring-[#E5A93C]"
          >
            {!imageLoaded && !imageFailed && (
              <div className="absolute inset-0 skeleton-shimmer" />
            )}
            {!imageFailed ? (
              <img
                src={latestThumb}
                alt={latest.title}
                referrerPolicy="no-referrer"
                onLoad={() => setImageLoaded(true)}
                onError={() => setImageFailed(true)}
                className={`block w-full h-full object-cover group-hover:scale-105 transition-[transform,filter,opacity] duration-300 ${
                  imageLoaded ? 'opacity-100 blur-0' : 'opacity-0 blur-md'
                }`}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-[#141416]">
                <Film className="w-6 h-6 text-[#9899A2]" aria-hidden="true" />
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="w-10 h-10 rounded-full bg-black/70 group-hover:bg-[#E5A93C] group-hover:text-black backdrop-blur-md border border-white/[0.22] flex items-center justify-center text-white transition-colors">
                <Play
                  className="w-4 h-4 fill-current translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </div>

            {latest.duration && (
              <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded-md bg-black/75 backdrop-blur-md border border-white/[0.14] font-mono text-[10px] tabular-nums text-white">
                {latest.duration}
              </span>
            )}
          </button>

          <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-[#5C5D66] dark:text-[#9899A2] mb-1">
                <span>{t.card.categories[latest.category]}</span>
                <span aria-hidden="true">·</span>
                <span>{latest.genre}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{latest.year}</span>
              </div>
              <h3 className="font-display text-base sm:text-lg font-semibold text-[#141416] dark:text-[#F5F5F7] line-clamp-1 mb-1">
                {latest.title}
              </h3>
              <p className="text-xs sm:text-sm text-[#5C5D66] dark:text-[#9899A2] line-clamp-2">
                {latest.description}
              </p>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="text-xs text-[#5C5D66] dark:text-[#9899A2] truncate">
                {latest.director}
              </span>

              <button
                type="button"
                onClick={() => onResume(latest)}
                className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#C78516] hover:bg-[#B27410] dark:bg-[#E5A93C] dark:hover:bg-[#EBB652] text-white dark:text-black text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                <span>{t.continueWatching.resume}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick-jump list for additional recently watched items */}
        {others.length > 0 && (
          <div className="lg:col-span-5 grid grid-cols-1 gap-2.5">
            {others.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onResume(item)}
                className="w-full text-left p-3 rounded-xl bg-white/75 hover:bg-white dark:bg-white/[0.03] dark:hover:bg-white/[0.07] border border-black/[0.08] dark:border-white/[0.08] transition-colors flex items-center justify-between gap-3 group cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-[11px] text-[#5C5D66] dark:text-[#9899A2] mb-0.5 truncate">
                    {t.card.categories[item.category]} · {item.genre} ·{' '}
                    <span className="font-mono tabular-nums">
                      {item.duration}
                    </span>
                  </p>
                  <p className="text-sm font-medium text-[#141416] dark:text-[#F5F5F7] truncate group-hover:text-[#C78516] dark:group-hover:text-[#E5A93C] transition-colors">
                    {item.title}
                  </p>
                </div>
                <span className="w-8 h-8 rounded-full bg-black/[0.05] group-hover:bg-[#C78516] group-hover:text-white dark:bg-white/[0.06] dark:group-hover:bg-[#E5A93C] dark:group-hover:text-black flex items-center justify-center shrink-0 transition-colors">
                  <Play
                    className="w-3.5 h-3.5 fill-current translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
