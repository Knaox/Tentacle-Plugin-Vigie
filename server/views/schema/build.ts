/* ------------------------------------------------------------------ */
/*  Vigie — Des modèles de vue aux schémas du contrat de Tentacle       */
/* ------------------------------------------------------------------ */

/*
 * Les briques communes des adaptateurs : images (TMDB, hôte déclaré au
 * manifeste), tons, bandeaux d'état, gestes (route de Vigie → `call` sous
 * `/views/act`, vue, geste de l'hôte sur un titre), champs. Un adaptateur ne
 * DÉCIDE rien : il recopie ce que le modèle a décidé dans le vocabulaire du
 * contrat (`contract/`, copie de Tentacle).
 */

import type { ViewAction, ViewActionTone, ViewBadge, ViewDo, ViewField, ViewIcon, ViewImage, ViewProgress, ViewTone, ViewValue } from "../contract/viewContract";
import type { ViewBand, ViewEmpty } from "../contract/viewContractNodes";
import type { ActionModel, ActionStyle, ConfirmModel, EmptyModel, FieldModel, ProgressModel, StateBadgeModel, Tone, TitleRef } from "../model";

/** Les hôtes d'images qu'une vue de Vigie emploie (manifeste : `views.imageHosts`) : TMDB, et TVDB pour la vignette d'un
 * épisode quand Seerr tire ses métadonnées de TVDB (retour du 05/12). */
export const IMAGE_HOSTS = ["image.tmdb.org", "artworks.thetvdb.com"] as const;

export function image(url: string | null | undefined, alt: string | null = null): ViewImage | null {
  return url ? { url, auth: false, alt } : null;
}

export const titleKey = (t: TitleRef) => `${t.mediaType}:${t.tmdbId}`;

const TONE: Record<Tone, ViewTone> = { brand: "brand", info: "info", success: "success", warning: "warning", error: "danger", muted: "neutral" };
export const tone = (t: Tone): ViewTone => TONE[t];

/** La teinte de chaque état : la couleur ne dit QUE l'état (demandé, en route, bloqué, là). */
// `requested` au violet de la marque (`--vg-requested`, ton `brand` du contrat), `partial` au vert (`--vg-partial`).
const STATE_TONE: Record<StateBadgeModel["state"], ViewTone> = {
  requested: "brand", downloading: "info", importing: "info", stalled: "warning", available: "success", partial: "success",
};

export function stateBadge(state: StateBadgeModel | null, short = false): ViewBadge | null {
  if (!state) return null;
  const label = short ? state.shortLabel : state.label;
  // L'icône de l'état devant son mot (`StateBadge`, variante `chip`).
  return { label: state.percent != null ? `${label} · ${state.percent} %` : label, tone: STATE_TONE[state.state], icon: STATE_ICON[state.state] };
}

/** L'icône du bandeau d'une affiche (`StateBadge`, variante `band`), dans la liste fermée du contrat. */
const STATE_ICON: Record<StateBadgeModel["state"], ViewIcon | null> = {
  requested: "clock", downloading: null, importing: "inbox", stalled: "alert", available: "check", partial: null,
};

export function stateBand(state: StateBadgeModel | null): ViewBand | null {
  return state ? { label: state.shortLabel, tone: STATE_TONE[state.state], icon: STATE_ICON[state.state],
    value: state.percent != null ? state.percent / 100 : null } : null;
}

export function progress(p: ProgressModel | null): ViewProgress | null {
  if (!p) return null;
  const timed = !p.paused && !p.validating && p.etaSeconds != null && Number.isFinite(Date.parse(p.at));
  return {
    value: p.validating ? 1 : p.percent != null ? Math.min(1, Math.max(0, p.percent / 100)) : null,
    label: [p.caption, p.hint].filter(Boolean).join(" · ") || null,
    tone: p.paused ? "warning" : "info",
    // L'ETA et l'instant de la mesure vont ensemble (contrat), sinon aucun.
    etaSec: timed ? p.etaSeconds : null,
    at: timed ? Date.parse(p.at) : null,
  };
}

const STYLE: Record<ActionStyle, ViewActionTone> = { primary: "primary", secondary: "secondary", danger: "danger", plain: "quiet" };

function value(v: unknown): ViewValue {
  if (Array.isArray(v)) return v.every((x) => typeof x === "number") ? (v as number[]) : v.map(String);
  return v === undefined ? null : (v as ViewValue);
}

export function field(f: FieldModel): ViewField {
  const base = { key: f.key, label: f.label, hint: null, placeholder: null, required: false, secretSet: false,
    min: null, max: null, step: null, debounceMs: null, change: null };
  switch (f.kind) {
    // Les valeurs d'un multi-choix sont des CHAÎNES (contrat) : la porte des gestes rend leurs nombres aux saisons.
    case "checkboxes":
      return { ...base, kind: "multiselect", hint: f.hint ? fitLine(f.hint, 200) : null, value: f.options.filter((o) => o.checked).map((o) => String(o.value)),
        options: f.options.map((o) => ({ value: String(o.value), label: o.label, hint: o.hint ?? null, image: null, disabled: o.disabled })) };
    case "toggle":
      return { ...base, kind: "toggle", hint: f.hint ? fitLine(f.hint, 200) : null, value: f.value, options: [] };
    case "select":
      return { ...base, kind: "select", value: f.value, options: f.options.map((o) => ({ value: o.value, label: o.label, hint: null, image: null, disabled: false })) };
  }
}

function confirm(c: ConfirmModel | undefined): ViewAction["confirm"] {
  return c ? { title: c.title, text: c.message, confirm: c.submit.label, fields: c.fields.map(field) } : null;
}

/**
 * Une phrase qui tient dans `max` caractères : coupée à la dernière phrase
 * entière (jamais au milieu d'un mot) ; le contrat rogne ce qui dépasse.
 */
export function fitLine(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf(" : "));
  return end > 0 ? cut.slice(0, end + 1).trim() : cut.slice(0, cut.lastIndexOf(" ")).trim();
}

/** La clé du corps qui dit quels mots rendre (les clés `_…` ne passent pas le contrat). */
export const FEEDBACK_KEY = "vigieOp";

/** Les mots du résultat d'un geste : une clé d'une liste FERMÉE, que `/views/act` traduit (act-route.ts). */
export type FeedbackOp = "request" | "requestSeasons" | "retry" | "delete" | "mark" | "retryDelete" | "forget" | "bulkDelete" | "bulkRetry"
  | "sync" | "import" | "reassign" | "forgetUser" | "deleteSeerr" | "link" | "saveUser";

/** Une route de Vigie, appelée par la porte des gestes (`/views/act…`), qui rend un `ViewActionResult`. */
export function callDo(method: "GET" | "POST" | "PUT" | "DELETE", path: string, body: Readonly<Record<string, unknown>> | undefined, op: FeedbackOp | null): ViewDo {
  const out: Record<string, ViewValue> = {};
  for (const [k, v] of Object.entries(body ?? {})) out[k] = value(v);
  if (op) out[FEEDBACK_KEY] = op;
  return { kind: "call", method, path: `/views/act${path}`, params: {}, body: out, after: "refresh" };
}

/** Une action du modèle, dans le contrat. `op` : les mots de son résultat. */
export function action(a: ActionModel, op: FeedbackOp | null = null): ViewAction {
  const base = { id: a.id, label: a.label, icon: null, tone: STYLE[a.style], disabled: false,
    ...(a.pressed !== undefined ? { pressed: a.pressed } : {}) };
  switch (a.kind) {
    case "call":
      return { ...base, confirm: confirm(a.confirm), do: callDo(a.method, a.path, a.body, op) };
    case "view":
      return { ...base, confirm: null, do: { kind: "view", path: a.view.path, params: { ...(a.view.params ?? {}) }, as: a.presentation === "sheet" ? "sheet" : "page" } };
    case "host":
      return { ...base, confirm: null, do: a.host.type === "title"
        ? { kind: "title", act: a.host.act, title: titleKey(a.host.title) }
        : { kind: "external", url: a.host.url } };
  }
}

/** Changer l'état de la vue (onglet, filtre, page) : la vue se relit avec ces paramètres. */
export function stateAction(id: string, label: string, set: Record<string, string>, style: ActionStyle = "plain"): ViewAction {
  return { id, label, icon: null, tone: STYLE[style], confirm: null, disabled: false, do: { kind: "state", set } };
}

export function empty(e: EmptyModel | null): ViewEmpty | null {
  return e ? { icon: null, title: e.title, text: e.hint, action: e.action ? action(e.action) : null } : null;
}

export const text = (t: string, style: "body" | "caption" | "title" | "heading" = "body", clamp: number | null = null) =>
  ({ kind: "text" as const, text: t, style, tone: "neutral" as const, clamp });
