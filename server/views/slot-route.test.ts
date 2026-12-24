import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Fastify, { type FastifyInstance } from "fastify";
import type { VigieDb } from "../storage/vigie-db";
import { readPluginViewsMeta, readViewDocument } from "./contract/viewDocument";
import { registerViewRoutes } from "./routes-views";
import { IMAGE_HOSTS } from "./schema/build";

const TV = { id: 7, name: "Une série", posterPath: "/s.jpg", mediaInfo: { status: 4, seasons: [{ id: 1, seasonNumber: 1, status: 5 }] },
  seasons: [{ id: 1, seasonNumber: 1, name: "Saison 1", episodeCount: 8, posterPath: "/1.jpg" }, { id: 2, seasonNumber: 2, name: "Saison 2", episodeCount: 8, posterPath: "/2.jpg" }] };

async function bench(requests: unknown[], byStatus: Record<string, number> = {}): Promise<FastifyInstance> {
  const app = Fastify();
  await app.register(async (plugin) => {
    plugin.addHook("preHandler", async (request) => { (request as unknown as { user: unknown }).user = { userId: "u1", username: "léa", isAdmin: false }; });
    plugin.get("/requests", async () => ({ results: requests, total: requests.length, page: 1, pages: 1, stats: { byStatus }, metaPending: 0 }));
    plugin.get("/requests/progress", async () => ({ updatedAt: "2026-11-13T10:00:00Z", items: [] }));
    plugin.get("/requests/lookup", async () => ({ seasons: [] }));
    for (const path of ["/series/gaps"]) plugin.get(path, async () => ({ items: {} }));
    plugin.get("/marks", async () => ({ items: [] }));
    plugin.get("/config", async () => ({}));
    plugin.get("/profiles", async () => ({ profiles: [] }));
    plugin.get("/seerr/api/v1/tv/7", async () => TV);
    plugin.get("/seerr/api/v1/tv/8", async () => ({ ...TV, id: 8, mediaInfo: undefined }));
    registerViewRoutes(plugin, { query: async () => [{ value: "fr" }] } as unknown as VigieDb);
  }, { prefix: "/api/plugins/seer" });
  return app;
}
const get = async (app: FastifyInstance, url: string) => app.inject({ url: `/api/plugins/seer${url}`, headers: { authorization: "Bearer jeton" } });
const read = (body: unknown) => readViewDocument(body, { pluginId: "seer", imageHosts: IMAGE_HOSTS });

test("l'accueil montre ce qui arrive ; sans demande, il ne prend aucune place", async () => {
  const busy = await bench([{ id: "a", mediaType: "movie", tmdbId: 603, title: "Matrix", posterPath: "/m.jpg", status: "approved", createdAt: "2026-11-01T10:00:00Z", seasons: null }], { approved: 1 });
  const section = read((await get(busy, "/views/slot/home?lang=fr")).json())?.body[0];
  assert.ok(section?.kind === "section" && section.children[0].kind === "grid");
  assert.equal(section.children[0].items[0].reveal, 0);
  assert.deepEqual((await get(busy, "/views/badge")).json(), { badge: { label: "1", tone: "info" } });
  const empty = await bench([]);
  assert.equal((await get(empty, "/views/slot/home?lang=fr")).statusCode, 404);
  assert.deepEqual((await get(empty, "/views/badge")).json(), { badge: null });
  await Promise.all([busy.close(), empty.close()]);
});

test("une fiche dit la saison qui manque, et l'ouvre ; une série absente ou entière ne dit rien", async () => {
  const app = await bench([]);
  const section = read((await get(app, "/views/slot/title?title=tv:7&lang=fr")).json())?.body[0];
  assert.ok(section?.kind === "section" && section.children[0].kind === "grid");
  assert.equal(section.title, "Il manque une saison");
  assert.equal(section.subtitle, "Demandez-la : elle arrivera ici.");
  const [season] = section.children[0].items;
  assert.equal(season.title, "Saison 2");
  assert.ok(season.open?.do.kind === "view" && season.open.do.path === "/views/seasons" && season.open.do.as === "sheet");
  assert.equal((await get(app, "/views/slot/title?title=tv:8&lang=fr")).statusCode, 404);
  assert.equal((await get(app, "/views/slot/title")).statusCode, 404);
  await app.close();
});

test("le manifeste déclare ses emplacements et son compteur, tels que le contrat les lit", () => {
  const manifest = JSON.parse(readFileSync("plugin.json", "utf8")) as { views: unknown; navItems: Array<{ path: string }> };
  const meta = readPluginViewsMeta(manifest.views, manifest.navItems.map((item) => item.path));
  assert.deepEqual(meta?.slots?.map((slot) => slot.place), ["home", "title"]);
  assert.equal(meta?.pages[0].badge, "/views/badge");
});
