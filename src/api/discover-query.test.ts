import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_FILTERS, discoverQuery } from "./discover-query";

test("animés : l'endpoint des séries, le mot-clé TMDB, jamais la langue d'affichage", () => {
  const q = discoverQuery("anime", 2, DEFAULT_FILTERS, false, undefined, "FR");
  assert.equal(q.path, "/api/v1/discover/tv");
  assert.deepEqual(q.params, { page: "2", sortBy: "popularity.desc", keywords: "210024" });
});

test("à venir, plateformes, note : les paramètres exacts de Jellyseerr", () => {
  const q = discoverQuery("movies", 1, { ...DEFAULT_FILTERS, watchProviders: [8, 337], ratingMin: 7, yearFrom: 2000 }, false, "2026-11-13", "FR");
  assert.equal(q.path, "/api/v1/discover/movies");
  assert.equal(q.params.watchProviders, "8|337");
  assert.equal(q.params.watchRegion, "FR");
  assert.equal(q.params.primaryReleaseDateGte, "2026-11-13");
  assert.equal(q.params.voteAverageGte, "7");
  assert.equal(q.params.voteCountGte, "50");
});
