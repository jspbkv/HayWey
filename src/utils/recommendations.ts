import { CinemaItem } from '../types/cinema';

const GENRE_CLUSTERS: string[][] = [
  ['Фантастика', 'Киберпанк', 'Экшн-нарезка'],
  ['Нео-нуар', 'Триллер', 'Фэнтези'],
  ['Документальное', 'Бэкстейдж'],
];

function areGenresRelated(a: string, b: string): boolean {
  const normA = a.trim().toLowerCase();
  const normB = b.trim().toLowerCase();
  if (normA === normB) return false;
  return GENRE_CLUSTERS.some((cluster) => {
    const lowerCluster = cluster.map((g) => g.toLowerCase());
    return lowerCluster.includes(normA) && lowerCluster.includes(normB);
  });
}

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .split(/\s+/)
      .filter((word) => word.length >= 4),
  );
}

export interface RecommendationResult {
  items: CinemaItem[];
  matchedGenres: string[];
}

export function getRecommendedItems(
  catalog: CinemaItem[],
  savedIds: string[],
  limit = 3,
): RecommendationResult {
  const savedSet = new Set(savedIds);
  const savedItems = catalog.filter((item) => savedSet.has(item.id));

  if (savedItems.length === 0) {
    return { items: [], matchedGenres: [] };
  }

  const genreCounts = new Map<string, number>();
  const categoryCounts = new Map<string, number>();
  const directorSet = new Set<string>();
  const savedTokens = new Set<string>();

  savedItems.forEach((item) => {
    genreCounts.set(item.genre, (genreCounts.get(item.genre) || 0) + 1);
    categoryCounts.set(
      item.category,
      (categoryCounts.get(item.category) || 0) + 1,
    );
    directorSet.add(item.director.toLowerCase());
    tokenize(`${item.title} ${item.description}`).forEach((tok) =>
      savedTokens.add(tok),
    );
  });

  const candidates = catalog.filter((item) => !savedSet.has(item.id));

  const scored = candidates
    .map((candidate) => {
      let score = 0;

      // Exact genre match with saved items
      const exactGenreHits = genreCounts.get(candidate.genre) || 0;
      if (exactGenreHits > 0) {
        score += exactGenreHits * 4;
      }

      // Similar genre cluster match
      for (const [savedGenre, count] of genreCounts.entries()) {
        if (areGenresRelated(candidate.genre, savedGenre)) {
          score += count * 2.5;
        }
      }

      // Same format/category affinity
      const catHits = categoryCounts.get(candidate.category) || 0;
      if (catHits > 0) {
        score += 0.75;
      }

      // Same director
      if (directorSet.has(candidate.director.toLowerCase())) {
        score += 1.5;
      }

      // Lightweight title/description keyword similarity
      const candidateTokens = tokenize(
        `${candidate.title} ${candidate.description}`,
      );
      let sharedKeywords = 0;
      candidateTokens.forEach((tok) => {
        if (savedTokens.has(tok)) sharedKeywords += 1;
      });
      score += Math.min(sharedKeywords * 0.4, 1.6);

      return { item: candidate, score };
    })
    .filter((entry) => entry.score >= 1.5)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.item.addedAt - a.item.addedAt;
    });

  const matchedGenres = Array.from(genreCounts.keys());

  return {
    items: scored.slice(0, limit).map((entry) => entry.item),
    matchedGenres,
  };
}
