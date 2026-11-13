import { test } from "node:test";
import assert from "node:assert/strict";
import { plainSpaces, readBack } from "./schema/testing";
import { seasonEpisodesDocument } from "./season-episodes";
import { translator } from "./text";
import type { ViewContext } from "./view-context";

const t = translator("fr");
const ctx: ViewContext = { lang: "fr", platform: "web", screen: "wide", timeZone: "Europe/Paris", now: new Date("2026-11-13T10:00:00Z"), user: { userId: "u", username: "u", isAdmin: false } };

test("les épisodes d'une saison : heure locale (Sonarr d'abord), « dans n jours », état de l'épisode", () => {
  const doc = seasonEpisodesDocument(1399, 2, "2", [
    { episodeNumber: 1, name: "Le Nord", airDate: "2026-11-01" },
    { episodeNumber: 2, airDate: "2026-11-16" },
    { episodeNumber: 3 },
  ], { tracked: true, states: { S2E1: "available" }, percents: {} } as never, { S2E2: "2026-11-15T23:30:00Z" }, ctx, t);
  assert.deepEqual(readBack(doc), plainSpaces(doc));
  const list = doc.body[0];
  assert.ok(list.kind === "list");
  assert.equal(doc.title, "Saison 2");
  assert.equal(list.items[0].badges[0].tone, "success");
  assert.equal(list.items[1].title, "2. Épisode 2");
  assert.match(list.items[1].subtitle ?? "", /^16 nov\. · 0?0:30$/);
  assert.equal(list.items[1].badges[0].label, "Dans 3 jours");
  assert.equal(list.items[2].subtitle, t("dateTba"));
});
