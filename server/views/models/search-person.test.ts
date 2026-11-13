import { test } from "node:test";
import assert from "node:assert/strict";
import type { VigieSearchResponse } from "../../../src/api/types-search";
import { emptyTitleContext } from "../sources/title-context";
import { translator } from "../text";
import { personPage } from "./person-page";
import { searchPage } from "./search-page";

const t = translator("fr");
const base: VigieSearchResponse = {
  query: "matirx", searched: "matrix", correction: "matrix", year: null, type: null, complete: true, top: null,
  movies: [{ id: 603, mediaType: "movie", title: "Matrix" }, { id: 7, mediaType: "movie", title: "Caché", masked: true }],
  series: [{ id: 9, mediaType: "tv", name: "Série" }], people: [], facets: [{ kind: "genre", id: 878, mediaType: "movie", label: "SF" }],
  page: 1, hasMore: true, blockedCount: 0, blockedActive: false, indexing: false, tookMs: 3,
};

test("correction, pastilles, films avec « + », séries sans, suite", () => {
  const page = searchPage(base, false, emptyTitleContext(), "web", t);
  assert.equal(page.correction?.text, "Résultats pour « matrix »");
  assert.ok(page.correction?.instead.kind === "view" && page.correction.instead.view.params?.exact === "1");
  assert.ok(page.facets?.items[0].open.kind === "view" && page.facets.items[0].open.view.params?.preset === "genre:movie:878");
  assert.equal(page.movies?.cards[0].primary?.id, "request");
  assert.equal(page.series?.cards[0].primary, null);
  assert.deepEqual(page.more?.params, { page: "2" });
});

test("les masqués : montrés par défaut, cachés d'un geste", () => {
  assert.equal(searchPage(base, false, emptyTitleContext(), "web", t).movies?.cards.length, 2);
  const hidden = searchPage(base, true, emptyTitleContext(), "web", t);
  assert.equal(hidden.movies?.cards.length, 1);
  assert.equal(hidden.masked?.toggle.label, t("blockedShowAnyway"));
});

test("rien trouvé : la phrase et le conseil", () => {
  const page = searchPage({ ...base, movies: [], series: [], facets: [], correction: null }, false, emptyTitleContext(), "web", t);
  assert.equal(page.empty?.title, "Aucun résultat pour « matirx »");
});

test("une filmographie sans « lui-même », filtrée par type", () => {
  const credits = { cast: [
    { id: 1, mediaType: "movie" as const, title: "A", voteCount: 10 },
    { id: 2, mediaType: "tv" as const, name: "Talk", character: "Himself", voteCount: 999 },
    { id: 3, mediaType: "tv" as const, name: "B", voteCount: 50 },
  ], crew: [] };
  const page = personPage({ id: 5, name: "Keanu", knownForDepartment: "Acting", biography: "x" }, credits, "all", emptyTitleContext(), "web", t);
  assert.deepEqual(page?.filmography.cards.map((c) => c.name), ["B", "A"]);
  assert.equal(page?.department, "Interprétation");
  assert.equal(personPage({ id: 5, name: "K", knownForDepartment: "Acting" }, credits, "movie", emptyTitleContext(), "web", t)?.filmography.cards.length, 1);
});
