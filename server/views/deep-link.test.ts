import { test } from "node:test";
import assert from "node:assert/strict";
import { deepLinkOpen } from "./deep-link";

test("media : la fiche du titre, en feuille", () => {
  assert.deepEqual(deepLinkOpen({ media: "movie:603" }), { path: "/views/title", params: { title: "movie:603" }, as: "sheet" });
});

test("request : le choix des saisons d'une série, la fiche d'un film", () => {
  assert.deepEqual(deepLinkOpen({ request: "tv:1399" }), { path: "/views/seasons", params: { title: "tv:1399" }, as: "sheet" });
  assert.equal(deepLinkOpen({ request: "movie:603" })?.path, "/views/title");
});

test("person : la fiche de la personne", () => {
  assert.deepEqual(deepLinkOpen({ person: "6384" }), { path: "/views/person", params: { id: "6384" }, as: "sheet" });
});

test("un lien illisible n'ouvre rien", () => {
  for (const query of [{}, { media: "book:1" }, { media: "movie:abc" }, { person: "-2" }, { person: "1.5" }, { request: ["tv:1"] }]) {
    assert.equal(deepLinkOpen(query), null, JSON.stringify(query));
  }
});
