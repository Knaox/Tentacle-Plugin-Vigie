import { test } from "node:test";
import assert from "node:assert/strict";
import { tmdbPath } from "./tmdb-path";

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
