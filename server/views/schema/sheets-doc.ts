/* ------------------------------------------------------------------ */
/*  Vigie — Personne, saisons et fiche dans le contrat des vues          */
/* ------------------------------------------------------------------ */

import { VIEW_CONTRACT, type ViewAction } from "../contract/viewContract";
import type { ViewDocument, ViewNode, ViewWidth } from "../contract/viewContractNodes";
import type { PersonPageModel } from "../models/person-page";
import type { SeasonPickModel } from "../models/season-pick";
import type { TitleBodyModel } from "../models/title-body";
import type { TitleHeaderModel } from "../models/title-header";
import { action, callDo, field, image, stateBadge, titleKey } from "./build";
import { posterGrid } from "./cards-doc";

const doc = (title: string, subtitle: string | null, state: Record<string, string>, body: ViewNode[], refreshMs: number | null = null,
  width: ViewWidth | null = null): ViewDocument =>
  ({ contract: VIEW_CONTRACT, open: null, title, subtitle, state, refreshMs, toolbar: [], body, ...(width ? { width } : {}) });

const section = (title: string, children: ViewNode[], subtitle: string | null = null): ViewNode =>
  ({ kind: "section", icon: null, title, subtitle, collapsed: null, actions: [], children });

/** Un titre caché par le contrôle parental : rien qui le nomme. */
export function restrictedDocument(title: string, text: string): ViewDocument {
  return doc(title, null, {}, [{ kind: "notice", tone: "neutral", title, text, actions: [] }]);
}

export function personDocument(p: PersonPageModel, state: Record<string, string>): ViewDocument {
  // `PersonSheet` : la photo, le métier, la bio à côté (le nom est le titre de la feuille) ; « Filmographie 174 »
  // avec son segmenté à droite ; une feuille `lg` (768).
  const body: ViewNode[] = [
    { kind: "header", title: p.name, subtitle: p.department, image: image(p.imageUrl, p.name), backdrop: null, meta: [],
      text: p.bio?.text ?? null, badges: [], logos: [], subject: null, open: null, actions: [] },
  ];
  body.push(section(p.filmography.title, [
    { kind: "tabs", sticky: false, align: "end", param: p.filmography.filter.param, style: "segmented",
      selected: p.filmography.filter.options.find((o) => o.selected)?.value ?? null,
      tabs: p.filmography.filter.options.map((o) => ({ value: o.value, label: o.label, badge: null, icon: null })) },
    posterGrid(p.filmography.cards, false),
  ], String(p.filmography.count)));
  return doc(p.name, null, state, body, null, "medium");
}

/** Le formulaire des saisons : cases, profil, « Demander N saisons » (mots par la porte des gestes). */
export function seasonsForm(pick: SeasonPickModel, id = "seasons"): ViewNode {
  if (pick.allTaken) return { kind: "notice", tone: "info", title: null, text: pick.allTaken, actions: [] };
  const submit: ViewAction = { ...action(pick.submit), label: pick.submitLabel,
    do: callDo("POST", "/requests", pick.submit.body, "requestSeasons") };
  return { kind: "form", id, fields: pick.fields.map(field), submit, secondary: [] };
}

export function seasonsDocument(pick: SeasonPickModel, more: ViewAction | null, state: Record<string, string>): ViewDocument {
  // Une seule liste à cocher (`QuickSeasonsSheet`) : le formulaire porte toutes les saisons, prises comprises.
  const body: ViewNode[] = [seasonsForm(pick)];
  if (more) body.push({ kind: "actions", style: "buttons", items: [more] });
  // `QuickSeasonsSheet` : une feuille `sm` (448).
  return doc(pick.title, pick.hint, state, body, null, "narrow");
}

export function titleDocument(h: TitleHeaderModel, b: TitleBodyModel, pick: SeasonPickModel | null, state: Record<string, string>): ViewDocument {
  // `TitleHeader` : la méta en SURTITRE, puis la note et les genres ; l'état et le canal en pastilles à icône.
  const meta = [h.rating ? `★ ${h.rating.value} (${h.rating.votes})` : "", h.certification ?? "", ...h.genres].filter(Boolean);
  const badges = [stateBadge(h.state), h.channel ? { label: h.channel, tone: "neutral" as const, icon: "play" as const } : null].filter((x): x is NonNullable<typeof x> => x !== null);
  // « + Demander » : le geste PRINCIPAL d'un film libre, EN TÊTE des actions de l'en-tête (`DetailActions`) —
  // plus un formulaire détaché sous l'en-tête. Sa feuille (profil, film pas encore sorti) vient du modèle.
  const request: ViewAction[] = h.request ? [{ ...action(h.request.submit, "request"), icon: "plus" }] : [];
  const body: ViewNode[] = [{
    kind: "header", eyebrow: h.eyebrow || null, title: h.name, subtitle: h.originalName, image: image(h.posterUrl, h.name), backdrop: image(h.backdropUrl, h.name),
    meta, text: h.gaps, badges, logos: h.providers.map((p) => ({ label: p.name, image: image(p.logoUrl, p.name) })),
    subject: titleKey(h.title), open: null, actions: [...request, ...h.actions.map((a) => a.id === "seasons" ? { ...action(a), icon: "plus" as const } : action(a))].slice(0, 6),
  }];
  if (h.closedNote) body.push({ kind: "notice", tone: "neutral", title: null, text: h.closedNote, actions: [] });
  // `TitleSheet` : DEUX colonnes — à gauche le synopsis, le prochain épisode, les saisons, la distribution ; à droite,
  // en panneaux, les sorties et la fiche (`columns.aside`) ; puis la saga et les similaires sur toute la largeur.
  const main: ViewNode[] = [];
  if (b.synopsis) main.push(section(b.synopsis.title, [
    ...(b.synopsis.tagline ? [{ kind: "text" as const, text: b.synopsis.tagline, style: "caption" as const, tone: "neutral" as const, clamp: null }] : []),
    { kind: "text", text: b.synopsis.text, style: "body", tone: "neutral", clamp: 4 },
  ]));
  if (b.nextEpisode) main.push({ kind: "notice", tone: "info", title: b.nextEpisode.title,
    text: `${b.nextEpisode.code} · ${b.nextEpisode.name} — ${b.nextEpisode.when}`, actions: [action(b.nextEpisode.open)] });
  if (b.seasons) main.push(section(b.seasons.title, [
    { kind: "list", thumb: "square", total: b.seasons.items.length, empty: null, more: null, select: null, items: b.seasons.items.map((s) => ({
      id: `season-${s.number}`, title: s.name, subtitle: s.detail, text: null, image: null, icon: null,
      badges: [stateBadge(s.state)].filter((x): x is NonNullable<typeof x> => x !== null), meta: [], logos: [], progress: null,
      // Les épisodes de la saison, en feuille (l'accordéon du bundle, chargé au dépliage).
      subject: null, primary: null, actions: [], controls: [], detail: [],
      open: { id: "episodes", label: s.name.slice(0, 40), icon: null, tone: "quiet" as const, confirm: null, disabled: false,
        do: { kind: "view" as const, path: "/views/season", params: { title: titleKey(h.title), season: String(s.number) }, as: "sheet" as const } } })) },
    ...(pick && !pick.allTaken ? [seasonsForm(pick)] : []),
  ], b.seasons.hint));
  if (b.cast) main.push(section(b.cast.title, [{ kind: "grid", layout: "round", row: true, total: null, empty: null, more: null, select: null, seeAll: null,
    items: b.cast.people.map((p, i) => ({ id: `cast-${i}`, title: p.name, subtitle: p.role, image: image(p.imageUrl, p.name), badges: [], band: null,
      lines: [], logos: [], progress: null, rating: null, subject: null, open: action(p.open), primary: null, actions: [] })) }]));
  const side: ViewNode[] = [];
  // « Disponible sur » : les plateformes, logo et nom (`WatchProviders`).
  if (h.providers.length > 0) side.push(section(h.providersTitle, [{ kind: "list", thumb: "square", total: null, empty: null, more: null, select: null,
    items: h.providers.map((p, i) => ({ id: `provider-${i}`, title: p.name, subtitle: null, text: null, image: image(p.logoUrl, p.name), icon: null,
      badges: [], meta: [], logos: [], progress: null, subject: null, open: null, primary: null, actions: [], controls: [], detail: [] })) }]));
  // « Sorties » : chaque canal sur sa ligne, puis la perspective en plus petit (`ReleasePanel`).
  if (b.releases) side.push(section(b.releases.title, [
    ...b.releases.lines.map((line) => ({ kind: "text" as const, text: line, style: "body" as const, tone: "neutral" as const, clamp: null })),
    ...(b.releases.outlook ? [{ kind: "text" as const, text: b.releases.outlook, style: "caption" as const, tone: "neutral" as const, clamp: null }] : []),
  ]));
  if (b.facts) side.push(section(b.facts.title, [{ kind: "facts", rows: b.facts.rows.map((r) => ({ ...r, tone: "neutral" as const })) }]));
  const column = (children: ViewNode[]): ViewNode => ({ kind: "section", icon: null, title: null, subtitle: null, collapsed: null, actions: [], children });
  if (main.length > 0 && side.length > 0) body.push({ kind: "columns", aside: true, children: [column(main), column(side)] });
  else body.push(...main, ...side);
  if (b.collection) body.push(section(b.collection.title, [posterGrid(b.collection.cards, true)], b.collection.subtitle));
  if (b.similar) body.push(section(b.similar.title, [posterGrid(b.similar.cards, true)]));
  return doc(h.name, h.eyebrow, state, body, 30_000);
}
