import { test } from "node:test";
import assert from "node:assert/strict";
import { defaultSeason, episodeRows, episodeState, shortOverview } from "./models/episode-rows";
import { plainSpaces, readBack } from "./schema/testing";
import { seasonEpisodesDocument } from "./season-episodes";
import { translator } from "./text";
import type { ViewContext } from "./view-context";

const t = translator("fr");
const ctx: ViewContext = { lang: "fr", platform: "web", screen: "wide", timeZone: "Europe/Paris", now: new Date("2026-11-13T10:00:00Z"), user: { userId: "u", username: "u", isAdmin: false } };
const tracked = (states: Record<string, string>, percents: Record<string, number> = {}) =>
  ({ tracked: true, states, percents }) as never;

test("les épisodes d'une saison : heure locale (Sonarr d'abord), durée, résumé, vignette 16:9, état", () => {
  const rows = episodeRows({ season: 2, lock: 3, same: true, runtime: 52, states: tracked({ S2E1: "available", S2E4: "downloading" }, { S2E4: 42.7 }),
    airTimes: { S2E2: "2026-11-15T23:30:00Z" }, episodes: [
      { episodeNumber: 1, name: "Le Nord", airDate: "2026-11-01", runtime: 58, overview: "Un hiver vient.", stillPath: "/s.jpg" },
      { episodeNumber: 2, airDate: "2026-11-16" },
      { episodeNumber: 3 },
      { episodeNumber: 4, airDate: "2026-11-08" },
      { episodeNumber: 5, airDate: "2026-11-09" },
    ] }, ctx, t);
  const doc = seasonEpisodesDocument(1399, 2, "2", rows, t);
  assert.deepEqual(readBack(doc), plainSpaces(doc));
  const list = doc.body[0];
  assert.ok(list.kind === "list");
  assert.equal(list.thumb, "wide");
  assert.equal(doc.title, "Saison 2");
  const [one, two, three, four, five] = list.items;
  assert.equal(one.title, "1. Le Nord");
  assert.match(one.subtitle ?? "", /^1 nov\. · 58 min$/);
  assert.equal(one.text, "Un hiver vient.");
  assert.equal(one.image?.url, "https://image.tmdb.org/t/p/w300/s.jpg");
  assert.deepEqual(one.badges.map((b) => [b.label, b.tone, b.icon]), [["Disponible", "success", "check"]]);
  assert.equal(two.title, "2. Épisode 2");
  assert.match(two.subtitle ?? "", /^16 nov\. · 0?0:30 · 52 min$/);
  assert.deepEqual(two.badges.map((b) => b.label), [t("epNotAired"), "Dans 3 jours"]);
  assert.equal(three.subtitle, `${t("dateTba")} · 52 min`);
  assert.equal(three.badges[0].label, t("epNotAired"));
  assert.equal(four.badges[0].label, `${t("stDownloadingWeb")} · 42 %`);
  assert.equal(four.progress?.value, 0.42);
  // Sonarr suit la série et ne connaît pas cet épisode diffusé : manquant.
  assert.deepEqual([five.badges[0].label, five.badges[0].tone], [t("epMissing"), "warning"]);
  assert.equal(doc.refreshMs, 20_000);
});

test("l'état d'un épisode sans Sonarr : celui de la saison quand il vaut pour tous (M-16)", () => {
  const ep = { episodeNumber: 3, airDate: "2026-11-01" };
  const today = "2026-11-13";
  assert.deepEqual(episodeState(null, 1, ep, "2026-11-01", today, 5, true), { state: "available", percent: null });
  assert.deepEqual(episodeState(null, 1, ep, "2026-11-01", today, 3, true), { state: "requested", percent: null });
  // En partie là : on ne sait pas lequel — rien plutôt qu'un faux.
  assert.equal(episodeState(null, 1, ep, "2026-11-01", today, 4, true), null);
  // Ni demandé ni suivi : rien ; pas encore diffusé : « pas encore sorti ».
  assert.equal(episodeState(null, 1, ep, "2026-11-01", today, undefined, true), null);
  assert.deepEqual(episodeState(null, 1, ep, "2026-11-20", today, undefined, true), { state: "unaired", percent: null });
  // Demandé à Sonarr mais pas encore diffusé : pas « en retard ».
  assert.deepEqual(episodeState(tracked({ S1E3: "requested" }), 1, ep, "2026-11-20", today, 3, true), { state: "unaired", percent: null });
  // Numérotations qui divergent : jamais « manquant » sur un numéro qui ne veut rien dire chez Sonarr.
  assert.deepEqual(episodeState(tracked({}), 1, ep, "2026-11-01", today, 3, false), { state: "requested", percent: null });
});

test("la saison que la fiche ouvre ; le résumé coupé au mot", () => {
  const s = (number: number, state: string | null) => ({ number, state: state ? { state } : null });
  assert.equal(defaultSeason([s(0, null), s(1, "available"), s(2, "requested"), s(3, null)], null), 2);
  assert.equal(defaultSeason([s(1, "available"), s(2, "requested")], 1), 1);
  assert.equal(defaultSeason([s(0, null), s(1, "available"), s(2, "available")], null), 2);
  assert.equal(defaultSeason([s(0, null)], null), 0);
  assert.equal(defaultSeason([], null), null);
  const long = "mot ".repeat(80);
  const cut = shortOverview(long)!;
  assert.ok(cut.endsWith("…") && cut.length <= 181 && !cut.includes("  "));
  assert.equal(shortOverview("  "), null);
});

test("retour du 05/12 : la vignette d'un épisode, que Seerr 3.x rend en adresse ABSOLUE, part en w300", () => {
  const rows = episodeRows({ season: 1, lock: undefined, same: true, runtime: null, states: null, airTimes: {}, episodes: [
    { episodeNumber: 1, stillPath: "https://image.tmdb.org/t/p/original//ydlY3iPfeOAvu8gVqrxPoMvzNCn.jpg" },
    { episodeNumber: 2, stillPath: "/abc.jpg" },
    { episodeNumber: 3 },
  ] }, ctx, t);
  assert.deepEqual(rows.map((r) => r.stillUrl), [
    "https://image.tmdb.org/t/p/w300/ydlY3iPfeOAvu8gVqrxPoMvzNCn.jpg",
    "https://image.tmdb.org/t/p/w300/abc.jpg",
    null,
  ]);
});

test("retour du 05/12 : un animé dont Seerr tire les épisodes de TVDB — vignette TVDB gardée, vide → pas d'image", () => {
  const rows = episodeRows({ season: 1, lock: undefined, same: true, runtime: 22, states: null, airTimes: {}, episodes: [
    { episodeNumber: 1, stillPath: "" },
    { episodeNumber: 2, stillPath: "https://artworks.thetvdb.com/banners/v4/episode/10/screencaps/a.jpg" },
  ] }, ctx, t);
  assert.deepEqual(rows.map((r) => r.stillUrl), [null, "https://artworks.thetvdb.com/banners/v4/episode/10/screencaps/a.jpg"]);
  // Le document servi garde l'adresse TVDB (hôte déclaré : `IMAGE_HOSTS`).
  const doc = seasonEpisodesDocument(1, 1, "1", rows, t);
  assert.deepEqual(readBack(doc), plainSpaces(doc));
});
