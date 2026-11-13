/* ------------------------------------------------------------------ */
/*  Vigie — Enregistrer UN réglage depuis une vue (administrateur)      */
/* ------------------------------------------------------------------ */

/*
 * `PUT /config` attend l'objet COMPLET (le bundle fusionnait lui-même) ; une
 * vue déclarative n'envoie que le champ qui change. `PATCH /views/admin/config`
 * fusionne sur la configuration en place, pour une liste FERMÉE de clés, puis
 * enregistre par la même porte (`writePluginConfig` : normalisation, nom de
 * l'onglet réécrit). Une clé d'API vide garde celle d'avant : un secret ne
 * redescend jamais au client, il ne peut donc pas le renvoyer.
 */

import type { SeerProfile } from "../../../src/api/types";
import { TARGETS, upsertProfile, withDefault } from "../../../src/components/admin/profiles/profileSummary";
import type { PluginConfig } from "../../plugin-config";

/** « idServeur:valeur » (sélecteurs de la feuille d'un profil) → les deux, ou rien. */
function pair(value: unknown): [number, string] | null {
  if (typeof value !== "string" || !value.includes(":")) return null;
  const at = value.indexOf(":");
  const server = Number(value.slice(0, at));
  return Number.isInteger(server) ? [server, value.slice(at + 1)] : null;
}

/** Les profils après un geste : par défaut, suppression, ou le profil de la feuille. */
export function profilesPatch(profiles: readonly SeerProfile[], body: Record<string, unknown>): SeerProfile[] | null {
  if (typeof body.defaultProfile === "string") return withDefault(profiles, body.defaultProfile);
  if (typeof body.deleteProfile === "string") return profiles.filter((p) => p.id !== body.deleteProfile);
  if (typeof body.profileId !== "string" || typeof body.name !== "string" || !body.name.trim()) return null;
  const before = profiles.find((p) => p.id === body.profileId);
  const target = TARGETS.find((x) => x === body.target) ?? "all";
  const profile: SeerProfile = { ...(before ?? { id: body.profileId, isDefault: false }), id: body.profileId, name: body.name.trim().slice(0, 40), targetMediaType: target };
  for (const kind of ["radarr", "sonarr"] as const) {
    const quality = pair(body[`${kind}Quality`]);
    const folder = pair(body[`${kind}Folder`]);
    const server = quality?.[0] ?? folder?.[0];
    profile[`${kind}ServerId`] = server;
    profile[`${kind}ProfileId`] = quality ? Number(quality[1]) : undefined;
    profile[`${kind}RootFolder`] = folder && (!quality || folder[0] === quality[0]) ? folder[1] : undefined;
  }
  const tags = Array.isArray(body.tags) ? body.tags.map(Number).filter((n) => Number.isInteger(n) && n >= 1) : [];
  profile.tags = tags.length > 0 ? tags : undefined;
  return upsertProfile(profiles, profile);
}

const FLAGS = ["enabled", "autoApprove", "allowMaskedRequests", "deleteWholeSeries"] as const;

const asFlag = (v: unknown) => v === true || v === "1" || v === "true";

/** La configuration fusionnée ; `null` : rien de connu dans le corps. */
export function patchConfig(current: PluginConfig, body: Record<string, unknown>): PluginConfig | null {
  const next: PluginConfig = { ...current };
  let touched = false;
  for (const key of FLAGS) {
    if (key in body) { next[key] = asFlag(body[key]); touched = true; }
  }
  if ("userLimit" in body) {
    const n = Math.floor(Number(body.userLimit));
    next.userLimit = Number.isFinite(n) && n > 0 ? Math.min(n, 999) : 0;
    touched = true;
  }
  const labels = (current.navLabels ?? {}) as { fr?: string; en?: string };
  if ("navLabelFr" in body || "navLabelEn" in body) {
    next.navLabels = {
      fr: typeof body.navLabelFr === "string" ? body.navLabelFr.slice(0, 24) : labels.fr ?? "",
      en: typeof body.navLabelEn === "string" ? body.navLabelEn.slice(0, 24) : labels.en ?? "",
    };
    touched = true;
  }
  const profiles = profilesPatch((current.profiles as SeerProfile[] | undefined) ?? [], body);
  if (profiles) { next.profiles = profiles; touched = true; }
  if (typeof body.url === "string") { next.url = body.url.trim(); touched = true; }
  if (typeof body.apiKey === "string" && body.apiKey.trim() !== "") { next.apiKey = body.apiKey.trim(); touched = true; }
  return touched ? next : null;
}
