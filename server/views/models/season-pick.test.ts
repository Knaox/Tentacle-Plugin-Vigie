import { test } from "node:test";
import assert from "node:assert/strict";
import type { SeerrTvDetail } from "../../../src/api/types";
import { translator } from "../text";
import { seasonName, seasonPick } from "./season-pick";

const t = translator("fr");
const tv = (over: Partial<SeerrTvDetail> = {}): SeerrTvDetail => ({
  id: 1399, name: "GoT", firstAirDate: "2011-04-17",
  seasons: [
    { id: 0, seasonNumber: 0, name: "Specials", episodeCount: 5 },
    { id: 1, seasonNumber: 1, name: "1", episodeCount: 10, airDate: "2011-04-17" },
    { id: 2, seasonNumber: 2, name: "Saison 2", episodeCount: 10 },
  ],
  mediaInfo: { status: 4, seasons: [{ seasonNumber: 1, status: 5 }] },
  ...over,
} as unknown as SeerrTvDetail);

test("une saison là est verrouillée, la saison 0 seulement si Jellyseerr la permet", () => {
  const pick = seasonPick(tv(), [], false, [], false, "web", t);
  assert.deepEqual(pick.seasons.map((s) => [s.number, s.free]), [[1, false], [2, true]]);
  assert.equal(pick.seasons[0].state?.state, "available");
  assert.equal(pick.seasons[0].name, "Saison 1");
  assert.equal(pick.seasons[0].detail, "10 épisodes · 2011");
  assert.equal(pick.selectAll, null);
  const withSpecials = seasonPick(tv(), [], true, [], false, "web", t);
  assert.deepEqual(withSpecials.seasons.map((s) => s.number), [1, 2, 0]);
  assert.equal(withSpecials.selectAll, t("quickSeasonsAll", { count: 2 }));
});

test("une saison demandée localement est verrouillée aussi ; plus rien : on le dit", () => {
  const pick = seasonPick(tv(), [2], false, [], false, "web", t);
  assert.equal(pick.allTaken, t("allSeasonsRequested"));
  assert.deepEqual(pick.fields, []);
});

test("le geste : POST /requests, le profil de la série", () => {
  const pick = seasonPick(tv(), [], false, [{ id: "p", name: "4K", targetMediaType: "tv" }, { id: "m", name: "Films", targetMediaType: "movie" }], false, "web", t);
  assert.equal(pick.submit.path, "/requests");
  assert.equal(pick.submit.body?.mediaType, "tv");
  const profile = pick.fields.find((f) => f.key === "profileId");
  assert.ok(profile?.kind === "select" && profile.options.length === 1);
  assert.equal(seasonName("", 0, t), t("seasonSpecials"));
});
