/* ------------------------------------------------------------------ */
/*  Vigie — Les paramètres d'une découverte Jellyseerr (module pur)     */
/* ------------------------------------------------------------------ */

/* Partagé par le bundle (client-catalog.ts) et le serveur de Vigie (vues
 * déclaratives) : la même requête, au paramètre près. */

import { discoverSortBy } from "../utils/discover-sort";
import type { DiscoverFilters, DiscoverMediaType } from "./types";

export const DEFAULT_FILTERS: DiscoverFilters = {
  genres: [],
  watchProviders: [],
  yearFrom: null,
  yearTo: null,
  ratingMin: null,
  originalLanguage: null,
  tvStatus: [],
  sortBy: "popularity",
  sortOrder: "desc",
};

export function discoverQuery(
  mediaType: DiscoverMediaType,
  page: number,
  filters: DiscoverFilters,
  showBlocked = false,
  /** Seulement ce qui sort à partir de cette date ('YYYY-MM-DD') — « À venir ». */
  releasedFrom: string | undefined,
  /** Le pays des plateformes (`watchRegion`). */
  watchRegion: string,
): { path: string; params: Record<string, string> } {
  // Anime utilise l'endpoint TV avec le keyword TMDB "anime" (210024)
  const seerrType = mediaType === "anime" ? "tv" : mediaType;

  // Build params exactly like Seerr frontend does (key=value pairs)
  const params: Record<string, string> = {};
  params.page = String(page);

  // Sort — le champ « field.order » propre au type (cf. utils/discover-sort.ts)
  params.sortBy = discoverSortBy(seerrType, filters.sortBy, filters.sortOrder);

  // Genres — comma separated
  if (filters.genres.length > 0) {
    params.genre = filters.genres.join(",");
  }

  // Watch providers — pipe separated, with region
  if (filters.watchProviders.length > 0) {
    params.watchProviders = filters.watchProviders.join("|");
    params.watchRegion = watchRegion;
  }

  // Year range — date strings
  if (filters.yearFrom != null) {
    const key = seerrType === "movies" ? "primaryReleaseDateGte" : "firstAirDateGte";
    params[key] = `${filters.yearFrom}-01-01`;
  }
  if (filters.yearTo != null) {
    const key = seerrType === "movies" ? "primaryReleaseDateLte" : "firstAirDateLte";
    params[key] = `${filters.yearTo}-12-31`;
  }

  // « À venir » : prime sur l'année de début, qui n'a plus de sens.
  if (releasedFrom) {
    const key = seerrType === "movies" ? "primaryReleaseDateGte" : "firstAirDateGte";
    params[key] = releasedFrom;
  }

  // Rating minimum
  if (filters.ratingMin != null) {
    params.voteAverageGte = String(filters.ratingMin);
    params.voteCountGte = "50";
  }

  // Original language
  if (filters.originalLanguage) {
    params.language = filters.originalLanguage;
  }

  // TV status
  if (seerrType === "tv" && filters.tvStatus.length > 0) {
    params.status = String(filters.tvStatus[0]);
  }

  // Keyword anime
  if (mediaType === "anime") {
    params.keywords = "210024";
  }

  // Bouton « Afficher quand même » : désactive le blocage par tags côté proxy.
  if (showBlocked) {
    params._showBlocked = "1";
  }

  const endpoint = seerrType === "movies" ? "movies" : "tv";
  return { path: `/api/v1/discover/${endpoint}`, params };
}
