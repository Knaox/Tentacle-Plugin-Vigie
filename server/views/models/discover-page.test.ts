import { test } from "node:test";
import assert from "node:assert/strict";
import type { SeerrSearchResult } from "../../../src/api/types";
import type { CalendarItem } from "../../../src/api/types-releases";
import { emptyTitleContext } from "../sources/title-context";
import { translator } from "../text";
import type { ViewContext } from "../view-context";
import { discoverPage, type DiscoverData } from "./discover-page";
import { requestsStrip, weekStrip } from "./discover-strips";

const t = translator("fr");
const ctx: ViewContext = { lang: "fr", platform: "web", screen: "wide", timeZone: "Europe/Paris", now: new Date("2026-11-13T10:00:00Z"), user: { userId: "u", username: "u", isAdmin: false } };
const movie = (id: number, over: Partial<SeerrSearchResult> = {}): SeerrSearchResult => ({ id, mediaType: "movie", title: `F${id}`, backdropPath: "/b.jpg", ...over });
const empty = { trending: [], movies: [], series: [], upcoming: [], anime: [], top: [] };

test("l'ordre du bundle, les rangées vides retirées", () => {
  const data: DiscoverData = { rails: { ...empty, trending: [movie(1), movie(2, { mediaInfo: { status: 5 } })], top: [movie(3)] }, requests: null, week: null, providers: [{ id: 8, name: "Netflix", logoPath: "/n.png" }] };
  const sections = discoverPage(data, emptyTitleContext(), "web", t);
  assert.deepEqual(sections.map((s) => s.kind === "rail" ? `rail:${s.id}` : s.kind),
    ["hero", "entrances", "rail:trending", "platforms", "rail:top", "genres", "browseAll"]);
  const hero = sections[0];
  assert.ok(hero.kind === "hero");
  assert.equal(hero.slides[0].primary?.id, "request");
  assert.equal(hero.slides[1].primary?.id, "watch");
  const top = sections.find((s) => s.kind === "rail" && s.id === "top");
  assert.ok(top?.kind === "rail" && top.seeAll.kind === "view" && top.seeAll.view.params?.preset === "top:movies");
});

test("vos demandes : la première fois, les trois gestes", () => {
  const strip = requestsStrip([], new Map(), () => null, 0, ctx, t);
  assert.equal(strip?.kind, "howItWorks");
});

test("la semaine : vos sorties d'abord, sinon les plus attendues sans émissions quotidiennes", () => {
  const item = (over: Partial<CalendarItem>): CalendarItem => ({ id: String(over.tmdbId), date: "2026-11-14", mediaType: "tv", tmdbId: 1, title: "T", posterPath: "/p", backdropPath: null, overview: null, kind: "episode", seasonNumber: 1, episodeNumber: 2, networks: null, providerIds: [], requestId: null, requestStatus: null, ...over });
  const global = [item({ tmdbId: 1, popularity: 5 }), item({ tmdbId: 2, popularity: 99, seasonNumber: 30 })];
  const strip = weekStrip([], global, ctx, t);
  assert.equal(strip?.title, t("stripWeekAll"));
  assert.deepEqual(strip?.cards.map((c) => c.ribbon), ["Demain · S1E2"]);
  assert.equal(weekStrip([item({ tmdbId: 9 })], global, ctx, t)?.title, t("stripWeekMine"));
});
