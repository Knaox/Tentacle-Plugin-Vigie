/* ------------------------------------------------------------------ */
/*  Vigie — Les feuilles d'édition des Réglages (lignes à chevron)      */
/* ------------------------------------------------------------------ */

/*
 * Portage de `ConnectionSheet` et `LabelSheet` : la connexion à Jellyseerr
 * (adresse, clé — jamais redescendue, `secretSet` dit seulement qu'il y en a
 * une —, « Tester ») et le nom de l'onglet (FR, EN). Chacune s'enregistre par
 * `PATCH /views/admin/config` (fusion, liste fermée de clés) ; `after: "close"`
 * referme la feuille, la page des Réglages se relit.
 */

import type { ViewAction, ViewField } from "../contract/viewContract";
import type { ViewDocument } from "../contract/viewContractNodes";
import { VIEW_CONTRACT } from "../contract/viewContract";
import type { PluginConfig } from "../../plugin-config";
import { navLabelsOf } from "../../plugin-config";
import type { Translate } from "../text";
import { fitLine } from "../schema/build";

const save = (t: Translate): ViewAction => ({ id: "save", label: t("save"), icon: null, tone: "primary", confirm: null, disabled: false,
  do: { kind: "call", method: "PATCH", path: "/views/admin/config", params: {}, body: {}, after: "close" } });

const field = (over: Partial<ViewField> & Pick<ViewField, "key" | "kind" | "label" | "value">): ViewField => ({
  hint: null, placeholder: null, required: false, secretSet: false, options: [], min: null, max: null, step: null,
  debounceMs: null, change: null, ...over, ...(over.hint ? { hint: fitLine(over.hint, 200) } : {}),
});

const sheetDoc = (title: string, body: ViewDocument["body"]): ViewDocument =>
  ({ contract: VIEW_CONTRACT, open: null, title, subtitle: null, state: {}, refreshMs: null, toolbar: [], body });

export function connectionDocument(config: PluginConfig, t: Translate): ViewDocument {
  const configured = Boolean(config.url && config.apiKey);
  return sheetDoc(t("admConnectionTitle"), [
    { kind: "text", text: t("admConnectionDesc"), tone: "neutral", style: "body", clamp: null },
    { kind: "form", id: "connection", fields: [
      field({ key: "url", kind: "url", label: t("urlLabel"), placeholder: t("urlPlaceholder"), required: true, value: String(config.url ?? "") }),
      field({ key: "apiKey", kind: "secret", label: t("apiKeyLabel"), placeholder: t("apiKeyPlaceholder"), required: !config.apiKey,
        value: null, secretSet: Boolean(config.apiKey) }),
    ], submit: save(t), secondary: [
      { id: "test", label: t("testButton"), icon: null, tone: "secondary", confirm: null, disabled: !configured,
        do: { kind: "call", method: "POST", path: "/views/admin/test", params: {}, body: {}, after: "none" } },
    ] },
    { kind: "text", text: t("admArrHint"), tone: "neutral", style: "caption", clamp: null },
  ]);
}

export function labelDocument(config: PluginConfig, t: Translate): ViewDocument {
  const labels = navLabelsOf(config) as { fr?: string; en?: string };
  return sheetDoc(t("admNavLabel"), [
    { kind: "form", id: "label", secondary: [], submit: save(t), fields: [
      field({ key: "navLabelFr", kind: "text", label: `${t("admNavLabel")} (FR)`, placeholder: "Vigie", value: labels.fr ?? "" }),
      field({ key: "navLabelEn", kind: "text", label: `${t("admNavLabel")} (EN)`, placeholder: "Vigie", value: labels.en ?? "" }),
    ] },
  ]);
}
