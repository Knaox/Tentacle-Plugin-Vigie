import { test } from "node:test";
import assert from "node:assert/strict";
import { translator } from "../text";
import type { ViewContext } from "../view-context";
import { arrivalHint, journeyOf, revealOf } from "./journey";

const t = translator("fr");
const ctx: ViewContext = { lang: "fr", platform: "desktop", screen: "wide", timeZone: "Europe/Paris", now: new Date("2026-12-24T19:00:00Z"),
  user: { userId: "u", username: "léa", isAdmin: false } };
const states = (state: Parameters<typeof journeyOf>[0]) => journeyOf(state, null, ctx, t)?.steps.map((s) => s.state).join(" ");

test("chaque état a sa place dans le parcours", () => {
  assert.equal(states("requested"), "current todo todo todo");
  assert.equal(states("downloading"), "done current todo todo");
  assert.equal(states("stalled"), "done error todo todo");
  assert.equal(states("importing"), "done done current todo");
  assert.equal(states("available"), "done done done done");
  assert.equal(journeyOf(null, 60, ctx, t), null);
});

test("l'heure d'arrivée, dans le fuseau du client, et le lendemain dit comme tel", () => {
  assert.equal(journeyOf("downloading", 6000, ctx, t)?.hint, "Arrive vers 21:40");
  assert.equal(arrivalHint(4 * 3600, ctx, t), "Arrive demain vers 0:00");
  assert.equal(arrivalHint(null, ctx, t), null);
  // Une demande qui attend n'a pas d'heure.
  assert.equal(journeyOf("requested", 6000, ctx, t)?.hint, null);
});

test("jamais « téléchargement » dans un parcours : le mobile le montre aussi", () => {
  for (const lang of ["fr", "en"] as const) {
    assert.doesNotMatch(JSON.stringify(journeyOf("downloading", 60, { ...ctx, lang }, translator(lang))), /t[ée]l[ée]charg|download/i);
  }
});

test("l'affiche reprend ses couleurs avec ce qui est arrivé", () => {
  assert.equal(revealOf("requested", 40), 0);
  assert.equal(revealOf("downloading", 40), 0.4);
  assert.equal(revealOf("importing", null), 1);
  // Deux saisons demandées, une entière et une entamée : trois quarts.
  assert.equal(revealOf("partial", null, { missing: [], partial: [2] }, [1, 2]), 0.75);
  assert.equal(revealOf("partial", null, { missing: [2, 9], partial: [] }, [1, 2]), 0.5);
  assert.equal(revealOf("partial", null), null);
});
