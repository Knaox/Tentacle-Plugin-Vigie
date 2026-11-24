import { test } from "node:test";
import assert from "node:assert/strict";
import type { AdminUserRow, UsersOverview } from "../../../src/api/types";
import { VIEW_CONTRACT } from "../contract/viewContract";
import type { ViewDocument, ViewNode } from "../contract/viewContractNodes";
import { actResult } from "../act-route";
import { plainSpaces, readBack } from "../schema/testing";
import { translator } from "../text";
import { patchConfig, profilesPatch } from "./config-patch";
import { profileDocument, profilesNodes } from "./profiles-doc";
import { settingsNodes } from "./settings-doc";
import { userDocument, usersNodes } from "./users-doc";

const t = translator("fr");
const doc = (body: ViewNode[]): ViewDocument => ({ contract: VIEW_CONTRACT, open: null, title: "Vigie", subtitle: null, state: {}, refreshMs: null, toolbar: [], body });
const user = (over: Partial<AdminUserRow> = {}): AdminUserRow => ({
  jellyfinUserId: "j1", username: "Éloïse", blocked: false, dailyLimit: null, allowMovies: true, allowTv: true, allowAnime: false,
  jellyseerrUserId: 4, jellyseerrLastSync: null, createdAt: null, updatedAt: null, requestsToday: 1, requestsTotal: 9, activeRequests: 2,
  jellyfin: { isAdmin: false, isDisabled: false, imageTag: null, lastActivityDate: null }, link: "linked", seerr: { id: 4, name: "eloise", requestCount: 0 },
  ...over,
} as AdminUserRow);
const overview: UsersOverview = {
  users: [user(), user({ jellyfinUserId: "j2", username: "Tom", link: "unlinked", seerr: null, blocked: true })],
  sync: { last: null, running: false, autoEveryMinutes: 30, pending: 0, jellyfinError: null, seerrError: null },
  attention: { gone: [{ jellyfinUserId: "g", username: "Ancien", activeRequests: 1, seerr: { id: 9, name: "ancien", requestCount: 0 } }],
    orphanSeerr: [{ id: 12, name: "orphelin", email: "o@x", placeholder: true } as never], missingSeerr: [{ jellyfinUserId: "j2", username: "Tom" }] },
  defaults: { dailyLimit: 3 },
};

test("Réglages, Utilisateurs, Profils et leurs feuilles : servis puis relus = construits", () => {
  const config = { url: "http://seerr:5055", apiKey: "secret", enabled: true, userLimit: 3, navLabels: { fr: "Envies", en: "" },
    profiles: [{ id: "p1", name: "4K", targetMediaType: "all", isDefault: true, tags: [3] }] };
  const options = { radarr: [{ id: 1, name: "R", isDefault: true, profiles: [{ id: 7, name: "UHD" }], rootFolders: [{ id: 1, path: "/films" }], tags: [{ id: 3, label: "kids" }] }], sonarr: [] };
  for (const d of [
    doc(settingsNodes(config, { ok: true, version: "2.7", arr: { sonarr: "ok", radarr: "missing" }, jellyfin: "unreachable" }, true, t)),
    doc(usersNodes(overview, "all", "eloise", t)),
    doc(profilesNodes(config, options as never, t)),
    userDocument(user(), 3, t),
    profileDocument(config.profiles[0] as never, false, options as never, t),
  ]) assert.deepEqual(readBack(d), plainSpaces(d));
});

test("un secret ne redescend jamais ; la recherche des comptes ignore les accents", () => {
  const nodes = settingsNodes({ url: "u", apiKey: "k" }, null, false, t);
  assert.doesNotMatch(JSON.stringify(nodes), /"k"/);
  const table = usersNodes(overview, "all", "eloise", t).find((n) => n.kind === "table");
  assert.ok(table?.kind === "table" && table.rows.length === 1 && table.rows[0].cells[0].text === "Éloïse");
});

test("un réglage se fusionne ; une clé vide garde l'ancienne ; rien de connu : refusé", () => {
  const cur = { url: "a", apiKey: "k", enabled: false, autoApprove: true };
  assert.deepEqual(patchConfig(cur, { enabled: true }), { ...cur, enabled: true });
  assert.equal(patchConfig(cur, { apiKey: "  " }), null);
  assert.equal(patchConfig(cur, { evil: 1 }), null);
  assert.equal(patchConfig(cur, { userLimit: "5000" })?.userLimit, 999);
});

test("profils : par défaut, suppression, feuille (le serveur suit la qualité)", () => {
  const list = [{ id: "a", name: "A", isDefault: true }, { id: "b", name: "B", isDefault: false }];
  assert.deepEqual(profilesPatch(list, { defaultProfile: "b" })?.map((p) => p.isDefault), [false, true]);
  assert.deepEqual(profilesPatch(list, { deleteProfile: "a" })?.map((p) => p.id), ["b"]);
  const saved = profilesPatch(list, { profileId: "n", name: " Kids ", target: "movie", radarrQuality: "2:7", radarrFolder: "2:/films", tags: ["3", "x"] });
  assert.deepEqual(saved?.at(-1), { id: "n", isDefault: false, name: "Kids", targetMediaType: "movie", radarrServerId: 2, radarrProfileId: 7, radarrRootFolder: "/films",
    sonarrServerId: undefined, sonarrProfileId: undefined, sonarrRootFolder: undefined, tags: [3] });
});

test("les mots d'un geste d'administration, dans une liste fermée", () => {
  assert.equal(actResult("forgetUser", true, { name: "Ancien" }, t).message, "Ancien oublié");
  assert.equal(actResult("saveUser", false, {}, t).tone, "danger");
  assert.equal(actResult(null, true, {}, t).message, null);
});
