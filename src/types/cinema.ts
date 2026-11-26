export type VideoCategory = 'movie' | 'trailer' | 'upcoming';

export type VideoStatus = 'published' | 'draft';

export type ThemeMode = 'light' | 'amoled';

export type Locale = 'ru' | 'kg' | 'en';

export type SortMode = 'newest' | 'oldest' | 'rating' | 'shortest';

export interface RatingStats {
  average: number | null;
  count: number;
  userRating: number | null;
}

export interface CinemaItem {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  category: VideoCategory;
  status?: VideoStatus;
  genre: string;
  year: number;
  /** Formatted video duration (e.g. "12:14" or "1:42:00") */
  duration: string;
  /** Optional raw duration in seconds for sorting or formatting */
  durationSeconds?: number;
  /** Simulated or tracked view count */
  views?: number;
  /** Timestamp in ms used to sort the most recently added videos */
  addedAt: number;
  /** Optional ISO release date for upcoming episodes and premieres */
  releaseDate?: string;
  director: string;
  youtubeId: string;
  posterUrl?: string;
  releaseNote?: string;
  featured?: boolean;
  addedByUser?: boolean;
  source?: 'supabase' | 'local' | 'seed';
  ratingAvg?: number | null;
  ratingCount?: number;
}

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  avatarInitials: string;
  avatarUrl?: string;
  provider: 'google';
  isAdmin?: boolean;
  isDemo?: boolean;
}
