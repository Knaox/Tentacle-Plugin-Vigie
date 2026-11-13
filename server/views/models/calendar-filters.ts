/* ------------------------------------------------------------------ */
/*  Vigie — Les filtres du calendrier, en paramètres de la vue          */
/* ------------------------------------------------------------------ */

/*
 * Portage de `ReleasesFilterSheet` et de `calendar-filter.ts` (règles
 * partagées avec le bundle : `matchesReleaseFilters`, `sortReleases`,
 * `activeReleasesFilterCount`). Chaque filtre est un paramètre de la vue :
 * `type`, `sort`, `rating`, `olang`, `providers` (« 8,337 »), `requested`.
 */

import type { CalendarMediaFilter, ReleasesSort } from "../../../src/api/types-releases";
import { LANGUAGES } from "../../../src/constants/languages";
import { DEFAULT_RELEASES_FILTERS, activeReleasesFilterCount, type ReleasesFilterState } from "../../../src/utils/calendar-filter";
import { PLATFORMS } from "../../../src/utils/platforms";
import { tmdbImage } from "../format";
import type { FilterSheetModel } from "../model";
import { oneOf } from "../params";
import type { Translate } from "../text";
import type { Provider } from "./calendar-entry";

const TYPES: Array<{ value: CalendarMediaFilter; key: string }> = [
  { value: "both", key: "filterAllType" }, { value: "movie", key: "filterMovies" },
  { value: "tv", key: "filterSeries" }, { value: "anime", key: "filterAnimes" },
];
const SORTS: Array<{ value: ReleasesSort; key: string }> = [
  { value: "date", key: "sortDate" }, { value: "popularity", key: "sortPopularity" }, { value: "rating", key: "sortRating" },
];

export function readReleasesFilters(query: Record<string, unknown>, scopeAll: boolean): ReleasesFilterState {
  const rating = Number(query.rating);
  const lang = typeof query.olang === "string" && LANGUAGES.some((l) => l.code === query.olang) ? query.olang : null;
  const providers = typeof query.providers === "string"
    ? query.providers.split(",").map(Number).filter((n) => Number.isInteger(n) && n > 0).slice(0, 50) : [];
  return {
    ...DEFAULT_RELEASES_FILTERS,
    mediaFilter: oneOf(query.type, ["both", "movie", "tv", "anime"] as const, "both"),
    sortBy: oneOf(query.sort, ["date", "popularity", "rating"] as const, "date"),
    ratingMin: Number.isFinite(rating) && rating > 0 && rating <= 10 ? Math.round(rating * 2) / 2 : null,
    originalLanguage: lang,
    providerIds: providers,
    // « Seulement mes demandes » n'a de sens qu'en portée « Toutes les sorties ».
    requestedOnly: scopeAll && (query.requested === "1" || query.requested === "true"),
  };
}

/** L'ordre du sélecteur : cochées, puis les plus populaires, puis l'alphabet. */
function orderedProviders(catalog: readonly Provider[], selected: ReadonlySet<number>): Provider[] {
  const rank = new Map(PLATFORMS.map((p, i) => [p.id, i]));
  return [...catalog].sort((a, b) => {
    const sa = selected.has(a.id) ? 0 : 1;
    const sb = selected.has(b.id) ? 0 : 1;
    if (sa !== sb) return sa - sb;
    const ra = rank.get(a.id) ?? Infinity;
    const rb = rank.get(b.id) ?? Infinity;
    return ra !== rb ? ra - rb : a.name.localeCompare(b.name);
  });
}

export function releasesFilterSheet(
  filters: ReleasesFilterState,
  catalog: readonly Provider[],
  resultCount: number,
  scopeAll: boolean,
  t: Translate,
): FilterSheetModel {
  const selected = new Set(filters.providerIds);
  return {
    title: t("releasesFiltersTitle"),
    activeCount: activeReleasesFilterCount(filters),
    sections: [
      ...(scopeAll ? [{ kind: "toggle" as const, param: "requested", title: t("releasesOnlyRequested"), value: filters.requestedOnly }] : []),
      {
        kind: "multi", param: "providers", title: t("filterPlatforms"), searchAbove: 14, hint: t("releasesFilterPlatformsHint"),
        summary: filters.providerIds.length > 0 ? String(filters.providerIds.length) : null,
        options: orderedProviders(catalog, selected).map((p) => ({
          value: String(p.id), label: p.name, imageUrl: tmdbImage(p.logoPath, "w92"), selected: selected.has(p.id),
        })),
      },
      {
        kind: "single", param: "type", title: t("filterType"), summary: null,
        options: TYPES.map((o) => ({ value: o.value, label: t(o.key), selected: filters.mediaFilter === o.value })),
      },
      {
        kind: "single", param: "sort", title: t("filterSort"), summary: null,
        options: SORTS.map((o) => ({ value: o.value, label: t(o.key), selected: filters.sortBy === o.value })),
      },
      {
        kind: "slider", param: "rating", title: t("filterRating"), min: 0, max: 10, step: 0.5, value: filters.ratingMin,
        anyLabel: t("filterRatingAny"), summary: filters.ratingMin != null ? `★ ${filters.ratingMin.toFixed(1)}+` : null,
      },
      {
        kind: "single", param: "olang", title: t("filterLanguage"), summary: null,
        options: [
          { value: "", label: t("filterLanguageAll"), selected: filters.originalLanguage == null },
          ...LANGUAGES.map((l) => ({ value: l.code, label: t(l.key), selected: filters.originalLanguage === l.code })),
        ],
      },
    ],
    reset: { label: t("resetFilters"), params: { type: "", sort: "", rating: "", olang: "", providers: "", requested: "" } },
    submitLabel: t("releasesShowResults", { count: resultCount }),
  };
}
