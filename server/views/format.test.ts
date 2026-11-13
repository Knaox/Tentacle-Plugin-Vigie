import { test } from "node:test";
import assert from "node:assert/strict";
import { addDays, airTimeOf, dayMonthOf, localDayFromUtc, longDayLabel, shortDayLabel, todayOf } from "./format";
import { translator } from "./text";
import type { ViewContext } from "./view-context";

const ctx = (over: Partial<ViewContext> = {}): ViewContext => ({
  lang: "fr", platform: "web", screen: "wide", timeZone: "Europe/Paris", now: new Date("2026-08-13T22:30:00Z"),
  user: { userId: "u1", username: "u", isAdmin: false }, ...over,
});

test("aujourd'hui est celui du CLIENT, pas celui du serveur", () => {
  // 22 h 30 UTC = 0 h 30 à Paris, le 14.
  assert.equal(todayOf(ctx()), "2026-08-14");
  assert.equal(todayOf(ctx({ timeZone: "America/New_York" })), "2026-08-13");
});

test("un épisode diffusé à 17 h 15 à Paris tombe le bon jour", () => {
  assert.equal(localDayFromUtc("2026-08-13T15:15:00Z", "Europe/Paris"), "2026-08-13");
  assert.equal(localDayFromUtc("2026-08-13T23:15:00Z", "Europe/Paris"), "2026-08-14");
  assert.equal(airTimeOf("2026-08-13T15:15:00Z", ctx()), "17:15");
});

test("les libellés de jour ne dérivent jamais d'un fuseau", () => {
  const t = translator("fr");
  assert.equal(shortDayLabel("2026-08-14", ctx(), t), "Aujourd'hui");
  assert.equal(shortDayLabel("2026-08-15", ctx(), t), "Demain");
  assert.match(shortDayLabel("2026-08-20", ctx(), t), /20/);
  assert.equal(longDayLabel("2026-09-24", ctx()), "jeudi 24 septembre");
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(dayMonthOf("2026-03-03T10:00:00Z", ctx()), "3 mars");
});
