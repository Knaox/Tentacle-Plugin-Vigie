import { test } from "node:test";
import assert from "node:assert/strict";
import type { SeerrPagedResponse } from "../../../src/api/types";
import { loadCatalogPage } from "../sources/catalog-source";
import type { SelfFetch } from "../sources/self-fetch";
import { emptyTitleContext } from "../sources/title-context";
import { translator } from "../text";
import type { ViewContext } from "../view-context";
import { catalogPage, catalogTitle } from "./catalog-page";
import { readCatalogParams, readPreset } from "./catalog-params";

const t = translator("fr");
const ctx: ViewContext = { lang: "fr", platform: "web", screen: "wide", timeZone: "Europe/Paris", now: new Date("2026-11-13T10:00:00Z"), user: { userId: "u", username: "u", isAdmin: false } };

test("un parcours pose ses réglages, un paramètre explicite les remplace", () => {
  const p = readCatalogParams({ preset: "top:movies" });
  assert.equal(p.filters.sortBy, "vote_average");
  assert.equal(p.filters.ratingMin, 7);
  assert.equal(readCatalogParams({ preset: "top:movies", rating: "" }).filters.ratingMin, null);
  assert.deepEqual(readPreset("provider:movies:8").filters.watchProviders, [8]);
  assert.equal(readPreset("../../etc").kind, "all");
});

test("« Tout effacer » : une valeur vide retire le filtre, jamais un filtre « 0 »", () => {
  const cleared = readCatalogParams({ preset: "provider:movies:8", genres: "", providers: "", tvstatus: "", type: "tv" });
  assert.deepEqual(cleared.filters.genres, []);
  assert.deepEqual(cleared.filters.watchProviders, []);
  assert.deepEqual(cleared.filters.tvStatus, []);
  assert.deepEqual(readCatalogParams({ providers: "8,,337" }).filters.watchProviders, [8, 337]);
  const page = catalogPage(readCatalogParams({ genres: "", providers: "" }), { items: [], total: 0, capped: false, failed: false, providers: [] }, emptyTitleContext(), ctx, t);
  assert.deepEqual(page.pills, []);
  assert.equal(page.clearAll, null);
});

test("changer de type traduit les genres ; le statut ne vaut que pour les séries", () => {
  const p = readCatalogParams({ preset: "genre:movie:878", type: "tv", tvstatus: "3" });
  assert.deepEqual(p.filters.genres, [10765]);
  assert.deepEqual(p.filters.tvStatus, [3]);
  assert.deepEqual(readCatalogParams({ type: "movies", tvstatus: "3" }).filters.tvStatus, []);
});

test("le titre suit le parcours ET le type affiché", () => {
  assert.equal(catalogTitle(readCatalogParams({ preset: "genre:movie:28" }), [], t), "Action · Films");
  assert.equal(catalogTitle(readCatalogParams({ preset: "provider:movies:8", type: "tv" }), [{ id: 8, name: "Netflix", logoPath: null }], t), "Netflix · Séries");
  assert.equal(catalogTitle(readCatalogParams({}), [], t), t("titleAll_all"));
});

function fakeSeerr(movies: number, series: number): { fetch: SelfFetch; seen: string[] } {
  const seen: string[] = [];
  const page = (kind: "movie" | "tv", total: number, n: number): SeerrPagedResponse => ({
    page: n, totalPages: Math.ceil(total / 20), totalResults: total,
    results: Array.from({ length: Math.max(0, Math.min(20, total - (n - 1) * 20)) }, (_, i) => ({ id: (n - 1) * 20 + i, mediaType: kind })),
  } as SeerrPagedResponse);
  return { seen, fetch: { get: async <T>(path: string, q?: Readonly<Record<string, string | undefined>>) => {
    seen.push(`${path}?${q?.page}`);
    const n = Number(q?.page);
    return (path.endsWith("/movies") ? page("movie", movies, n) : page("tv", series, n)) as T;
  } } };
}

test("« Tous » : un film, une série… puis la plus longue des deux", async () => {
  const { fetch } = fakeSeerr(25, 3);
  const first = await loadCatalogPage(fetch, readCatalogParams({}), ctx);
  assert.equal(first.total, 28);
  assert.deepEqual(first.items.slice(0, 7).map((i) => `${i.mediaType}${i.id}`), ["movie0", "tv0", "movie1", "tv1", "movie2", "tv2", "movie3"]);
  const second = await loadCatalogPage(fetch, readCatalogParams({ page: "2" }), ctx);
  assert.deepEqual(second.items.map((i) => `${i.mediaType}${i.id}`), ["movie17", "movie18", "movie19", "movie20", "movie21", "movie22", "movie23", "movie24"]);
});

test("un genre sans équivalent chez les séries ne laisse que les films ; Action + Aventure, si", async () => {
  const horror = fakeSeerr(5, 5);
  await loadCatalogPage(horror.fetch, readCatalogParams({ genres: "27" }), ctx);
  assert.ok(horror.seen.every((s) => s.includes("/movies")));
  const action = fakeSeerr(5, 5);
  await loadCatalogPage(action.fetch, readCatalogParams({ genres: "28,12" }), ctx);
  assert.ok(action.seen.some((s) => s.includes("/tv")));
});

test("la page : compte, puces, suite", () => {
  const params = readCatalogParams({ preset: "popular:movies", genres: "28", from: "discover" });
  const page = catalogPage(params, { items: [{ id: 1, mediaType: "movie", title: "A" }], total: 40, capped: false, failed: false, providers: [] }, emptyTitleContext(), ctx, t);
  assert.equal(page.count, "40 titres");
  assert.deepEqual(page.pills.map((p) => p.label), ["Action"]);
  assert.deepEqual(page.more, { page: "2" });
  assert.equal(page.back?.label, "Retour à Découvrir");
  assert.equal(page.filters.activeCount, 1);
});
