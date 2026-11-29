import { test } from "node:test";
import assert from "node:assert/strict";
import type { SeerrSearchResult } from "../../../src/api/types";
import type { CalendarItem } from "../../../src/api/types-releases";
import type { VigieSearchResponse } from "../../../src/api/types-search";
import { DEFAULT_RELEASES_FILTERS } from "../../../src/utils/calendar-filter";
import { calendarPage } from "../models/calendar-page";
import { catalogPage } from "../models/catalog-page";
import { readCatalogParams } from "../models/catalog-params";
import { discoverPage } from "../models/discover-page";
import { requestsStrip, weekStrip } from "../models/discover-strips";
import { hubHeader } from "../models/hub-header";
import { searchPage } from "../models/search-page";
import { emptyTitleContext } from "../sources/title-context";
import { translator } from "../text";
import type { ViewContext } from "../view-context";
import { calendarNodes } from "./calendar-doc";
import { catalogNodes, searchNodes } from "./catalog-doc";
import { discoverNodes } from "./discover-doc";
import { hubDocument } from "./hub-doc";
import { plainSpaces, readBack } from "./testing";

const t = translator("fr");
const ctx: ViewContext = { lang: "fr", platform: "web", screen: "wide", timeZone: "Europe/Paris", now: new Date("2026-11-13T10:00:00Z"), user: { userId: "u", username: "u", isAdmin: false } };
const header = hubHeader("discover", "", { active: 2, week: 120 }, null, "fr", t);
const doc = (nodes: Parameters<typeof hubDocument>[3]) => hubDocument(header, "discover", { tab: "discover" }, nodes, 60_000);
const movie = (id: number, over: Partial<SeerrSearchResult> = {}): SeerrSearchResult => ({ id, mediaType: "movie", title: `Film ${id}`, posterPath: "/p.jpg", backdropPath: "/b.jpg", voteAverage: 7.4, releaseDate: "2024-01-01", ...over });
const item = (over: Partial<CalendarItem>): CalendarItem => ({ id: `i${over.tmdbId}`, date: "2026-11-14", mediaType: "tv", tmdbId: 1, title: "Série", posterPath: "/p.jpg", backdropPath: null, overview: null, kind: "episode", seasonNumber: 1, episodeNumber: 2, networks: null, providerIds: [8], requestId: "r", requestStatus: "approved", airDateUtc: "2026-11-14T15:00:00Z", state: "requested", ...over });

test("Découvrir : servi puis relu = construit", () => {
  const sections = discoverPage({
    rails: { trending: [movie(1), movie(2, { mediaInfo: { status: 5 } })], movies: [movie(3)], series: [], upcoming: [], anime: [], top: [] },
    requests: requestsStrip([], new Map(), () => null, 0, ctx, t),
    week: weekStrip([item({ tmdbId: 4 })], [], ctx, t),
    providers: [{ id: 8, name: "Netflix", logoPath: "/n.png" }],
  }, emptyTitleContext(), "web", t);
  const d = doc(discoverNodes(sections));
  assert.deepEqual(readBack(d), plainSpaces(d));
  assert.equal(d.body[0].kind, "filters");
  assert.equal(d.body[1].kind === "tabs" && d.body[1].tabs[3].badge?.label, "99+");
  assert.equal(d.body[1].kind === "tabs" && d.body[1].sticky && d.body[1].tabs[0].icon, "compass", "accrochés, à icône");
});

test("Découvrir : la semaine a le survol des rangées (gestes, note), sans « + » rapide comme CEF", () => {
  const sections = discoverPage({
    rails: { trending: [movie(1)], movies: [], series: [], upcoming: [], anime: [], top: [] },
    requests: null, week: weekStrip([item({ tmdbId: 4, requestStatus: null, state: undefined })], [], ctx, t), providers: [],
  }, emptyTitleContext(), "web", t);
  const grids = discoverNodes(sections).flatMap((n) => n.kind === "section" ? n.children : []).filter((n) => n.kind === "grid");
  const week = grids.find((g) => g.kind === "grid" && g.items[0]?.id === "tv:4");
  const card = week?.kind === "grid" ? week.items[0] : null;
  assert.equal(card?.subtitle, "Demain · S1E2", "le ruban tient la ligne du canal");
  assert.deepEqual(card?.actions.map((a) => a.id), ["watchlist", "like", "rate"]);
  assert.equal(card?.primary, null, "pas de « Demander » rapide (ThisWeekStrip)");
  assert.equal(card?.subject, "tv:4");
});

test("Catalogue : servi puis relu = construit, la suite par /views/hub/more", () => {
  const params = readCatalogParams({ preset: "popular:movies", genres: "28", providers: "8", from: "discover" });
  const page = catalogPage(params, { items: [movie(5), movie(6)], total: 60, capped: false, failed: false, providers: [{ id: 8, name: "Netflix", logoPath: "/n.png" }] }, emptyTitleContext(), ctx, t);
  const d = doc(catalogNodes(page));
  assert.deepEqual(readBack(d), plainSpaces(d));
  const grid = d.body.find((n) => n.kind === "grid");
  assert.deepEqual(grid?.kind === "grid" && grid.more, { path: "/views/hub/more", params: { page: "2" } });
});

test("Calendrier (semaine, mois, agenda) : servi puis relu = construit", () => {
  for (const layout of ["week", "month", "list"] as const) {
    const page = calendarPage({ scope: "all", layout, anchor: null, listDays: 60, showPast: false, filters: DEFAULT_RELEASES_FILTERS },
      { personal: [item({ tmdbId: 7 })], global: [item({ tmdbId: 8, requestStatus: null, state: null })], partial: false, providers: [{ id: 8, name: "Netflix", logoPath: "/n.png" }] }, ctx, t);
    const d = doc(calendarNodes(page, "2026-11-13"));
    assert.deepEqual(readBack(d), plainSpaces(d), layout);
  }
});

test("Recherche : servi puis relu = construit", () => {
  const found: VigieSearchResponse = { query: "dun", searched: "dune", correction: "dune", year: null, type: null, complete: true,
    top: { kind: "media", item: movie(9, { title: "Dune", overview: "Arrakis." }) }, movies: [movie(9), movie(10, { masked: true })], series: [],
    people: [{ id: 3, mediaType: "person", name: "Timothée", profilePath: "/t.jpg", knownForDepartment: "Acting", popularity: 9, knownFor: [movie(9)] }],
    facets: [{ kind: "provider", id: 8, label: "Netflix", logoPath: "/n.png" }], page: 1, hasMore: true, blockedCount: 0, blockedActive: false, indexing: false, tookMs: 2 };
  const d = doc(searchNodes(searchPage(found, false, emptyTitleContext(), "web", t)));
  assert.deepEqual(readBack(d), plainSpaces(d));
});
