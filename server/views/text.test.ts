import { test } from "node:test";
import assert from "node:assert/strict";
import { hasText, platformKey, translator } from "./text";
import { viewLang, viewPlatform, viewTimeZone } from "./view-context";

test("les mots du bundle, dans les deux langues", () => {
  assert.equal(translator("fr")("stRequested"), "Demandé");
  assert.equal(translator("en")("seer:stRequested"), translator("en")("stRequested"));
  assert.ok(hasText("fr", "stRequested") && hasText("en", "stRequested"));
});

test("pluriel et interpolation à la manière d'i18next", () => {
  const t = translator("fr");
  assert.equal(t("resultCount", { count: 1 }), "1 résultat");
  assert.equal(t("resultCount", { count: 3 }), "3 résultats");
  assert.equal(t("requestForgotten", { title: "Dune" }), "« Dune » retirée de vos demandes");
});

test("une clé inconnue se rend telle quelle, sans exception", () => {
  assert.equal(translator("en")("nope.absent"), "nope.absent");
});

test("l'application ne dit jamais « téléchargement »", () => {
  const t = translator("fr");
  for (const platform of ["mobile", "tv"] as const) {
    assert.doesNotMatch(t(platformKey("stDownloading", platform)), /télécharg/i);
  }
  assert.match(t(platformKey("stDownloading", "web")), /télécharg/i);
});

test("le contexte retombe sur des valeurs sûres", () => {
  assert.equal(viewLang("en-US"), "en");
  assert.equal(viewLang("de", "fr"), "fr");
  assert.equal(viewLang(undefined, "en"), "en");
  assert.equal(viewPlatform("toaster"), "web");
  assert.equal(viewTimeZone("Europe/Paris"), "Europe/Paris");
  assert.equal(viewTimeZone("Mars/Olympus"), "UTC");
});
