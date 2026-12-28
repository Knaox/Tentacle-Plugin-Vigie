/* ------------------------------------------------------------------ */
/*  Vigie — L'onglet « Catalogue », décidé par le serveur               */
/* ------------------------------------------------------------------ */

/*
 * Portage de `BrowseView` / `BrowseToolbar` / `presetTitle` : le titre du
 * parcours selon le type affiché, « 1 234 titres » (« Plus de 10 000 » au
 * plafond), le retour à l'onglet d'origine, le type, le tri, les filtres et
 * leurs puces, la grille d'affiches (20 par page, la suite par `more`).
 */

import type { BrowseType, SeerrSearchResult } from "../../../src/api/types";
import { channelCaption } from "./poster-card";
import { MOVIE_GENRES, TV_GENRES } from "../../../src/constants/genres";
import type { ActionModel, ChipModel, EmptyModel, FilterSheetModel } from "../model";
import type { Translate } from "../text";
import type { ViewContext } from "../view-context";
import type { TitleContext } from "../sources/title-context";
import type { Provider } from "./calendar-entry";
import { catalogFilterSheet, catalogPills, CATALOG_SORTS, type FilterPill } from "./catalog-filters";
import type { CatalogParams } from "./catalog-params";
import { posterCard, type PosterCardModel } from "./poster-card";

export interface CatalogPageModel {
  back: ActionModel | null;
  title: string;
  count: string | null;
  types: ChipModel[];
  sort: { label: string; param: "sort"; options: ChipModel[] };
  filters: FilterSheetModel;
  /** La feuille s'ouvre d'emblée (« Filtres avancés »). */
  filtersOpen: boolean;
  pills: FilterPill[];
  clearAll: { label: string; params: Record<string, string> } | null;
  cards: PosterCardModel[];
  total: number | null;
  /** La page suivante (`page` = n + 1), ou rien. */
  more: Record<string, string> | null;
  empty: EmptyModel | null;
}

const isMovies = (type: BrowseType) => type === "movies" || type === "all";

/** Portage de `presetTitle` : le parcours ET le type affiché. */
export function catalogTitle(params: CatalogParams, providers: readonly Provider[], t: Translate): string {
  const { preset, type, filters } = params;
  const typeLabel = t(`type_${type}`);
  switch (preset.kind) {
    case "trending": return t("railTrending");
    case "popular": return t(`titlePopular_${type}`);
    case "top": return t(`titleTop_${type}`);
    case "upcoming": return t(`titleUpcoming_${type}`);
    case "genre": {
      const genre = (isMovies(type) ? MOVIE_GENRES : TV_GENRES).find((g) => g.id === filters.genres[0]);
      return genre ? `${t(genre.key)} · ${typeLabel}` : t(`titleAll_${type}`);
    }
    case "provider": {
      const name = providers.find((p) => p.id === preset.providerId)?.name;
      return name ? `${name} · ${typeLabel}` : t(`titleAll_${type}`);
    }
    case "all": return t(`titleAll_${type}`);
  }
}

export interface CatalogData {
  items: readonly SeerrSearchResult[];
  total: number | null;
  capped: boolean;
  failed: boolean;
  providers: readonly Provider[];
}

const TAB_KEY: Record<string, string> = { discover: "tabDiscover", requests: "tabRequests", calendar: "tabCalendar" };

export function catalogPage(params: CatalogParams, data: CatalogData, titles: TitleContext, ctx: ViewContext, t: Translate): CatalogPageModel {
  const { type, filters } = params;
  const sort = `${filters.sortBy}.${filters.sortOrder}`;
  const pills = catalogPills(type, filters, data.providers, t);
  const count = data.total === null ? null : t(data.capped ? "titlesCountCapped" : "titlesCount", {
    count: data.total, n: new Intl.NumberFormat(ctx.lang).format(data.total),
  });
  const hasMore = data.total !== null && params.page * 20 < data.total && data.items.length > 0;
  return {
    back: params.from ? { kind: "view", id: "back", label: t("backToTab", { tab: t(TAB_KEY[params.from] ?? "tabDiscover") }),
      style: "plain", presentation: "push", view: { path: "/views/hub", params: { tab: params.from } } } : null,
    title: catalogTitle(params, data.providers, t),
    count,
    types: (["all", "movies", "tv", "anime"] as const).map((v) => ({
      value: v, label: t(v === "all" ? "filterAllTypes" : v === "movies" ? "filterMovies" : v === "tv" ? "filterSeries" : "filterAnimes"), selected: type === v,
    })),
    sort: { label: t("sortLabel"), param: "sort", options: CATALOG_SORTS.map((s) => ({ value: s.id, label: t(s.key), selected: s.id === sort })) },
    filters: catalogFilterSheet(type, filters, data.providers, data.total, ctx.lang, t),
    filtersOpen: params.filtersOpen,
    pills,
    clearAll: pills.length > 0 ? { label: t("clearAllFilters"), params: { genres: "", providers: "", years: "", yfrom: "", yto: "", rating: "", olang: "", tvstatus: "" } } : null,
    cards: data.items.filter((i) => i.mediaType === "movie" || i.mediaType === "tv" || i.mediaType === undefined).map((raw) => {
      // Une page de découverte ne dit pas toujours le type de ses titres : celui de la source.
      const item = raw.mediaType ? raw : { ...raw, mediaType: type === "movies" ? "movie" as const : "tv" as const };
      return posterCard({ item, status: titles.statusOf(item), marks: titles.marksOf(`${item.mediaType}:${item.id}`), freeSeasons: titles.hasFreeSeasons(item.id),
        caption: channelCaption(titles, item), maskedAllowed: titles.maskedAllowed, quickRequest: true }, ctx.platform, t);
    }),
    total: data.total,
    more: hasMore ? { page: String(params.page + 1) } : null,
    empty: data.failed ? { title: t("connectionError"), hint: null, action: { kind: "view", id: "retry", label: t("retry"), style: "secondary", presentation: "push", view: { path: "/views/hub", params: { tab: "catalog" } } } }
      : data.items.length === 0 ? { title: t("noContent"), hint: t("noContentHint"), action: null } : null,
  };
}
