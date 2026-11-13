import { test } from "node:test";
import assert from "node:assert/strict";
import Fastify, { type FastifyInstance } from "fastify";
import type { VigieDb } from "../storage/vigie-db";
import { readRequestsParams, registerViewRoutes } from "./routes-views";

/* Un serveur Fastify réel, Vigie monté sous son préfixe, ses routes de lecture
 * remplacées par des réponses fixes : la vue les lit par `inject`, avec
 * l'identité de la demande d'origine. */
async function bench(isAdmin = false): Promise<{ app: FastifyInstance; seen: string[] }> {
  const app = Fastify();
  const seen: string[] = [];
  await app.register(async (plugin) => {
    plugin.addHook("preHandler", async (request) => {
      if (request.headers.authorization !== "Bearer jeton") throw Object.assign(new Error("401"), { statusCode: 401 });
      (request as unknown as { user: unknown }).user = { userId: "u1", username: "léa", isAdmin };
      seen.push(request.url.replace(/\?.*$/, ""));
    });
    plugin.get("/requests", async () => ({
      results: [{ id: "a", mediaType: "movie", tmdbId: 603, title: "Matrix", status: "downloading", createdAt: "2026-11-01T10:00:00Z", seasons: null }],
      total: 1, page: 1, pages: 1, stats: { byStatus: { downloading: 1 } }, metaPending: 0,
    }));
    plugin.get("/requests/progress", async () => ({ updatedAt: "2026-11-13T10:00:00Z", items: [] }));
    plugin.get("/series/gaps", async () => ({ items: {} }));
    plugin.get("/calendar/personal", async () => ({ from: "", to: "", items: [], partial: false }));
    plugin.get("/profiles", async () => ({ profiles: [] }));
    plugin.get("/config", async () => ({ navLabels: { fr: "Envies", en: "Wishes" } }));
    const db = { query: async () => [{ value: "en" }] } as unknown as VigieDb;
    registerViewRoutes(plugin, db);
  }, { prefix: "/api/plugins/seer" });
  return { app, seen };
}

test("la vue lit les routes de Vigie avec l'identité de la demande", async () => {
  const { app, seen } = await bench();
  const res = await app.inject({ url: "/api/plugins/seer/views/hub?tab=requests&lang=fr&client=mobile&tz=Europe/Paris", headers: { authorization: "Bearer jeton" } });
  assert.equal(res.statusCode, 200);
  const body = res.json();
  assert.equal(body.view, "hub");
  assert.equal(body.tab, "requests");
  assert.equal(body.header.title, "Envies");
  assert.equal(body.header.tabs.find((t: { value: string }) => t.value === "requests").badge, "1");
  assert.equal(body.model.sections[0].rows[0].state.label, "En route");
  for (const path of ["/requests", "/requests/progress", "/series/gaps", "/calendar/personal", "/profiles", "/config"]) {
    assert.ok(seen.includes(`/api/plugins/seer${path}`), path);
  }
  await app.close();
});

test("sans langue demandée : celle du compte", async () => {
  const { app } = await bench();
  const res = await app.inject({ url: "/api/plugins/seer/views/hub?tab=requests", headers: { authorization: "Bearer jeton" } });
  assert.equal(res.json().model.search.placeholder.startsWith("Search"), true);
  await app.close();
});

test("dès deux caractères, le hub cherche", async () => {
  const { app } = await bench();
  const res = await app.inject({ url: "/api/plugins/seer/views/hub?tab=calendar&q=du&lang=fr", headers: { authorization: "Bearer jeton" } });
  assert.equal(res.json().tab, "search");
  assert.equal(res.json().header.tabs.some((t: { selected: boolean }) => t.selected), false);
  await app.close();
});

test("un non-administrateur ne voit jamais la portée ni la file du serveur", () => {
  assert.deepEqual(readRequestsParams({ scope: "all", filter: "server" }, false).scope, "mine");
  assert.equal(readRequestsParams({ filter: "server" }, false).filter, "all");
  assert.equal(readRequestsParams({ filter: "server", scope: "all" }, true).scope, "all");
  assert.equal(readRequestsParams({ filter: "nope" }, true).filter, "all");
});
