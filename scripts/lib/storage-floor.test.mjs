import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { assertStorageFloor } from "./registry-entry.mjs";

/*
 * Le verrou qui garde les serveurs 1.24 : un Vigie qui déclare SQLite exige
 * Tentacle 1.25.0 au moins. Lancé par `npm test`, donc par la publication.
 */

const manifest = JSON.parse(readFileSync(fileURLToPath(new URL("../../plugin.json", import.meta.url)), "utf8"));

test("le plugin.json publié lie storage.sqlite à un plancher 1.25.0", () => {
  assert.doesNotThrow(() => assertStorageFloor(manifest, manifest.minTentacleVersion));
});

test("une version SQLite sans plancher 1.25 est refusée", () => {
  assert.throws(() => assertStorageFloor({ storage: { sqlite: true } }, "0.9.0"), /il faut 1\.25\.0/);
  assert.throws(() => assertStorageFloor({ storage: { sqlite: true } }, undefined), /il faut 1\.25\.0/);
  assert.doesNotThrow(() => assertStorageFloor({ storage: { sqlite: true } }, "1.25.0"));
  assert.doesNotThrow(() => assertStorageFloor({}, "0.9.0"));
});

/*
 * Décision de Damien (30/11) : la refonte (vues du bureau GPUI) ne va qu'aux serveurs 1.50.0 et plus
 * récents. Les serveurs ≥ 1.25 lisent ce plancher (`versions[].minTentacleVersion`) ; les plus anciens
 * gardent `latestVersion`, que la publication ne pose jamais sur une version qui exige 1.25 ou plus.
 */
test("le plugin.json publié exige Tentacle 1.50.0 au moins", () => {
  assert.equal(manifest.minTentacleVersion, "1.50.0");
});
