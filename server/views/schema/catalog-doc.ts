/* ------------------------------------------------------------------ */
/*  Vigie — Le Catalogue et la recherche dans le contrat des vues       */
/* ------------------------------------------------------------------ */

import type { ViewField, ViewIcon } from "../contract/viewContract";
import type { ViewFilterSection, ViewNode } from "../contract/viewContractNodes";
import type { FilterSheetModel } from "../model";
import type { CatalogPageModel } from "../models/catalog-page";
import type { SearchPageModel } from "../models/search-page";
import { action, empty, image, stateAction } from "./build";
import { gridItem, posterGrid } from "./cards-doc";

const field = (over: Partial<ViewField> & Pick<ViewField, "key" | "kind" | "label" | "value">): ViewField => ({
  hint: null, placeholder: null, required: false, secretSet: false, options: [], min: null, max: null, step: null,
  debounceMs: null, change: null, ...over,
});

/** La feuille des filtres d'un modèle, en sections du contrat (chaque champ porte son paramètre). */
export function filterSections(sheet: FilterSheetModel): ViewFilterSection[] {
  return sheet.sections.map((s): ViewFilterSection => {
    switch (s.kind) {
      case "single":
        return { title: s.title, summary: s.summary, collapsed: s.summary === null, fields: [field({ key: s.param, kind: "select", label: s.title,
          value: s.options.find((o) => o.selected)?.value ?? "", options: s.options.map((o) => ({ value: o.value, label: o.label, hint: null, image: null, disabled: false })) })] };
      case "multi":
        return { title: s.title, summary: s.summary, collapsed: s.summary === null, fields: [field({ key: s.param, kind: "multiselect", label: s.title, hint: s.hint,
          value: s.options.filter((o) => o.selected).map((o) => o.value),
          options: s.options.slice(0, 50).map((o) => ({ value: o.value, label: o.label, hint: null, image: image(o.imageUrl, o.label), disabled: false })) })] };
      case "slider":
        return { title: s.title, summary: s.summary, collapsed: s.summary === null, fields: [field({ key: s.param, kind: "slider", label: s.title, hint: s.anyLabel,
          value: s.value, min: s.min, max: s.max, step: s.step })] };
      case "toggle":
        return { title: s.title, summary: null, collapsed: false, fields: [field({ key: s.param, kind: "toggle", label: s.title, value: s.value })] };
      case "range":
        return { title: s.title, summary: s.summary, collapsed: s.summary === null, fields: [field({ key: s.param, kind: "range", label: s.title,
          value: s.value ?? [], min: s.min, max: s.max, step: s.step })] };
    }
  });
}

/** Les icônes du type (`BrowseToolbar` : calques, pellicule, écran, étincelle). */
const TYPE_ICON: Record<string, ViewIcon> = { all: "layers", movies: "film", movie: "film", tv: "tv", anime: "sparkle" };

export function catalogNodes(page: CatalogPageModel): ViewNode[] {
  const nodes: ViewNode[] = [];
  if (page.back) nodes.push({ kind: "actions", style: "buttons", items: [action(page.back)] });
  // `BrowseView` : le grand titre, le compte, puis [type à icônes][tri][Filtres avancés] sur une rangée.
  nodes.push({ kind: "text", text: page.title, style: "title", tone: "neutral", clamp: null });
  if (page.count) nodes.push({ kind: "text", text: page.count, style: "caption", tone: "neutral", clamp: null });
  nodes.push({ kind: "tabs", sticky: false, param: "type", style: "segmented", selected: page.types.find((t) => t.selected)?.value ?? null,
    tabs: page.types.map((t) => ({ value: t.value, label: t.label, badge: null, icon: TYPE_ICON[t.value] ?? null })) });
  nodes.push({ kind: "filters", live: true, resultCount: null, sections: [{ title: null, summary: null, collapsed: false, fields: [field({
    key: page.sort.param, kind: "select", label: page.sort.label, value: page.sort.options.find((o) => o.selected)?.value ?? "",
    options: page.sort.options.map((o) => ({ value: o.value, label: o.label, hint: null, image: null, disabled: false })) })] }] });
  nodes.push({ kind: "filters", look: "chips", live: false, resultCount: page.total, sections: filterSections(page.filters) });
  if (page.pills.length > 0) {
    nodes.push({ kind: "actions", style: "buttons", items: [
      // Un bloc `actions` en garde six : cinq puces, puis « Tout effacer ».
      ...page.pills.slice(0, 5).map((p, i) => stateAction(`pill-${i}`, p.label, { ...p.remove, page: "" })),
      ...(page.clearAll ? [stateAction("clear", page.clearAll.label, { ...page.clearAll.params, page: "" }, "secondary")] : []),
    ] });
  }
  const grid = posterGrid(page.cards, false, null, page.total);
  nodes.push(grid.kind === "grid" ? { ...grid, empty: empty(page.empty), more: page.more ? { path: "/views/hub/more", params: page.more } : null } : grid);
  return nodes;
}

export function searchNodes(page: SearchPageModel): ViewNode[] {
  const nodes: ViewNode[] = [];
  if (page.correction) nodes.push({ kind: "notice", tone: "info", title: null, text: page.correction.text, actions: [action(page.correction.instead)] });
  if (page.notice) nodes.push({ kind: "notice", tone: "info", title: null, text: page.notice, actions: [] });
  if (page.masked) nodes.push({ kind: "notice", tone: "neutral", title: null, text: page.masked.text,
    actions: [stateAction("masked", page.masked.toggle.label, page.masked.toggle.params)] });
  if (page.top?.kind === "media") {
    const c = page.top.card;
    const item = gridItem(c);
    // `TopResult` : surtitre « Meilleur résultat », « Film · 2021 », la note, l'état, deux lignes, puis l'action et « Plus d'infos ».
    const kind = [page.top.typeLabel, c.year].filter(Boolean).join(" · ");
    nodes.push({ kind: "header", eyebrow: page.top.label, title: c.name, subtitle: null, image: image(c.imageUrl, c.name), backdrop: image(page.top.backdropUrl, c.name),
      meta: [kind, c.rating ? `★ ${c.rating.value.toFixed(1)}` : ""].filter(Boolean), text: page.top.overview,
      badges: item.band ? [{ label: item.band.label, tone: item.band.tone, icon: item.band.icon }] : [],
      logos: [], subject: item.subject, open: item.open,
      actions: [...(item.primary ? [item.primary] : []), ...(item.open ? [{ ...item.open, label: page.top.moreInfo, tone: "secondary" as const }] : [])] });
  } else if (page.top?.kind === "person") {
    const p = page.top.person;
    nodes.push({ kind: "header", title: p.name, subtitle: page.top.label, image: image(p.imageUrl, p.name), backdrop: null,
      meta: [p.department ?? ""].filter(Boolean), text: null, badges: [], logos: [], subject: null, open: action(p.open), actions: [action(page.top.more)] });
    if (page.top.works.length > 0) nodes.push(posterGrid(page.top.works, true));
  }
  if (page.facets) nodes.push({ kind: "section", icon: null, title: page.facets.label, subtitle: null, collapsed: null, actions: [], children: [{
    kind: "grid", layout: "square", row: true, total: null, empty: null, more: null, select: null, seeAll: null,
    items: page.facets.items.map((f) => ({ id: f.open.id, title: f.label, subtitle: null, image: image(f.logoUrl, f.label), badges: [], band: null,
      lines: [], logos: [], progress: null, rating: null, subject: null, open: action(f.open), primary: null, actions: [] })) }] });
  for (const group of [page.movies, page.series]) {
    if (group) nodes.push({ kind: "section", icon: null, title: group.title, subtitle: null, collapsed: null, actions: [], children: [posterGrid(group.cards, false)] });
  }
  if (page.people) nodes.push({ kind: "section", icon: null, title: page.people.title, subtitle: null, collapsed: null, actions: [], children: [{
    kind: "grid", layout: "round", row: true, total: null, empty: null, more: null, select: null, seeAll: null,
    items: page.people.items.map((p) => ({ id: `person-${p.id}`, title: p.name, subtitle: p.department, image: image(p.imageUrl, p.name),
      // `PeopleRow` : le nom et le département, rien d'autre (« connu pour » n'y est pas).
      badges: [], band: null, lines: [], logos: [], progress: null, rating: null, subject: null, open: action(p.open), primary: null, actions: [] })) }] });
  if (page.more) nodes.push({ kind: "actions", style: "buttons", items: [stateAction("more", page.more.label, page.more.params, "secondary")] });
  if (page.empty) nodes.push({ kind: "empty", empty: empty(page.empty)! });
  return nodes;
}
