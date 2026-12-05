import { test } from "node:test";
import assert from "node:assert/strict";
import type { CalendarItem } from "../../../src/api/types-releases";
import { DEFAULT_RELEASES_FILTERS } from "../../../src/utils/calendar-filter";
import { translator } from "../text";
import type { ViewContext } from "../view-context";
import { calendarPage, calendarWindow, mergeScopes, msUntilLocalMidnight, refreshUntilMidnight, type CalendarParams } from "./calendar-page";
import { readReleasesFilters } from "./calendar-filters";

const ctx = (over: Partial<ViewContext> = {}): ViewContext => ({
  lang: "fr", platform: "web", screen: "wide", timeZone: "Europe/Paris", now: new Date("2026-11-13T10:00:00Z"),
  user: { userId: "u1", username: "léa", isAdmin: false }, ...over,
});
const t = translator("fr");
const params = (over: Partial<CalendarParams> = {}): CalendarParams => ({
  scope: "mine", layout: "week", anchor: null, listDays: 60, showPast: false, filters: DEFAULT_RELEASES_FILTERS, ...over,
});
function item(over: Partial<CalendarItem>): CalendarItem {
  return {
    id: "tv:1:episode:2026-11-14", date: "2026-11-14", mediaType: "tv", tmdbId: 1, title: "Frieren", posterPath: null,
    backdropPath: null, overview: null, kind: "episode", seasonNumber: 2, episodeNumber: 1, networks: null, providerIds: [],
    requestId: "r", requestStatus: "approved", ...over,
  };
}

test("la semaine du lundi au dimanche, aujourd'hui marqué, navigation", () => {
  const page = calendarPage(params(), { personal: [], global: [], partial: false, providers: [] }, ctx(), t);
  assert.deepEqual(page.week!.map((d) => d.date), ["2026-11-09", "2026-11-10", "2026-11-11", "2026-11-12", "2026-11-13", "2026-11-14", "2026-11-15"]);
  assert.equal(page.week!.find((d) => d.isToday)?.heading, "Aujourd'hui");
  assert.equal(page.nav!.title, "9 – 15 novembre 2026");
  assert.equal(page.nav!.next.params.date, "2026-11-20");
  assert.equal(page.empty?.title, t("calendarEmptyMine"));
  assert.deepEqual(calendarWindow(params(), ctx()), { from: "2026-11-09", to: "2026-11-15" });
});

test("une saison publiée d'un coup se replie, l'heure est celle du client", () => {
  const personal = [
    item({ id: "a:2026-11-14", episodeNumber: 1, airDateUtc: "2026-11-14T15:15:00Z", state: "available" }),
    item({ id: "b:2026-11-14", episodeNumber: 8, airDateUtc: "2026-11-14T15:15:00Z", state: "downloading", percent: 40 }),
  ];
  const page = calendarPage(params(), { personal, global: [], partial: true, providers: [] }, ctx(), t);
  const entries = page.week!.find((d) => d.date === "2026-11-14")!.entries;
  assert.equal(entries.length, 1);
  assert.equal(entries[0].what, "S2E1–E8");
  assert.equal(entries[0].time, "16:15");
  assert.equal(entries[0].state?.state, "downloading");
  assert.equal(page.building, t("releasesBuilding"));
  assert.equal(page.refreshAfterMs, 10_000);
});

test("un épisode du 15 au Japon tombe le 14 à Paris", () => {
  const personal = [item({ id: "x:2026-11-15", date: "2026-11-15", airDateUtc: "2026-11-14T16:00:00Z" })];
  const page = calendarPage(params(), { personal, global: [], partial: false, providers: [] }, ctx(), t);
  assert.equal(page.week!.find((d) => d.date === "2026-11-14")!.entries.length, 1);
});

test("« Toutes les sorties » : les miennes d'abord, sans doublon ; filtres en paramètres", () => {
  const mine = item({ id: "same", state: "requested" });
  const other = item({ id: "same", requestStatus: null, state: null });
  assert.equal(mergeScopes([mine], [other, item({ id: "z" })]).length, 2);
  const f = readReleasesFilters({ type: "anime", rating: "7.3", providers: "8,abc,337", requested: "1", olang: "xx" }, true);
  assert.equal(f.mediaFilter, "anime");
  assert.equal(f.ratingMin, 7.5);
  assert.deepEqual(f.providerIds, [8, 337]);
  assert.equal(f.requestedOnly, true);
  assert.equal(f.originalLanguage, null);
  assert.equal(readReleasesFilters({ requested: "1" }, false).requestedOnly, false);
});

test("le mois : une grille de semaines entières, les cases voisines marquées", () => {
  const page = calendarPage(params({ layout: "month", anchor: "2026-11-20" }), { personal: [], global: [], partial: false, providers: [] }, ctx(), t);
  assert.equal(page.month!.weeks[0][0].date, "2026-10-26");
  assert.equal(page.month!.weeks[0][0].inMonth, false);
  assert.equal(page.month!.initials.length, 7);
  assert.equal(page.nav!.title, "novembre 2026");
  assert.equal(page.nav!.prev.params.date, "2026-10-01");
  assert.equal(page.nav!.next.params.date, "2026-12-01");
});

test("la liste replie le passé et propose la suite", () => {
  const personal = [item({ id: "p:2026-11-10", date: "2026-11-10" }), item({ id: "f:2026-11-20", date: "2026-11-20" })];
  const page = calendarPage(params({ layout: "list" }), { personal, global: [], partial: false, providers: [] }, ctx(), t);
  assert.deepEqual(page.list!.days.map((d) => d.date), ["2026-11-20"]);
  assert.equal(page.list!.past?.params.past, "1");
  assert.equal(page.list!.more.params.days, "120");
});

test("aujourd'hui est toujours dit, l'agenda compris (M-15)", () => {
  for (const layout of ["week", "month", "list"] as const) {
    const page = calendarPage(params({ layout }), { personal: [], global: [], partial: false, providers: [] }, ctx(), t);
    assert.equal(page.today, "2026-11-13");
  }
  // Le jour du CLIENT : à 23 h 30 UTC, Paris est déjà au lendemain.
  const late = calendarPage(params(), { personal: [], global: [], partial: false, providers: [] }, ctx({ now: new Date("2026-11-13T23:30:00Z") }), t);
  assert.equal(late.today, "2026-11-14");
});

test("la relecture tombe juste après le minuit LOCAL quand il vient avant elle (M-15)", () => {
  // 23 h 58 à Paris (UTC+1) : minuit dans 2 minutes.
  const near = ctx({ now: new Date("2026-11-13T22:58:00Z") });
  assert.equal(msUntilLocalMidnight(near), 120_000);
  assert.equal(refreshUntilMidnight(300_000, near), 121_000);
  // À midi, la relecture ordinaire vient avant minuit.
  assert.equal(refreshUntilMidnight(300_000, ctx()), 300_000);
  // Tokyo (UTC+9) : minuit local = 15 h UTC.
  assert.equal(msUntilLocalMidnight(ctx({ timeZone: "Asia/Tokyo", now: new Date("2026-11-13T14:59:00Z") })), 60_000);
  // Jour du changement d'heure (Paris, 29 mars 2026 : 23 h → minuit dure toujours une heure locale).
  assert.equal(msUntilLocalMidnight(ctx({ now: new Date("2026-03-29T21:00:00Z") })), 3_600_000);
  // À minuit pile, le prochain est dans 24 h : la relecture ordinaire ; une seconde avant, le plancher.
  assert.equal(refreshUntilMidnight(300_000, ctx({ now: new Date("2026-11-13T23:00:00Z") })), 300_000);
  assert.equal(refreshUntilMidnight(300_000, ctx({ now: new Date("2026-11-13T22:59:59.500Z") })), 2_000);
});
