/* ------------------------------------------------------------------ */
/*  Vigie — L'administration, onglet « Réglages », dans le contrat      */
/* ------------------------------------------------------------------ */

/*
 * Portage de `SettingsTab` : le motif des Réglages de Tentacle (et d'iOS),
 * des LIGNES GROUPÉES (`section.look: "settings"`) — une icône, un intitulé,
 * ce qu'il vaut, le geste au bout. Trois groupes : la connexion (Jellyseerr,
 * Sonarr, Radarr, Jellyfin vu par Jellyseerr), Vigie dans Tentacle (activer,
 * nom de l'onglet), les demandes. Un interrupteur ou un compteur s'enregistre
 * de lui-même (`change` → `PATCH /views/admin/config`, sa seule valeur) ; la
 * connexion et le nom de l'onglet s'éditent dans leur feuille
 * (`settings-sheets.ts`).
 */

import type { ViewAction, ViewBadge, ViewField, ViewIcon } from "../contract/viewContract";
import type { ViewListItem, ViewNode } from "../contract/viewContractNodes";
import type { PluginConfig } from "../../plugin-config";
import { navLabelsOf } from "../../plugin-config";
import type { Translate } from "../text";
import { fitLine } from "../schema/build";

export interface AdminHealth {
  ok: boolean;
  version: string | null;
  arr: { sonarr?: string; radarr?: string } | null;
  jellyfin: string | null;
}

/** Le geste d'un champ de ligne : sa seule valeur part à la configuration, la vue se relit. */
const patch = (key: string): ViewAction => ({ id: `set-${key}`, label: key, icon: null, tone: "quiet", confirm: null, disabled: false,
  do: { kind: "call", method: "PATCH", path: "/views/admin/config", params: {}, body: {}, after: "refresh" } });

/** Ouvre une feuille d'édition (la ligne porte alors son chevron). */
const sheet = (id: string, label: string, path: string): ViewAction => ({ id, label, icon: null, tone: "quiet", confirm: null,
  disabled: false, do: { kind: "view", path, params: {}, as: "sheet" } });

const control = (over: Partial<ViewField> & Pick<ViewField, "key" | "kind" | "label" | "value">): ViewField => ({
  hint: null, placeholder: null, required: false, secretSet: false, options: [], min: null, max: null, step: null,
  debounceMs: null, change: patch(over.key), ...over,
});

const row = (id: string, icon: ViewIcon, title: string, subtitle: string | null,
  extra: Partial<ViewListItem> = {}): ViewListItem => ({
  id, title, subtitle: subtitle ? fitLine(subtitle, 200) : null, text: null, image: null, icon, badges: [], meta: [], logos: [],
  progress: null, subject: null, open: null, primary: null, actions: [], controls: [], detail: [], ...extra,
});

const group = (title: string, items: ViewListItem[], caption: string | null = null): ViewNode => ({
  kind: "section", icon: null, title, subtitle: caption, collapsed: null, actions: [], look: "settings",
  children: [{ kind: "list", thumb: "square", total: null, empty: null, more: null, select: null, items }],
});

/** La pastille d'un service vu par Jellyseerr (`arrChip`) : à point quand l'état est connu. */
function probe(state: string | null | undefined, t: Translate): ViewBadge {
  if (!state) return { label: t("admArrUnknown"), tone: "neutral" };
  const ok = state === "ok";
  return { label: t(`admArrShort_${ok ? "ok" : state === "missing" ? "missing" : "unreachable"}`), tone: ok ? "success" : state === "missing" ? "neutral" : "danger" };
}

function hostOf(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}

export function settingsNodes(config: PluginConfig, health: AdminHealth | null, specialSeasons: boolean, t: Translate): ViewNode[] {
  const labels = navLabelsOf(config) as { fr?: string; en?: string };
  const configured = Boolean(config.url && config.apiKey);
  const jellyseerr: ViewBadge = !configured ? { label: t("statusNotConfigured"), tone: "neutral" }
    : health?.ok ? { label: health.version ? t("admVersion", { version: health.version }) : t("statusConnected"), tone: "success" }
      : { label: t("statusError"), tone: "danger" };
  const arr = health?.ok ? health.arr : null;
  const toggle = (key: string, icon: ViewIcon, title: string, hint: string) =>
    row(key, icon, title, hint, { controls: [control({ key, kind: "toggle", label: title, value: config[key] === true })] });
  return [
    group(t("admGroupConnection"), [
      row("jellyseerr", "link", "Jellyseerr", configured ? hostOf(String(config.url)) : t("admConnectionNotSet"),
        { badges: [jellyseerr], open: sheet("connection", t("admConnectionTitle"), "/views/admin/connection") }),
      row("sonarr", "tv", "Sonarr", t("admSonarrRole"), { badges: [probe(arr?.sonarr, t)] }),
      row("radarr", "film", "Radarr", t("admRadarrRole"), { badges: [probe(arr?.radarr, t)] }),
      row("jellyfin", "users", t("admJellyfinFromSeerr"), t("admJellyfinRole"), { badges: [probe(health?.ok ? health.jellyfin : null, t)] }),
    ], t("admArrHint")),
    ...(health?.ok && health.jellyfin === "unreachable"
      ? [{ kind: "notice" as const, tone: "warning" as const, title: null, text: t("admJellyfinBroken"), actions: [] }] : []),
    group(t("admDisplayTitle"), [
      toggle("enabled", "eye", t("toggleEnabled"), t("toggleEnabledDesc")),
      row("navLabel", "compass", t("admNavLabel"), t("admNavLabelSummary", { fr: labels.fr || "Vigie", en: labels.en || "Vigie" }),
        { open: sheet("label", t("admNavLabel"), "/views/admin/label") }),
    ]),
    group(t("admRequestsTitle"), [
      toggle("autoApprove", "check", t("toggleAutoApprove"), t("toggleAutoApproveDesc")),
      toggle("allowMaskedRequests", "eye-off", t("toggleMaskedRequests"), t("toggleMaskedRequestsDesc")),
      toggle("deleteWholeSeries", "trash", t("toggleWholeSeries"), t("toggleWholeSeriesDesc")),
      row("specialSeasons", "tv", t("admSpecialSeasons"), t("admSpecialSeasonsDesc"),
        { badges: [{ label: t(specialSeasons ? "admSpecialSeasonsOn" : "admSpecialSeasonsOff"), tone: specialSeasons ? "success" : "neutral" }] }),
      row("userLimit", "clock", t("admDefaultLimit"), t("admDefaultLimitHint"), {
        controls: [control({ key: "userLimit", kind: "number", label: t("admDefaultLimit"), value: Number(config.userLimit ?? 0),
          min: 0, max: 999, step: 1 })],
      }),
    ]),
  ];
}
