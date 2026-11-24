/* ------------------------------------------------------------------ */
/*  Vigie — L'administration, onglet « Réglages », dans le contrat      */
/* ------------------------------------------------------------------ */

/*
 * Portage de `SettingsTab`, `AdminHeader` et `ConnectionSheet` : la santé de
 * Jellyseerr (version), de Sonarr, Radarr et de Jellyfin vus par lui ; la
 * connexion (adresse, clé — jamais redescendue, `secretSet` dit seulement
 * qu'il y en a une), « Tester » ; l'affichage (activé, nom de l'onglet) ; les
 * demandes (auto-approbation, titres masqués, série entière, limite du jour,
 * épisodes spéciaux décidés par Jellyseerr). Chaque bloc s'enregistre par
 * `PATCH /views/admin/config` (fusion, liste fermée de clés).
 */

import type { ViewAction, ViewField } from "../contract/viewContract";
import type { ViewNode } from "../contract/viewContractNodes";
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

const save = (id: string, label: string): ViewAction => ({ id, label, icon: null, tone: "quiet", confirm: null, disabled: false,
  do: { kind: "call", method: "PATCH", path: "/views/admin/config", params: {}, body: {}, after: "refresh" } });

const field = (over: Partial<ViewField> & Pick<ViewField, "key" | "kind" | "label" | "value">): ViewField => ({
  hint: null, placeholder: null, required: false, secretSet: false, options: [], min: null, max: null, step: null,
  debounceMs: null, change: null, ...over,
  // Une aide de champ tient en 200 caractères (contrat) : coupée à la dernière phrase entière.
  ...(over.hint ? { hint: fitLine(over.hint, 200) } : {}),
});

const state = (s: string | undefined, t: Translate) => ({
  label: s ? t(`admArrShort_${s === "ok" ? "ok" : s === "missing" ? "missing" : "unreachable"}`) : t("admArrUnknown"),
  tone: s === "ok" ? "success" as const : s ? "danger" as const : "neutral" as const,
});

export function settingsNodes(config: PluginConfig, health: AdminHealth | null, specialSeasons: boolean, t: Translate): ViewNode[] {
  const labels = navLabelsOf(config) as { fr?: string; en?: string };
  // Dans un formulaire, un interrupteur part avec l'envoi du formulaire (le contrat ne garde `change` qu'aux lignes).
  const toggle = (key: string, label: string, hint: string): ViewField =>
    field({ key, kind: "toggle", label, hint, value: config[key] === true });
  const configured = Boolean(config.url && config.apiKey);
  const nodes: ViewNode[] = [
    { kind: "section", icon: null, title: t("admGroupConnection"), subtitle: t("admArrHint"), collapsed: null, actions: [], children: [
      { kind: "facts", rows: [
        { label: "Jellyseerr", value: !configured ? t("admConnectionNotSet") : health?.ok ? t("admVersion", { version: health.version ?? "" }) : t("statusError"),
          tone: !configured ? "neutral" : health?.ok ? "success" : "danger" },
        { label: `Sonarr · ${t("admSonarrRole")}`.slice(0, 60), value: state(health?.arr?.sonarr, t).label, tone: state(health?.arr?.sonarr, t).tone },
        { label: `Radarr · ${t("admRadarrRole")}`.slice(0, 60), value: state(health?.arr?.radarr, t).label, tone: state(health?.arr?.radarr, t).tone },
        { label: t("admJellyfinFromSeerr").slice(0, 60), value: state(health?.jellyfin ?? undefined, t).label, tone: state(health?.jellyfin ?? undefined, t).tone },
      ] },
      ...(health?.jellyfin === "unreachable" ? [{ kind: "notice" as const, tone: "warning" as const, title: null, text: t("admJellyfinBroken"), actions: [] }] : []),
      { kind: "form", id: "connection", secondary: [
        { id: "test", label: t("testButton"), icon: null, tone: "secondary", confirm: null, disabled: !configured,
          do: { kind: "call", method: "POST", path: "/views/admin/test", params: {}, body: {}, after: "none" } },
      ], fields: [
        field({ key: "url", kind: "url", label: t("urlLabel"), placeholder: t("urlPlaceholder"), required: true, value: String(config.url ?? "") }),
        field({ key: "apiKey", kind: "secret", label: t("apiKeyLabel"), required: !config.apiKey, value: null, secretSet: Boolean(config.apiKey) }),
      ], submit: { ...save("connection", t("save")), tone: "primary" } },
    ] },
    { kind: "section", icon: null, title: t("admDisplayTitle"), subtitle: null, collapsed: null, actions: [], children: [
      { kind: "form", id: "display", secondary: [], submit: { ...save("labels", t("save")), tone: "secondary" }, fields: [
        toggle("enabled", t("toggleEnabled"), t("toggleEnabledDesc")),
        field({ key: "navLabelFr", kind: "text", label: `${t("admNavLabel")} (FR)`, value: labels.fr ?? "" }),
        field({ key: "navLabelEn", kind: "text", label: `${t("admNavLabel")} (EN)`, value: labels.en ?? "" }),
      ] },
    ] },
    { kind: "section", icon: null, title: t("admRequestsTitle"), subtitle: null, collapsed: null, actions: [], children: [
      { kind: "form", id: "requests", secondary: [], submit: { ...save("requests", t("save")), tone: "secondary" }, fields: [
        toggle("autoApprove", t("toggleAutoApprove"), t("toggleAutoApproveDesc")),
        toggle("allowMaskedRequests", t("toggleMaskedRequests"), t("toggleMaskedRequestsDesc")),
        toggle("deleteWholeSeries", t("toggleWholeSeries"), t("toggleWholeSeriesDesc")),
        field({ key: "userLimit", kind: "number", label: t("admDefaultLimit"), hint: t("admDefaultLimitHint"), value: Number(config.userLimit ?? 0), min: 0, max: 999, step: 1 }),
      ] },
      { kind: "facts", rows: [{ label: t("admSpecialSeasons"), value: t(specialSeasons ? "statusConnected" : "admArrShort_missing"), tone: "neutral" }] },
    ] },
  ];
  return nodes;
}
