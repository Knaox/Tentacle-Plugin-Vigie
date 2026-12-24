/* ------------------------------------------------------------------ */
/*  Vigie — « Mes demandes » dans le contrat des vues                    */
/* ------------------------------------------------------------------ */

import type { ViewAction } from "../contract/viewContract";
import type { ViewListItem, ViewNode } from "../contract/viewContractNodes";
import type { RequestActionModel } from "../models/request-actions";
import type { RequestRowModel } from "../models/request-row";
import type { RequestsPageModel } from "../models/requests-page";
import type { Translate } from "../text";
import { action, callDo, empty, image, progress, stateAction, stateBadge, type FeedbackOp } from "./build";

const OP: Record<string, FeedbackOp> = { retry: "retry", delete: "delete", mark: "mark", retryDelete: "retryDelete", forget: "forget" };

/** Un geste d'une demande : ses mots, et le titre pour « « Dune » retirée de vos demandes ». */
function requestAction(a: RequestActionModel, title: string): ViewAction {
  if (a.kind !== "call") return action(a);
  const body = a.id === "forget" ? { ...(a.body ?? {}), title } : a.body;
  return action({ ...a, body }, OP[a.id] ?? null);
}

function row(r: RequestRowModel): ViewListItem {
  const [open, ...rest] = r.menu;
  const meta = [r.requested, r.gaps, r.error, r.nextRelease?.label].filter((x): x is string => Boolean(x));
  return {
    id: r.id, title: r.title, subtitle: r.subtitle, image: image(r.posterUrl, r.title), icon: null,
    // La phrase de l'état À CÔTÉ de sa pastille (`RequestRow`), jamais une seconde pastille ni une redite dans la méta.
    text: r.detail?.text ?? null,
    badges: [stateBadge(r.state)].filter((b): b is NonNullable<typeof b> => b !== null),
    meta, logos: [], progress: progress(r.progress),
    subject: null,
    open: open ? requestAction(open, r.title) : null,
    primary: r.primary ? requestAction(r.primary, r.title) : null,
    actions: rest.filter((a) => a.id !== r.primary?.id).map((a) => requestAction(a, r.title)).slice(0, 6),
    controls: [],
    detail: r.seasons.map((s): ViewNode => s.progress
      ? { kind: "progress", progress: { ...progress(s.progress)!, label: `${s.label} · ${s.progress.caption}` } }
      : { kind: "text", text: `${s.label} · ${s.waitingLabel ?? ""}`, style: "caption", tone: "neutral", clamp: null }),
    // L'affiche reprend ses couleurs à mesure qu'elle arrive ; son parcours, en ruban d'étapes.
    ...(r.reveal !== null ? { reveal: r.reveal } : {}),
    ...(r.journey ? { journey: r.journey } : {}),
  };
}

export function requestsNodes(page: RequestsPageModel, t: Translate): ViewNode[] {
  const nodes: ViewNode[] = [];
  if (page.scope) {
    nodes.push({ kind: "tabs", sticky: false, param: "scope", style: "segmented", selected: page.scope.value,
      tabs: page.scope.options.map((o) => ({ value: o.value, label: o.label, badge: null, icon: null })) });
  }
  if (page.filters.length > 0) {
    // Les pastilles de la référence (`RequestsToolbar`) : l'état avec son compte, seul sur sa rangée ; puis la
    // recherche et le type, côte à côte (une rangée d'outils chez l'app).
    nodes.push({ kind: "tabs", sticky: false, param: "filter", style: "pills", selected: page.filters.find((c) => c.selected)?.value ?? "all",
      tabs: page.filters.map((c) => ({ value: c.value, label: c.label, icon: null,
        badge: c.count != null ? { label: String(c.count), tone: "neutral" as const } : null })) });
    nodes.push({ kind: "filters", live: true, resultCount: null, sections: [{ title: null, summary: null, collapsed: false, fields: [
      { key: "q", kind: "search", label: page.search.placeholder, hint: null, placeholder: page.search.placeholder, required: false,
        secretSet: false, value: page.search.value, options: [], min: null, max: null, step: null, debounceMs: 220, change: null },
    ] }] });
    if (page.types) {
      nodes.push({ kind: "tabs", sticky: false, param: "type", style: "segmented", selected: page.types.find((c) => c.selected)?.value ?? "all",
        tabs: [{ value: "all", label: t("filterAllType"), badge: null, icon: null },
          ...page.types.map((c) => ({ value: c.value, label: c.label, badge: null, icon: null }))] });
    }
  }
  // Le libellé garde son gabarit `{count}` (« Supprimer ({count}) ») : l'app le remplit du nombre d'éléments choisis.
  const select = { actions: page.bulk.actions.map((a) => (
    { ...action(a), do: callDo("POST", a.kind === "call" ? a.path : "", {}, a.id === "bulkDelete" ? "bulkDelete" : "bulkRetry") }
  )) };
  for (const section of page.sections) {
    nodes.push({
      kind: "section", icon: null, title: section.title, subtitle: String(section.count), collapsed: null,
      actions: section.collapsed ? [stateAction("archived", section.collapsed.label, { archived: "1" }, "secondary")] : [],
      children: section.rows.length > 0 ? [{ kind: "list", thumb: "poster",
        // Un mur d'affiches ; les archives restent une liste.
        look: section.group === "archived" ? "rows" : "wall", total: section.count, items: section.rows.map(row), empty: null, more: null, select }] : [],
    });
  }
  if (page.serverQueue) {
    const q = page.serverQueue;
    nodes.push({ kind: "section", icon: null, title: q.title, subtitle: q.subtitle, collapsed: null, actions: [], children: [
      ...(q.unreachable ? [{ kind: "notice" as const, tone: "warning" as const, title: null, text: q.unreachable, actions: [] }] : []),
      { kind: "list", thumb: "square", total: q.items.length, more: null, select: null,
        empty: q.empty ? { icon: null, title: q.empty, text: null, action: null } : null,
        items: q.items.map((i): ViewListItem => ({ id: i.id, title: i.title, subtitle: i.detail, text: null, image: null, icon: null, badges: [], meta: [],
          logos: [], progress: progress(i.progress), subject: null, open: null, primary: null, actions: [], controls: [], detail: [] })) },
    ] });
  }
  if (page.empty) nodes.push({ kind: "empty", empty: empty(page.empty)! });
  return nodes;
}
