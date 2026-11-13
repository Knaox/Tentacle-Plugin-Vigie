/* Vigie — Le code d'un épisode (module pur : bundle et serveur). */

/** « S2E5 » — vide pour un film. */
export function episodeLabel(season: number | null, episode: number | null): string {
  if (season == null && episode == null) return "";
  if (season != null && episode != null) return `S${season}E${episode}`;
  if (season != null) return `S${season}`;
  return `E${episode}`;
}
