import { test } from "node:test";
import assert from "node:assert/strict";
import Fastify, { type FastifyInstance } from "fastify";
import type { VigieDb } from "../storage/vigie-db";
import { STALE_HEADER } from "../stale-header";
import { registerViewRoutes } from "./routes-views";

/* Les vues n'attendent que l'essentiel : chaque route de Vigie répond ici en un temps choisi, et l'on regarde combien
 * de temps la vue met, ce qu'elle montre, et quand elle demande à être relue. */

const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
const card = (id: number, mediaType = "movie") => ({ id, mediaType, title: `Titre ${id}`, name: `Titre ${id}`, releaseDate: "2020-01-01", firstAirDate: "2020-01-01", posterPath: "/a.jpg", backdropPath: "/b.jpg", voteAverage: 7 });

interface Slow { [route: string]: number }

async function bench(slow: Slow, stale = false): Promise<{ app: FastifyInstance; seen: string[] }> {
  const app = Fastify();
  const seen: string[] = [];
  await app.register(async (plugin) => {
    plugin.addHook("preHandler", async (request) => {
      (request as unknown as { user: unknown }).user = { userId: "u1", username: "léa", isAdmin: false };
      const path = request.url.replace("/api/plugins/seer", "");
      if (!path.startsWith("/views/")) seen.push(path);
      const rule = Object.entries(slow).find(([route]) => path.includes(route));
      if (rule) await wait(rule[1]);
    });
    plugin.get("/requests", async () => ({ results: [], total: 0, page: 1, pages: 1, stats: { byStatus: {} } }));
    plugin.get("/requests/progress", async () => ({ updatedAt: "2026-12-25T10:00:00Z", items: [] }));
    plugin.get("/requests/lookup", async () => ({ seasons: [] }));
    plugin.get("/series/gaps", async () => ({ items: {} }));
    plugin.get("/marks", async () => ({ items: [] }));
    plugin.get("/episodes/states", async () => ({ tracked: false, states: {}, percents: {}, dates: {}, seasons: [] }));
    plugin.get("/calendar/personal", async () => ({ from: "", to: "", items: [], partial: false }));
    plugin.get("/calendar/global", async (request) => {
      const { from } = request.query as { from: string };
      const item = { id: "g1", mediaType: "movie", tmdbId: 31, title: "La sortie", date: from, kind: "digital", posterPath: "/c.jpg", popularity: 9 };
      return { from, to: from, items: [item], partial: false };
    });
    plugin.get("/calendar/providers", async () => ({ results: [] }));
    plugin.get("/calendar/airtimes", async () => ({ times: {} }));
    plugin.get("/profiles", async () => ({ profiles: [] }));
    plugin.get("/config", async () => ({}));
    plugin.post("/availability", async () => ({ results: [], pending: 0 }));
    plugin.get("/seerr/*", async (request, reply) => {
      const path = (request.params as Record<string, string>)["*"];
      if (stale) reply.header(STALE_HEADER, "1");
      if (path.endsWith("/similar")) return { results: [card(11), card(12)] };
      if (path.includes("/collection/")) return { parts: [card(21), card(22)] };
      if (path.includes("/season/")) return { name: "Saison", episodes: [{ episodeNumber: 1, name: "Un", airDate: "2020-01-01" }] };
      if (path.includes("/tv/")) return { ...card(5, "tv"), seasons: [{ seasonNumber: 1, episodeCount: 1, name: "Saison 1", airDate: "2020-01-01" }] };
      if (path.includes("/movie/")) return { ...card(5), collection: { id: 9, name: "La saga" } };
      return { results: [card(1), card(2)], totalResults: 2, totalPages: 1 };
    });
    registerViewRoutes(plugin, { query: async () => [] } as unknown as VigieDb);
  }, { prefix: "/api/plugins/seer" });
  await app.ready();
  return { app, seen };
}

async function view(app: FastifyInstance, url: string) {
  const started = performance.now();
  const res = await app.inject({ url: `/api/plugins/seer/views/${url}` });
  const took = performance.now() - started;
  assert.equal(res.statusCode, 200);
  return { took, doc: res.json(), text: res.body };
}

test("« Découvrir » part avec ses rangées, sans attendre un calendrier ni une bibliothèque qui traînent", async () => {
  const { app } = await bench({ "/calendar/personal": 900, "/marks": 900, "/series/gaps": 900, "/requests/progress": 900 });
  const { took, doc, text } = await view(app, "hub?lang=fr&client=desktop");
  assert.ok(took < 600, `la vue a mis ${Math.round(took)} ms`);
  assert.ok(text.includes("Titre 1"));
  assert.equal(doc.refreshMs, 2_000, "ce qui manque vient bientôt");
  await app.close();
});

/** Les rangées d'une page, dans leur ordre. */
const rows = (doc: { body: { kind: string; title?: string }[] }) => doc.body.filter((n) => n.kind === "section").map((n) => n.title);

test("une rangée du catalogue en retard s'attend : elle ne poussera pas les suivantes", async () => {
  // Un autre fuseau, donc une autre vue : ses relectures se comptent à part.
  const { app } = await bench({ "keywords=": 500 });
  const first = await view(app, "hub?lang=fr&client=desktop&tz=Europe/Rome");
  assert.ok(first.took >= 490);
  assert.deepEqual(rows(first.doc), rows((await view(app, "hub?lang=fr&client=desktop&tz=Europe/Rome")).doc));
  await app.close();
});

test("la semaine venue après coup se pose au pied : aucune rangée ne bouge", async () => {
  const slow: Slow = { "/calendar/personal": 700 };
  const { app } = await bench(slow);
  const before = rows((await view(app, "hub?lang=fr&client=desktop&tz=Europe/Madrid")).doc);
  delete slow["/calendar/personal"];
  const after = rows((await view(app, "hub?lang=fr&client=desktop&tz=Europe/Madrid")).doc);
  assert.equal(after.length, before.length + 1);
  assert.deepEqual(after.slice(0, before.length), before);
  // Qui n'a rien vu avant elle la trouve à son rang.
  const fresh = rows((await view(app, "hub?lang=fr&client=desktop&tz=Europe/Lisbon")).doc);
  assert.notDeepEqual(fresh, after);
  assert.deepEqual([...fresh].sort(), [...after].sort());
  await app.close();
});

test("un service en panne ne retient pas la page", async () => {
  const { app } = await bench({ "keywords=": 6_000 });
  const { took, doc, text } = await view(app, "hub?lang=fr&client=desktop&tz=Europe/Paris");
  assert.ok(took < 2_300, `la vue a mis ${Math.round(took)} ms`);
  assert.ok(text.includes("Titre 1"));
  assert.equal(doc.refreshMs, 2_000);
  await app.close();
});

test("tout est là : la vue garde son rythme", async () => {
  const { app } = await bench({});
  assert.equal((await view(app, "hub?lang=fr&client=desktop")).doc.refreshMs, 60_000);
  assert.equal((await view(app, "title?title=movie:5&lang=fr&client=desktop")).doc.refreshMs, 30_000);
  await app.close();
});

test("une page d'avant se montre, et la vue se relit bientôt", async () => {
  const { app } = await bench({}, true);
  assert.equal((await view(app, "hub?lang=fr&client=desktop")).doc.refreshMs, 2_000);
  await app.close();
});

test("la fiche n'attend ni sa saga ni ses semblables ; après un geste, elle attend tout", async () => {
  const { app } = await bench({ "/similar": 700, "/collection/": 700 });
  const { took, doc, text } = await view(app, "title?title=movie:5&lang=fr&client=desktop");
  assert.ok(took < 500, `la fiche a mis ${Math.round(took)} ms`);
  assert.ok(!text.includes("La saga"));
  assert.equal(doc.refreshMs, 2_000);
  const after = await view(app, "title?title=movie:5&lang=fr&client=desktop&fresh=1");
  assert.ok(after.took >= 690);
  assert.equal(after.doc.refreshMs, 30_000);
  await app.close();
});

test("la saison ouverte part avec la fiche, pas après elle", async () => {
  const { app, seen } = await bench({ "/tv/5": 200 });
  const { took, text } = await view(app, "title?title=tv:5&lang=fr&client=desktop");
  assert.ok(text.includes("1. Un"));
  assert.ok(seen.findIndex((p) => p.includes("/season/1")) < 8, "demandée dès le départ");
  assert.ok(took < 900, `la fiche a mis ${Math.round(took)} ms`);
  await app.close();
});

test("des marques en retard ne disent pas « pas aimé » : elles viennent à la relecture", async () => {
  const slow: Slow = { "/marks": 700 };
  const { app } = await bench(slow);
  const toggles = async () => {
    const { doc } = await view(app, "title?title=movie:5&lang=fr&client=desktop&format=model");
    return (doc.model.header.actions as { id: string; pressed?: boolean }[]).filter((a) => a.id === "watchlist" || a.id === "like").map((a) => a.pressed);
  };
  assert.deepEqual(await toggles(), [undefined, undefined]);
  delete slow["/marks"];
  assert.deepEqual(await toggles(), [false, false]);
  await app.close();
});
