/* ------------------------------------------------------------------ */
/*  Vigie — Le Catalogue : un parcours, puis des filtres                */
/* ------------------------------------------------------------------ */

/*
 * Portage de `browse/presets.ts` et de `useDiscoverFilters` en paramètres de
 * vue. Le parcours (`preset`) pose ses réglages de départ — « Films
 * populaires », « Netflix · Films », « Action » — et chaque paramètre
 * explicite les remplace. Un changement de type traduit les genres
 * (`mapGenres`, partagé) et ne garde le statut de diffusion que vers les
 * séries et les animés.
 */

import type { BrowseType, DiscoverFilters, SortOption, SortOrder, TvStatus } from "../../../src/api/types";
import { DEFAULT_FILTERS } from "../../../src/api/discover-query";
import { LANGUAGES } from "../../../src/constants/languages";
import { mapGenres } from "../../../src/browse/genre-map";
import { oneOf } from "../params";

export type PresetKind = "trending" | "popular" | "top" | "upcoming" | "genre" | "provider" | "all";

export interface CatalogPreset {
  kind: PresetKind;
  /** Le type du parcours, avant tout changement par l'utilisateur. */
  mediaType: BrowseType;
  filters: Partial<DiscoverFilters>;
  upcoming: boolean;
  /** La plateforme d'un parcours « provider », pour son titre. */
  providerId: number | null;
}

export interface CatalogParams {
  preset: CatalogPreset;
  type: BrowseType;
  filters: DiscoverFilters;
  /** Ouvert depuis un autre onglet : le bouton « Retour » y ramène. */
  from: string | null;
  /** La page de la grille (1…500), pour `more`. */
  page: number;
  /** La feuille des filtres ouverte d'emblée (« Filtres avancés »). */
  filtersOpen: boolean;
}

const TYPES = ["all", "movies", "tv", "anime"] as const;

/** `trending`, `popular:movies`, `top:tv`, `upcoming:movies`, `genre:movie:28`, `provider:movies:8`, `all:anime`. */
export function readPreset(value: unknown): CatalogPreset {
  const base: CatalogPreset = { kind: "all", mediaType: "all", filters: {}, upcoming: false, providerId: null };
  if (typeof value !== "string") return base;
  const [kind, a, b] = value.split(":");
  const typeOf = (v: string | undefined): BrowseType => oneOf(v, TYPES, "movies");
  switch (kind) {
    case "trending": return { ...base, kind: "trending", mediaType: "movies" };
    case "popular": return { ...base, kind: "popular", mediaType: typeOf(a), filters: { sortBy: "popularity", sortOrder: "desc" } };
    case "top": return { ...base, kind: "top", mediaType: typeOf(a), filters: { sortBy: "vote_average", sortOrder: "desc", ratingMin: 7 } };
    case "upcoming": return { ...base, kind: "upcoming", mediaType: typeOf(a), upcoming: true, filters: { sortBy: "popularity", sortOrder: "desc" } };
    case "genre": {
      const id = Number(b);
      if (!Number.isInteger(id) || id <= 0) return base;
      return { ...base, kind: "genre", mediaType: a === "tv" ? "tv" : "movies", filters: { genres: [id], sortBy: "popularity", sortOrder: "desc" } };
    }
    case "provider": {
      const id = Number(b);
      if (!Number.isInteger(id) || id <= 0) return base;
      return { ...base, kind: "provider", mediaType: typeOf(a), providerId: id, filters: { watchProviders: [id], sortBy: "popularity", sortOrder: "desc" } };
    }
    case "all": return { ...base, mediaType: oneOf(a, TYPES, "all") };
    default: return base;
  }
}

// Une valeur VIDE (« Tout effacer », une puce retirée) est une liste vide, jamais « 0 » : `Number("")`
// vaut 0, et le catalogue filtrait alors par la plateforme ou le genre n° 0 (puce « #0 », aucun titre).
const ids = (value: unknown, max = 30): number[] | null => typeof value === "string"
  ? value.split(",").filter((part) => part.trim() !== "").map(Number)
    .filter((n) => Number.isInteger(n) && n >= 0).slice(0, max) : null;

const year = (value: unknown): number | null | undefined => {
  if (value === undefined) return undefined;
  const n = Number(value);
  return Number.isInteger(n) && n >= 1870 && n <= 2100 ? n : null;
};

export function readCatalogParams(query: Record<string, unknown>): CatalogParams {
  const preset = readPreset(query.preset);
  const type = oneOf(query.type, TYPES, preset.mediaType);
  const start: DiscoverFilters = { ...DEFAULT_FILTERS, ...preset.filters };
  // Le type a changé : les genres du parcours se traduisent, le statut ne vaut que pour les séries.
  const genres = ids(query.genres) ?? mapGenres(start.genres, preset.mediaType, type);
  const sort = typeof query.sort === "string" ? query.sort.split(".") : [];
  const rating = Number(query.rating);
  // Une plage du contrat s'écrit « bas,haut » (`years`) ; `yfrom` / `yto` restent lus.
  const range = typeof query.years === "string" && query.years.includes(",") ? query.years.split(",") : null;
  const yFrom = year(range ? range[0] : query.yfrom);
  const yTo = year(range ? range[1] : query.yto);
  const page = Number(query.page);
  const filters: DiscoverFilters = {
    ...start,
    genres,
    watchProviders: ids(query.providers) ?? start.watchProviders,
    yearFrom: yFrom === undefined ? start.yearFrom : yFrom,
    yearTo: yTo === undefined ? start.yearTo : yTo,
    ratingMin: query.rating === undefined ? start.ratingMin : Number.isFinite(rating) && rating > 0 && rating <= 10 ? Math.round(rating * 2) / 2 : null,
    originalLanguage: query.olang === undefined ? start.originalLanguage
      : LANGUAGES.some((l) => l.code === query.olang) ? String(query.olang) : null,
    tvStatus: type === "tv" || type === "anime" ? ((ids(query.tvstatus, 6) ?? start.tvStatus) as TvStatus[]) : [],
    sortBy: sort.length === 2 ? oneOf(sort[0], ["popularity", "vote_average", "release_date", "title"] as const, start.sortBy) as SortOption : start.sortBy,
    sortOrder: sort.length === 2 ? oneOf(sort[1], ["asc", "desc"] as const, start.sortOrder) as SortOrder : start.sortOrder,
  };
  return {
    preset, type, filters,
    from: typeof query.from === "string" && /^(discover|requests|calendar)$/.test(query.from) ? query.from : null,
    page: Number.isInteger(page) && page >= 1 && page <= 500 ? page : 1,
    filtersOpen: query.filters === "1",
  };
}

/** Une unité par famille active (genres, plateformes, années, note, langue, statut). */
export function activeFilterCount(f: DiscoverFilters): number {
  return [f.genres.length > 0, f.watchProviders.length > 0, f.yearFrom != null || f.yearTo != null,
    f.ratingMin != null, f.originalLanguage != null, f.tvStatus.length > 0].filter(Boolean).length;
}
