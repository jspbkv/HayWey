import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Database,
  Eye,
  EyeOff,
  Film,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  CinemaItem,
  VideoCategory,
  VideoStatus,
} from '../types/cinema';
import { TranslationStrings } from '../i18n/translations';
import {
  extractYouTubeId,
  fetchYouTubeMetadata,
  getYouTubeThumbnailUrl,
} from '../utils/youtube';
import {
  parseDurationToSeconds,
  sanitizePosterUrl,
} from '../lib/supabaseClient';

interface AdminPanelModalProps {
  isOpen: boolean;
  items: CinemaItem[];
  supabaseReady: boolean;
  hasUnseededItems: boolean;
  isSyncing: boolean;
  t: TranslationStrings;
  onClose: () => void;
  onSaveItem: (item: CinemaItem) => Promise<boolean>;
  onDeleteItem: (id: string) => Promise<boolean>;
  onSeedCatalog: () => Promise<void>;
  onRefresh: () => Promise<void>;
}

type AdminFilter = 'all' | VideoCategory | 'draft';

function toLocalDateTimeInput(iso?: string): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function AdminPanelModal({
  isOpen,
  items,
  supabaseReady,
  hasUnseededItems,
  isSyncing,
  t,
  onClose,
  onSaveItem,
  onDeleteItem,
  onSeedCatalog,
  onRefresh,
}: AdminPanelModalProps) {
  const [mode, setMode] = useState<'list' | 'form'>('list');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [adminFilter, setAdminFilter] = useState<AdminFilter>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [isSeeding, setIsSeeding] = useState(false);

  // Form fields
  const [urlInput, setUrlInput] = useState('');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState<VideoCategory>('movie');
  const [status, setStatus] = useState<VideoStatus>('published');
  const [genre, setGenre] = useState('Фантастика');
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [duration, setDuration] = useState('03:30');
  const [director, setDirector] = useState('HayWey');
  const [posterUrl, setPosterUrl] = useState('');
  const [releaseDate, setReleaseDate] = useState('');
  const [releaseNote, setReleaseNote] = useState('');
  const [featured, setFeatured] = useState(false);
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isFetchingMeta, setIsFetchingMeta] = useState(false);
  const [metaNotice, setMetaNotice] = useState(false);
  const [brokenThumbs, setBrokenThumbs] = useState<Record<string, boolean>>({});
  const lastAutoTitleRef = useRef('');
  const lastAutoDirectorRef = useRef('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (mode === 'form') {
          setMode('list');
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, mode, onClose]);

  useEffect(() => {
    if (!isOpen) {
      setMode('list');
      setEditingId(null);
      setConfirmDeleteId(null);
      setFormError('');
    }
  }, [isOpen]);

  const stats = useMemo(() => {
    const total = items.length;
    const drafts = items.filter((item) => item.status === 'draft').length;
    const published = total - drafts;
    const featuredCount = items.filter((item) => item.featured).length;
    return { total, published, drafts, featuredCount };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (adminFilter === 'draft' && item.status !== 'draft') return false;
      if (
        adminFilter !== 'all' &&
        adminFilter !== 'draft' &&
        item.category !== adminFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.director.toLowerCase().includes(q) ||
        item.genre.toLowerCase().includes(q) ||
        item.youtubeId.toLowerCase().includes(q)
      );
    });
  }, [items, searchQuery, adminFilter]);

  const parsedYoutubeId = extractYouTubeId(urlInput);
  const sanitizedFormPoster = sanitizePosterUrl(posterUrl);
  const previewImageSrc =
    sanitizedFormPoster ||
    (parsedYoutubeId ? getYouTubeThumbnailUrl(parsedYoutubeId) : '');

  useEffect(() => {
    if (!isOpen || mode !== 'form' || editingId || !parsedYoutubeId) {
      return;
    }

    let cancelled = false;
    setIsFetchingMeta(true);
    setMetaNotice(false);

    void fetchYouTubeMetadata(parsedYoutubeId).then((meta) => {
      if (cancelled) return;
      setIsFetchingMeta(false);
      if (!meta) return;

      if (meta.title) {
        setTitle((prev) => {
          if (!prev.trim() || prev === lastAutoTitleRef.current) {
            lastAutoTitleRef.current = meta.title;
            return meta.title;
          }
          return prev;
        });
      }

      if (meta.author) {
        setDirector((prev) => {
          if (
            !prev.trim() ||
            prev === 'HayWey' ||
            prev === lastAutoDirectorRef.current
          ) {
            lastAutoDirectorRef.current = meta.author;
            return meta.author;
          }
          return prev;
        });
      }

      setMetaNotice(true);
    });

    return () => {
      cancelled = true;
    };
  }, [isOpen, mode, editingId, parsedYoutubeId]);

  if (!isOpen) return null;

  const handleManualFetchMeta = async () => {
    if (!parsedYoutubeId) {
      setFormError(t.admin.errorInvalidUrl);
      return;
    }
    setFormError('');
    setIsFetchingMeta(true);
    setMetaNotice(false);
    const meta = await fetchYouTubeMetadata(parsedYoutubeId);
    setIsFetchingMeta(false);
    if (!meta) return;
    if (meta.title) {
      lastAutoTitleRef.current = meta.title;
      setTitle(meta.title);
    }
    if (meta.author) {
      lastAutoDirectorRef.current = meta.author;
      setDirector(meta.author);
    }
    setMetaNotice(true);
  };

  const openCreateForm = () => {
    setEditingId(null);
    setUrlInput('');
    setTitle('');
    setSubtitle('');
    setCategory('movie');
    setStatus('published');
    setGenre('Фантастика');
    setYear(String(new Date().getFullYear()));
    setDuration('04:20');
    setDirector('HayWey');
    setPosterUrl('');
    setReleaseDate('');
    setReleaseNote('');
    setFeatured(false);
    setDescription('');
    setFormError('');
    setMetaNotice(false);
    lastAutoTitleRef.current = '';
    lastAutoDirectorRef.current = '';
    setMode('form');
  };

  const openEditForm = (item: CinemaItem) => {
    setEditingId(item.id);
    setUrlInput(`https://www.youtube.com/watch?v=${item.youtubeId}`);
    setTitle(item.title);
    setSubtitle(item.subtitle || '');
    setCategory(item.category);
    setStatus(item.status === 'draft' ? 'draft' : 'published');
    setGenre(item.genre);
    setYear(String(item.year));
    setDuration(item.duration);
    setDirector(item.director);
    setPosterUrl(item.posterUrl || '');
    setReleaseDate(toLocalDateTimeInput(item.releaseDate));
    setReleaseNote(item.releaseNote || '');
    setFeatured(Boolean(item.featured));
    setDescription(item.description);
    setFormError('');
    setMetaNotice(false);
    lastAutoTitleRef.current = '';
    lastAutoDirectorRef.current = '';
    setMode('form');
  };

  const handleSubmitForm = async (e: FormEvent) => {
    e.preventDefault();
    if (!parsedYoutubeId) {
      setFormError(t.admin.errorInvalidUrl);
      return;
    }
    if (!title.trim()) {
      setFormError(t.admin.errorEmptyTitle);
      return;
    }
    if (posterUrl.trim() && !sanitizedFormPoster) {
      setFormError(t.admin.errorInvalidPosterUrl);
      return;
    }

    const existing = editingId
      ? items.find((i) => i.id === editingId)
      : undefined;
    const parsedYear = Number.parseInt(year, 10);
    const cleanDuration = duration.trim() || '03:00';

    const payload: CinemaItem = {
      id: existing ? existing.id : `hw-${parsedYoutubeId}-${Date.now()}`,
      title: title.trim(),
      subtitle: subtitle.trim() || undefined,
      description: description.trim(),
      category,
      status,
      genre: genre.trim() || t.card.categories[category],
      year:
        Number.isFinite(parsedYear) && parsedYear >= 1900 && parsedYear <= 2100
          ? parsedYear
          : new Date().getFullYear(),
      duration: cleanDuration,
      durationSeconds: parseDurationToSeconds(cleanDuration),
      views: existing?.views ?? 0,
      addedAt: existing?.addedAt ?? Date.now(),
      releaseDate: releaseDate
        ? new Date(releaseDate).toISOString()
        : undefined,
      releaseNote: releaseNote.trim() || undefined,
      director: director.trim() || 'HayWey',
      youtubeId: parsedYoutubeId,
      posterUrl: sanitizedFormPoster,
      featured,
    };

    setIsSaving(true);
    const ok = await onSaveItem(payload);
    setIsSaving(false);
    if (ok) {
      setMode('list');
      setEditingId(null);
    }
  };

  const handleToggleFeatured = async (item: CinemaItem) => {
    setBusyId(item.id);
    await onSaveItem({
      ...item,
      featured: !item.featured,
    });
    setBusyId(null);
  };

  const handleToggleStatus = async (item: CinemaItem) => {
    setBusyId(item.id);
    const nextStatus: VideoStatus =
      item.status === 'draft' ? 'published' : 'draft';
    await onSaveItem({
      ...item,
      status: nextStatus,
    });
    setBusyId(null);
  };

  const handleConfirmDelete = async (id: string) => {
    setBusyId(id);
    await onDeleteItem(id);
    setBusyId(null);
    setConfirmDeleteId(null);
  };

  const handleSeedClick = async () => {
    setIsSeeding(true);
    await onSeedCatalog();
    setIsSeeding(false);
  };

  const filterOptions: { id: AdminFilter; label: string }[] = [
    { id: 'all', label: t.admin.filterAll },
    { id: 'movie', label: t.catalog.tabs.movie },
    { id: 'trailer', label: t.catalog.tabs.trailer },
    { id: 'upcoming', label: t.catalog.tabs.upcoming },
    { id: 'draft', label: t.admin.filterDrafts },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-studio-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/75 dark:bg-black/88 backdrop-blur-xl"
    >
      <button
        type="button"
        aria-label={t.theater.close}
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />

      <div className="relative z-10 w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden rounded-2xl bg-[#F6F5F2] dark:bg-[#09090B] border border-black/[0.1] dark:border-white/[0.1] text-[#141416] dark:text-[#F5F5F7]">
        {/* Modal Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-black/[0.08] dark:border-white/[0.08] bg-white/75 dark:bg-black/60 flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <h2
              id="admin-studio-title"
              className="font-display text-lg sm:text-xl font-semibold truncate"
            >
              {mode === 'form'
                ? editingId
                  ? t.admin.formEditTitle
                  : t.admin.formCreateTitle
                : t.admin.title}
            </h2>
            <p className="text-xs text-[#5C5D66] dark:text-[#9899A2] truncate mt-0.5">
              {supabaseReady
                ? t.admin.subtitleSupabase
                : t.admin.subtitlePreview}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {mode === 'list' ? (
              <button
                type="button"
                onClick={openCreateForm}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C78516] hover:bg-[#B27410] dark:bg-[#E5A93C] dark:hover:bg-[#EBB652] text-white dark:text-black text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>{t.admin.newVideoBtn}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setMode('list')}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-black/[0.05] hover:bg-black/[0.1] dark:bg-white/[0.06] dark:hover:bg-white/[0.12] border border-black/[0.08] dark:border-white/[0.1] text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>{t.admin.formBack}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label={t.theater.close}
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl bg-black/[0.05] hover:bg-black/[0.1] dark:bg-white/[0.06] dark:hover:bg-white/[0.12] border border-black/[0.08] dark:border-white/[0.1] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {mode === 'list' ? (
            <div className="space-y-5">
              {/* Stats Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl bg-white/80 dark:bg-white/[0.03] border border-black/[0.08] dark:border-white/[0.08] px-4 py-3">
                  <p className="text-[11px] text-[#5C5D66] dark:text-[#9899A2]">
                    {t.admin.statsTotal}
                  </p>
                  <p className="font-mono tabular-nums text-xl font-semibold mt-1">
                    {stats.total}
                  </p>
                </div>
                <div className="rounded-xl bg-white/80 dark:bg-white/[0.03] border border-black/[0.08] dark:border-white/[0.08] px-4 py-3">
                  <p className="text-[11px] text-[#5C5D66] dark:text-[#9899A2]">
                    {t.admin.statsPublished}
                  </p>
                  <p className="font-mono tabular-nums text-xl font-semibold mt-1 text-emerald-700 dark:text-emerald-400">
                    {stats.published}
                  </p>
                </div>
                <div className="rounded-xl bg-white/80 dark:bg-white/[0.03] border border-black/[0.08] dark:border-white/[0.08] px-4 py-3">
                  <p className="text-[11px] text-[#5C5D66] dark:text-[#9899A2]">
                    {t.admin.statsDrafts}
                  </p>
                  <p className="font-mono tabular-nums text-xl font-semibold mt-1">
                    {stats.drafts}
                  </p>
                </div>
                <div className="rounded-xl bg-white/80 dark:bg-white/[0.03] border border-black/[0.08] dark:border-white/[0.08] px-4 py-3">
                  <p className="text-[11px] text-[#5C5D66] dark:text-[#9899A2]">
                    {t.admin.statsFeatured}
                  </p>
                  <p className="font-mono tabular-nums text-xl font-semibold mt-1 text-[#B6760D] dark:text-[#E5A93C]">
                    {stats.featuredCount}
                  </p>
                </div>
              </div>

              {/* Toolbar */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex items-center gap-1 p-1 rounded-xl bg-black/[0.04] dark:bg-white/[0.04] border border-black/[0.08] dark:border-white/[0.08] overflow-x-auto">
                  {filterOptions.map((opt) => {
                    const active = adminFilter === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setAdminFilter(opt.id)}
                        className={`min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                          active
                            ? 'bg-white dark:bg-white/[0.12] text-[#141416] dark:text-[#F5F5F7] shadow-sm dark:shadow-none'
                            : 'text-[#5C5D66] dark:text-[#9899A2] hover:text-[#141416] dark:hover:text-[#F5F5F7]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                  <div className="relative flex-1 sm:w-64">
                    <Search
                      className="w-4 h-4 z-10 text-[#5C5D66] dark:text-[#B8BAC4] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t.admin.searchPlaceholder}
                      aria-label={t.admin.searchPlaceholder}
                      className="w-full min-h-[38px] pl-9 pr-3 py-1.5 rounded-xl bg-white/85 dark:bg-white/[0.04] border border-black/[0.09] dark:border-white/[0.09] focus:border-[#C78516] dark:focus:border-[#E5A93C] focus:outline-none text-xs"
                    />
                  </div>

                  {supabaseReady && (
                    <>
                      {hasUnseededItems && (
                        <button
                          type="button"
                          onClick={handleSeedClick}
                          disabled={isSeeding}
                          className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/[0.05] hover:bg-black/[0.1] dark:bg-white/[0.06] dark:hover:bg-white/[0.12] border border-black/[0.08] dark:border-white/[0.1] text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                        >
                          <Database className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {isSeeding ? t.admin.seeding : t.admin.seedBtn}
                          </span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => void onRefresh()}
                        disabled={isSyncing}
                        className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/[0.05] hover:bg-black/[0.1] dark:bg-white/[0.06] dark:hover:bg-white/[0.12] border border-black/[0.08] dark:border-white/[0.1] text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${
                            isSyncing ? 'animate-spin' : ''
                          }`}
                          aria-hidden="true"
                        />
                        <span>{t.admin.refreshBtn}</span>
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Items List */}
              {filteredItems.length > 0 ? (
                <div className="rounded-xl bg-white/85 dark:bg-white/[0.02] border border-black/[0.08] dark:border-white/[0.08] divide-y divide-black/[0.07] dark:divide-white/[0.07]">
                  {filteredItems.map((item) => {
                    const thumbSrc =
                      item.posterUrl || getYouTubeThumbnailUrl(item.youtubeId);
                    const isDraft = item.status === 'draft';
                    const isRowBusy = busyId === item.id;
                    const isConfirming = confirmDeleteId === item.id;

                    return (
                      <div
                        key={item.id}
                        className="p-3.5 sm:px-4 sm:py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 hover:bg-black/[0.02] dark:hover:bg-white/[0.025] transition-colors"
                      >
                        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                          <div className="w-24 sm:w-28 aspect-video rounded-lg overflow-hidden bg-black shrink-0 border border-black/[0.08] dark:border-white/[0.08] flex items-center justify-center">
                            {!brokenThumbs[item.id] ? (
                              <img
                                src={thumbSrc}
                                alt={item.title}
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setBrokenThumbs((prev) => ({
                                    ...prev,
                                    [item.id]: true,
                                  }))
                                }
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Film
                                className="w-5 h-5 text-white/40"
                                aria-hidden="true"
                              />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                              <p className="text-sm font-semibold truncate max-w-full">
                                {item.title}
                              </p>
                              {item.featured && (
                                <span className="text-[11px] font-medium text-[#B6760D] dark:text-[#E5A93C] whitespace-nowrap">
                                  · {t.admin.heroPinned}
                                </span>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5C5D66] dark:text-[#9899A2] mt-1">
                              <span>{t.card.categories[item.category]}</span>
                              <span aria-hidden="true">·</span>
                              <span>{item.genre}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">
                                {item.duration}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono text-[11px]">
                                {item.youtubeId}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span
                                className={
                                  isDraft
                                    ? 'text-amber-700 dark:text-amber-400 font-medium'
                                    : 'text-emerald-700 dark:text-emerald-400 font-medium'
                                }
                              >
                                {isDraft
                                  ? t.admin.statusDraft
                                  : t.admin.statusPublished}
                              </span>
                            </div>

                            {item.releaseDate && (
                              <p className="text-[11px] text-[#5C5D66] dark:text-[#9899A2] font-mono tabular-nums mt-1">
                                {new Date(item.releaseDate).toLocaleString()}
                                {item.releaseNote
                                  ? ` · ${item.releaseNote}`
                                  : ''}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Row Actions */}
                        <div className="grid grid-cols-4 sm:flex sm:items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={isRowBusy}
                            onClick={() => void handleToggleFeatured(item)}
                            title={
                              item.featured
                                ? t.admin.unpinHero
                                : t.admin.pinHero
                            }
                            aria-label={
                              item.featured
                                ? t.admin.unpinHero
                                : t.admin.pinHero
                            }
                            className={`min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg border text-xs transition-colors cursor-pointer disabled:opacity-50 ${
                              item.featured
                                ? 'bg-[#C78516]/12 border-[#C78516]/50 text-[#B6760D] dark:bg-[#E5A93C]/15 dark:border-[#E5A93C]/50 dark:text-[#E5A93C]'
                                : 'bg-black/[0.04] hover:bg-black/[0.08] border-black/[0.08] text-[#5C5D66] dark:bg-white/[0.04] dark:hover:bg-white/[0.1] dark:border-white/[0.08] dark:text-[#9899A2]'
                            }`}
                          >
                            <Star
                              className={`w-4 h-4 ${
                                item.featured ? 'fill-current' : ''
                              }`}
                              aria-hidden="true"
                            />
                          </button>

                          <button
                            type="button"
                            disabled={isRowBusy}
                            onClick={() => void handleToggleStatus(item)}
                            title={
                              isDraft
                                ? t.admin.publishAction
                                : t.admin.unpublishAction
                            }
                            aria-label={
                              isDraft
                                ? t.admin.publishAction
                                : t.admin.unpublishAction
                            }
                            className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg bg-black/[0.04] hover:bg-black/[0.08] dark:bg-white/[0.04] dark:hover:bg-white/[0.1] border border-black/[0.08] dark:border-white/[0.08] text-[#5C5D66] dark:text-[#9899A2] hover:text-[#141416] dark:hover:text-[#F5F5F7] transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {isDraft ? (
                              <EyeOff className="w-4 h-4" aria-hidden="true" />
                            ) : (
                              <Eye className="w-4 h-4" aria-hidden="true" />
                            )}
                          </button>

                          <button
                            type="button"
                            disabled={isRowBusy}
                            onClick={() => openEditForm(item)}
                            title={t.admin.editAction}
                            aria-label={t.admin.editAction}
                            className="min-h-[38px] px-2.5 inline-flex items-center justify-center gap-1.5 rounded-lg bg-black/[0.04] hover:bg-black/[0.08] dark:bg-white/[0.04] dark:hover:bg-white/[0.1] border border-black/[0.08] dark:border-white/[0.08] text-xs font-medium cursor-pointer disabled:opacity-50"
                          >
                            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                            <span className="hidden md:inline">
                              {t.admin.editAction}
                            </span>
                          </button>

                          {isConfirming ? (
                            <div className="col-span-4 sm:col-span-1 flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={isRowBusy}
                                onClick={() =>
                                  void handleConfirmDelete(item.id)
                                }
                                className="flex-1 sm:flex-none min-h-[38px] px-3 inline-flex items-center justify-center gap-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                              >
                                <Check
                                  className="w-3.5 h-3.5"
                                  aria-hidden="true"
                                />
                                <span>{t.admin.confirmDelete}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="min-h-[38px] px-2.5 inline-flex items-center justify-center rounded-lg bg-black/[0.05] dark:bg-white/[0.08] text-xs font-medium cursor-pointer"
                              >
                                {t.admin.cancelDelete}
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={isRowBusy}
                              onClick={() => setConfirmDeleteId(item.id)}
                              title={t.admin.deleteAction}
                              aria-label={t.admin.deleteAction}
                              className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg bg-black/[0.04] hover:bg-rose-600/12 dark:bg-white/[0.04] dark:hover:bg-rose-500/15 border border-black/[0.08] dark:border-white/[0.08] hover:border-rose-500/40 text-[#5C5D66] dark:text-[#9899A2] hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer disabled:opacity-50"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl bg-white/80 dark:bg-white/[0.02] border border-black/[0.08] dark:border-white/[0.08] p-10 text-center">
                  <p className="font-display text-base font-semibold mb-1">
                    {t.admin.emptyTitle}
                  </p>
                  <p className="text-xs text-[#5C5D66] dark:text-[#9899A2] mb-5">
                    {t.admin.emptySubtitle}
                  </p>
                  <button
                    type="button"
                    onClick={openCreateForm}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C78516] dark:bg-[#E5A93C] text-white dark:text-black text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>{t.admin.newVideoBtn}</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <form
              onSubmit={(e) => void handleSubmitForm(e)}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              {/* Live Media Preview */}
              <div className="lg:col-span-5 space-y-4">
                <div className="rounded-xl overflow-hidden border border-black/[0.1] dark:border-white/[0.1] bg-black aspect-video flex items-center justify-center relative">
                  {previewImageSrc ? (
                    <img
                      src={previewImageSrc}
                      alt={title || 'Preview'}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center p-4 text-white/50">
                      <Film className="w-8 h-8 mx-auto mb-2 opacity-60" />
                      <p className="text-xs font-mono">YouTube ID Preview</p>
                    </div>
                  )}
                  {parsedYoutubeId && (
                    <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-md bg-black/80 text-[11px] font-mono text-white">
                      ID: {parsedYoutubeId}
                    </div>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="admin-yt-url"
                    className="block text-xs font-medium text-[#5C5D66] dark:text-[#9899A2] mb-1.5"
                  >
                    {t.admin.urlLabel}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="admin-yt-url"
                      type="text"
                      value={urlInput}
                      onChange={(e) => {
                        setUrlInput(e.target.value);
                        setFormError('');
                      }}
                      placeholder="https://www.youtube.com/watch?v=aqz-KE-bpKQ"
                      className="flex-1 min-w-0 min-h-[42px] px-3.5 py-2 rounded-xl bg-white dark:bg-white/[0.04] border border-black/[0.1] dark:border-white/[0.1] focus:border-[#C78516] dark:focus:border-[#E5A93C] focus:outline-none text-sm font-mono"
                    />
                    <button
                      type="button"
                      disabled={!parsedYoutubeId || isFetchingMeta}
                      onClick={() => void handleManualFetchMeta()}
                      className="min-h-[42px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-black/[0.05] hover:bg-black/[0.1] dark:bg-white/[0.06] dark:hover:bg-white/[0.12] border border-black/[0.08] dark:border-white/[0.1] text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45"
                    >
                      {isFetchingMeta ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5 text-[#C78516] dark:text-[#E5A93C]" aria-hidden="true" />
                      )}
                      <span>
                        {isFetchingMeta ? t.admin.autoFetching : t.admin.autoFillBtn}
                      </span>
                    </button>
                  </div>
                  {metaNotice && (
                    <p className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] text-[#B6760D] dark:text-[#E5A93C]">
                      <Check className="w-3 h-3" aria-hidden="true" />
                      <span>{t.admin.autoFilledToast}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="admin-poster-url"
                    className="block text-xs font-medium text-[#5C5D66] dark:text-[#9899A2] mb-1.5"
                  >
                    {t.admin.posterUrlLabel}
                  </label>
                  <input
                    id="admin-poster-url"
                    type="text"
                    value={posterUrl}
                    onChange={(e) => {
                      setPosterUrl(e.target.value);
                      setFormError('');
                    }}
                    placeholder={t.admin.posterUrlPlaceholder}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-white dark:bg-white/[0.04] border border-black/[0.1] dark:border-white/[0.1] focus:border-[#C78516] dark:focus:border-[#E5A93C] focus:outline-none text-xs font-mono"
                  />
                </div>

                <label className="flex items-start gap-3 p-3.5 rounded-xl bg-white/80 dark:bg-white/[0.03] border border-black/[0.08] dark:border-white/[0.08] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[#C78516] dark:accent-[#E5A93C]"
                  />
                  <span className="text-xs font-medium leading-relaxed">
                    {t.admin.featuredCheckbox}
                  </span>
                </label>
              </div>

              {/* Metadata Fields */}
              <div className="lg:col-span-7 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="admin-title"
                      className="block text-xs font-medium text-[#5C5D66] dark:text-[#9899A2] mb-1.5"
                    >
                      {t.admin.titleLabel}
                    </label>
                    <input
                      id="admin-title"
                      type="text"
                      value={title}
                      onChange={(e) => {
                        setTitle(e.target.value);
                        setFormError('');
                      }}
                      className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-white dark:bg-white/[0.04] border border-black/[0.1] dark:border-white/[0.1] focus:border-[#C78516] dark:focus:border-[#E5A93C] focus:outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="admin-subtitle"
                      className="block text-xs font-medium text-[#5C5D66] dark:text-[#9899A2] mb-1.5"
                    >
                      {t.admin.subtitleLabel}
                    </label>
                    <input
                      id="admin-subtitle"
                      type="text"
                      value={subtitle}
                      onChange={(e) => setSubtitle(e.target.value)}
                      placeholder={t.admin.subtitlePlaceholder}
                      className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-white dark:bg-white/[0.04] border border-black/[0.1] dark:border-white/[0.1] focus:border-[#C78516] dark:focus:border-[#E5A93C] focus:outline-none text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="admin-category"
                      className="block text-xs font-medium text-[#5C5D66] dark:text-[#9899A2] mb-1.5"
                    >
                      {t.admin.categoryLabel}
                    </label>
                    <select
                      id="admin-category"
                      value={category}
                      onChange={(e) =>
                        setCategory(e.target.value as VideoCategory)
                      }
                      className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#141416] border border-black/[0.1] dark:border-white/[0.1] focus:border-[#C78516] dark:focus:border-[#E5A93C] focus:outline-none text-sm"
                    >
                      <option value="movie">{t.catalog.tabs.movie}</option>
                      <option value="trailer">{t.catalog.tabs.trailer}</option>
                      <option value="upcoming">{t.catalog.tabs.upcoming}</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-status"
                      className="block text-xs font-medium text-[#5C5D66] dark:text-[#9899A2] mb-1.5"
                    >
                      {t.admin.statusLabel}
                    </label>
                    <select
                      id="admin-status"
                      value={status}
                      onChange={(e) => setStatus(e.target.value as VideoStatus)}
                      className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#141416] border border-black/[0.1] dark:border-white/[0.1] focus:border-[#C78516] dark:focus:border-[#E5A93C] focus:outline-none text-sm"
                    >
                      <option value="published">
                        {t.admin.statusPublished}
                      </option>
                      <option value="draft">{t.admin.statusDraft}</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label
                      htmlFor="admin-genre"
                      className="block text-xs font-medium text-[#5C5D66] dark:text-[#9899A2] mb-1.5"
                    >
                      {t.admin.genreLabel}
                    </label>
                    <input
                      id="admin-genre"
                      type="text"
                      value={genre}
                      onChange={(e) => setGenre(e.target.value)}
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white dark:bg-white/[0.04] border border-black/[0.1] dark:border-white/[0.1] focus:border-[#C78516] dark:focus:border-[#E5A93C] focus:outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="admin-year"
                      className="block text-xs font-medium text-[#5C5D66] dark:text-[#9899A2] mb-1.5"
                    >
                      {t.admin.yearLabel}
                    </label>
                    <input
                      id="admin-year"
                      type="number"
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white dark:bg-white/[0.04] border border-black/[0.1] dark:border-white/[0.1] focus:border-[#C78516] dark:focus:border-[#E5A93C] focus:outline-none text-sm font-mono tabular-nums"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="admin-duration"
                      className="block text-xs font-medium text-[#5C5D66] dark:text-[#9899A2] mb-1.5"
                    >
                      {t.admin.durationLabel}
                    </label>
                    <input
                      id="admin-duration"
                      type="text"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white dark:bg-white/[0.04] border border-black/[0.1] dark:border-white/[0.1] focus:border-[#C78516] dark:focus:border-[#E5A93C] focus:outline-none text-sm font-mono tabular-nums"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="admin-director"
                      className="block text-xs font-medium text-[#5C5D66] dark:text-[#9899A2] mb-1.5"
                    >
                      {t.admin.directorLabel}
                    </label>
                    <input
                      id="admin-director"
                      type="text"
                      value={director}
                      onChange={(e) => setDirector(e.target.value)}
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white dark:bg-white/[0.04] border border-black/[0.1] dark:border-white/[0.1] focus:border-[#C78516] dark:focus:border-[#E5A93C] focus:outline-none text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="admin-release-date"
                      className="block text-xs font-medium text-[#5C5D66] dark:text-[#9899A2] mb-1.5"
                    >
                      {t.admin.releaseDateLabel}
                    </label>
                    <input
                      id="admin-release-date"
                      type="datetime-local"
                      value={releaseDate}
                      onChange={(e) => setReleaseDate(e.target.value)}
                      className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-white dark:bg-white/[0.04] border border-black/[0.1] dark:border-white/[0.1] focus:border-[#C78516] dark:focus:border-[#E5A93C] focus:outline-none text-sm font-mono tabular-nums"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="admin-release-note"
                      className="block text-xs font-medium text-[#5C5D66] dark:text-[#9899A2] mb-1.5"
                    >
                      {t.admin.releaseNoteLabel}
                    </label>
                    <input
                      id="admin-release-note"
                      type="text"
                      value={releaseNote}
                      onChange={(e) => setReleaseNote(e.target.value)}
                      placeholder={t.admin.releaseNotePlaceholder}
                      className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-white dark:bg-white/[0.04] border border-black/[0.1] dark:border-white/[0.1] focus:border-[#C78516] dark:focus:border-[#E5A93C] focus:outline-none text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-description"
                    className="block text-xs font-medium text-[#5C5D66] dark:text-[#9899A2] mb-1.5"
                  >
                    {t.admin.descriptionLabel}
                  </label>
                  <textarea
                    id="admin-description"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-white/[0.04] border border-black/[0.1] dark:border-white/[0.1] focus:border-[#C78516] dark:focus:border-[#E5A93C] focus:outline-none text-sm resize-none"
                  />
                </div>

                {formError && (
                  <p
                    role="alert"
                    className="text-xs text-rose-600 dark:text-rose-400"
                  >
                    {formError}
                  </p>
                )}

                <div className="pt-2 flex flex-wrap items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setMode('list')}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-black/[0.05] hover:bg-black/[0.1] dark:bg-white/[0.05] dark:hover:bg-white/[0.1] text-sm font-medium cursor-pointer"
                  >
                    {t.addModal.cancel}
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="min-h-[42px] px-5 py-2 rounded-xl bg-[#C78516] hover:bg-[#B27410] dark:bg-[#E5A93C] dark:hover:bg-[#EBB652] text-white dark:text-black text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {isSaving
                      ? t.admin.saving
                      : editingId
                        ? t.admin.saveChanges
                        : t.admin.publishVideo}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
