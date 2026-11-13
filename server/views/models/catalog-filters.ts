/* ------------------------------------------------------------------ */
/*  Vigie — La feuille des filtres du Catalogue et ses puces            */
/* ------------------------------------------------------------------ */

/*
 * Portage de `FilterPanel` et d'`ActiveFilterPills` : tri (avec l'ordre),
 * genres (ceux des films pour « Tous »), plateformes avec logos, années, note,
 * langue d'origine, statut de diffusion (séries, animés). Chaque puce active
 * se retire d'un geste ; « Tout effacer » remet le parcours de départ.
 */

import type { BrowseType, DiscoverFilters } from "../../../src/api/types";
import { MOVIE_GENRES, TV_GENRES } from "../../../src/constants/genres";
import { LANGUAGES } from "../../../src/constants/languages";
import { TV_STATUSES } from "../../../src/constants/tv-statuses";
import { tmdbImage } from "../format";
import type { FilterSheetModel } from "../model";
import type { Translate } from "../text";
import type { Provider } from "./calendar-entry";
import { activeFilterCount } from "./catalog-params";

export const CATALOG_SORTS = [
  { id: "popularity.desc", key: "sortOptPopular" },
  { id: "vote_average.desc", key: "sortOptRating" },
  { id: "release_date.desc", key: "sortOptNewest" },
  { id: "release_date.asc", key: "sortOptOldest" },
  { id: "title.asc", key: "sortOptTitle" },
] as const;

const isMovies = (type: BrowseType) => type === "movies" || type === "all";

export function catalogFilterSheet(type: BrowseType, f: DiscoverFilters, providers: readonly Provider[], total: number | null, lang: string, t: Translate): FilterSheetModel {
  const sort = `${f.sortBy}.${f.sortOrder}`;
  const genres = isMovies(type) ? MOVIE_GENRES : TV_GENRES;
  const years = Array.from({ length: new Date().getUTCFullYear() + 2 - 1950 }, (_, i) => String(new Date().getUTCFullYear() + 1 - i));
  const sections: FilterSheetModel["sections"] = [
    { kind: "single", param: "sort", title: t("filterSort"), summary: null,
      options: CATALOG_SORTS.map((s) => ({ value: s.id, label: t(s.key), selected: s.id === sort })) },
    { kind: "multi", param: "genres", title: t("filterGenres"), searchAbove: null, hint: null,
      summary: f.genres.length > 0 ? String(f.genres.length) : null,
      options: genres.map((g) => ({ value: String(g.id), label: t(g.key), selected: f.genres.includes(g.id) })) },
    { kind: "multi", param: "providers", title: t("filterPlatforms"), searchAbove: 14, hint: null,
      summary: f.watchProviders.length > 0 ? String(f.watchProviders.length) : null,
      options: providers.map((p) => ({ value: String(p.id), label: p.name, imageUrl: tmdbImage(p.logoPath, "w92"), selected: f.watchProviders.includes(p.id) })) },
    { kind: "single", param: "yfrom", title: `${t("filterYear")} · ${t("filterYearFrom")}`, summary: f.yearFrom != null ? String(f.yearFrom) : null,
      options: [{ value: "", label: "—", selected: f.yearFrom == null }, ...years.map((y) => ({ value: y, label: y, selected: String(f.yearFrom) === y }))] },
    { kind: "single", param: "yto", title: `${t("filterYear")} · ${t("filterYearTo")}`, summary: f.yearTo != null ? String(f.yearTo) : null,
      options: [{ value: "", label: "—", selected: f.yearTo == null }, ...years.map((y) => ({ value: y, label: y, selected: String(f.yearTo) === y }))] },
    { kind: "slider", param: "rating", title: t("filterRating"), min: 0, max: 10, step: 0.5, value: f.ratingMin,
      anyLabel: t("filterRatingAny"), summary: f.ratingMin != null ? `★ ${f.ratingMin.toFixed(1)}+` : null },
    { kind: "single", param: "olang", title: t("filterLanguage"), summary: null, options: [
      { value: "", label: t("filterLanguageAll"), selected: f.originalLanguage == null },
      ...LANGUAGES.map((l) => ({ value: l.code, label: t(l.key), selected: f.originalLanguage === l.code })),
    ] },
  ];
  if (type === "tv" || type === "anime") {
    sections.push({ kind: "single", param: "tvstatus", title: t("filterTvStatus"), summary: null, options: [
      { value: "", label: t("filterAllTypes"), selected: f.tvStatus.length === 0 },
      ...TV_STATUSES.map((s) => ({ value: String(s.value), label: t(s.key), selected: f.tvStatus[0] === s.value })),
    ] });
  }
  const n = total ?? 0;
  return {
    title: t("filtersAdvanced"),
    activeCount: activeFilterCount(f),
    sections,
    reset: { label: t("resetFilters"), params: { genres: "", providers: "", yfrom: "", yto: "", rating: "", olang: "", tvstatus: "" } },
    submitLabel: t("filterShowResults", { count: n, n: new Intl.NumberFormat(lang).format(n) }),
  };
}

export interface FilterPill {
  label: string;
  /** Les paramètres qui retirent cette puce. */
  remove: Record<string, string>;
}

export function catalogPills(type: BrowseType, f: DiscoverFilters, providers: readonly Provider[], t: Translate): FilterPill[] {
  const genres = isMovies(type) ? MOVIE_GENRES : TV_GENRES;
  const without = (list: readonly number[], id: number) => list.filter((x) => x !== id).join(",");
  const pills: FilterPill[] = [];
  for (const id of f.genres) {
    const g = genres.find((x) => x.id === id);
    if (g) pills.push({ label: t(g.key), remove: { genres: without(f.genres, id) } });
  }
  for (const id of f.watchProviders) {
    pills.push({ label: providers.find((p) => p.id === id)?.name ?? `#${id}`, remove: { providers: without(f.watchProviders, id) } });
  }
  if (f.yearFrom != null || f.yearTo != null) pills.push({ label: `${f.yearFrom ?? "…"} – ${f.yearTo ?? "…"}`, remove: { yfrom: "", yto: "" } });
  if (f.ratingMin != null) pills.push({ label: `★ ${f.ratingMin.toFixed(1)}+`, remove: { rating: "" } });
  if (f.originalLanguage) {
    const lang = LANGUAGES.find((l) => l.code === f.originalLanguage);
    pills.push({ label: lang ? t(lang.key) : f.originalLanguage, remove: { olang: "" } });
  }
  for (const s of f.tvStatus) {
    const status = TV_STATUSES.find((x) => x.value === s);
    if (status) pills.push({ label: t(status.key), remove: { tvstatus: "" } });
  }
  return pills;
}
