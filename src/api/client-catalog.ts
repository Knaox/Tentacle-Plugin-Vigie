/* ------------------------------------------------------------------ */
/*  Vigie API — catalogue (recherche, découverte, fiches)              */
/* ------------------------------------------------------------------ */

/* Extrait de seer-client.ts pour tenir sous 300 lignes. Tous ces appels
 * passent par le proxy Jellyseerr du plugin : la clé d'API reste au serveur. */

import { proxyFetch } from "./endpoints";
import { getCurrentLanguage, langParam } from "../utils/media-helpers";
import { discoverQuery } from "./discover-query";
import { regionForLanguage } from "../utils/region";
import type {
  DiscoverFilters, DiscoverMediaType, SeerrPagedResponse,
  SeerrMovieDetail, SeerrTvDetail,
} from "./types";

function getWatchRegion(): string {
  return regionForLanguage(getCurrentLanguage(), "US");
}

/* ── Search (Seerr proxy) ────────────────────────────────────────── */

/* ── Discover (Seerr proxy) ──────────────────────────────────────── */

/**
 * Build discover URL params matching Seerr's exact API contract.
 *
 * IMPORTANT: We do NOT send `language` as a query param because Seerr's
 * backend maps it to BOTH display language AND `originalLanguage` filter
 * on TMDB. Sending language=fr would filter for French-original content
 * only, hiding all Japanese anime, English movies, etc.
 *
 * Original language filter is only sent when the user explicitly sets it.
 * Display language: Seerr ignores Accept-Language here — `req.locale` comes
 * from the API key user's settings, or the instance default (measured on
 * 3.4.1: fr and en return the same titles). Only search/details honour `language`.
 */
export async function discoverMedia(
  mediaType: DiscoverMediaType,
  page: number,
  filters: DiscoverFilters,
  showBlocked = false,
  /** Seulement ce qui sort à partir de cette date ('YYYY-MM-DD') — « À venir ». */
  releasedFrom?: string,
): Promise<SeerrPagedResponse> {
  const { path, params } = discoverQuery(mediaType, page, filters, showBlocked, releasedFrom, getWatchRegion());
  const qs = Object.entries(params)
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join("&");
  return proxyFetch(`${path}?${qs}`);
}

/** Fetch trending for HeroCarousel */
export async function discoverTrending(page = 1, showBlocked = false): Promise<SeerrPagedResponse> {
  const sb = showBlocked ? "&_showBlocked=1" : "";
  return proxyFetch(`/api/v1/discover/trending?page=${page}${sb}`);
}

/* ── Media details (Seerr proxy) ─────────────────────────────────── */

export async function getMovieDetail(id: number): Promise<SeerrMovieDetail> {
  return proxyFetch(`/api/v1/movie/${id}?${langParam()}`);
}

export async function getTvDetail(id: number): Promise<SeerrTvDetail> {
  return proxyFetch(`/api/v1/tv/${id}?${langParam()}`);
}
