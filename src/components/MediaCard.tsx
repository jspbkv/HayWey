import { useState } from 'react';
import { Bookmark, Check, Eye, Film, Play, Share2, Star } from 'lucide-react';
import { CinemaItem } from '../types/cinema';
import { TranslationStrings } from '../i18n/translations';
import { getYouTubeThumbnailUrl } from '../utils/youtube';

interface MediaCardProps {
  item: CinemaItem;
  isSaved: boolean;
  viewCount?: number;
  ratingAvg?: number | null;
  ratingCount?: number;
  t: TranslationStrings;
  onPlay: (item: CinemaItem) => void;
  onToggleSave: (id: string) => void;
  onShare: (item: CinemaItem) => void;
}

function getFallbackViews(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) % 4500;
  }
  return 650 + hash;
}

function formatViews(count: number): string {
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (count >= 1_000) {
    return `${(count / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return String(count);
}

export function MediaCard({
  item,
  isSaved,
  viewCount,
  ratingAvg,
  ratingCount = 0,
  t,
  onPlay,
  onToggleSave,
  onShare,
}: MediaCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [justShared, setJustShared] = useState(false);

  const resolvedViews =
    viewCount ?? item.views ?? getFallbackViews(item.id);
  const resolvedRatingAvg = ratingAvg !== undefined ? ratingAvg : (item.ratingAvg ?? null);
  const resolvedRatingCount = ratingCount || item.ratingCount || 0;

  const handleShareClick = () => {
    onShare(item);
    setJustShared(true);
    window.setTimeout(() => setJustShared(false), 1600);
  };

  const thumbnailSrc = item.posterUrl || getYouTubeThumbnailUrl(item.youtubeId);

  return (
    <article className="group rounded-xl sm:rounded-2xl bg-white/80 hover:bg-white dark:bg-white/[0.035] dark:hover:bg-white/[0.06] backdrop-blur-md border border-black/[0.08] hover:border-black/[0.15] dark:border-white/[0.08] dark:hover:border-white/[0.16] shadow-[0_10px_32px_-16px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] p-2 sm:p-3 transition-colors duration-150 flex flex-col">
      <div className="relative aspect-video rounded-lg sm:rounded-xl overflow-hidden bg-black mb-2.5 sm:mb-3.5">
        <button
          type="button"
          onClick={() => onPlay(item)}
          aria-label={`${t.hero.watchNow}: ${item.title}`}
          className="w-full h-full block text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C78516] dark:focus-visible:ring-[#E5A93C] cursor-pointer"
        >
          {!imageLoaded && !imageFailed && (
            <div className="absolute inset-0 skeleton-shimmer" />
          )}

          {!imageFailed ? (
            <img
              src={thumbnailSrc}
              alt={item.title}
              referrerPolicy="no-referrer"
              loading="lazy"
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageFailed(true)}
              className={`block w-full h-full object-cover transition-[transform,filter,opacity] duration-500 ease-out group-hover:scale-[1.04] ${
                imageLoaded
                  ? 'opacity-100 blur-0 scale-100'
                  : 'opacity-0 blur-md scale-105'
              }`}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-[#18181B] to-[#09090B] px-3 text-center">
              <Film className="w-5 h-5 text-[#9899A2]" aria-hidden="true" />
              <span className="text-[11px] font-medium text-[#9899A2] line-clamp-1">
                {item.title}
              </span>
            </div>
          )}

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-80 group-hover:opacity-90 transition-opacity duration-150"
          />

          <div className="absolute top-1.5 left-1.5 sm:top-2.5 sm:left-2.5 pointer-events-none">
            <span className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md border border-white/[0.12] font-mono text-[10px] sm:text-[11px] tabular-nums text-white/95">
              <Star
                className={`w-2.5 h-2.5 sm:w-3 sm:h-3 ${
                  resolvedRatingAvg !== null
                    ? 'text-[#E5A93C] fill-current'
                    : 'text-white/55'
                }`}
                aria-hidden="true"
              />
              <span>
                {resolvedRatingAvg !== null ? resolvedRatingAvg.toFixed(1) : '—'}
              </span>
              {resolvedRatingCount > 0 && (
                <span className="hidden sm:inline text-white/60">
                  ({resolvedRatingCount})
                </span>
              )}
            </span>
          </div>

          <div className="absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5 pointer-events-none">
            <span className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md border border-white/[0.12] font-mono text-[10px] sm:text-[11px] tabular-nums text-white/90">
              <Eye className="w-2.5 h-2.5 sm:w-3 sm:h-3 opacity-80" aria-hidden="true" />
              <span>{formatViews(resolvedViews)}</span>
            </span>
          </div>

          <div className="absolute inset-0 hidden sm:flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-150">
            <span className="w-11 h-11 rounded-full bg-black/70 backdrop-blur-md border border-white/[0.22] flex items-center justify-center text-white">
              <Play
                className="w-4 h-4 fill-current translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </div>

          <div className="absolute bottom-1.5 left-2 right-2 sm:bottom-2.5 sm:left-3 sm:right-3 flex items-center justify-between gap-1.5">
            <span className="hidden sm:inline text-[11px] font-medium text-white/90 truncate">
              {item.releaseNote || t.card.categories[item.category]}
            </span>
            {item.duration && (
              <span className="ml-auto px-1.5 sm:px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-md border border-white/[0.14] font-mono text-[10px] sm:text-[11px] tabular-nums text-white shrink-0">
                {item.duration}
              </span>
            )}
          </div>
        </button>
      </div>

      <div className="px-0.5 sm:px-1 flex-1 flex flex-col justify-between gap-2 sm:gap-3">
        <div>
          <div className="flex items-center gap-1 text-[11px] sm:text-xs text-[#5C5D66] dark:text-[#9899A2] mb-1 truncate">
            <span className="truncate">{t.card.categories[item.category]}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{item.genre}</span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span className="hidden sm:inline font-mono tabular-nums">{item.year}</span>
          </div>

          <h3 className="text-[13px] sm:text-base font-semibold text-[#141416] dark:text-[#F5F5F7] leading-snug mb-1 line-clamp-2 sm:line-clamp-1">
            <button
              type="button"
              onClick={() => onPlay(item)}
              className="text-left hover:text-[#C78516] dark:hover:text-[#E5A93C] transition-colors duration-150 focus:outline-none focus-visible:underline cursor-pointer"
            >
              {item.title}
            </button>
          </h3>

          <p className="hidden sm:line-clamp-2 text-sm text-[#5C5D66] dark:text-[#9899A2] leading-relaxed">
            {item.description}
          </p>
        </div>

        <div className="pt-1.5 sm:pt-2 border-t border-black/[0.06] dark:border-white/[0.06] flex items-center justify-between gap-2">
          <span className="hidden sm:inline text-xs text-[#5C5D66] dark:text-[#9899A2] truncate">
            {item.director}
          </span>
          <span className="sm:hidden font-mono text-[11px] tabular-nums text-[#5C5D66] dark:text-[#9899A2]">
            {item.year}
          </span>

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleShareClick}
              aria-label={t.card.share}
              className={`min-h-[36px] min-w-[36px] sm:min-h-[40px] sm:min-w-[40px] inline-flex items-center justify-center rounded-lg sm:rounded-xl border transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C78516] dark:focus-visible:ring-[#E5A93C] cursor-pointer ${
                justShared
                  ? 'bg-[#C78516]/15 border-[#C78516]/40 text-[#B6760D] dark:bg-[#E5A93C]/15 dark:border-[#E5A93C]/40 dark:text-[#E5A93C]'
                  : 'bg-black/[0.03] border-black/[0.08] text-[#5C5D66] hover:text-[#141416] hover:bg-black/[0.07] dark:bg-white/[0.03] dark:border-white/[0.08] dark:text-[#9899A2] dark:hover:text-[#F5F5F7] dark:hover:bg-white/[0.08]'
              }`}
            >
              {justShared ? (
                <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
              ) : (
                <Share2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onToggleSave(item.id)}
              aria-label={isSaved ? t.card.removeSave : t.card.save}
              aria-pressed={isSaved}
              className={`min-h-[36px] min-w-[36px] sm:min-h-[40px] sm:min-w-[40px] inline-flex items-center justify-center rounded-lg sm:rounded-xl border transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C78516] dark:focus-visible:ring-[#E5A93C] cursor-pointer ${
                isSaved
                  ? 'bg-[#C78516]/15 border-[#C78516]/40 text-[#B6760D] dark:bg-[#E5A93C]/15 dark:border-[#E5A93C]/40 dark:text-[#E5A93C]'
                  : 'bg-black/[0.03] border-black/[0.08] text-[#5C5D66] hover:text-[#141416] hover:bg-black/[0.07] dark:bg-white/[0.03] dark:border-white/[0.08] dark:text-[#9899A2] dark:hover:text-[#F5F5F7] dark:hover:bg-white/[0.08]'
              }`}
            >
              <Bookmark
                className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isSaved ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
