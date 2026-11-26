import { useState } from 'react';
import { Star } from 'lucide-react';
import { RatingStats } from '../types/cinema';
import { TranslationStrings } from '../i18n/translations';

interface StarRatingProps {
  stats: RatingStats;
  t: TranslationStrings;
  compact?: boolean;
  dimLights?: boolean;
  onRate: (rating: number) => void;
}

export function StarRating({
  stats,
  t,
  compact = false,
  dimLights = false,
  onRate,
}: StarRatingProps) {
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  const displayedUserStars = hoverRating ?? stats.userRating ?? 0;

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 ${
        compact
          ? 'py-2.5 px-3.5 rounded-xl border ' +
            (dimLights
              ? 'bg-white/[0.04] border-white/[0.08]'
              : 'bg-black/[0.03] border-black/[0.07] dark:bg-white/[0.035] dark:border-white/[0.08]')
          : 'py-3.5 px-4 rounded-xl border bg-black/[0.025] border-black/[0.07] dark:bg-white/[0.03] dark:border-white/[0.08]'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="inline-flex items-center gap-1.5">
          <Star
            className={`w-4 h-4 shrink-0 ${
              stats.average !== null
                ? 'text-[#C78516] dark:text-[#E5A93C] fill-current'
                : dimLights
                  ? 'text-[#9899A2]'
                  : 'text-[#5C5D66] dark:text-[#9899A2]'
            }`}
            aria-hidden="true"
          />
          <span
            className={`font-mono tabular-nums text-sm font-semibold ${
              dimLights
                ? 'text-[#F5F5F7]'
                : 'text-[#141416] dark:text-[#F5F5F7]'
            }`}
          >
            {stats.average !== null ? stats.average.toFixed(1) : '—'}
          </span>
        </div>

        <span
          className={`text-xs ${
            dimLights ? 'text-[#9899A2]' : 'text-[#5C5D66] dark:text-[#9899A2]'
          }`}
        >
          {stats.count > 0 ? (
            <span className="tabular-nums">
              {stats.count}{' '}
              {stats.count === 1 ? t.rating.votesOne : t.rating.votesMany}
            </span>
          ) : (
            t.rating.noRatings
          )}
        </span>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <span
          className={`text-xs ${
            dimLights ? 'text-[#9899A2]' : 'text-[#5C5D66] dark:text-[#9899A2]'
          }`}
        >
          {t.rating.yourRating}:
        </span>
        <div
          role="group"
          aria-label={t.rating.yourRating}
          onMouseLeave={() => setHoverRating(null)}
          className="inline-flex items-center gap-0.5"
        >
          {[1, 2, 3, 4, 5].map((star) => {
            const isFilled = star <= displayedUserStars;
            return (
              <button
                key={star}
                type="button"
                onMouseEnter={() => setHoverRating(star)}
                onClick={() => onRate(star)}
                aria-label={`${t.rating.starAriaPrefix} ${star}`}
                aria-pressed={stats.userRating === star}
                className={`p-1 rounded-md transition-transform duration-100 hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C78516] dark:focus-visible:ring-[#E5A93C] cursor-pointer ${
                  isFilled
                    ? 'text-[#C78516] dark:text-[#E5A93C]'
                    : dimLights
                      ? 'text-white/25 hover:text-[#E5A93C]/70'
                      : 'text-black/20 hover:text-[#C78516]/70 dark:text-white/20 dark:hover:text-[#E5A93C]/70'
                }`}
              >
                <Star
                  className={`w-4 h-4 ${isFilled ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
