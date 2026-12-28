import { test } from "node:test";
import assert from "node:assert/strict";
import type { SeerrSearchResult } from "../../../src/api/types";
import { toMarks } from "../../../src/hub/marks-merge";
import { translator } from "../text";
import { posterCard, type PosterInput } from "./poster-card";

const t = translator("fr");
const movie: SeerrSearchResult = { id: 603, mediaType: "movie", title: "Matrix", releaseDate: "1999-03-31", voteAverage: 8.24, posterPath: "/m.jpg" };
const series: SeerrSearchResult = { id: 1399, mediaType: "tv", name: "GoT", firstAirDate: "2011-04-17" };
const input = (over: Partial<PosterInput>): PosterInput => ({
  item: movie, status: null, marks: null, caption: null, maskedAllowed: false, quickRequest: true, ...over,
});

test("un film libre se demande d'un geste, avec les mots du hub", () => {
  const card = posterCard(input({}), "web", t);
  assert.equal(card.primary?.kind, "call");
  assert.ok(card.primary?.kind === "call" && card.primary.path === "/requests" && card.primary.body?.tmdbId === 603);
  assert.equal(card.rating?.value, 8.2);
  assert.equal(card.imageUrl, "https://image.tmdb.org/t/p/w342/m.jpg");
  assert.equal(card.year, "1999");
});

test("une série ouvre ses saisons ; une série en partie là en propose d'autres", () => {
  assert.equal(posterCard(input({ item: series }), "web", t).primary?.id, "seasons");
  const partial = posterCard(input({ item: series, status: { state: "partial", percent: null }, marks: toMarks(1, 0), freeSeasons: true }), "web", t);
  assert.equal(partial.primary?.id, "watch");
  assert.equal(partial.actions[0].label, t("requestMoreSeasons"));
});

test("un titre masqué ne se demande que si l'administrateur le permet", () => {
  const masked = { ...movie, masked: true };
  assert.equal(posterCard(input({ item: masked }), "web", t).primary, null);
  assert.equal(posterCard(input({ item: masked, maskedAllowed: true }), "web", t).primary?.id, "request");
});

test("les marques : rien deux fois, la note perso d'abord", () => {
  const card = posterCard(input({ status: { state: "available", percent: null }, marks: toMarks(1 | 2, 7), caption: { kind: "channel", text: "Au cinéma" } }), "web", t);
  assert.deepEqual(card.marks, [t("markWatched")]);
  assert.deepEqual(card.rating, { value: 7, mine: true });
  assert.equal(card.caption, null);
  assert.equal(card.actions.find((a) => a.id === "watchlist")?.label, t("gestureAddToWatchlist"));
});

test("une série en partie là dont tout est déjà demandé n'en propose pas d'autres", () => {
  const card = posterCard(input({ item: series, status: { state: "partial", percent: null }, marks: toMarks(1, 0), freeSeasons: false }), "web", t);
  assert.equal(card.actions.some((a) => a.id === "seasons"), false);
  // Pas (encore) reconnue dans la bibliothèque : l'affiche mène à ce qui est là, pas à un choix vide.
  const unknown = posterCard(input({ item: series, status: { state: "partial", percent: null }, marks: null, freeSeasons: false }), "web", t);
  assert.equal(unknown.primary?.id, "watch");
});

test("des marques qu'on n'a pas pu lire ne disent pas « pas aimé »", () => {
  const pressed = (marks: PosterInput["marks"]) => posterCard(input({ marks }), "web", t).actions.filter((a) => a.id !== "rate").map((a) => a.pressed);
  assert.deepEqual(pressed(undefined), [undefined, undefined]);
  assert.deepEqual(pressed(null), [false, false]);
});
