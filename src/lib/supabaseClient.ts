import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  AuthUser,
  CinemaItem,
  Locale,
  ThemeMode,
  VideoCategory,
  VideoStatus,
} from '../types/cinema';

function normalizeSupabaseUrl(rawUrl?: string): string {
  if (!rawUrl) return '';
  return rawUrl.trim().replace(/\/+$/, '').replace(/\/rest\/v1$/i, '');
}

const SUPABASE_URL = normalizeSupabaseUrl(import.meta.env.VITE_SUPABASE_URL);
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';
const CONFIGURED_ADMIN_EMAIL = (import.meta.env.VITE_ADMIN_EMAIL?.trim() || '').toLowerCase();

const STORAGE_KEYS = {
  USER: 'kinokadr_auth_user_v1',
  WATCHLIST: 'kinokadr_watchlist_v1',
  CUSTOM_VIDEOS: 'kinokadr_custom_videos_v1',
  CATALOG_OVERRIDES: 'haywey_catalog_overrides_v1',
  THEME: 'kinokadr_theme_v1',
  LOCALE: 'kinokadr_locale_v1',
  REMINDERS: 'haywey_release_reminders_v1',
  HISTORY: 'haywey_watch_history_v1',
  RATINGS: 'haywey_user_ratings_v1',
};

export interface CatalogOverrides {
  updated: Record<string, CinemaItem>;
  deletedIds: string[];
}

interface SupabaseVideoRow {
  id: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  category: string | null;
  status: string | null;
  genre: string | null;
  year: number | null;
  duration: string | null;
  duration_seconds: number | null;
  views: number | null;
  added_at: number | null;
  release_date: string | null;
  release_note: string | null;
  director: string | null;
  youtube_id: string;
  poster_url: string | null;
  featured: boolean | null;
  created_at?: string;
}

let supabaseInstance: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!supabaseInstance) {
    supabaseInstance = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        flowType: 'pkce',
        detectSessionInUrl: true,
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  }
  return supabaseInstance;
}

export function sanitizePosterUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function parseDurationToSeconds(duration: string): number {
  const parts = duration
    .trim()
    .split(':')
    .map((p) => Number.parseInt(p, 10));
  if (parts.some((n) => Number.isNaN(n) || n < 0)) return 180;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 180;
}

function mapRowToCinemaItem(row: SupabaseVideoRow): CinemaItem {
  const category: VideoCategory =
    row.category === 'movie' ||
    row.category === 'trailer' ||
    row.category === 'upcoming'
      ? row.category
      : 'movie';
  const status: VideoStatus = row.status === 'draft' ? 'draft' : 'published';
  const duration = row.duration?.trim() || '03:00';
  const addedAt =
    typeof row.added_at === 'number' && row.added_at > 0
      ? row.added_at
      : row.created_at
        ? new Date(row.created_at).getTime()
        : Date.now();

  return {
    id: row.id,
    title: row.title,
    subtitle: row.subtitle || undefined,
    description: row.description || '',
    category,
    status,
    genre: row.genre || 'Кино',
    year: row.year || new Date().getFullYear(),
    duration,
    durationSeconds: row.duration_seconds ?? parseDurationToSeconds(duration),
    views: typeof row.views === 'number' ? row.views : 0,
    addedAt,
    releaseDate: row.release_date || undefined,
    releaseNote: row.release_note || undefined,
    director: row.director || 'HayWey',
    youtubeId: row.youtube_id,
    posterUrl: sanitizePosterUrl(row.poster_url),
    featured: Boolean(row.featured),
    source: 'supabase',
  };
}

function mapCinemaItemToRow(item: CinemaItem): Omit<SupabaseVideoRow, 'created_at'> {
  const duration = item.duration.trim() || '03:00';
  return {
    id: item.id,
    title: item.title.trim(),
    subtitle: item.subtitle?.trim() || null,
    description: item.description.trim() || null,
    category: item.category,
    status: item.status === 'draft' ? 'draft' : 'published',
    genre: item.genre.trim() || 'Кино',
    year: Number.isFinite(item.year) ? item.year : new Date().getFullYear(),
    duration,
    duration_seconds: item.durationSeconds ?? parseDurationToSeconds(duration),
    views: typeof item.views === 'number' ? item.views : 0,
    added_at: item.addedAt || Date.now(),
    release_date: item.releaseDate || null,
    release_note: item.releaseNote?.trim() || null,
    director: item.director.trim() || 'HayWey',
    youtube_id: item.youtubeId.trim(),
    poster_url: sanitizePosterUrl(item.posterUrl) || null,
    featured: Boolean(item.featured),
  };
}

function computeInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return fullName.slice(0, 2).toUpperCase() || 'HW';
}

async function resolveAdminStatus(
  client: SupabaseClient,
  email: string,
): Promise<boolean> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;
  if (CONFIGURED_ADMIN_EMAIL && normalized === CONFIGURED_ADMIN_EMAIL) {
    return true;
  }
  try {
    const { data, error } = await client
      .from('admin_users')
      .select('email')
      .ilike('email', normalized)
      .maybeSingle();
    if (!error && data?.email) {
      return true;
    }
  } catch {
    // admin_users table may not exist yet before SQL migration runs
  }
  return false;
}

export function loadTheme(): ThemeMode {
  try {
    const val = localStorage.getItem(STORAGE_KEYS.THEME);
    return val === 'light' ? 'light' : 'amoled';
  } catch {
    return 'amoled';
  }
}

export function saveTheme(theme: ThemeMode): void {
  localStorage.setItem(STORAGE_KEYS.THEME, theme);
}

export function loadLocale(): Locale {
  try {
    const val = localStorage.getItem(STORAGE_KEYS.LOCALE);
    if (val === 'kg' || val === 'en' || val === 'ru') return val;
    return 'ru';
  } catch {
    return 'ru';
  }
}

export function saveLocale(locale: Locale): void {
  localStorage.setItem(STORAGE_KEYS.LOCALE, locale);
}

export function loadReminders(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.REMINDERS);
    return raw ? (JSON.parse(raw) as string[]) : ['upcoming-ep-04'];
  } catch {
    return ['upcoming-ep-04'];
  }
}

export function saveReminders(ids: string[]): void {
  localStorage.setItem(STORAGE_KEYS.REMINDERS, JSON.stringify(ids));
}

export interface GoogleSignInResult {
  user?: AuthUser | null;
  authUrl?: string;
  popupBlocked?: boolean;
  error?: string;
}

async function mapSupabaseUserToAuthUser(
  client: SupabaseClient,
  supaUser: {
    id: string;
    email?: string | null;
    user_metadata?: Record<string, unknown>;
  },
): Promise<AuthUser> {
  const email = supaUser.email || '';
  const meta = supaUser.user_metadata || {};
  const fullName =
    (typeof meta.full_name === 'string' && meta.full_name) ||
    (typeof meta.name === 'string' && meta.name) ||
    email.split('@')[0] ||
    'Пользователь';
  const rawAvatar =
    (typeof meta.avatar_url === 'string' && meta.avatar_url) ||
    (typeof meta.picture === 'string' && meta.picture) ||
    undefined;
  const isAdmin = await resolveAdminStatus(client, email);

  return {
    id: supaUser.id,
    email,
    fullName,
    avatarInitials: computeInitials(fullName),
    avatarUrl: sanitizePosterUrl(rawAvatar),
    provider: 'google',
    isAdmin,
    isDemo: false,
  };
}

export async function startGoogleSignIn(
  previewAsAdmin = false,
): Promise<GoogleSignInResult> {
  const client = getSupabaseClient();
  if (client) {
    let isInIframe = false;
    try {
      isInIframe = window.self !== window.top;
    } catch {
      isInIframe = true;
    }

    const redirectTo = isInIframe
      ? `${window.location.origin}/auth/callback`
      : window.location.origin + window.location.pathname;

    if (isInIframe) {
      const { data, error } = await client.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          skipBrowserRedirect: true,
          queryParams: {
            prompt: 'select_account',
          },
        },
      });
      if (error || !data?.url) {
        return {
          error: error?.message || 'Google OAuth initialization failed',
        };
      }
      const width = 520;
      const height = 640;
      const left = Math.max(
        0,
        window.screenX + (window.outerWidth - width) / 2,
      );
      const top = Math.max(
        0,
        window.screenY + (window.outerHeight - height) / 2,
      );
      const popup = window.open(
        data.url,
        'haywey_google_oauth',
        `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes`,
      );
      return {
        authUrl: data.url,
        popupBlocked: !popup,
      };
    }

    const { error } = await client.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
        queryParams: {
          prompt: 'select_account',
        },
      },
    });
    if (error) {
      return { error: error.message };
    }
    return {};
  }

  const previewUser: AuthUser = previewAsAdmin
    ? {
        id: 'preview-admin-user',
        email: CONFIGURED_ADMIN_EMAIL || 'admin@haywey.app',
        fullName: 'Администратор HayWey',
        avatarInitials: 'АH',
        provider: 'google',
        isAdmin: true,
        isDemo: true,
      }
    : {
        id: 'google-preview-user',
        email: 'viewer@haywey.app',
        fullName: 'Александр Кино',
        avatarInitials: 'АК',
        provider: 'google',
        isAdmin: false,
        isDemo: true,
      };
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(previewUser));
  return { user: previewUser };
}

export async function completeOAuthCallbackFromMessage(
  search: string,
  hash: string,
): Promise<{ user?: AuthUser | null; error?: string }> {
  const client = getSupabaseClient();
  if (!client) return { error: 'Supabase not configured' };

  const searchParams = new URLSearchParams(
    search.startsWith('?') ? search.slice(1) : search,
  );
  const hashParams = new URLSearchParams(
    hash.startsWith('#') ? hash.slice(1) : hash,
  );

  const oauthError =
    searchParams.get('error_description') ||
    hashParams.get('error_description') ||
    searchParams.get('error') ||
    hashParams.get('error');
  if (oauthError) {
    return { error: oauthError };
  }

  const code = searchParams.get('code');
  if (code) {
    const { data, error } = await client.auth.exchangeCodeForSession(code);
    if (error) return { error: error.message };
    if (data.session?.user) {
      const user = await mapSupabaseUserToAuthUser(client, data.session.user);
      return { user };
    }
  }

  const accessToken = hashParams.get('access_token');
  const refreshToken = hashParams.get('refresh_token');
  if (accessToken && refreshToken) {
    const { data, error } = await client.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
    if (error) return { error: error.message };
    if (data.session?.user) {
      const user = await mapSupabaseUserToAuthUser(client, data.session.user);
      return { user };
    }
  }

  const restored = await restoreSession();
  return { user: restored };
}

export async function restoreSession(): Promise<AuthUser | null> {
  const client = getSupabaseClient();
  if (client) {
    try {
      const {
        data: { session },
      } = await client.auth.getSession();
      if (session?.user) {
        return await mapSupabaseUserToAuthUser(client, session.user);
      }
    } catch {
      // Fallback below
    }
    return null;
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function subscribeAuthChanges(
  onUserChange: (user: AuthUser | null) => void,
): () => void {
  const client = getSupabaseClient();
  if (!client) return () => {};

  const {
    data: { subscription },
  } = client.auth.onAuthStateChange(async (_event, session) => {
    if (!session?.user) {
      onUserChange(null);
      return;
    }
    const mapped = await mapSupabaseUserToAuthUser(client, session.user);
    onUserChange(mapped);
  });

  return () => {
    subscription.unsubscribe();
  };
}

export async function signOutUser(): Promise<void> {
  localStorage.removeItem(STORAGE_KEYS.USER);
  const client = getSupabaseClient();
  if (client) {
    try {
      await client.auth.signOut();
    } catch {
      // Ignore signout error
    }
  }
}

export async function fetchVideosFromSupabase(): Promise<{
  items: CinemaItem[];
  error?: string;
}> {
  const client = getSupabaseClient();
  if (!client) return { items: [] };

  try {
    const { data, error } = await client
      .from('videos')
      .select('*')
      .order('added_at', { ascending: false });

    if (error) {
      return { items: [], error: error.message };
    }
    const rows = (data || []) as SupabaseVideoRow[];
    return { items: rows.map(mapRowToCinemaItem) };
  } catch (err) {
    return {
      items: [],
      error: err instanceof Error ? err.message : 'Supabase fetch failed',
    };
  }
}

export async function upsertVideoInSupabase(item: CinemaItem): Promise<{
  item?: CinemaItem;
  error?: string;
}> {
  const client = getSupabaseClient();
  if (!client) return { error: 'Supabase not configured' };

  try {
    const payload = mapCinemaItemToRow(item);
    const { data, error } = await client
      .from('videos')
      .upsert(payload, { onConflict: 'id' })
      .select()
      .single();

    if (error) {
      return { error: error.message };
    }
    return { item: mapRowToCinemaItem(data as SupabaseVideoRow) };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : 'Failed to save video',
    };
  }
}

export async function deleteVideoInSupabase(id: string): Promise<{
  error?: string;
}> {
  const client = getSupabaseClient();
  if (!client) return { error: 'Supabase not configured' };

  try {
    const { error } = await client.from('videos').delete().eq('id', id);
    if (error) return { error: error.message };
    return {};
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : 'Failed to delete video',
    };
  }
}

export async function seedVideosToSupabase(items: CinemaItem[]): Promise<{
  count: number;
  error?: string;
}> {
  const client = getSupabaseClient();
  if (!client) return { count: 0, error: 'Supabase not configured' };

  try {
    const rows = items.map(mapCinemaItemToRow);
    const { data, error } = await client
      .from('videos')
      .upsert(rows, { onConflict: 'id' })
      .select();

    if (error) return { count: 0, error: error.message };
    return { count: (data || []).length };
  } catch (err) {
    return {
      count: 0,
      error: err instanceof Error ? err.message : 'Failed to import catalog',
    };
  }
}

export function loadWatchlist(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.WATCHLIST);
    return raw ? (JSON.parse(raw) as string[]) : ['cosmos-horizon'];
  } catch {
    return ['cosmos-horizon'];
  }
}

export function saveWatchlist(ids: string[]): void {
  localStorage.setItem(STORAGE_KEYS.WATCHLIST, JSON.stringify(ids));
}

export async function fetchWatchlistFromSupabase(
  userId: string,
): Promise<string[] | null> {
  const client = getSupabaseClient();
  if (!client || !userId) return null;
  try {
    const { data, error } = await client
      .from('watchlist')
      .select('video_id')
      .eq('user_id', userId);
    if (error || !data) return null;
    return data.map((r: { video_id: string }) => r.video_id);
  } catch {
    return null;
  }
}

export async function toggleWatchlistInSupabase(
  userId: string,
  videoId: string,
  shouldSave: boolean,
): Promise<void> {
  const client = getSupabaseClient();
  if (!client || !userId) return;
  try {
    if (shouldSave) {
      await client
        .from('watchlist')
        .upsert({ user_id: userId, video_id: videoId });
    } else {
      await client
        .from('watchlist')
        .delete()
        .eq('user_id', userId)
        .eq('video_id', videoId);
    }
  } catch {
    // Keep local state resilient
  }
}

export function loadCustomVideos(): CinemaItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CUSTOM_VIDEOS);
    return raw ? (JSON.parse(raw) as CinemaItem[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomVideos(items: CinemaItem[]): void {
  localStorage.setItem(STORAGE_KEYS.CUSTOM_VIDEOS, JSON.stringify(items));
}

export function loadCatalogOverrides(): CatalogOverrides {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CATALOG_OVERRIDES);
    if (!raw) return { updated: {}, deletedIds: [] };
    const parsed = JSON.parse(raw) as Partial<CatalogOverrides>;
    return {
      updated: parsed.updated || {},
      deletedIds: Array.isArray(parsed.deletedIds) ? parsed.deletedIds : [],
    };
  } catch {
    return { updated: {}, deletedIds: [] };
  }
}

export function saveCatalogOverrides(overrides: CatalogOverrides): void {
  localStorage.setItem(
    STORAGE_KEYS.CATALOG_OVERRIDES,
    JSON.stringify(overrides),
  );
}

export function loadWatchHistory(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
    return raw ? (JSON.parse(raw) as string[]).slice(0, 10) : [];
  } catch {
    return [];
  }
}

export function saveWatchHistory(ids: string[]): void {
  localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(ids.slice(0, 10)));
}

export type RatingAggregateMap = Record<string, { sum: number; count: number }>;

export function loadLocalUserRatings(): Record<string, number> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.RATINGS);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const clean: Record<string, number> = {};
    for (const [videoId, value] of Object.entries(parsed)) {
      if (typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 5) {
        clean[videoId] = value;
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveLocalUserRatings(ratings: Record<string, number>): void {
  try {
    localStorage.setItem(STORAGE_KEYS.RATINGS, JSON.stringify(ratings));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchRatingsFromSupabase(userId?: string): Promise<{
  aggregates: RatingAggregateMap;
  userRatings: Record<string, number>;
  tableReady: boolean;
}> {
  const client = getSupabaseClient();
  if (!client) {
    return { aggregates: {}, userRatings: {}, tableReady: false };
  }

  try {
    const { data, error } = await client
      .from('video_ratings')
      .select('video_id, user_id, rating');

    if (error || !data) {
      return { aggregates: {}, userRatings: {}, tableReady: false };
    }

    const aggregates: RatingAggregateMap = {};
    const userRatings: Record<string, number> = {};

    for (const row of data as Array<{
      video_id: string;
      user_id: string;
      rating: number;
    }>) {
      if (
        !row.video_id ||
        typeof row.rating !== 'number' ||
        row.rating < 1 ||
        row.rating > 5
      ) {
        continue;
      }
      if (!aggregates[row.video_id]) {
        aggregates[row.video_id] = { sum: 0, count: 0 };
      }
      aggregates[row.video_id].sum += row.rating;
      aggregates[row.video_id].count += 1;

      if (userId && row.user_id === userId) {
        userRatings[row.video_id] = row.rating;
      }
    }

    return { aggregates, userRatings, tableReady: true };
  } catch {
    return { aggregates: {}, userRatings: {}, tableReady: false };
  }
}

export async function upsertRatingInSupabase(
  userId: string,
  videoId: string,
  rating: number,
): Promise<{ ok: boolean; error?: string }> {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { ok: false, error: 'Rating must be between 1 and 5' };
  }

  const client = getSupabaseClient();
  if (!client || !userId) {
    return { ok: false, error: 'Not authenticated' };
  }

  try {
    const { error } = await client.from('video_ratings').upsert(
      {
        user_id: userId,
        video_id: videoId,
        rating,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,video_id' },
    );
    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to save rating',
    };
  }
}
