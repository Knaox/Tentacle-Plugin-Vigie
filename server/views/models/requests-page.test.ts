import { test } from "node:test";
import assert from "node:assert/strict";
import type { LocalRequest } from "../../../src/api/types";
import type { CalendarItem, ProgressItem } from "../../../src/api/types-releases";
import { translator } from "../text";
import type { ViewContext } from "../view-context";
import { requestsPage, requestsRefresh, type RequestsData, type RequestsParams } from "./requests-page";

const ctx = (over: Partial<ViewContext> = {}): ViewContext => ({
  lang: "fr", platform: "web", screen: "wide", timeZone: "Europe/Paris", now: new Date("2026-11-13T10:00:00Z"),
  user: { userId: "u1", username: "léa", isAdmin: false }, ...over,
});

function request(over: Partial<LocalRequest>): LocalRequest {
  return {
    id: "r1", jellyfinUserId: "u1", username: "léa", mediaType: "movie", tmdbId: 603, title: "Matrix",
    posterPath: "/p.jpg", backdropPath: null, overview: null, year: "1999", seasons: null, status: "queued",
    seerrRequestId: null, seerrMediaId: null, seerrMediaStatus: null, retryCount: 0, maxRetries: 3, lastError: null,
    priority: 0, createdAt: "2026-11-01T10:00:00Z", updatedAt: "2026-11-01T10:00:00Z", sentAt: null,
    completedAt: null, profileId: null, ...over,
  };
}

const params = (over: Partial<RequestsParams> = {}): RequestsParams => ({
  scope: "mine", filter: "all", type: "all", query: "", showArchived: false, focusId: null, ...over,
});

const data = (over: Partial<RequestsData> = {}): RequestsData => ({
  list: [], byStatus: {}, progress: new Map(), progressAt: "2026-11-13T10:00:00Z", gaps: {}, upcoming: [],
  profiles: [], metaPending: 0, ...over,
});

const t = translator("fr");

test("aucune demande : l'invitation à découvrir, sans pastilles", () => {
  const page = requestsPage(params(), data(), ctx(), t);
  assert.equal(page.empty?.title, t("requestsEmptyTitle"));
  assert.equal(page.empty?.action?.kind, "view");
  assert.deepEqual(page.filters, []);
  assert.equal(page.scope, null);
});

test("treize statuts, cinq groupes, dans l'ordre, archives repliées", () => {
  const list = [
    request({ id: "a", status: "downloading", createdAt: "2026-11-02T00:00:00Z" }),
    request({ id: "b", status: "available", completedAt: "2026-11-10T09:00:00Z" }),
    request({ id: "c", status: "deleted" }),
    request({ id: "d", status: "failed", lastError: "boom" }),
  ];
  const page = requestsPage(params(), data({ list, byStatus: { downloading: 1, available: 1, deleted: 1, failed: 1 } }), ctx(), t);
  assert.deepEqual(page.sections.map((s) => s.group), ["active", "available", "attention", "archived"]);
  const archived = page.sections.at(-1)!;
  assert.equal(archived.rows.length, 0);
  assert.match(archived.collapsed!.label, /1 demande archivée/);
  assert.equal(page.sections[2].rows[0].error, "boom");
  assert.equal(page.sections[2].rows[0].primary?.id, "retry");
  assert.equal(page.sections[1].rows[0].primary?.kind, "host");
  assert.deepEqual(page.filters.map((c) => c.value), ["all", "active", "available", "attention"]);
});

test("le statut de Sonarr et Radarr prime, et la ligne le dit", () => {
  const progress = new Map<string, ProgressItem>([["a", {
    id: "a", tmdbId: 603, mediaType: "movie", status: "downloading",
    download: { percent: 45.6, size: 8e9, sizeLeft: 4e9, etaSeconds: 720, estimatedCompletionAt: null, status: "downloading", validating: false, title: null, seasonNumber: null, episodeNumber: null },
  }]]);
  const page = requestsPage(params(), data({ list: [request({ id: "a", status: "approved" })], progress }), ctx(), t);
  const row = page.sections[0].rows[0];
  assert.equal(row.state?.state, "downloading");
  assert.equal(row.state?.label, "En téléchargement");
  assert.equal(row.state?.percent, 45);
  assert.match(row.progress!.caption, /4,0 Go \/ 8,0 Go · .*12 min/);
  assert.equal(requestsRefresh(data({ progress })), 10_000);
});

test("sur mobile, jamais « téléchargement »", () => {
  const progress = new Map<string, ProgressItem>([["a", { id: "a", tmdbId: 1, mediaType: "movie", status: "downloading" }]]);
  const page = requestsPage(params(), data({ list: [request({ id: "a", status: "downloading" })], progress }), ctx({ platform: "mobile" }), t);
  assert.doesNotMatch(JSON.stringify(page), /[Tt]élécharg/);
});

test("type, recherche et portée de l'administrateur", () => {
  const list = [request({ id: "a", title: "Matrix" }), request({ id: "b", title: "Dune", mediaType: "tv", username: "tom" })];
  const admin = ctx({ user: { userId: "u1", username: "léa", isAdmin: true } });
  assert.equal(requestsPage(params({ type: "tv" }), data({ list }), ctx(), t).sections[0].rows[0].id, "b");
  assert.equal(requestsPage(params({ query: "tom" }), data({ list }), ctx(), t).empty?.title, t("requestsNothingFiltered"));
  const everyone = requestsPage(params({ scope: "all", query: "tom" }), data({ list }), admin, t);
  assert.equal(everyone.sections[0].rows[0].requested, "Demandé par tom le 1 nov.");
  assert.ok(everyone.filters.some((c) => c.value === "server"));
  assert.equal(everyone.scope?.value, "all");
});

test("la prochaine sortie d'une série suivie, et la fiche qui l'ouvre", () => {
  const upcoming = [{ id: "x", date: "2026-11-14", tmdbId: 1399, mediaType: "tv", kind: "episode", seasonNumber: 2, episodeNumber: 4 } as CalendarItem];
  const page = requestsPage(params(), data({ list: [request({ id: "a", mediaType: "tv", tmdbId: 1399, seasons: [2] })], upcoming }), ctx(), t);
  const row = page.sections[0].rows[0];
  assert.equal(row.nextRelease?.label, "Demain · S2E4");
  assert.equal(row.subtitle, "Série · 1999 · Saison 2");
  const del = row.menu.find((a) => a.id === "delete");
  assert.ok(del && del.kind === "call" && del.method === "DELETE" && del.confirm?.fields.some((f) => f.key === "deleteFiles"));
});
