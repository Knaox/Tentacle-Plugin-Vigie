import { test } from "node:test";
import assert from "node:assert/strict";
import { episodeStillUrl, tmdbPath } from "./tmdb-path";

test("le chemin d'une image TMDB, relatif ou absolu (Seerr 3.x : stillPath absolu)", () => {
  assert.equal(tmdbPath("/abc.jpg"), "/abc.jpg");
  assert.equal(tmdbPath("https://image.tmdb.org/t/p/original//ydlY3iPfeOAvu8gVqrxPoMvzNCn.jpg"), "/ydlY3iPfeOAvu8gVqrxPoMvzNCn.jpg");
  assert.equal(tmdbPath("https://image.tmdb.org/t/p/w500/abc.jpg"), "/abc.jpg");
  assert.equal(tmdbPath("//abc.jpg"), "/abc.jpg");
  // Rien, ou une adresse d'ailleurs : rien (l'app refuserait un hôte non déclaré).
  assert.equal(tmdbPath(null), null);
  assert.equal(tmdbPath(""), null);
  assert.equal(tmdbPath("https://exemple.org/abc.jpg"), null);
});

test("la vignette d'un épisode : TMDB en w300, TVDB telle quelle, vide → rien", () => {
  assert.equal(episodeStillUrl("https://image.tmdb.org/t/p/original//abc.jpg", "w300"), "https://image.tmdb.org/t/p/w300/abc.jpg");
  assert.equal(episodeStillUrl("/abc.jpg", "w300"), "https://image.tmdb.org/t/p/w300/abc.jpg");
  assert.equal(episodeStillUrl("https://artworks.thetvdb.com/banners/v4/episode/1/screencap/a.jpg", "w300"),
    "https://artworks.thetvdb.com/banners/v4/episode/1/screencap/a.jpg");
  assert.equal(episodeStillUrl("", "w300"), null);
  assert.equal(episodeStillUrl(undefined, "w300"), null);
  assert.equal(episodeStillUrl("https://exemple.org/a.jpg", "w300"), null);
});
