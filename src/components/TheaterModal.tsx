import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Moon,
  Play,
  Sun,
  X,
} from 'lucide-react';
import { CinemaItem, RatingStats } from '../types/cinema';
import { TranslationStrings } from '../i18n/translations';
import { getYouTubeEmbedUrl } from '../utils/youtube';
import { StarRating } from './StarRating';

interface TheaterModalProps {
  item: CinemaItem | null;
  queue: CinemaItem[];
  savedIds: string[];
  ratingStats?: RatingStats;
  t: TranslationStrings;
  onClose: () => void;
  onSelectItem: (item: CinemaItem) => void;
  onToggleSave: (id: string) => void;
  onRate?: (videoId: string, rating: number) => void;
}

interface FullscreenElement extends HTMLDivElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
}

interface FullscreenDocument extends Document {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
}

interface LockableOrientation {
  lock?: (orientation: 'landscape') => Promise<void>;
  unlock?: () => void;
}

function lockLandscapeOrientation() {
  try {
    const orientation = screen.orientation as unknown as
      | LockableOrientation
      | undefined;
    const maybePromise = orientation?.lock?.('landscape');
    if (maybePromise && typeof maybePromise.catch === 'function') {
      maybePromise.catch(() => {
        // Orientation lock may be unsupported on desktop or non-fullscreen contexts
      });
    }
  } catch {
    // Ignore unsupported orientation API
  }
}

function unlockOrientation() {
  try {
    const orientation = screen.orientation as unknown as
      | LockableOrientation
      | undefined;
    orientation?.unlock?.();
  } catch {
    // Ignore unsupported orientation API
  }
}

export function TheaterModal({
  item,
  queue,
  savedIds,
  ratingStats,
  t,
  onClose,
  onSelectItem,
  onToggleSave,
  onRate,
}: TheaterModalProps) {
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [dimLights, setDimLights] = useState(false);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [isExpandedCinema, setIsExpandedCinema] = useState(false);
  const playerContainerRef = useRef<HTMLDivElement>(null);

  const isFullscreenActive = isNativeFullscreen || isExpandedCinema;

  useEffect(() => {
    setIframeLoaded(false);
  }, [item?.id]);

  useEffect(() => {
    if (!item) {
      setIsExpandedCinema(false);
      unlockOrientation();
    }
  }, [item]);

  useEffect(() => {
    const doc = document as FullscreenDocument;
    const syncFullscreen = () => {
      const fsEl = doc.fullscreenElement || doc.webkitFullscreenElement || null;
      const active = Boolean(
        fsEl &&
          (fsEl === playerContainerRef.current ||
            playerContainerRef.current?.contains(fsEl) ||
            fsEl.contains(playerContainerRef.current)),
      );
      setIsNativeFullscreen(active);
      if (active) {
        lockLandscapeOrientation();
      } else {
        unlockOrientation();
      }
    };

    document.addEventListener('fullscreenchange', syncFullscreen);
    document.addEventListener('webkitfullscreenchange', syncFullscreen);
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreen);
      document.removeEventListener('webkitfullscreenchange', syncFullscreen);
      unlockOrientation();
    };
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    const doc = document as FullscreenDocument;
    const fsEl = doc.fullscreenElement || doc.webkitFullscreenElement || null;

    if (fsEl) {
      try {
        if (doc.exitFullscreen) {
          await doc.exitFullscreen();
        } else if (doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        }
      } catch {
        // Ignore exit error
      }
      setIsExpandedCinema(false);
      unlockOrientation();
      return;
    }

    if (isExpandedCinema) {
      setIsExpandedCinema(false);
      unlockOrientation();
      return;
    }

    const container = playerContainerRef.current as FullscreenElement | null;
    if (container) {
      try {
        if (container.requestFullscreen) {
          await container.requestFullscreen({ navigationUI: 'hide' });
          lockLandscapeOrientation();
          return;
        }
        if (container.webkitRequestFullscreen) {
          await container.webkitRequestFullscreen();
          lockLandscapeOrientation();
          return;
        }
      } catch {
        // Fall through to full-viewport cinema fallback (e.g. iOS Safari)
      }
    }

    setIsExpandedCinema(true);
    lockLandscapeOrientation();
  }, [isExpandedCinema]);

  useEffect(() => {
    if (!item) return;
    const currentIndex = queue.findIndex((q) => q.id === item.id);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isExpandedCinema) {
          setIsExpandedCinema(false);
          unlockOrientation();
          return;
        }
        onClose();
      } else if (e.key === 'ArrowRight' && currentIndex !== -1 && queue.length > 1) {
        onSelectItem(queue[(currentIndex + 1) % queue.length]);
      } else if (e.key === 'ArrowLeft' && currentIndex !== -1 && queue.length > 1) {
        onSelectItem(queue[(currentIndex - 1 + queue.length) % queue.length]);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, queue, onClose, onSelectItem, isExpandedCinema]);

  if (!item) return null;

  const isSaved = savedIds.includes(item.id);
  const currentIndex = queue.findIndex((q) => q.id === item.id);
  const prevItem =
    currentIndex !== -1 && queue.length > 1
      ? queue[(currentIndex - 1 + queue.length) % queue.length]
      : null;
  const nextItem =
    currentIndex !== -1 && queue.length > 1
      ? queue[(currentIndex + 1) % queue.length]
      : null;
  const upNext = queue.filter((q) => q.id !== item.id).slice(0, 4);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="theater-title"
      className={`fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-6 transition-colors duration-300 ${
        dimLights
          ? 'bg-black/95 backdrop-blur-2xl'
          : 'bg-black/80 dark:bg-black/90 backdrop-blur-2xl'
      }`}
    >
      <button
        type="button"
        aria-label={t.theater.close}
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />

      <div
        className={`relative z-10 w-full max-w-6xl h-full sm:h-auto max-h-[100dvh] sm:max-h-[92vh] overflow-y-auto rounded-none sm:rounded-2xl backdrop-blur-xl sm:border p-3.5 sm:p-6 transition-colors duration-300 ${
          dimLights
            ? 'bg-black sm:border-white/[0.08] text-[#F5F5F7]'
            : 'bg-white/95 dark:bg-[#09090B]/95 sm:border-black/[0.1] dark:sm:border-white/[0.1] text-[#141416] dark:text-[#F5F5F7]'
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/3 w-96 h-56 rounded-full bg-[#C78516]/[0.1] dark:bg-[#E5A93C]/[0.1] blur-[100px]"
        />

        {/* Header bar */}
        <div className="relative flex items-start justify-between gap-3 sm:gap-4 mb-3 sm:mb-4">
          <div className="min-w-0">
            <div
              className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs mb-1 ${
                dimLights
                  ? 'text-[#9899A2]'
                  : 'text-[#5C5D66] dark:text-[#9899A2]'
              }`}
            >
              <span>{item.genre}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{item.year}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{item.duration}</span>
              {item.releaseNote && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#B6760D] dark:text-[#E5A93C]">
                    {item.releaseNote}
                  </span>
                </>
              )}
            </div>
            <h2
              id="theater-title"
              className="font-display text-lg sm:text-2xl font-semibold truncate"
            >
              {item.title}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void handleToggleFullscreen()}
              aria-pressed={isFullscreenActive}
              aria-label={
                isFullscreenActive ? t.theater.exitFullscreen : t.theater.fullscreen
              }
              title={
                isFullscreenActive ? t.theater.exitFullscreen : t.theater.fullscreen
              }
              className={`min-h-[40px] min-w-[40px] inline-flex items-center justify-center gap-2 px-2.5 sm:px-3.5 py-2 rounded-xl border text-xs font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                isFullscreenActive
                  ? 'bg-[#C78516]/15 border-[#C78516]/40 text-[#B6760D] dark:bg-[#E5A93C]/15 dark:border-[#E5A93C]/40 dark:text-[#E5A93C]'
                  : dimLights
                    ? 'bg-white/[0.06] border-white/[0.12] text-[#F5F5F7] hover:bg-white/[0.12]'
                    : 'bg-black/[0.04] hover:bg-black/[0.08] border-black/[0.09] text-[#141416] dark:bg-white/[0.05] dark:hover:bg-white/[0.1] dark:border-white/[0.1] dark:text-[#F5F5F7]'
              }`}
            >
              {isFullscreenActive ? (
                <Minimize2 className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Maximize2 className="w-4 h-4" aria-hidden="true" />
              )}
              <span className="hidden md:inline">
                {isFullscreenActive
                  ? t.theater.exitFullscreen
                  : t.theater.fullscreen}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setDimLights((prev) => !prev)}
              aria-pressed={dimLights}
              aria-label={dimLights ? t.theater.lightsOn : t.theater.dimLights}
              className={`min-h-[40px] min-w-[40px] inline-flex items-center justify-center gap-2 px-2.5 sm:px-3.5 py-2 rounded-xl border text-xs font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                dimLights
                  ? 'bg-white/[0.1] border-white/[0.16] text-[#F5F5F7]'
                  : 'bg-black/[0.04] hover:bg-black/[0.08] border-black/[0.09] text-[#141416] dark:bg-white/[0.05] dark:hover:bg-white/[0.1] dark:border-white/[0.1] dark:text-[#F5F5F7]'
              }`}
            >
              {dimLights ? (
                <Sun className="w-4 h-4 text-[#E5A93C]" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
              <span className="hidden md:inline">
                {dimLights ? t.theater.lightsOn : t.theater.dimLights}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onToggleSave(item.id)}
              aria-label={isSaved ? t.theater.saved : t.theater.save}
              className={`min-h-[40px] min-w-[40px] inline-flex items-center justify-center gap-2 px-2.5 sm:px-3.5 py-2 rounded-xl border text-xs font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                isSaved
                  ? 'bg-[#C78516]/15 border-[#C78516]/40 text-[#B6760D] dark:bg-[#E5A93C]/15 dark:border-[#E5A93C]/40 dark:text-[#E5A93C]'
                  : dimLights
                    ? 'bg-white/[0.06] border-white/[0.12] text-[#F5F5F7] hover:bg-white/[0.12]'
                    : 'bg-black/[0.04] hover:bg-black/[0.08] border-black/[0.09] text-[#141416] dark:bg-white/[0.05] dark:hover:bg-white/[0.1] dark:border-white/[0.1] dark:text-[#F5F5F7]'
              }`}
            >
              <Bookmark
                className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">
                {isSaved ? t.theater.saved : t.theater.save}
              </span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.theater.close}
              className={`min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border transition-colors duration-150 cursor-pointer ${
                dimLights
                  ? 'bg-white/[0.08] hover:bg-white/[0.16] border-white/[0.14] text-[#F5F5F7]'
                  : 'bg-black/[0.05] hover:bg-black/[0.1] border-black/[0.09] text-[#141416] dark:bg-white/[0.06] dark:hover:bg-white/[0.14] dark:border-white/[0.1] dark:text-[#F5F5F7]'
              }`}
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Main Player + Queue Grid */}
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
          <div className="lg:col-span-8">
            <div
              ref={playerContainerRef}
              className={
                isExpandedCinema
                  ? 'fixed inset-0 z-[70] bg-black flex items-center justify-center'
                  : isNativeFullscreen
                    ? 'w-full h-full bg-black flex items-center justify-center'
                    : 'relative -mx-3.5 sm:mx-0 aspect-video rounded-none sm:rounded-xl overflow-hidden bg-black border-y sm:border border-black/[0.1] dark:border-white/[0.1]'
              }
            >
              {isExpandedCinema && (
                <button
                  type="button"
                  onClick={() => void handleToggleFullscreen()}
                  aria-label={t.theater.exitFullscreen}
                  className="fixed top-3 right-3 z-[75] min-h-[40px] min-w-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-black/75 hover:bg-black text-white border border-white/20 text-xs font-medium backdrop-blur-md cursor-pointer"
                >
                  <Minimize2 className="w-4 h-4" aria-hidden="true" />
                  <span>{t.theater.exitFullscreen}</span>
                </button>
              )}

              <div
                className={
                  isExpandedCinema || isNativeFullscreen
                    ? 'relative w-[min(100vw,calc(100dvh*16/9))] h-[min(100dvh,calc(100vw*9/16))]'
                    : 'relative w-full h-full'
                }
              >
                {!iframeLoaded && (
                  <div className="absolute inset-0 skeleton-shimmer flex items-center justify-center">
                    <span className="text-xs text-[#9899A2]">
                      {t.theater.connecting}
                    </span>
                  </div>
                )}

                <iframe
                  key={item.youtubeId}
                  src={getYouTubeEmbedUrl(item.youtubeId, true)}
                  title={item.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                  onLoad={() => setIframeLoaded(true)}
                  className={`block w-full h-full border-0 transition-opacity duration-300 ${
                    iframeLoaded ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </div>
            </div>

            <div className="mt-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <p
                className={`text-sm leading-relaxed max-w-[65ch] ${
                  dimLights
                    ? 'text-[#9899A2]'
                    : 'text-[#5C5D66] dark:text-[#9899A2]'
                }`}
              >
                {item.description}
              </p>

              <div className="flex items-center gap-2 shrink-0">
                {prevItem && (
                  <button
                    type="button"
                    onClick={() => onSelectItem(prevItem)}
                    className={`min-h-[38px] inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer ${
                      dimLights
                        ? 'bg-white/[0.06] hover:bg-white/[0.12] border-white/[0.1] text-[#F5F5F7]'
                        : 'bg-black/[0.04] hover:bg-black/[0.08] border-black/[0.08] text-[#141416] dark:bg-white/[0.05] dark:hover:bg-white/[0.1] dark:border-white/[0.1] dark:text-[#F5F5F7]'
                    }`}
                  >
                    <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.theater.prev}</span>
                  </button>
                )}
                {nextItem && (
                  <button
                    type="button"
                    onClick={() => onSelectItem(nextItem)}
                    className={`min-h-[38px] inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer ${
                      dimLights
                        ? 'bg-white/[0.06] hover:bg-white/[0.12] border-white/[0.1] text-[#F5F5F7]'
                        : 'bg-black/[0.04] hover:bg-black/[0.08] border-black/[0.08] text-[#141416] dark:bg-white/[0.05] dark:hover:bg-white/[0.1] dark:border-white/[0.1] dark:text-[#F5F5F7]'
                    }`}
                  >
                    <span>{t.theater.next}</span>
                    <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {ratingStats && onRate && (
              <div className="mt-4">
                <StarRating
                  stats={ratingStats}
                  t={t}
                  compact
                  dimLights={dimLights}
                  onRate={(rating) => onRate(item.id, rating)}
                />
              </div>
            )}
          </div>

          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <h3 className="text-sm font-semibold">{t.theater.upNext}</h3>
              <span
                className={
                  dimLights
                    ? 'text-[#9899A2]'
                    : 'text-[#5C5D66] dark:text-[#9899A2]'
                }
              >
                {t.theater.director}: {item.director}
              </span>
            </div>

            <div className="space-y-2.5">
              {upNext.map((nextCandidate) => (
                <button
                  key={nextCandidate.id}
                  type="button"
                  onClick={() => onSelectItem(nextCandidate)}
                  className={`w-full text-left p-3 rounded-xl border transition-colors duration-150 flex items-center justify-between gap-3 group cursor-pointer ${
                    dimLights
                      ? 'bg-white/[0.04] hover:bg-white/[0.09] border-white/[0.08]'
                      : 'bg-black/[0.03] hover:bg-black/[0.06] border-black/[0.07] dark:bg-white/[0.03] dark:hover:bg-white/[0.08] dark:border-white/[0.07]'
                  }`}
                >
                  <div className="min-w-0">
                    <p
                      className={`text-xs mb-0.5 ${
                        dimLights
                          ? 'text-[#9899A2]'
                          : 'text-[#5C5D66] dark:text-[#9899A2]'
                      }`}
                    >
                      {nextCandidate.genre} ·{' '}
                      <span className="font-mono tabular-nums">
                        {nextCandidate.duration}
                      </span>
                    </p>
                    <p className="text-sm font-medium truncate group-hover:text-[#C78516] dark:group-hover:text-[#E5A93C] transition-colors">
                      {nextCandidate.title}
                    </p>
                  </div>
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      dimLights
                        ? 'bg-white/[0.08] group-hover:bg-[#E5A93C] group-hover:text-black'
                        : 'bg-black/[0.06] group-hover:bg-[#C78516] group-hover:text-white dark:bg-white/[0.06] dark:group-hover:bg-[#E5A93C] dark:group-hover:text-black'
                    }`}
                  >
                    <Play
                      className="w-3.5 h-3.5 fill-current translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
