import { useRef, useState } from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Film,
  Play,
} from 'lucide-react';
import { CinemaItem } from '../types/cinema';
import { TranslationStrings } from '../i18n/translations';
import { getYouTubeThumbnailUrl } from '../utils/youtube';

interface RecentRowProps {
  items: CinemaItem[];
  savedIds: string[];
  t: TranslationStrings;
  onPlay: (item: CinemaItem) => void;
  onToggleSave: (id: string) => void;
}

export function RecentRow({
  items,
  savedIds,
  t,
  onPlay,
  onToggleSave,
}: RecentRowProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  if (items.length === 0) return null;

  const recentThree = items.slice(0, 3);

  const scrollByCard = (direction: 'left' | 'right') => {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.max(300, Math.round(el.clientWidth * 0.75));
    el.scrollBy({
      left: direction === 'left' ? -step : step,
      behavior: 'smooth',
    });
  };

  return (
    <section
      aria-labelledby="recent-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-12"
    >
      <div className="flex items-end justify-between gap-4 mb-5">
        <div>
          <h2
            id="recent-heading"
            className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#141416] dark:text-[#F5F5F7]"
          >
            {t.recent.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#5C5D66] dark:text-[#9899A2] mt-1">
            {t.recent.subtitle}
          </p>
        </div>

        <div className="hidden sm:flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => scrollByCard('left')}
            aria-label={t.recent.scrollLeft}
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl bg-black/[0.04] hover:bg-black/[0.09] dark:bg-white/[0.05] dark:hover:bg-white/[0.12] border border-black/[0.08] dark:border-white/[0.1] text-[#141416] dark:text-[#F5F5F7] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C78516] dark:focus-visible:ring-[#E5A93C]"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard('right')}
            aria-label={t.recent.scrollRight}
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl bg-black/[0.04] hover:bg-black/[0.09] dark:bg-white/[0.05] dark:hover:bg-white/[0.12] border border-black/[0.08] dark:border-white/[0.1] text-[#141416] dark:text-[#F5F5F7] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C78516] dark:focus-visible:ring-[#E5A93C]"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Horizontal scrolling row of the 3 most recently added videos */}
      <div
        ref={scrollerRef}
        className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-2"
      >
        {recentThree.map((item, idx) => (
          <RecentCard
            key={item.id}
            item={item}
            index={idx + 1}
            isSaved={savedIds.includes(item.id)}
            t={t}
            onPlay={onPlay}
            onToggleSave={onToggleSave}
          />
        ))}
      </div>
    </section>
  );
}

interface RecentCardProps {
  item: CinemaItem;
  index: number;
  isSaved: boolean;
  t: TranslationStrings;
  onPlay: (item: CinemaItem) => void;
  onToggleSave: (id: string) => void;
}

function RecentCard({
  item,
  index,
  isSaved,
  t,
  onPlay,
  onToggleSave,
}: RecentCardProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const src = item.posterUrl || getYouTubeThumbnailUrl(item.youtubeId);

  return (
    <article className="snap-start shrink-0 w-[46vw] min-w-[162px] sm:w-[320px] lg:w-[calc((100%-2.5rem)/3)] group rounded-xl sm:rounded-2xl bg-white/80 hover:bg-white dark:bg-white/[0.035] dark:hover:bg-white/[0.06] backdrop-blur-md border border-black/[0.08] dark:border-white/[0.09] shadow-[0_10px_30px_-14px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] p-2 sm:p-3 transition-colors duration-150">
      <div className="relative aspect-video rounded-lg sm:rounded-xl overflow-hidden bg-black mb-2 sm:mb-3">
        <button
          type="button"
          onClick={() => onPlay(item)}
          aria-label={`${t.hero.watchNow}: ${item.title}`}
          className="w-full h-full block text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C78516] dark:focus-visible:ring-[#E5A93C] cursor-pointer"
        >
          {!loaded && !failed && (
            <div className="absolute inset-0 skeleton-shimmer" />
          )}

          {!failed ? (
            <img
              src={src}
              alt={item.title}
              referrerPolicy="no-referrer"
              loading="lazy"
              onLoad={() => setLoaded(true)}
              onError={() => setFailed(true)}
              className={`block w-full h-full object-cover transition-[transform,filter,opacity] duration-500 ease-out group-hover:scale-[1.04] ${
                loaded
                  ? 'opacity-100 blur-0 scale-100'
                  : 'opacity-0 blur-md scale-105'
              }`}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#18181B] to-[#09090B] px-4">
              <Film className="w-5 h-5 text-[#9899A2]" aria-hidden="true" />
              <span className="text-xs text-[#9899A2] line-clamp-1">
                {item.title}
              </span>
            </div>
          )}

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent"
          />

          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-150">
            <span className="w-11 h-11 rounded-full bg-black/70 backdrop-blur-md border border-white/[0.25] flex items-center justify-center text-white">
              <Play
                className="w-4 h-4 fill-current translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </div>

          <div className="absolute bottom-1.5 left-2 right-2 sm:bottom-2.5 sm:left-3 sm:right-3 flex items-center justify-between gap-1.5">
            <span className="font-mono text-[10px] sm:text-[11px] tabular-nums text-white/85 truncate">
              0{index} · {t.recent.justAdded}
            </span>
            {item.duration && (
              <span className="px-1.5 sm:px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-md border border-white/[0.14] font-mono text-[10px] sm:text-[11px] tabular-nums text-white shrink-0">
                {item.duration}
              </span>
            )}
          </div>
        </button>
      </div>

      <div className="px-0.5 sm:px-1 flex items-center justify-between gap-2 sm:gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1 text-[11px] sm:text-xs text-[#5C5D66] dark:text-[#9899A2] mb-0.5 truncate">
            <span className="truncate">{t.card.categories[item.category]}</span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span className="hidden sm:inline truncate">{item.genre}</span>
          </div>
          <h3 className="text-xs sm:text-sm font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">
            <button
              type="button"
              onClick={() => onPlay(item)}
              className="text-left hover:text-[#C78516] dark:hover:text-[#E5A93C] transition-colors cursor-pointer"
            >
              {item.title}
            </button>
          </h3>
        </div>

        <button
          type="button"
          onClick={() => onToggleSave(item.id)}
          aria-label={isSaved ? t.card.removeSave : t.card.save}
          aria-pressed={isSaved}
          className={`min-h-[34px] min-w-[34px] sm:min-h-[40px] sm:min-w-[40px] inline-flex items-center justify-center rounded-lg sm:rounded-xl border transition-colors shrink-0 cursor-pointer ${
            isSaved
              ? 'bg-[#C78516]/15 border-[#C78516]/40 text-[#B6760D] dark:bg-[#E5A93C]/15 dark:border-[#E5A93C]/40 dark:text-[#E5A93C]'
              : 'bg-black/[0.03] hover:bg-black/[0.07] border-black/[0.08] text-[#5C5D66] dark:bg-white/[0.04] dark:hover:bg-white/[0.09] dark:border-white/[0.08] dark:text-[#9899A2]'
          }`}
        >
          <Bookmark
            className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>
    </article>
  );
}
