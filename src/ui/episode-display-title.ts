/** In-memory presentation-only map for TMDB-enriched episode titles (never mutates CatalogReadModel). */
const enrichedTitles = new Map<string, string>();

export function setEnrichedEpisodeTitle(episodeId: string, title: string): void {
  if (!episodeId || !title) return;
  if (enrichedTitles.size >= 500 && !enrichedTitles.has(episodeId)) {
    const first = enrichedTitles.keys().next().value;
    if (first !== undefined) enrichedTitles.delete(first);
  }
  enrichedTitles.set(episodeId, title);
}

export function getEnrichedEpisodeTitle(episodeId: string): string | undefined {
  return enrichedTitles.get(episodeId);
}
