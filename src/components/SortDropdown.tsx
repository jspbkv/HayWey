import { useEffect, useRef, useState } from 'react';
import {
  ArrowDownWideNarrow,
  ArrowUpDown,
  CalendarClock,
  Check,
  ChevronDown,
  Clock,
  Star,
} from 'lucide-react';
import { SortMode } from '../types/cinema';
import { TranslationStrings } from '../i18n/translations';

interface SortDropdownProps {
  value: SortMode;
  t: TranslationStrings;
  onChange: (mode: SortMode) => void;
}

export function SortDropdown({ value, t, onChange }: SortDropdownProps) {
  const [open, setOpen] = useState(false);
  const [align, setAlign] = useState<'left' | 'right'>('right');
  const containerRef = useRef<HTMLDivElement>(null);

  const computeAlignment = (): 'left' | 'right' => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return 'right';
    const vw = window.innerWidth;
    const menuWidth = Math.min(vw < 640 ? 208 : 224, vw - 32);
    const rightSpace = vw - rect.left;
    const leftSpace = rect.right;

    if (leftSpace >= menuWidth + 16 && rect.right > vw / 2) {
      return 'right';
    }
    if (rightSpace >= menuWidth + 16) {
      return 'left';
    }
    return leftSpace >= rightSpace ? 'right' : 'left';
  };

  useEffect(() => {
    if (!open) return;

    const handleResize = () => {
      setAlign(computeAlignment());
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const options: {
    id: SortMode;
    label: string;
    Icon: typeof ArrowDownWideNarrow;
  }[] = [
    { id: 'newest', label: t.catalog.sortNewest, Icon: ArrowDownWideNarrow },
    { id: 'oldest', label: t.catalog.sortOldest, Icon: CalendarClock },
    { id: 'rating', label: t.catalog.sortHighestRated, Icon: Star },
    { id: 'shortest', label: t.catalog.sortShortest, Icon: Clock },
  ];

  const activeOption =
    options.find((option) => option.id === value) ?? options[0];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          if (!open) {
            setAlign(computeAlignment());
          }
          setOpen((prev) => !prev);
        }}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t.catalog.sortLabel}
        className={`min-h-[38px] inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C78516] dark:focus-visible:ring-[#E5A93C] ${
          open
            ? 'bg-white dark:bg-white/[0.08] border-[#C78516]/50 dark:border-[#E5A93C]/50 text-[#141416] dark:text-[#F5F5F7]'
            : 'bg-white/75 hover:bg-white dark:bg-white/[0.04] dark:hover:bg-white/[0.08] border-black/[0.08] dark:border-white/[0.09] text-[#141416] dark:text-[#F5F5F7]'
        }`}
      >
        <ArrowUpDown
          className="w-3.5 h-3.5 text-[#C78516] dark:text-[#E5A93C] shrink-0"
          aria-hidden="true"
        />
        <span>{activeOption.label}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#5C5D66] dark:text-[#9899A2] transition-transform duration-150 shrink-0 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={t.catalog.sortLabel}
          className={`absolute ${
            align === 'right' ? 'right-0' : 'left-0'
          } mt-2 z-30 w-52 sm:w-56 max-w-[calc(100vw-2rem)] rounded-xl bg-white/95 dark:bg-[#0D0D10]/95 backdrop-blur-xl border border-black/[0.09] dark:border-white/[0.12] shadow-[0_18px_42px_-12px_rgba(0,0,0,0.22)] dark:shadow-[0_20px_48px_-12px_rgba(0,0,0,0.85)] p-1.5`}
        >
          <div className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#5C5D66] dark:text-[#9899A2]">
            {t.catalog.sortLabel}
          </div>
          <div className="space-y-0.5">
            {options.map((option) => {
              const isSelected = option.id === value;
              const Icon = option.Icon;
              return (
                <button
                  key={option.id}
                  role="option"
                  type="button"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(option.id);
                    setOpen(false);
                  }}
                  className={`w-full min-h-[36px] flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg text-xs text-left transition-colors duration-100 cursor-pointer ${
                    isSelected
                      ? 'bg-[#C78516]/12 text-[#A76D0C] dark:bg-[#E5A93C]/14 dark:text-[#E5A93C] font-semibold'
                      : 'text-[#141416] hover:bg-black/[0.05] dark:text-[#F5F5F7] dark:hover:bg-white/[0.07] font-medium'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isSelected
                          ? 'text-[#C78516] dark:text-[#E5A93C]'
                          : 'text-[#5C5D66] dark:text-[#9899A2]'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{option.label}</span>
                  </span>
                  {isSelected && (
                    <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
