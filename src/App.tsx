import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  Search,
  SearchX,
  SlidersHorizontal,
} from 'lucide-react';
import {
  AuthUser,
  CinemaItem,
  Locale,
  RatingStats,
  SortMode,
  ThemeMode,
  VideoCategory,
} from './types/cinema';
import { TRANSLATIONS } from './i18n/translations';
import {
  completeOAuthCallbackFromMessage,
  deleteVideoInSupabase,
  fetchRatingsFromSupabase,
  fetchVideosFromSupabase,
  fetchWatchlistFromSupabase,
  isSupabaseConfigured,
  loadCachedCatalog,
  loadCustomVideos,
  loadLocale,
  loadLocalUserRatings,
  loadReminders,
  loadTheme,
  loadWatchHistory,
  loadWatchlist,
  RatingAggregateMap,
  restoreSession,
  saveCachedCatalog,
  saveCustomVideos,
  saveLocale,
  saveLocalUserRatings,
  saveReminders,
  saveTheme,
  saveWatchHistory,
  saveWatchlist,
  signOutUser,
  startGoogleSignIn,
  subscribeAuthChanges,
  toggleWatchlistInSupabase,
  upsertRatingInSupabase,
  upsertVideoInSupabase,
} from './lib/supabaseClient';
import {
  downloadCalendarIcs,
  getNotificationState,
  requestBrowserNotificationPermission,
  triggerNativeNotification,
} from './utils/releaseCalendar';
import { getRecommendedItems } from './utils/recommendations';
import { Navbar } from './components/Navbar';
import { HeroSpotlight } from './components/HeroSpotlight';
import { ContinueWatchingRow } from './components/ContinueWatchingRow';
import { RecentRow } from './components/RecentRow';
import { ReleaseCalendarSection } from './components/ReleaseCalendarSection';
import { RecommendedSection } from './components/RecommendedSection';
import { MediaCard } from './components/MediaCard';
import { SkeletonCard } from './components/SkeletonCard';
import { SortDropdown } from './components/SortDropdown';
import { TheaterModal } from './components/TheaterModal';
import { MovieInfoModal } from './components/MovieInfoModal';
import { NotificationsModal } from './components/NotificationsModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { AdminPanelModal } from './components/AdminPanelModal';
import {
  AuthDeployModal,
  ProfileModalTab,
} from './components/AuthDeployModal';
import { getYouTubeThumbnailUrl } from './utils/youtube';

type FilterTab = 'all' | VideoCategory | 'saved' | 'history';

function buildVideoShareUrl(videoId: string): string {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('video', videoId);
  return url.toString();
}

function setMetaTag(
  attribute: 'name' | 'property',
  key: string,
  content: string,
) {
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${key}"]`,
  );
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.content = content;
}

export default function App() {
  const supabaseReady = isSupabaseConfigured();

  const [customVideos, setCustomVideos] = useState<CinemaItem[]>(() =>
    loadCustomVideos(),
  );
  const [initialCachedCatalog] = useState<CinemaItem[] | null>(() =>
    supabaseReady ? loadCachedCatalog() : null,
  );
  const [remoteVideos, setRemoteVideos] = useState<CinemaItem[] | null>(
    initialCachedCatalog,
  );
  const [isSyncingCatalog, setIsSyncingCatalog] = useState(
    supabaseReady && initialCachedCatalog === null,
  );
  const [catalogLoadError, setCatalogLoadError] = useState<string | null>(null);

  const [savedIds, setSavedIds] = useState<string[]>(() => loadWatchlist());
  const [remindedIds, setRemindedIds] = useState<string[]>(() =>
    loadReminders(),
  );
  const [historyIds, setHistoryIds] = useState<string[]>(() =>
    loadWatchHistory(),
  );
  const [viewDeltas, setViewDeltas] = useState<Record<string, number>>({});
  const [remoteAggregates, setRemoteAggregates] = useState<RatingAggregateMap>(
    {},
  );
  const [remoteUserRatings, setRemoteUserRatings] = useState<
    Record<string, number>
  >({});
  const [localUserRatings, setLocalUserRatings] = useState<
    Record<string, number>
  >(() => loadLocalUserRatings());
  const [ratingsTableReady, setRatingsTableReady] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);

  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [locale, setLocale] = useState<Locale>(() => loadLocale());

  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [sortMode, setSortMode] = useState<SortMode>('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSkeletonTransition, setIsSkeletonTransition] = useState(false);

  const [detailItem, setDetailItem] = useState<CinemaItem | null>(null);
  const [playingItem, setPlayingItem] = useState<CinemaItem | null>(null);
  const [pendingDeepLinkId, setPendingDeepLinkId] = useState<string | null>(
    () => {
      try {
        return new URLSearchParams(window.location.search).get('video');
      } catch {
        return null;
      }
    },
  );
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [isNotificationsModalOpen, setIsNotificationsModalOpen] =
    useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [profileInitialTab, setProfileInitialTab] =
    useState<ProfileModalTab>('profile');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [pendingOAuthUrl, setPendingOAuthUrl] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  const t = TRANSLATIONS[locale];

  useEffect(() => {
    const activeItem = playingItem || detailItem;
    const seoByLocale = {
      ru: {
        title: 'HayWey — Фильмы, трейлеры и будущие выпуски',
        description:
          'Современный онлайн-кинозал для просмотра фильмов, трейлеров и эксклюзивных нарезок будущих выпусков.',
        locale: 'ru_RU',
      },
      kg: {
        title: 'HayWey — Тасмалар, трейлерлер жана жакынкы чыгарылыштар',
        description:
          'Фильмдерди, трейлерлерди жана жакында чыга турган тандемдерди көрүү үчүн заманбап онлайн-кинозал.',
        locale: 'ky_KG',
      },
      en: {
        title: 'HayWey — Movies, Trailers and Upcoming Releases',
        description:
          'A modern online cinema for watching movies, trailers and exclusive previews of upcoming releases.',
        locale: 'en_US',
      },
    };
    const baseSeo = seoByLocale[locale];

    const pageTitle = activeItem
      ? `${activeItem.title} — HayWey`
      : baseSeo.title;
    const pageDescription = activeItem?.description || baseSeo.description;
    const pageUrl = activeItem && playingItem
      ? buildVideoShareUrl(activeItem.id)
      : `${window.location.origin}${window.location.pathname}`;

    let pageImage = `${window.location.origin}/pwa-512x512.png`;
    if (activeItem) {
      const rawImage = activeItem.posterUrl || getYouTubeThumbnailUrl(activeItem.youtubeId);
      try {
        pageImage = new URL(rawImage, window.location.origin).toString();
      } catch {
        pageImage = getYouTubeThumbnailUrl(activeItem.youtubeId);
      }
    }

    document.title = pageTitle;
    setMetaTag('name', 'description', pageDescription);
    setMetaTag('property', 'og:type', activeItem ? 'video.other' : 'website');
    setMetaTag('property', 'og:url', pageUrl);
    setMetaTag('property', 'og:locale', baseSeo.locale);
    setMetaTag('property', 'og:title', pageTitle);
    setMetaTag('property', 'og:description', pageDescription);
    setMetaTag('property', 'og:image', pageImage);
    setMetaTag('property', 'og:image:alt', activeItem?.title || 'Логотип HayWey');
    setMetaTag(
      'property',
      'og:image:width',
      activeItem ? '1280' : '512',
    );
    setMetaTag(
      'property',
      'og:image:height',
      activeItem ? '720' : '512',
    );
    setMetaTag('name', 'twitter:title', pageTitle);
    setMetaTag('name', 'twitter:description', pageDescription);
    setMetaTag('name', 'twitter:image', pageImage);

    const canonical = document.head.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    );
    if (canonical) {
      canonical.href = pageUrl;
    }
  }, [detailItem, playingItem, locale]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  }, []);

  const refreshRemoteCatalog = useCallback(async () => {
    if (!isSupabaseConfigured()) return;
    setIsSyncingCatalog(true);
    setCatalogLoadError(null);
    if (!navigator.onLine) {
      setIsSyncingCatalog(false);
      setCatalogLoadError('offline');
      return;
    }

    const { items, error } = await fetchVideosFromSupabase();
    setIsSyncingCatalog(false);
    if (error) {
      setCatalogLoadError(error);
    } else {
      setRemoteVideos(items);
    }
  }, []);

  useEffect(() => {
    if (remoteVideos !== null) {
      saveCachedCatalog(remoteVideos);
    }
  }, [remoteVideos]);

  const refreshRatings = useCallback(async (uid?: string) => {
    if (!isSupabaseConfigured()) return;
    const res = await fetchRatingsFromSupabase(uid);
    setRatingsTableReady(res.tableReady);
    if (res.tableReady) {
      setRemoteAggregates(res.aggregates);
      setRemoteUserRatings(res.userRatings);
    }
  }, []);

  // Sync Light / AMOLED theme with <html> class
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'amoled') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  // Sync <html lang> and persist locale
  useEffect(() => {
    document.documentElement.lang = locale === 'kg' ? 'ky' : locale;
    saveLocale(locale);
  }, [locale]);

  // Restore Google/Supabase session & subscribe to auth state updates
  useEffect(() => {
    restoreSession().then((restored) => {
      if (restored) setUser(restored);
    });
    const unsubscribe = subscribeAuthChanges((nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        setPendingOAuthUrl(null);
        setAuthError(null);
        setIsAuthenticating(false);
      }
    });
    return unsubscribe;
  }, []);

  // Listen for OAuth popup callback postMessage when running inside AI Studio iframe
  useEffect(() => {
    const handleOAuthMessage = async (event: MessageEvent) => {
      const origin = event.origin;
      if (
        origin !== window.location.origin &&
        !origin.endsWith('.run.app') &&
        !origin.includes('localhost')
      ) {
        return;
      }
      if (
        !event.data ||
        typeof event.data !== 'object' ||
        event.data.type !== 'HAYWEY_OAUTH_CALLBACK'
      ) {
        return;
      }

      const search =
        typeof event.data.search === 'string' ? event.data.search : '';
      const hash = typeof event.data.hash === 'string' ? event.data.hash : '';

      setIsAuthenticating(true);
      const result = await completeOAuthCallbackFromMessage(search, hash);
      setIsAuthenticating(false);

      if (result.error) {
        setAuthError(result.error);
        setPendingOAuthUrl(null);
        return;
      }

      if (result.user) {
        setUser(result.user);
        setAuthError(null);
        setPendingOAuthUrl(null);
        showToast(`${t.profileModal.welcomeToastPrefix} ${result.user.fullName}`);
      }
    };

    const listener = (event: MessageEvent) => {
      void handleOAuthMessage(event);
    };
    window.addEventListener('message', listener);
    return () => window.removeEventListener('message', listener);
  }, [showToast, t.profileModal.welcomeToastPrefix]);

  // Load remote Supabase catalog on startup and whenever auth role changes
  useEffect(() => {
    if (supabaseReady) {
      void refreshRemoteCatalog();
    }
  }, [supabaseReady, user?.id, user?.isAdmin, refreshRemoteCatalog]);

  // Load ratings aggregates & current user's Supabase ratings
  useEffect(() => {
    if (supabaseReady) {
      void refreshRatings(user && !user.isDemo ? user.id : undefined);
    }
  }, [supabaseReady, user?.id, user?.isDemo, refreshRatings]);

  // Sync watchlist from Supabase when signed in with real Supabase user
  useEffect(() => {
    if (!supabaseReady || !user || user.isDemo) return;
    fetchWatchlistFromSupabase(user.id).then((remoteList) => {
      if (remoteList && remoteList.length > 0) {
        setSavedIds(remoteList);
        saveWatchlist(remoteList);
      }
    });
  }, [supabaseReady, user?.id, user?.isDemo]);

  // Keyboard shortcut: "/" focuses search input
  useEffect(() => {
    const handleShortcut = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  // Automatically record the last 10 videos opened in TheaterModal
  useEffect(() => {
    if (!playingItem) return;
    setHistoryIds((prev) => {
      const next = [
        playingItem.id,
        ...prev.filter((id) => id !== playingItem.id),
      ].slice(0, 10);
      saveWatchHistory(next);
      return next;
    });
  }, [playingItem?.id]);

  // Listen for browser Back / Forward navigation on ?video=
  useEffect(() => {
    const handlePopState = () => {
      const nextId = new URLSearchParams(window.location.search).get('video');
      if (!nextId) {
        setPendingDeepLinkId(null);
        setPlayingItem(null);
        return;
      }
      setPendingDeepLinkId(nextId);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Full catalog visible in Admin Studio (includes drafts)
  const adminCatalog = useMemo(() => {
    if (supabaseReady && remoteVideos !== null) {
      return remoteVideos;
    }

    return customVideos;
  }, [supabaseReady, remoteVideos, customVideos]);

  // Public catalog shown to viewers (excludes drafts)
  const catalog = useMemo(
    () => adminCatalog.filter((item) => item.status !== 'draft'),
    [adminCatalog],
  );

  // Open deep-linked movie once catalog (seed or Supabase) includes it
  useEffect(() => {
    if (!pendingDeepLinkId || catalog.length === 0) return;
    const match = catalog.find(
      (item) =>
        item.id === pendingDeepLinkId || item.youtubeId === pendingDeepLinkId,
    );
    if (match) {
      setViewDeltas((prev) => ({
        ...prev,
        [match.id]: (prev[match.id] || 0) + 1,
      }));
      setPlayingItem(match);
      setPendingDeepLinkId(null);
    }
  }, [catalog, pendingDeepLinkId]);

  // Keep ?video= query parameter in sync with TheaterModal
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      // Do not disturb active Supabase OAuth PKCE query params
      if (url.searchParams.has('code')) return;

      if (playingItem) {
        if (url.searchParams.get('video') !== playingItem.id) {
          url.searchParams.set('video', playingItem.id);
          window.history.replaceState(null, '', url.toString());
        }
      } else if (!pendingDeepLinkId && url.searchParams.has('video')) {
        url.searchParams.delete('video');
        window.history.replaceState(null, '', url.toString());
      }
    } catch {
      // Ignore history errors in restricted environments
    }
  }, [playingItem, pendingDeepLinkId]);

  // 3 most recently added videos for the 'Recent' horizontal row
  const recentItems = useMemo(() => {
    return [...catalog].sort((a, b) => b.addedAt - a.addedAt).slice(0, 3);
  }, [catalog]);

  const heroHighlights = useMemo(() => {
    const featured = catalog.filter((item) => item.featured);
    return featured.length > 0 ? featured.slice(0, 3) : recentItems;
  }, [catalog, recentItems]);

  const getRatingStats = useCallback(
    (videoId: string): RatingStats => {
      const remoteAgg = remoteAggregates[videoId];
      const remoteSum = remoteAgg?.sum ?? 0;
      const remoteCount = remoteAgg?.count ?? 0;

      const isCloudUser = Boolean(
        supabaseReady && user && !user.isDemo && ratingsTableReady,
      );

      if (isCloudUser) {
        const userRating = remoteUserRatings[videoId] ?? null;
        return {
          average: remoteCount > 0 ? remoteSum / remoteCount : null,
          count: remoteCount,
          userRating,
        };
      }

      const localRating = localUserRatings[videoId] ?? null;
      const totalSum = remoteSum + (localRating ?? 0);
      const totalCount = remoteCount + (localRating !== null ? 1 : 0);

      return {
        average: totalCount > 0 ? totalSum / totalCount : null,
        count: totalCount,
        userRating: localRating,
      };
    },
    [
      remoteAggregates,
      remoteUserRatings,
      localUserRatings,
      supabaseReady,
      user,
      ratingsTableReady,
    ],
  );

  const recommendations = useMemo(
    () => getRecommendedItems(catalog, savedIds, 3),
    [catalog, savedIds],
  );

  const historyItems = useMemo(() => {
    const byId = new Map(catalog.map((item) => [item.id, item]));
    return historyIds
      .map((id) => byId.get(id))
      .filter((item): item is CinemaItem => Boolean(item));
  }, [catalog, historyIds]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const sortList = (items: CinemaItem[]): CinemaItem[] => {
      const copy = [...items];
      if (sortMode === 'oldest') {
        return copy.sort((a, b) => a.addedAt - b.addedAt);
      }
      if (sortMode === 'rating') {
        return copy.sort((a, b) => {
          const statsA = getRatingStats(a.id);
          const statsB = getRatingStats(b.id);
          const avgDiff = (statsB.average ?? -1) - (statsA.average ?? -1);
          if (Math.abs(avgDiff) > 0.001) return avgDiff;
          if (statsB.count !== statsA.count) return statsB.count - statsA.count;
          return b.addedAt - a.addedAt;
        });
      }
      if (sortMode === 'shortest') {
        return copy.sort(
          (a, b) => (a.durationSeconds ?? 999) - (b.durationSeconds ?? 999),
        );
      }
      return copy.sort((a, b) => b.addedAt - a.addedAt);
    };

    if (activeTab === 'history') {
      const byId = new Map(catalog.map((item) => [item.id, item]));
      const orderedHistory = historyIds
        .map((id) => byId.get(id))
        .filter((item): item is CinemaItem => Boolean(item))
        .filter((item) => {
          if (!query) return true;
          return (
            item.title.toLowerCase().includes(query) ||
            item.genre.toLowerCase().includes(query) ||
            item.director.toLowerCase().includes(query) ||
            item.description.toLowerCase().includes(query)
          );
        });

      return sortList(orderedHistory);
    }

    const list = catalog.filter((item) => {
      if (activeTab === 'saved' && !savedIds.includes(item.id)) {
        return false;
      }
      if (
        activeTab !== 'all' &&
        activeTab !== 'saved' &&
        item.category !== activeTab
      ) {
        return false;
      }
      if (!query) return true;
      return (
        item.title.toLowerCase().includes(query) ||
        item.genre.toLowerCase().includes(query) ||
        item.director.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query)
      );
    });

    return sortList(list);
  }, [
    catalog,
    activeTab,
    savedIds,
    historyIds,
    searchQuery,
    sortMode,
    getRatingStats,
  ]);

  const triggerTabChange = (nextTab: FilterTab) => {
    if (nextTab === activeTab) return;
    setIsSkeletonTransition(true);
    setActiveTab(nextTab);
    window.setTimeout(() => {
      setIsSkeletonTransition(false);
    }, 170);
  };

  const handleSelectNavSection = (section: string) => {
    if (section === 'hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (
      section === 'movie' ||
      section === 'trailer' ||
      section === 'upcoming'
    ) {
      triggerTabChange(section);
      const el = document.getElementById('catalog');
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleToggleSave = (id: string) => {
    const currentlySaved = savedIds.includes(id);
    setSavedIds((prev) => {
      const next = currentlySaved
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      saveWatchlist(next);
      return next;
    });

    if (supabaseReady && user && !user.isDemo) {
      void toggleWatchlistInSupabase(user.id, id, !currentlySaved);
    }
  };

  const handleRateVideo = async (videoId: string, rating: number) => {
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return;

    if (supabaseReady && user && !user.isDemo && ratingsTableReady) {
      const prevRating = remoteUserRatings[videoId];
      setRemoteUserRatings((prev) => ({ ...prev, [videoId]: rating }));
      setRemoteAggregates((prev) => {
        const current = prev[videoId] || { sum: 0, count: 0 };
        const nextSum =
          prevRating !== undefined
            ? current.sum - prevRating + rating
            : current.sum + rating;
        const nextCount =
          prevRating !== undefined ? current.count : current.count + 1;
        return {
          ...prev,
          [videoId]: { sum: nextSum, count: nextCount },
        };
      });

      const res = await upsertRatingInSupabase(user.id, videoId, rating);
      if (res.ok) {
        showToast(`${t.rating.savedToast} · ${rating}/5`);
        return;
      }
    }

    setLocalUserRatings((prev) => {
      const next = { ...prev, [videoId]: rating };
      saveLocalUserRatings(next);
      return next;
    });
    showToast(
      user && !user.isDemo ? `${t.rating.savedToast} · ${rating}/5` : t.rating.savedLocalToast,
    );
  };

  const handleAdminSaveItem = async (item: CinemaItem): Promise<boolean> => {
    if (supabaseReady) {
      const { item: savedItem, error } = await upsertVideoInSupabase(item);
      if (error) {
        showToast(error);
        return false;
      }
      const nextItem = savedItem || item;
      setRemoteVideos((prev) => {
        const list = prev || [];
        const exists = list.some((v) => v.id === nextItem.id);
        return exists
          ? list.map((v) => (v.id === nextItem.id ? nextItem : v))
          : [nextItem, ...list];
      });
      setCatalogLoadError(null);
      showToast(t.admin.savedToast);
      return true;
    }

    const existsInCustom = customVideos.some((v) => v.id === item.id);
    if (existsInCustom) {
      setCustomVideos((prev) => {
        const next = prev.map((v) => (v.id === item.id ? item : v));
        saveCustomVideos(next);
        return next;
      });
    } else {
      setCustomVideos((prev) => {
        const next = [item, ...prev];
        saveCustomVideos(next);
        return next;
      });
    }

    showToast(t.admin.savedToast);
    return true;
  };

  const handleAdminDeleteItem = async (id: string): Promise<boolean> => {
    if (supabaseReady) {
      const { error } = await deleteVideoInSupabase(id);
      if (error) {
        showToast(error);
        return false;
      }
      setRemoteVideos((prev) => (prev ? prev.filter((v) => v.id !== id) : prev));
      showToast(t.admin.deletedToast);
      return true;
    }

    setCustomVideos((prev) => {
      const next = prev.filter((v) => v.id !== id);
      saveCustomVideos(next);
      return next;
    });
    showToast(t.admin.deletedToast);
    return true;
  };

  const handleGoogleSignIn = (previewAsAdmin = false) => {
    setAuthError(null);
    setPendingOAuthUrl(null);
    setIsAuthenticating(true);
    void startGoogleSignIn(previewAsAdmin).then((result) => {
      setIsAuthenticating(false);
      if (result.error) {
        setAuthError(result.error);
        return;
      }
      if (result.authUrl) {
        setPendingOAuthUrl(result.popupBlocked ? result.authUrl : result.authUrl);
      }
      if (result.user) {
        setUser(result.user);
        showToast(`${t.profileModal.welcomeToastPrefix} ${result.user.fullName}`);
      }
    });
  };

  const handleSignOut = () => {
    void signOutUser().then(() => {
      setUser(null);
      setPendingOAuthUrl(null);
      setAuthError(null);
      setIsAdminModalOpen(false);
    });
  };

  const openProfileModal = (tab: ProfileModalTab) => {
    setProfileInitialTab(tab);
    setAuthError(null);
    setIsProfileModalOpen(true);
  };

  const handleShareVideo = async (item: CinemaItem) => {
    const shareUrl = buildVideoShareUrl(item.id);
    let copied = false;

    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (!copied) {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      try {
        document.execCommand('copy');
      } catch {
        // Ignore clipboard fallback failure
      }
      document.body.removeChild(textarea);
    }

    showToast(t.card.copiedToast);
  };

  const handleToggleReminder = async (item: CinemaItem) => {
    const currentlyReminded = remindedIds.includes(item.id);
    const next = currentlyReminded
      ? remindedIds.filter((id) => id !== item.id)
      : [...remindedIds, item.id];

    setRemindedIds(next);
    saveReminders(next);

    if (!currentlyReminded) {
      if (getNotificationState() === 'default') {
        await requestBrowserNotificationPermission();
      }
      triggerNativeNotification(
        `HayWey · ${item.title}`,
        t.notifications.reminderEnabledToast,
      );
      showToast(t.notifications.reminderEnabledToast);
    } else {
      showToast(t.notifications.reminderRemovedToast);
    }
  };

  const handleExportIcs = (item: CinemaItem) => {
    downloadCalendarIcs(item);
    showToast(t.notifications.icsDownloadedToast);
  };

  const handleNextInfoItem = (currentItem: CinemaItem) => {
    if (catalog.length === 0) return;
    const idx = catalog.findIndex((c) => c.id === currentItem.id);
    const nextIdx = idx === -1 ? 0 : (idx + 1) % catalog.length;
    setDetailItem(catalog[nextIdx]);
  };

  const handleWatchFromInfo = (item: CinemaItem) => {
    setDetailItem(null);
    handlePlayItem(item);
  };

  const handlePlayItem = (item: CinemaItem) => {
    setViewDeltas((prev) => ({
      ...prev,
      [item.id]: (prev[item.id] || 0) + 1,
    }));
    setPlayingItem(item);
  };

  const handleClearHistory = () => {
    setHistoryIds([]);
    saveWatchHistory([]);
  };

  const filterTabs: { id: FilterTab; label: string }[] = [
    { id: 'all', label: t.catalog.tabs.all },
    { id: 'movie', label: t.catalog.tabs.movie },
    { id: 'trailer', label: t.catalog.tabs.trailer },
    { id: 'upcoming', label: t.catalog.tabs.upcoming },
    { id: 'saved', label: `${t.catalog.tabs.saved} (${savedIds.length})` },
    { id: 'history', label: `${t.catalog.tabs.history} (${historyIds.length})` },
  ];

  const isInitialCatalogLoading = Boolean(
    supabaseReady &&
      remoteVideos === null &&
      catalog.length === 0 &&
      isSyncingCatalog,
  );

  return (
    <div className="min-h-screen bg-[#F6F5F2] dark:bg-black text-[#141416] dark:text-[#F5F5F7] flex flex-col transition-colors duration-200">
      <Navbar
        user={user}
        t={t}
        onOpenProfile={() => openProfileModal('profile')}
        onSelectSection={handleSelectNavSection}
      />

      <main className="flex-1" aria-busy={isInitialCatalogLoading}>
        {isInitialCatalogLoading ? (
          <section aria-hidden="true" className="border-b border-black/[0.07] dark:border-white/[0.07]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                <div className="lg:col-span-5 space-y-4">
                  <div className="h-3 w-32 rounded skeleton-shimmer" />
                  <div className="h-9 w-4/5 rounded-lg skeleton-shimmer" />
                  <div className="h-9 w-3/5 rounded-lg skeleton-shimmer" />
                  <div className="h-4 w-full rounded skeleton-shimmer" />
                  <div className="h-4 w-5/6 rounded skeleton-shimmer" />
                  <div className="h-11 w-36 rounded-xl skeleton-shimmer" />
                </div>
                <div className="lg:col-span-7 aspect-video rounded-2xl skeleton-shimmer" />
              </div>
            </div>
          </section>
        ) : (
          <>
            <HeroSpotlight
              highlights={heroHighlights}
              t={t}
              onPlay={handlePlayItem}
            />

            <ContinueWatchingRow
              historyItems={historyItems}
              t={t}
              onResume={handlePlayItem}
            />

            <RecentRow
              items={recentItems}
              savedIds={savedIds}
              t={t}
              onPlay={setDetailItem}
              onToggleSave={handleToggleSave}
            />

            <ReleaseCalendarSection
              items={catalog}
              remindedIds={remindedIds}
              locale={locale}
              t={t}
              onSelectItem={setDetailItem}
              onToggleReminder={handleToggleReminder}
              onExportIcs={handleExportIcs}
              onOpenNotifications={() => setIsNotificationsModalOpen(true)}
            />

            <RecommendedSection
              items={recommendations.items}
              matchedGenres={recommendations.matchedGenres}
              savedIds={savedIds}
              getRatingStats={getRatingStats}
              t={t}
              onSelectItem={setDetailItem}
              onToggleSave={handleToggleSave}
              onShare={handleShareVideo}
            />
          </>
        )}

        {/* Main Screening Catalog */}
        <section
          id="catalog"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-7">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight mb-2">
                {t.catalog.title}
              </h2>
              <p className="text-sm text-[#5C5D66] dark:text-[#9899A2]">
                {t.catalog.subtitle}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1 sm:w-64 group">
                <Search
                  className="w-4 h-4 z-10 text-[#5C5D66] group-focus-within:text-[#C78516] dark:text-[#B8BAC4] dark:group-focus-within:text-[#E5A93C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors"
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label={t.catalog.searchPlaceholder}
                  placeholder={t.catalog.searchPlaceholder}
                  className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-xl bg-white/80 dark:bg-white/[0.05] backdrop-blur-md border border-black/[0.09] dark:border-white/[0.1] focus:border-[#C78516] dark:focus:border-[#E5A93C] focus:outline-none text-sm placeholder:text-[#5C5D66]/65 dark:placeholder:text-[#9899A2]/70"
                />
              </div>

              {user?.isAdmin && (
                <button
                  type="button"
                  onClick={() => setIsAdminModalOpen(true)}
                  className="min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#C78516] hover:bg-[#B27410] dark:bg-[#E5A93C] dark:hover:bg-[#EBB652] text-white dark:text-black text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                  <span>{t.admin.buttonLabel}</span>
                </button>
              )}
            </div>
          </div>

          {/* Segmented Category Tabs + Sort Dropdown */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
            <div
              role="tablist"
              aria-label={t.catalog.title}
              className="flex items-center gap-1.5 overflow-x-auto"
            >
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-black/[0.04] dark:bg-white/[0.035] backdrop-blur-md border border-black/[0.08] dark:border-white/[0.08]">
                {filterTabs.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      type="button"
                      aria-selected={isActive}
                      onClick={() => triggerTabChange(tab.id)}
                      className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C78516] dark:focus-visible:ring-[#E5A93C] cursor-pointer ${
                        isActive
                          ? 'bg-[#C78516] text-white dark:bg-[#E5A93C] dark:text-black font-semibold'
                          : 'text-[#5C5D66] hover:text-[#141416] dark:text-[#9899A2] dark:hover:text-[#F5F5F7] hover:bg-black/[0.04] dark:hover:bg-white/[0.05]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {activeTab === 'history' && historyIds.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearHistory}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-black/[0.03] hover:bg-black/[0.07] dark:bg-white/[0.035] dark:hover:bg-white/[0.08] border border-black/[0.08] dark:border-white/[0.08] text-xs font-medium text-[#5C5D66] dark:text-[#9899A2] hover:text-[#141416] dark:hover:text-[#F5F5F7] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.catalog.clearHistory}
                </button>
              )}

              <SortDropdown value={sortMode} t={t} onChange={setSortMode} />
            </div>
          </div>

          {catalogLoadError && catalog.length > 0 && (
            <div
              role="status"
              className="mb-5 flex flex-col gap-3 rounded-xl border border-[#C78516]/30 bg-[#C78516]/[0.06] p-4 text-sm sm:flex-row sm:items-center sm:justify-between dark:border-[#E5A93C]/30 dark:bg-[#E5A93C]/[0.06]"
            >
              <p className="text-[#5C5D66] dark:text-[#B8BAC4]">
                {t.catalog.cachedCatalogNotice}
              </p>
              <button
                type="button"
                onClick={() => void refreshRemoteCatalog()}
                className="min-h-[38px] shrink-0 rounded-lg bg-black/[0.06] px-3 py-1.5 text-xs font-semibold hover:bg-black/[0.1] dark:bg-white/[0.08] dark:hover:bg-white/[0.14]"
              >
                {t.catalog.retryButton}
              </button>
            </div>
          )}

          {/* Grid with Skeleton State & Empty State */}
          {(isSkeletonTransition || isInitialCatalogLoading) ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
              {Array.from({ length: 8 }).map((_, index) => (
                <SkeletonCard key={index} />
              ))}
            </div>
          ) : catalogLoadError && catalog.length === 0 ? (
            <div
              role="alert"
              className="rounded-2xl bg-white/80 dark:bg-white/[0.03] backdrop-blur-md border border-black/[0.08] dark:border-white/[0.08] p-12 text-center"
            >
              <p className="font-display text-lg font-medium mb-2">
                {t.catalog.loadErrorTitle}
              </p>
              <p className="text-sm text-[#5C5D66] dark:text-[#9899A2] mb-6">
                {t.catalog.loadErrorSubtitle}
              </p>
              <button
                type="button"
                onClick={() => void refreshRemoteCatalog()}
                className="min-h-[40px] px-5 py-2 rounded-xl bg-black/[0.06] hover:bg-black/[0.1] dark:bg-white/[0.08] dark:hover:bg-white/[0.14] text-sm font-medium cursor-pointer"
              >
                {t.catalog.retryButton}
              </button>
            </div>
          ) : filteredItems.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
              {filteredItems.map((item) => {
                const stats = getRatingStats(item.id);
                return (
                  <MediaCard
                    key={item.id}
                    item={item}
                    isSaved={savedIds.includes(item.id)}
                    viewCount={(item.views ?? 0) + (viewDeltas[item.id] || 0)}
                    ratingAvg={stats.average}
                    ratingCount={stats.count}
                    t={t}
                    onPlay={setDetailItem}
                    onToggleSave={handleToggleSave}
                    onShare={handleShareVideo}
                  />
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl bg-white/80 dark:bg-white/[0.03] backdrop-blur-md border border-black/[0.08] dark:border-white/[0.08] p-12 text-center">
              <div className="mx-auto mb-4 w-12 h-12 rounded-full bg-black/[0.05] dark:bg-white/[0.07] border border-black/[0.08] dark:border-white/[0.1] flex items-center justify-center">
                {searchQuery.trim() ? (
                  <SearchX className="w-5 h-5 text-[#C78516] dark:text-[#E5A93C]" aria-hidden="true" />
                ) : (
                  <Bookmark className="w-5 h-5 text-[#C78516] dark:text-[#E5A93C]" aria-hidden="true" />
                )}
              </div>
              <p className="font-display text-lg font-medium mb-2">
                {searchQuery.trim()
                  ? t.catalog.emptySearchTitle
                  : activeTab === 'saved'
                    ? t.catalog.emptySavedTitle
                    : t.catalog.emptyTitle}
              </p>
              <p className="text-sm text-[#5C5D66] dark:text-[#9899A2] mb-6">
                {searchQuery.trim()
                  ? t.catalog.emptySearchSubtitle
                  : activeTab === 'saved'
                    ? t.catalog.emptySavedSubtitle
                    : activeTab === 'history' && historyIds.length === 0
                      ? t.catalog.emptyHistorySubtitle
                      : t.catalog.emptySubtitle}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  triggerTabChange('all');
                }}
                className="min-h-[40px] px-5 py-2 rounded-xl bg-black/[0.06] hover:bg-black/[0.1] dark:bg-white/[0.08] dark:hover:bg-white/[0.14] text-sm font-medium cursor-pointer"
              >
                {t.catalog.resetFilters}
              </button>
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-black/[0.07] dark:border-white/[0.07] bg-[#F6F5F2] dark:bg-black transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-row flex-nowrap items-center justify-between gap-3 text-[11px] sm:text-xs text-[#5C5D66] dark:text-[#9899A2]">
          <div className="inline-flex items-center gap-2 sm:gap-2.5 shrink-0 whitespace-nowrap">
            <img
              src={`${import.meta.env.BASE_URL}icon.svg?v=20261128`}
              width="20"
              height="20"
              aria-hidden="true"
              alt=""
              className="shrink-0"
            />
            <span className="font-display text-[13px] sm:text-sm font-semibold tracking-tight text-[#141416] dark:text-[#F5F5F7]">
              HayWey
            </span>
            <span
              aria-hidden="true"
              className="h-3.5 w-px bg-black/[0.12] dark:bg-white/[0.14]"
            />
            <span className="font-mono text-[11px] tracking-wider tabular-nums text-[#5C5D66] dark:text-[#9899A2]">
              © 2026
            </span>
          </div>

          <a
            href="https://instagram.com/jusupbekoov"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Dev by jspbkv — Instagram @jusupbekoov"
            className="group min-h-[36px] inline-flex items-center gap-1.5 sm:gap-2 shrink-0 whitespace-nowrap text-[#5C5D66] hover:text-[#141416] dark:text-[#9899A2] dark:hover:text-[#F5F5F7] transition-colors"
          >
            <span className="font-medium group-hover:underline underline-offset-4 decoration-[#C78516]/60 dark:decoration-[#E5A93C]/60">
              Dev by jspbkv
            </span>
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="shrink-0 transition-transform duration-200 group-hover:scale-110"
            >
              <defs>
                <linearGradient
                  id="haywey-ig-gradient"
                  x1="2"
                  y1="22"
                  x2="22"
                  y2="2"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#F58529" />
                  <stop offset="35%" stopColor="#DD2A7B" />
                  <stop offset="70%" stopColor="#8134AF" />
                  <stop offset="100%" stopColor="#515BD4" />
                </linearGradient>
              </defs>
              <rect
                x="2.25"
                y="2.25"
                width="19.5"
                height="19.5"
                rx="5.5"
                stroke="url(#haywey-ig-gradient)"
                strokeWidth="2"
              />
              <circle
                cx="12"
                cy="12"
                r="4.3"
                stroke="url(#haywey-ig-gradient)"
                strokeWidth="2"
              />
              <circle cx="17.4" cy="6.6" r="1.25" fill="url(#haywey-ig-gradient)" />
            </svg>
          </a>
        </div>
      </footer>

      <MovieInfoModal
        item={detailItem}
        isSaved={detailItem ? savedIds.includes(detailItem.id) : false}
        isReminded={detailItem ? remindedIds.includes(detailItem.id) : false}
        ratingStats={detailItem ? getRatingStats(detailItem.id) : undefined}
        locale={locale}
        t={t}
        onClose={() => setDetailItem(null)}
        onWatch={handleWatchFromInfo}
        onNext={handleNextInfoItem}
        onToggleSave={handleToggleSave}
        onToggleReminder={handleToggleReminder}
        onExportIcs={handleExportIcs}
        onShare={handleShareVideo}
        onRate={(videoId, rating) => void handleRateVideo(videoId, rating)}
      />

      <NotificationsModal
        isOpen={isNotificationsModalOpen}
        items={catalog}
        remindedIds={remindedIds}
        locale={locale}
        t={t}
        onClose={() => setIsNotificationsModalOpen(false)}
        onToggleReminder={handleToggleReminder}
        onSelectItem={setDetailItem}
        onNotifyToast={showToast}
      />

      <TheaterModal
        item={playingItem}
        queue={catalog}
        savedIds={savedIds}
        ratingStats={playingItem ? getRatingStats(playingItem.id) : undefined}
        t={t}
        onClose={() => setPlayingItem(null)}
        onSelectItem={handlePlayItem}
        onToggleSave={handleToggleSave}
        onRate={(videoId, rating) => void handleRateVideo(videoId, rating)}
      />

      <AdminPanelModal
        isOpen={Boolean(user?.isAdmin && isAdminModalOpen)}
        items={adminCatalog}
        supabaseReady={supabaseReady}
        isSyncing={isSyncingCatalog}
        t={t}
        onClose={() => setIsAdminModalOpen(false)}
        onSaveItem={handleAdminSaveItem}
        onDeleteItem={handleAdminDeleteItem}
        onRefresh={refreshRemoteCatalog}
      />

      <AuthDeployModal
        isOpen={isProfileModalOpen}
        initialTab={profileInitialTab}
        user={user}
        savedCount={savedIds.length}
        theme={theme}
        locale={locale}
        isAuthenticating={isAuthenticating}
        authError={authError}
        pendingOAuthUrl={pendingOAuthUrl}
        t={t}
        onClose={() => setIsProfileModalOpen(false)}
        onChangeTheme={setTheme}
        onChangeLocale={setLocale}
        onGoogleSignIn={handleGoogleSignIn}
        onSignOut={handleSignOut}
        onOpenAdmin={() => setIsAdminModalOpen(true)}
      />

      <OfflineIndicator t={t} />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/95 dark:bg-[#09090B]/95 backdrop-blur-xl border border-black/[0.1] dark:border-white/[0.14] shadow-[0_12px_32px_-12px_rgba(0,0,0,0.28)] text-xs font-semibold text-[#141416] dark:text-[#F5F5F7]"
        >
          <Check
            className="w-4 h-4 text-[#C78516] dark:text-[#E5A93C]"
            aria-hidden="true"
          />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
