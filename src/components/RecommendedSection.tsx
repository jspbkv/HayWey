import { CinemaItem, RatingStats } from '../types/cinema';
import { TranslationStrings } from '../i18n/translations';
import { MediaCard } from './MediaCard';

interface RecommendedSectionProps {
  items: CinemaItem[];
  matchedGenres: string[];
  savedIds: string[];
  getRatingStats?: (videoId: string) => RatingStats;
  t: TranslationStrings;
  onSelectItem: (item: CinemaItem) => void;
  onToggleSave: (id: string) => void;
  onShare: (item: CinemaItem) => void;
}

export function RecommendedSection({
  items,
  matchedGenres,
  savedIds,
  getRatingStats,
  t,
  onSelectItem,
  onToggleSave,
  onShare,
}: RecommendedSectionProps) {
  return (
    <section
      id="recommended"
      aria-labelledby="recommended-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-14"
    >
      <div className="mb-6">
        <h2
          id="recommended-heading"
          className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#141416] dark:text-[#F5F5F7]"
        >
          {t.recommended.title}
        </h2>
        <p className="text-xs sm:text-sm text-[#5C5D66] dark:text-[#9899A2] mt-1">
          {matchedGenres.length > 0
            ? `${t.recommended.subtitlePrefix} · ${matchedGenres.slice(0, 3).join(' · ')}`
            : t.recommended.emptySubtitle}
        </p>
      </div>

      {items.length > 0 ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
          {items.map((item) => {
            const stats = getRatingStats?.(item.id);
            return (
              <MediaCard
                key={item.id}
                item={item}
                isSaved={savedIds.includes(item.id)}
                ratingAvg={stats?.average}
                ratingCount={stats?.count}
                t={t}
                onPlay={onSelectItem}
                onToggleSave={onToggleSave}
                onShare={onShare}
              />
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl bg-white/80 dark:bg-white/[0.03] backdrop-blur-md border border-black/[0.08] dark:border-white/[0.08] p-8 text-center">
          <p className="font-display text-base font-medium text-[#141416] dark:text-[#F5F5F7] mb-1.5">
            {t.recommended.emptyTitle}
          </p>
          <p className="text-xs sm:text-sm text-[#5C5D66] dark:text-[#9899A2]">
            {t.recommended.emptySubtitle}
          </p>
        </div>
      )}
    </section>
  );
}
