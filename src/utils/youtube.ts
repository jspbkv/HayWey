export function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Bare 11-character YouTube ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const withProtocol = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    const url = new URL(withProtocol);
    const host = url.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtu.be') {
      const id = url.pathname.split('/').filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }

    if (
      host === 'youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'music.youtube.com' ||
      host === 'youtube-nocookie.com'
    ) {
      const vParam = url.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) {
        return vParam;
      }

      const segments = url.pathname.split('/').filter(Boolean);
      const markerIndex = segments.findIndex((seg) =>
        ['embed', 'shorts', 'live', 'v'].includes(seg),
      );
      if (markerIndex !== -1 && segments[markerIndex + 1]) {
        const candidate = segments[markerIndex + 1];
        if (/^[a-zA-Z0-9_-]{11}$/.test(candidate)) {
          return candidate;
        }
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function getYouTubeEmbedUrl(videoId: string, autoplay = true): string {
  const params = new URLSearchParams({
    autoplay: autoplay ? '1' : '0',
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
    fs: '1',
  });
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?${params.toString()}`;
}

export function getYouTubeThumbnailUrl(videoId: string): string {
  return `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/hqdefault.jpg`;
}

export function getYouTubeWatchUrl(videoId: string): string {
  return `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
}

export interface YouTubeMetadata {
  title: string;
  author: string;
  thumbnailUrl?: string;
}

export async function fetchYouTubeMetadata(
  videoId: string,
): Promise<YouTubeMetadata | null> {
  if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
    return null;
  }

  try {
    const res = await fetch(
      `/api/youtube-meta?videoId=${encodeURIComponent(videoId)}`,
    );
    if (res.ok) {
      const json = (await res.json()) as Partial<YouTubeMetadata>;
      if (json.title || json.author) {
        return {
          title: typeof json.title === 'string' ? json.title : '',
          author: typeof json.author === 'string' ? json.author : '',
          thumbnailUrl:
            typeof json.thumbnailUrl === 'string' ? json.thumbnailUrl : undefined,
        };
      }
    }
  } catch {
    // Fallback below if /api is unavailable (e.g., pure static deploy)
  }

  try {
    const watchUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
    const fallbackRes = await fetch(
      `https://noembed.com/embed?url=${encodeURIComponent(watchUrl)}`,
    );
    if (!fallbackRes.ok) return null;
    const json = (await fallbackRes.json()) as {
      title?: unknown;
      author_name?: unknown;
      thumbnail_url?: unknown;
      error?: unknown;
    };
    if (json.error) return null;
    const title = typeof json.title === 'string' ? json.title.trim() : '';
    const author =
      typeof json.author_name === 'string' ? json.author_name.trim() : '';
    if (!title && !author) return null;
    return {
      title,
      author,
      thumbnailUrl:
        typeof json.thumbnail_url === 'string' ? json.thumbnail_url : undefined,
    };
  } catch {
    return null;
  }
}
