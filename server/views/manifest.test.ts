import { test } from "node:test";
import assert from "node:assert/strict";
import raw from "../../plugin.json";
import { readPluginViewsMeta } from "./contract/viewDocument";

/* Le bloc `views` du manifeste, lu comme Tentacle le lit : un client qui sait
 * dessiner les vues ouvre `/views/hub` au lieu de charger le bundle ; un client
 * livré garde `entry` (le bundle) — les deux coexistent. */
const manifest = raw as unknown as { entry: string; navItems: Array<{ path: string }>; views: unknown };

test("le manifeste déclare ses vues, et garde le bundle pour les clients livrés", () => {
  const meta = readPluginViewsMeta(manifest.views, manifest.navItems.map((n) => n.path));
  assert.ok(meta);
  assert.deepEqual(meta.pages.map((p) => p.view), manifest.views && (manifest.views as { pages: Array<{ view: string }> }).pages.map((p) => p.view));
  assert.deepEqual(meta.imageHosts, ["image.tmdb.org", "artworks.thetvdb.com"]);
  assert.equal(meta.generation, "/sync/state");
  assert.match(manifest.entry, /plugin-seer\.iife\.js$/);
});
