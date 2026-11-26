export function SkeletonCard() {
  return (
    <div
      aria-hidden="true"
      className="rounded-xl sm:rounded-2xl bg-black/[0.03] dark:bg-white/[0.03] backdrop-blur-md border border-black/[0.07] dark:border-white/[0.08] overflow-hidden p-2 sm:p-3"
    >
      <div className="aspect-video rounded-lg sm:rounded-xl skeleton-shimmer mb-2.5 sm:mb-3.5" />
      <div className="px-0.5 sm:px-1 space-y-2 pb-1">
        <div className="h-3 w-3/5 rounded-md skeleton-shimmer" />
        <div className="h-4 sm:h-5 w-4/5 rounded-md skeleton-shimmer" />
        <div className="hidden sm:block h-3.5 w-full rounded-md skeleton-shimmer" />
      </div>
    </div>
  );
}
