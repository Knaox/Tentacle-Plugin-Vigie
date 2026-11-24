/* ------------------------------------------------------------------ */
/*  Vigie — L'administration, onglet « Profils », dans le contrat       */
/* ------------------------------------------------------------------ */

/*
 * Portage de `ProfilesTab` et `ProfileSheet` (`profileSummary.ts` partagé) :
 * chaque profil, sa cible, Radarr et Sonarr (« serveur · qualité · dossier »),
 * ses tags ; « Par défaut », « Supprimer » (confirmé), « Modifier » et
 * « Ajouter » dans une feuille, où qualités et dossiers de tous les serveurs
 * se choisissent dans un même sélecteur (le serveur suit la qualité).
 */

import type { ArrServerInfo, SeerProfile } from "../../../src/api/types";
import { arrChoice, tagLabels, TARGETS, usesRadarr, usesSonarr } from "../../../src/components/admin/profiles/profileSummary";
import { VIEW_CONTRACT, type ViewAction, type ViewField, type ViewOption } from "../contract/viewContract";
import type { ViewDocument, ViewNode } from "../contract/viewContractNodes";
import type { PluginConfig } from "../../plugin-config";
import type { Translate } from "../text";

export interface ArrOptions { radarr: ArrServerInfo[]; sonarr: ArrServerInfo[] }

const patch = (id: string, label: string, body: Record<string, string>, tone: ViewAction["tone"] = "quiet", confirm: ViewAction["confirm"] = null): ViewAction =>
  ({ id, label, icon: null, tone, confirm, disabled: false, do: { kind: "call", method: "PATCH", path: "/views/admin/config", params: {}, body, after: "refresh" } });
const sheet = (id: string, label: string, params: Record<string, string>, tone: ViewAction["tone"] = "quiet"): ViewAction =>
  ({ id, label, icon: null, tone, confirm: null, disabled: false, do: { kind: "view", path: "/views/admin/profile", params, as: "sheet" } });
const TARGET_KEY: Record<string, string> = { all: "admTargetAll", movie: "admTargetMovie", tv: "admTargetTv", anime: "admTargetAnime" };

export function profilesNodes(config: PluginConfig, options: ArrOptions | null, t: Translate): ViewNode[] {
  const profiles = (config.profiles as SeerProfile[] | undefined) ?? [];
  const radarr = options?.radarr ?? [];
  const sonarr = options?.sonarr ?? [];
  const line = (name: string, servers: ArrServerInfo[], serverId?: number, profileId?: number, folder?: string) => {
    const c = arrChoice(servers, serverId, profileId, folder);
    return `${name} · ${[c.server?.name ?? t("admProfileNoServer"), c.quality ?? t("admProfileQualityDefault"), c.folder ?? t("admProfileFolderDefault")].join(" · ")}`;
  };
  return [
    ...(options ? [] : [{ kind: "notice" as const, tone: "warning" as const, title: null, text: t("admProfileOptionsError"), actions: [] }]),
    { kind: "section", icon: null, title: t("profilesTitle"), subtitle: t("admProfilesDesc"), collapsed: null,
      actions: [sheet("add", t("profileAdd"), { id: "new" }, "primary")], children: [{
        kind: "list", thumb: "square", total: profiles.length, more: null, select: null,
        empty: { icon: null, title: t("admProfilesEmptyTitle"), text: t("profilesEmpty"), action: null },
        items: profiles.map((p) => ({
          id: `profile-${p.id}`.slice(0, 80), title: p.name || t("admProfileUnnamed"), subtitle: t(TARGET_KEY[p.targetMediaType ?? "all"]), text: null, image: null, icon: "settings" as const,
          badges: p.isDefault ? [{ label: t("profileDefault"), tone: "info" as const }] : [],
          meta: [
            ...(usesRadarr(p.targetMediaType) ? [line("Radarr", radarr, p.radarrServerId, p.radarrProfileId, p.radarrRootFolder)] : []),
            ...(usesSonarr(p.targetMediaType) ? [line("Sonarr", sonarr, p.sonarrServerId, p.sonarrProfileId, p.sonarrRootFolder)] : []),
            ...(p.tags?.length ? [tagLabels([...radarr, ...sonarr], p.tags).join(", ")] : []),
          ],
          logos: [], progress: null, subject: null, controls: [], detail: [],
          open: sheet("edit", t("admProfileEdit"), { id: p.id }),
          primary: null,
          actions: [
            ...(p.isDefault ? [] : [patch("default", t("admProfileMakeDefault"), { defaultProfile: p.id })]),
            patch("delete", t("delete"), { deleteProfile: p.id }, "danger", { title: t("admProfileDeleteTitle"), text: t("admProfileDeleteBody"), confirm: t("delete"), fields: [] }),
          ],
        })),
      }] },
  ];
}

const opt = (value: string, label: string): ViewOption => ({ value, label, hint: null, image: null, disabled: false });
const select = (key: string, label: string, value: string, options: ViewOption[]): ViewField => ({
  key, kind: "select", label, value, options, hint: null, placeholder: null, required: false, secretSet: false, min: null, max: null, step: null, debounceMs: null, change: null,
});

/** La feuille d'un profil ; `serverOverride` : le serveur choisi dans la feuille (relecture). */
export function profileDocument(p: SeerProfile, isNew: boolean, options: ArrOptions | null, t: Translate): ViewDocument {
  /* Un formulaire ne se relit pas quand un choix change : qualités et dossiers
   * de TOUS les serveurs dans le même sélecteur (« Serveur · 4K »), valeur
   * « idServeur:valeur » — la qualité choisie dit aussi le serveur. */
  const arr = (kind: "radarr" | "sonarr", servers: ArrServerInfo[]): ViewField[] => {
    const serverId = kind === "radarr" ? p.radarrServerId : p.sonarrServerId;
    const sid = serverId ?? arrChoice(servers).server?.id;
    const quality = kind === "radarr" ? p.radarrProfileId : p.sonarrProfileId;
    const folder = (kind === "radarr" ? p.radarrRootFolder : p.sonarrRootFolder) ?? "";
    const prefix = (s: ArrServerInfo) => (servers.length > 1 ? `${s.name} · ` : "");
    const title = t(kind === "radarr" ? "admProfileRadarr" : "admProfileSonarr");
    return [
      select(`${kind}Quality`, `${title} · ${t("admProfileQuality")}`, quality != null && sid != null ? `${sid}:${quality}` : "",
        [opt("", t("admProfileQualityDefault")), ...servers.flatMap((s) => s.profiles.map((q) => opt(`${s.id}:${q.id}`, `${prefix(s)}${q.name}`)))].slice(0, 50)),
      select(`${kind}Folder`, `${title} · ${t("admProfileFolder")}`, folder && sid != null ? `${sid}:${folder}` : "",
        [opt("", t("admProfileFolderDefault")), ...servers.flatMap((s) => s.rootFolders.map((f) => opt(`${s.id}:${f.path}`, `${prefix(s)}${f.path}`)))].slice(0, 50)),
    ];
  };
  const tags = [...new Map([...(options?.radarr ?? []), ...(options?.sonarr ?? [])].flatMap((s) => s.tags ?? []).map((tag) => [tag.id, tag])).values()];
  const fields: ViewField[] = [
    { ...select("name", t("admProfileName"), "", []), kind: "text", value: p.name, hint: t("admProfileNameHint"), placeholder: t("profileNamePlaceholder"), required: true },
    select("target", t("profileTarget"), p.targetMediaType ?? "all", TARGETS.map((target) => opt(target, t(TARGET_KEY[target])))),
    ...(usesRadarr(p.targetMediaType) ? arr("radarr", options?.radarr ?? []) : []),
    ...(usesSonarr(p.targetMediaType) ? arr("sonarr", options?.sonarr ?? []) : []),
    { ...select("tags", t("profileTags"), "", tags.slice(0, 50).map((tag) => opt(String(tag.id), tag.label))), kind: "multiselect",
      hint: t("profileTagsHint"), value: (p.tags ?? []).map(String) },
  ];
  return { contract: VIEW_CONTRACT, open: null, title: isNew ? t("admProfileNew") : t("admProfileEditTitle"), subtitle: p.name || null,
    state: { id: isNew ? "new" : p.id }, refreshMs: null, toolbar: [],
    body: [{ kind: "form", id: "profile", fields, secondary: [], submit: patch("save", t("save"), { profileId: p.id }, "primary") }] };
}
