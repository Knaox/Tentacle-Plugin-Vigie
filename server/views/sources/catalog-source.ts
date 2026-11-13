/* ------------------------------------------------------------------ */
/*  Vigie — Une page du Catalogue, films et séries entrelacés compris   */
/* ------------------------------------------------------------------ */

/*
 * Portage de `useSparseCatalog` et `useMixedCatalog` : 20 titres par page,
 * 500 pages au plus (plafond de TMDB). « Tous » entrelace films et séries un
 * à un, puis la plus longue des deux (`locate` / `sourceRanges`, partagés) ;
 * les séries se taisent quand un genre choisi n'a pas d'équivalent chez
 * elles. Une source en panne n'éteint pas l'autre.
 */

import type { SeerrPagedResponse, SeerrSearchResult } from "../../../src/api/types";
import { discoverQuery } from "../../../src/api/discover-query";
import { mapGenres } from "../../../src/browse/genre-map";
import { locate, sourceRanges } from "../../../src/browse/mix-slots";
import { todayOf } from "../format";
import type { CatalogParams } from "../models/catalog-params";
import type { ViewContext } from "../view-context";
import { seerrDiscover } from "./discover-source";
import type { SelfFetch } from "./self-fetch";

export const PAGE_SIZE = 20;
const MAX_PAGES = 500;

export interface CatalogPage {
  items: SeerrSearchResult[];
  total: number | null;
  capped: boolean;
  /** Plus rien ne répond. */
  failed: boolean;
}

type Source = (page: number) => Promise<SeerrPagedResponse | null>;

const totalOf = (r: SeerrPagedResponse | null): number | null =>
  r ? Math.min(r.totalResults ?? 0, Math.min(r.totalPages ?? 0, MAX_PAGES) * PAGE_SIZE) : null;

function source(fetch: SelfFetch, params: CatalogParams, type: "movies" | "tv" | "anime", genres: number[], ctx: ViewContext): Source {
  const releasedFrom = params.preset.upcoming ? todayOf(ctx) : undefined;
  return (page) => {
    const q = discoverQuery(type, page, { ...params.filters, genres }, false, releasedFrom, "US");
    return seerrDiscover(fetch, q.path, q.params, ctx.lang);
  };
}

/** Les cases [from, to] d'une source, page par page (20 par page de TMDB). */
async function slice(load: Source, from: number, to: number): Promise<SeerrSearchResult[]> {
  const first = Math.floor(from / PAGE_SIZE) + 1;
  const last = Math.floor(to / PAGE_SIZE) + 1;
  const pages = await Promise.all(Array.from({ length: last - first + 1 }, (_, i) => load(first + i)));
  const all = pages.flatMap((p) => p?.results ?? []);
  return all.slice(from - (first - 1) * PAGE_SIZE, to - (first - 1) * PAGE_SIZE + 1);
}

export async function loadCatalogPage(fetch: SelfFetch, params: CatalogParams, ctx: ViewContext): Promise<CatalogPage> {
  const start = (params.page - 1) * PAGE_SIZE;
  if (params.preset.kind === "trending" && params.type === params.preset.mediaType) {
    const r = await seerrDiscover(fetch, "/api/v1/discover/trending", { page: String(params.page) }, ctx.lang);
    return { items: r?.results ?? [], total: totalOf(r), capped: (r?.totalPages ?? 0) > MAX_PAGES, failed: r === null };
  }
  if (params.type !== "all") {
    const r = await source(fetch, params, params.type, params.filters.genres, ctx)(params.page);
    return { items: r?.results ?? [], total: totalOf(r), capped: (r?.totalPages ?? 0) > MAX_PAGES, failed: r === null };
  }
  const movies = source(fetch, params, "movies", params.filters.genres, ctx);
  const tvGenres = mapGenres(params.filters.genres, "movies", "tv");
  // Un genre sans équivalent chez les séries (deux genres de films peuvent partager le même) : séries tues.
  const seriesOff = !params.filters.genres.every((g) => mapGenres([g], "movies", "tv").length > 0);
  const series = source(fetch, params, "tv", tvGenres, ctx);
  const [m1, s1] = await Promise.all([movies(1), seriesOff ? Promise.resolve(null) : series(1)]);
  const a = totalOf(m1) ?? 0;
  const b = seriesOff ? 0 : totalOf(s1) ?? 0;
  const end = Math.min(start + PAGE_SIZE, a + b) - 1;
  const [ra, rb] = end >= start ? sourceRanges(start, end, a, b) : [null, null];
  const [fromMovies, fromSeries] = await Promise.all([
    ra ? slice(movies, ra[0], ra[1]) : Promise.resolve([]),
    rb ? slice(series, rb[0], rb[1]) : Promise.resolve([]),
  ]);
  const items: SeerrSearchResult[] = [];
  for (let i = start; i <= end; i++) {
    const { source: which, offset } = locate(i, a, b);
    const item = which === 0 ? fromMovies[offset - (ra?.[0] ?? 0)] : fromSeries[offset - (rb?.[0] ?? 0)];
    if (item) items.push(item);
  }
  return {
    items, total: a + b,
    capped: (m1?.totalPages ?? 0) > MAX_PAGES || (s1?.totalPages ?? 0) > MAX_PAGES,
    failed: m1 === null && (seriesOff || s1 === null),
  };
}
