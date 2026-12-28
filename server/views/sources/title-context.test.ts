import { test } from "node:test";
import assert from "node:assert/strict";
import type { LocalRequestsResponse } from "../../../src/api/types";
import { buildTitleContext } from "./title-context";

const requests = (seasons: number[] | null) => ({ results: [{ id: "r", mediaType: "tv", tmdbId: 250307, status: "sent_to_seer", seasons }] }) as unknown as LocalRequestsResponse;
const gaps = { "250307": { missing: [3], partial: [] } };

test("une saison manquante déjà demandée n'est plus à demander", () => {
  assert.equal(buildTitleContext(null, [], [], gaps, null).hasFreeSeasons(250307), true);
  assert.equal(buildTitleContext(requests([3]), [], [], gaps, null).hasFreeSeasons(250307), false);
  assert.equal(buildTitleContext(requests(null), [], [], gaps, null).hasFreeSeasons(250307), false);
  assert.equal(buildTitleContext(null, [], [], {}, null).hasFreeSeasons(250307), false);
});

test("les marques illisibles se disent inconnues, pas absentes", () => {
  assert.equal(buildTitleContext(null, [], null, {}, null).marksOf("tv:1"), undefined);
  assert.equal(buildTitleContext(null, [], [], {}, null).marksOf("tv:1"), null);
});
