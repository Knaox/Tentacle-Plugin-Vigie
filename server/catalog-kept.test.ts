import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { bound, isStale, peek, put } from "./cache";
import { keptKey, keptPage, lifeOf, NotAPage } from "./catalog-kept";

test("la fiche se relit chaque minute, une rangée se sert encore douze heures après", () => {
  const detail = lifeOf("api/v1/movie/603", {});
  assert.equal(detail.freshMs, 60_000);
  assert.ok(lifeOf("api/v1/movie/603/similar", {}).freshMs > detail.freshMs);
  assert.ok(lifeOf("api/v1/tv/1399/season/2", {}).freshMs > detail.freshMs);
  const first = lifeOf("api/v1/discover/movies", { page: "1" });
  const third = lifeOf("api/v1/discover/movies", { page: "3" });
  assert.ok(first.staleMs > third.staleMs, "les pages suivantes ne restent pas");
});

test("la clé ignore l'ordre et ce qui est à nous, pas la langue", () => {
  const key = keptKey("api/v1/discover/tv", { page: "1", sortBy: "x", _lang: "fr", _keep: "1", _fresh: "1" });
  assert.equal(key, keptKey("api/v1/discover/tv", { _lang: "fr", sortBy: "x", page: "1" }));
  assert.notEqual(key, keptKey("api/v1/discover/tv", { _lang: "en", sortBy: "x", page: "1" }));
});

/** Un Jellyseerr qui compte ses visites. */
async function seerr(answer: (path: string) => { status: number; body: unknown }) {
  const seen: string[] = [];
  const server = createServer((req, res) => {
    seen.push(req.url ?? "");
    const { status, body } = answer(req.url ?? "");
    setTimeout(() => { res.writeHead(status, { "content-type": "application/json" }); res.end(JSON.stringify(body)); }, 20);
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  return { url, seen, close: () => new Promise((ok) => server.close(ok)) };
}

test("deux vues qui demandent la même fiche n'en font qu'une chez Jellyseerr ; `_fresh` la relit", async () => {
  const { url, seen, close } = await seerr(() => ({ status: 200, body: { id: 1, title: "Dune" } }));
  const ask = (query = {}) => keptPage(url, "cle", "api/v1/movie/438631", { _lang: "fr", _keep: "1", ...query });
  const [a, b] = await Promise.all([ask(), ask()]);
  assert.deepEqual([a.data.title, b.data.title, a.stale], ["Dune", "Dune", false]);
  await ask();
  assert.equal(seen.length, 1);
  assert.ok(!seen[0].includes("_keep"), "Jellyseerr ne voit pas nos paramètres");
  await ask({ _fresh: "1" });
  assert.equal(seen.length, 2);
  await close();
});

test("une page périmée se rend tout de suite et le dit", async () => {
  const { url, close } = await seerr(() => ({ status: 200, body: { id: 2, title: "neuve" } }));
  const query = { _lang: "fr", _keep: "1" };
  put(keptKey("api/v1/movie/2", query), { title: "d'avant" }, -1, 60_000);
  const served = await keptPage(url, "cle", "api/v1/movie/2", query);
  assert.deepEqual([served.data.title, served.stale], ["d'avant", true]);
  await new Promise((r) => setTimeout(r, 80));
  assert.equal((await keptPage(url, "cle", "api/v1/movie/2", query)).data.title, "neuve");
  await close();
});

test("un refus garde son code et ne se garde pas", async () => {
  const { url, seen, close } = await seerr(() => ({ status: 404, body: { message: "inconnu" } }));
  const ask = () => keptPage(url, "cle", "api/v1/movie/404", { _keep: "1" });
  await assert.rejects(ask(), (e) => e instanceof NotAPage && e.status === 404);
  await assert.rejects(ask(), NotAPage);
  assert.equal(seen.length, 2);
  await close();
});

test("un préfixe est borné : les plus anciennes pages partent", () => {
  for (let i = 0; i < 12; i++) put(`essai:borne:${i}`, i, 60_000);
  bound("essai:borne", 10);
  assert.equal(peek("essai:borne:0"), undefined);
  assert.equal(peek("essai:borne:11"), 11);
  assert.equal(isStale("essai:borne:11"), false);
});
