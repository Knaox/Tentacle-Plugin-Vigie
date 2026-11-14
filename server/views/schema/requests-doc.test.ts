import { test } from "node:test";
import assert from "node:assert/strict";
import type { LocalRequest } from "../../../src/api/types";
import type { ProgressItem } from "../../../src/api/types-releases";
import { readViewDocument } from "../contract/viewDocument";
import { hubHeader } from "../models/hub-header";
import { requestsPage, type RequestsData } from "../models/requests-page";
import { translator } from "../text";
import type { ViewContext } from "../view-context";
import { IMAGE_HOSTS } from "./build";
import { hubDocument } from "./hub-doc";
import { requestsNodes } from "./requests-doc";
import { plainSpaces, readBack } from "./testing";

const t = translator("fr");
const ctx: ViewContext = { lang: "fr", platform: "web", screen: "wide", timeZone: "Europe/Paris", now: new Date("2026-11-13T10:00:00Z"), user: { userId: "u1", username: "léa", isAdmin: true } };
const req = (over: Partial<LocalRequest>): LocalRequest => ({
  id: "r1", jellyfinUserId: "u1", username: "léa", mediaType: "tv", tmdbId: 1399, title: "GoT", posterPath: "/p.jpg",
  backdropPath: null, overview: null, year: "2011", seasons: [1, 2], status: "downloading", seerrRequestId: 4, seerrMediaId: 9,
  seerrMediaStatus: 3, retryCount: 0, maxRetries: 3, lastError: null, priority: 0, createdAt: "2026-11-01T10:00:00Z",
  updatedAt: "2026-11-01T10:00:00Z", sentAt: null, completedAt: null, profileId: null, ...over,
});
const progress = new Map<string, ProgressItem>([["r1", { id: "r1", tmdbId: 1399, mediaType: "tv", status: "downloading",
  download: { percent: 40, size: 4e9, sizeLeft: 2.4e9, etaSeconds: 600, estimatedCompletionAt: null, status: "downloading", validating: false, title: null, seasonNumber: null, episodeNumber: null },
  downloads: [{ percent: 40, size: 4e9, sizeLeft: 2.4e9, etaSeconds: 600, estimatedCompletionAt: null, status: "downloading", validating: false, title: null, seasonNumber: 1, episodeNumber: 1 }] }]]);
const data: RequestsData = { list: [req({}), req({ id: "r2", status: "deleted", title: "Old" })], byStatus: { downloading: 1, deleted: 1 }, progress,
  progressAt: "2026-11-13T09:59:50Z", gaps: {}, upcoming: [], profiles: [], metaPending: 0 };

test("Mes demandes, relue par le contrat : rien n'en est retiré", () => {
  const page = requestsPage({ scope: "mine", filter: "all", type: "all", query: "", showArchived: false, focusId: null }, data, ctx, t);
  const header = hubHeader("requests", "", { active: 1, week: 0 }, null, "fr", t);
  const doc = hubDocument(header, "requests", { tab: "requests" }, requestsNodes(page, t), page.refreshAfterMs);
  assert.deepEqual(readBack(doc), plainSpaces(doc));
});

test("les gestes passent par la porte de Vigie, avec leurs mots", () => {
  const page = requestsPage({ scope: "mine", filter: "all", type: "all", query: "", showArchived: true, focusId: null }, data, ctx, t);
  const nodes = requestsNodes(page, t);
  const list = nodes.flatMap((n) => n.kind === "section" ? n.children : []).find((n) => n.kind === "list");
  assert.ok(list && list.kind === "list");
  const del = list.items[0].actions.find((a) => a.id === "delete");
  assert.ok(del && del.do.kind === "call" && del.do.path === "/views/act/requests/r1" && del.do.method === "DELETE");
  assert.equal(del.do.kind === "call" && del.do.body.vigieOp, "delete");
  assert.ok(del.confirm?.fields.some((f) => f.key === "deleteFiles" && f.kind === "toggle"));
  assert.equal(list.items[0].progress?.etaSec, 600);
  assert.ok(list.select?.actions.every((a) => a.do.kind === "call" && a.do.path.startsWith("/views/act/requests/bulk-")));
  // Le gabarit `{count}` reste dans le libellé : l'app y met le nombre d'éléments choisis.
  assert.ok(list.select?.actions.every((a) => a.label.includes("{count}")));
});
