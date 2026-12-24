/* ------------------------------------------------------------------ */
/*  Vigie — Personne, saisons et fiche dans le contrat des vues          */
/* ------------------------------------------------------------------ */

import { VIEW_CONTRACT, type ViewAction, type ViewBadge } from "../contract/viewContract";
import type { ViewDocument, ViewListItem, ViewNode, ViewWidth } from "../contract/viewContractNodes";
import type { EpisodeRowModel, EpisodeState, SeasonEpisodesModel } from "../models/episode-rows";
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

export function titleDocument(h: TitleHeaderModel, b: TitleBodyModel, pick: SeasonPickModel | null, state: Record<string, string>,
  episodes: SeasonEpisodesModel | null = null): ViewDocument {
  // `TitleHeader` : la méta en SURTITRE, puis la note et les genres ; l'état et le canal en pastilles à icône.
  const meta = [h.rating ? `★ ${h.rating.value} (${h.rating.votes})` : "", h.certification ?? "", ...h.genres].filter(Boolean);
  const badges = [stateBadge(h.state), h.channel ? { label: h.channel, tone: "neutral" as const, icon: "play" as const } : null].filter((x): x is NonNullable<typeof x> => x !== null);
  // « + Demander » : le geste PRINCIPAL d'un film libre, EN TÊTE des actions de l'en-tête (`DetailActions`) ; puis
  // Regarder, les saisons, la bande-annonce, et les bascules du compte (Ma liste, J'aime, Noter — M-16).
  const request: ViewAction[] = h.request ? [{ ...action(h.request.submit, "request"), icon: "plus" }] : [];
  const body: ViewNode[] = [{
    kind: "header", eyebrow: h.eyebrow || null, title: h.name, subtitle: h.originalName, image: image(h.posterUrl, h.name), backdrop: image(h.backdropUrl, h.name),
    meta, text: h.gaps, badges, logos: h.providers.map((p) => ({ label: p.name, image: image(p.logoUrl, p.name) })),
    subject: titleKey(h.title), open: null, actions: [...request, ...h.actions.map((a) => a.id === "seasons" ? { ...action(a), icon: "plus" as const } : action(a))].slice(0, 7),
    ...(h.journey ? { journey: h.journey } : {}),
  }];
  if (h.closedNote) body.push({ kind: "notice", tone: "neutral", title: null, text: h.closedNote, actions: [] });
  // M-16 : TOUT en pleine largeur, dans l'ordre de la fiche du cœur (`DetailSections`) — plus de colonne de côté
  // qui coupait la distribution et les similaires à 60 % de la feuille et laissait un vide à côté.
  if (b.synopsis) body.push(section(b.synopsis.title, [
    ...(b.synopsis.tagline ? [{ kind: "text" as const, text: b.synopsis.tagline, style: "caption" as const, tone: "neutral" as const, clamp: null }] : []),
    { kind: "text", text: b.synopsis.text, style: "body", tone: "neutral", clamp: 4 },
  ]));
  if (b.nextEpisode) body.push({ kind: "notice", tone: "info", title: b.nextEpisode.title,
    text: `${b.nextEpisode.code} · ${b.nextEpisode.name} — ${b.nextEpisode.when}`, actions: [action(b.nextEpisode.open)] });
  if (b.seasons) body.push(section(b.seasons.title, [
    ...seasonsNodes(h, b.seasons, episodes),
    ...(pick && !pick.allTaken ? [seasonsForm(pick)] : []),
  ], b.seasons.hint));
  if (b.cast) body.push(section(b.cast.title, [{ kind: "grid", layout: "round", row: true, total: null, empty: null, more: null, select: null, seeAll: null,
    items: b.cast.people.map((p, i) => ({ id: `cast-${i}`, title: p.name, subtitle: p.role, image: image(p.imageUrl, p.name), badges: [], band: null,
      lines: [], logos: [], progress: null, rating: null, subject: null, open: action(p.open), primary: null, actions: [] })) }]));
  // Les informations : des CARTES côte à côte (« Disponible sur », « Sorties », la fiche technique) — `DetailFacts`.
  const cards: ViewNode[] = [];
  if (h.providers.length > 0) cards.push(card(h.providersTitle, [{ kind: "list", thumb: "square", total: null, empty: null, more: null, select: null,
    items: h.providers.map((p, i) => ({ id: `provider-${i}`, title: p.name, subtitle: null, text: null, image: image(p.logoUrl, p.name), icon: null,
      badges: [], meta: [], logos: [], progress: null, subject: null, open: null, primary: null, actions: [], controls: [], detail: [] })) }]));
  if (b.releases) cards.push(card(b.releases.title, [
    ...b.releases.lines.map((line) => ({ kind: "text" as const, text: line, style: "body" as const, tone: "neutral" as const, clamp: null })),
    ...(b.releases.outlook ? [{ kind: "text" as const, text: b.releases.outlook, style: "caption" as const, tone: "neutral" as const, clamp: null }] : []),
  ]));
  if (b.facts) cards.push(card(b.facts.title, [{ kind: "facts", rows: b.facts.rows.map((r) => ({ ...r, tone: "neutral" as const })) }]));
  if (cards.length > 1) body.push({ kind: "columns", children: cards });
  else body.push(...cards);
  if (b.collection) body.push(section(b.collection.title, [posterGrid(b.collection.cards, true)], b.collection.subtitle));
  if (b.similar) body.push(section(b.similar.title, [posterGrid(b.similar.cards, true)]));
  // Une saison qui avance (un épisode en route, un autre qui sort bientôt) se relit plus vite.
  const moving = episodes?.rows.some((r) => r.state?.state === "downloading" || r.state?.state === "importing") ?? false;
  return doc(h.name, h.eyebrow, state, body, moving ? 10_000 : 30_000);
}

const card = (title: string, children: ViewNode[]): ViewNode =>
  ({ kind: "section", icon: null, title, subtitle: null, collapsed: null, actions: [], children, look: "card" });

/** Les saisons : une pastille par saison (son état en badge), puis les épisodes de celle qui est ouverte (M-16). */
function seasonsNodes(h: TitleHeaderModel, seasons: NonNullable<TitleBodyModel["seasons"]>, episodes: SeasonEpisodesModel | null): ViewNode[] {
  if (!episodes) {
    // Sans les épisodes (TMDB muet) : les saisons en lignes, chacune ouvre sa feuille d'épisodes.
    return [{ kind: "list", thumb: "square", total: seasons.items.length, empty: null, more: null, select: null, items: seasons.items.map((s) => ({
      id: `season-${s.number}`, title: s.name, subtitle: s.detail, text: null, image: null, icon: null,
      badges: [stateBadge(s.state)].filter((x): x is NonNullable<typeof x> => x !== null), meta: [], logos: [], progress: null,
      subject: null, primary: null, actions: [], controls: [], detail: [],
      open: { id: "episodes", label: s.name.slice(0, 40), icon: null, tone: "quiet" as const, confirm: null, disabled: false,
        do: { kind: "view" as const, path: "/views/season", params: { title: titleKey(h.title), season: String(s.number) }, as: "sheet" as const } } })) }];
  }
  const nodes: ViewNode[] = [];
  if (seasons.items.length > 1) nodes.push({ kind: "tabs", sticky: false, param: "season", style: "pills", selected: String(episodes.selected),
    tabs: seasons.items.map((s) => ({ value: String(s.number), label: s.name, badge: stateBadge(s.state, true), icon: null })) });
  nodes.push({ kind: "text", text: episodes.detail, style: "caption", tone: "neutral", clamp: null });
  nodes.push(episodeList(episodes.rows));
  return nodes;
}

/** Les épisodes d'une saison en lignes : vignette 16:9, « 4. Nom », date · durée, état, résumé court. */
export function episodeList(rows: readonly EpisodeRowModel[], empty: string | null = null): ViewNode {
  return { kind: "list", thumb: "wide", total: rows.length, more: null, select: null,
    empty: empty ? { icon: null, title: empty, text: null, action: null } : null,
    items: rows.map((r): ViewListItem => ({
      id: `e${r.number}`, title: r.title, subtitle: r.subtitle, text: r.overview, image: image(r.stillUrl, null), icon: null,
      badges: [r.state ? episodeBadge(r.state) : null, r.soon ? { label: r.soon, tone: "info" as const, icon: "calendar" as const } : null]
        .filter((b): b is NonNullable<typeof b> => b !== null),
      meta: [], logos: [],
      progress: r.state?.state === "downloading" && r.state.percent != null
        ? { value: r.state.percent / 100, label: null, tone: "info", etaSec: null, at: null } : null,
      subject: null, open: null, primary: null, actions: [], controls: [], detail: [],
    })) };
}

/** La pastille d'un épisode : un mot ET une icône (jamais la couleur seule). */
function episodeBadge(s: NonNullable<EpisodeRowModel["state"]>): ViewBadge {
  const look: Record<EpisodeState, { tone: ViewBadge["tone"]; icon: ViewBadge["icon"] }> = {
    available: { tone: "success", icon: "check" }, downloading: { tone: "info", icon: null }, importing: { tone: "info", icon: "inbox" },
    stalled: { tone: "warning", icon: "alert" }, requested: { tone: "brand", icon: "clock" }, missing: { tone: "warning", icon: "alert" },
    unaired: { tone: "neutral", icon: "calendar" },
  };
  return { label: s.percent != null ? `${s.label} · ${s.percent} %` : s.label, ...look[s.state] };
}
