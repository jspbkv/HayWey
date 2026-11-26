import { useEffect, useState } from 'react';
import { ChevronRight, Play } from 'lucide-react';
import { CinemaItem } from '../types/cinema';
import { TranslationStrings } from '../i18n/translations';
import { getYouTubeThumbnailUrl } from '../utils/youtube';

interface HeroSpotlightProps {
  highlights: CinemaItem[];
  t: TranslationStrings;
  onPlay: (item: CinemaItem) => void;
}

export function HeroSpotlight({
  highlights,
  t,
  onPlay,
}: HeroSpotlightProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const safeHighlights = highlights.slice(0, 3);
  const item = safeHighlights[activeIndex] || safeHighlights[0];

  useEffect(() => {
    setImageLoaded(false);
    setImageFailed(false);
  }, [item?.id]);

  if (!item) return null;

  const posterSrc = item.posterUrl || getYouTubeThumbnailUrl(item.youtubeId);

  return (
    <section
      id="hero"
      className="relative overflow-hidden border-b border-black/[0.07] dark:border-white/[0.07] transition-colors duration-200"
    >
      {/* Multi-layered atmospheric cinema glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[960px] h-[440px] rounded-full bg-[#C78516]/[0.11] dark:bg-[#E5A93C]/[0.09] blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 right-0 w-[520px] h-[300px] rounded-full bg-[#C78516]/[0.06] dark:bg-white/[0.03] blur-[130px]"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left column: Typographic editorial hierarchy */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-8">
            <div className="flex-1 flex flex-col justify-center">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#5C5D66] dark:text-[#9899A2] mb-4">
                <span className="text-[#B6760D] dark:text-[#E5A93C] font-semibold">
                  {item.subtitle || t.hero.editorsPick}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{item.year}</span>
                <span aria-hidden="true">·</span>
                <span>{item.genre}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{item.duration}</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight leading-[1.12] text-[#141416] dark:text-[#F5F5F7] text-balance mb-4">
                {item.title}
              </h1>

              <p className="text-base text-[#5C5D66] dark:text-[#9899A2] leading-relaxed max-w-[54ch] mb-8">
                {item.description}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onPlay(item)}
                  className="min-h-[44px] inline-flex items-center gap-2.5 px-6 py-2.5 rounded-xl bg-[#C78516] hover:bg-[#B27410] dark:bg-[#E5A93C] dark:hover:bg-[#EBB652] text-white dark:text-black text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C78516] dark:focus-visible:ring-[#E5A93C] cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                  <span>{t.hero.watchNow}</span>
                </button>
              </div>
            </div>

            {/* Interactive Featured Reel Switcher */}
            {safeHighlights.length > 1 && (
              <div className="pt-4 border-t border-black/[0.07] dark:border-white/[0.07]">
                <p className="text-[11px] font-medium text-[#5C5D66] dark:text-[#9899A2] mb-2.5">
                  {t.hero.highlightLabel}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {safeHighlights.map((highlight, idx) => {
                    const isSelected = idx === activeIndex;
                    return (
                      <button
                        key={highlight.id}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        className={`min-h-[44px] px-3 py-2 rounded-xl text-left border transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C78516] dark:focus-visible:ring-[#E5A93C] ${
                          isSelected
                            ? 'bg-white/90 dark:bg-white/[0.09] border-[#C78516]/50 dark:border-[#E5A93C]/50 text-[#141416] dark:text-[#F5F5F7] shadow-sm dark:shadow-none'
                            : 'bg-black/[0.025] hover:bg-black/[0.05] dark:bg-white/[0.025] dark:hover:bg-white/[0.06] border-black/[0.07] dark:border-white/[0.07] text-[#5C5D66] dark:text-[#9899A2]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 text-[10px] font-mono tabular-nums opacity-75 mb-0.5">
                          <span>0{idx + 1}</span>
                          <span>{highlight.duration}</span>
                        </div>
                        <p className="text-xs font-medium truncate">
                          {highlight.title}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right column: Dominant 16:9 cinematic frame with blur-up transition */}
          <div className="lg:col-span-7 flex">
            <button
              type="button"
              onClick={() => onPlay(item)}
              aria-label={`${t.hero.watchNow}: ${item.title}`}
              className="group relative w-full aspect-video lg:aspect-auto lg:min-h-[400px] rounded-2xl overflow-hidden bg-[#141416] dark:bg-black border border-black/[0.1] dark:border-white/[0.12] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.28)] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12)] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C78516] dark:focus-visible:ring-[#E5A93C] cursor-pointer"
            >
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
                  className={`block w-full h-full object-cover transition-[transform,filter,opacity] duration-500 ease-out group-hover:scale-[1.03] ${
                    imageLoaded
                      ? 'opacity-100 blur-0 scale-100'
                      : 'opacity-0 blur-md scale-105'
                  }`}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1A1A1D] to-[#0A0A0C] p-8">
                  <span className="font-display text-xl text-[#9899A2]">
                    {item.title}
                  </span>
                </div>
              )}

              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
              />

              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs text-white/75 mb-1">
                    {t.hero.director}: {item.director}
                  </p>
                  <p className="text-sm font-medium text-white flex items-center gap-1">
                    <span>{t.hero.youtubeLaunch}</span>
                    <ChevronRight
                      className="w-4 h-4 opacity-75 group-hover:translate-x-0.5 transition-transform"
                      aria-hidden="true"
                    />
                  </p>
                </div>

                <span className="w-12 h-12 rounded-full bg-white/[0.16] group-hover:bg-[#E5A93C] group-hover:text-black backdrop-blur-md border border-white/[0.24] flex items-center justify-center text-white transition-colors duration-150 shrink-0">
                  <Play
                    className="w-5 h-5 fill-current translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
