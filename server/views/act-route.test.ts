import { test } from "node:test";
import assert from "node:assert/strict";
import Fastify from "fastify";
import type { VigieDb } from "../storage/vigie-db";
import { readActionResult } from "./contract/viewDocument";
import { registerActRoute } from "./act-route";
import { translator } from "./text";

/* La porte rejoue la route de Vigie visée (même identité, mêmes gardes) et rend
 * un `ViewActionResult` que le lecteur de l'app accepte. */
async function bench() {
  const app = Fastify();
  const seen: Array<{ method: string; url: string; body: unknown }> = [];
  await app.register(async (plugin) => {
    plugin.addHook("preHandler", async (request) => {
      (request as unknown as { user: unknown }).user = { userId: "u1", username: "léa", isAdmin: false };
      seen.push({ method: request.method, url: request.url, body: request.body });
    });
    plugin.delete("/requests/:id", async () => ({ ok: true }));
    plugin.post("/requests", async (_r, reply) => reply.status(429).send({ errorKey: "seer:errDailyLimit" }));
    plugin.put("/admin/users/:id", { preHandler: async (_r, reply) => { reply.status(403).send({}); } }, async () => ({}));
    registerActRoute(plugin, { query: async () => [{ value: "fr" }] } as unknown as VigieDb);
  }, { prefix: "/api/plugins/seer" });
  return { app, seen };
}

test("supprimer : la route rejouée, les saisons rendues en nombres, les mots du hub", async () => {
  const { app, seen } = await bench();
  const res = await app.inject({ method: "DELETE", url: "/api/plugins/seer/views/act/requests/abc", payload: { seasons: ["2", "1"], deleteFiles: true, vigieOp: "delete" } });
  const result = readActionResult(res.json(), res.statusCode < 300, { pluginId: "seer", imageHosts: [] });
  assert.equal(result.ok, true);
  assert.equal(result.message, "Suppression en cours...");
  const replayed = seen.find((s) => s.url === "/api/plugins/seer/requests/abc");
  assert.deepEqual(replayed?.body, { seasons: [2, 1], deleteFiles: true });
  await app.close();
});

test("un refus de la route est un échec dit, jamais un texte venu du client", async () => {
  const { app } = await bench();
  const res = await app.inject({ method: "POST", url: "/api/plugins/seer/views/act/requests", payload: { title: "Dune", vigieOp: "request" } });
  assert.equal(res.json().ok, false);
  assert.equal(res.json().message, translator("fr")("requestError"));
  const forged = await app.inject({ method: "POST", url: "/api/plugins/seer/views/act/requests", payload: { vigieOp: "<script>" } });
  assert.equal(forged.json().message, null);
  await app.close();
});

test("seules les routes de gestes connues passent ; une garde d'origine tient", async () => {
  const { app } = await bench();
  assert.equal((await app.inject({ method: "POST", url: "/api/plugins/seer/views/act/config" })).statusCode, 404);
  assert.equal((await app.inject({ method: "POST", url: "/api/plugins/seer/views/act/../config" })).statusCode, 404);
  const admin = await app.inject({ method: "PUT", url: "/api/plugins/seer/views/act/admin/users/j1", payload: { limitMode: "custom", limitValue: 5, vigieOp: "saveUser" } });
  assert.equal(admin.json().ok, false);
  await app.close();
});
