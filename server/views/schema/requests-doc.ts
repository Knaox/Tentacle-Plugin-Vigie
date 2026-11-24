/* ------------------------------------------------------------------ */
/*  Vigie — « Mes demandes » dans le contrat des vues                    */
/* ------------------------------------------------------------------ */

import type { ViewAction } from "../contract/viewContract";
import type { ViewListItem, ViewNode } from "../contract/viewContractNodes";
import type { RequestActionModel } from "../models/request-actions";
import type { RequestRowModel } from "../models/request-row";
import type { RequestsPageModel } from "../models/requests-page";
import type { Translate } from "../text";
import { action, callDo, empty, image, progress, stateAction, stateBadge, tone, type FeedbackOp } from "./build";

const OP: Record<string, FeedbackOp> = { retry: "retry", delete: "delete", mark: "mark", retryDelete: "retryDelete", forget: "forget" };

/** Un geste d'une demande : ses mots, et le titre pour « « Dune » retirée de vos demandes ». */
function requestAction(a: RequestActionModel, title: string): ViewAction {
  if (a.kind !== "call") return action(a);
  const body = a.id === "forget" ? { ...(a.body ?? {}), title } : a.body;
  return action({ ...a, body }, OP[a.id] ?? null);
}

function row(r: RequestRowModel): ViewListItem {
  const [open, ...rest] = r.menu;
  const meta = [r.requested, r.detail?.text, r.gaps, r.error, r.nextRelease?.label].filter((x): x is string => Boolean(x));
  return {
    id: r.id, title: r.title, subtitle: r.subtitle, text: null, image: image(r.posterUrl, r.title), icon: null,
    badges: [stateBadge(r.state), ...(r.detail ? [{ label: r.detail.text, tone: tone(r.detail.tone) }] : [])].filter((b): b is NonNullable<typeof b> => b !== null).slice(0, 4),
    meta, logos: [], progress: progress(r.progress),
    subject: null,
    open: open ? requestAction(open, r.title) : null,
    primary: r.primary ? requestAction(r.primary, r.title) : null,
    actions: rest.filter((a) => a.id !== r.primary?.id).map((a) => requestAction(a, r.title)).slice(0, 6),
    controls: [],
    detail: r.seasons.map((s): ViewNode => s.progress
      ? { kind: "progress", progress: { ...progress(s.progress)!, label: `${s.label} · ${s.progress.caption}` } }
      : { kind: "text", text: `${s.label} · ${s.waitingLabel ?? ""}`, style: "caption", tone: "neutral", clamp: null }),
  };
}

export function requestsNodes(page: RequestsPageModel, t: Translate): ViewNode[] {
  const nodes: ViewNode[] = [];
  if (page.scope) {
    nodes.push({ kind: "tabs", sticky: false, param: "scope", style: "segmented", selected: page.scope.value,
      tabs: page.scope.options.map((o) => ({ value: o.value, label: o.label, badge: null, icon: null })) });
  }
  if (page.filters.length > 0) {
    nodes.push({ kind: "filters", live: true, resultCount: null, sections: [{ title: null, summary: null, collapsed: false, fields: [
      { key: "filter", kind: "select", label: t("requestsScope"), hint: null, placeholder: null, required: false, secretSet: false,
        value: page.filters.find((c) => c.selected)?.value ?? "all", min: null, max: null, step: null, debounceMs: null, change: null,
        options: page.filters.map((c) => ({ value: c.value, label: c.count != null ? `${c.label} (${c.count})` : c.label, hint: null, image: null, disabled: false })) },
      ...(page.types ? [{ key: "type", kind: "select" as const, label: t("mediaType"), hint: null, placeholder: null, required: false, secretSet: false,
        value: page.types.find((c) => c.selected)?.value ?? "all", min: null, max: null, step: null, debounceMs: null, change: null,
        options: [{ value: "all", label: t("filterAllType"), hint: null, image: null, disabled: false },
          ...page.types.map((c) => ({ value: c.value, label: c.label, hint: null, image: null, disabled: false }))] }] : []),
      { key: "q", kind: "search", label: page.search.placeholder, hint: null, placeholder: page.search.placeholder, required: false,
        secretSet: false, value: page.search.value, options: [], min: null, max: null, step: null, debounceMs: 220, change: null },
    ] }] });
  }
  // Le libellé garde son gabarit `{count}` (« Supprimer ({count}) ») : l'app le remplit du nombre d'éléments choisis.
  const select = { actions: page.bulk.actions.map((a) => (
    { ...action(a), do: callDo("POST", a.kind === "call" ? a.path : "", {}, a.id === "bulkDelete" ? "bulkDelete" : "bulkRetry") }
  )) };
  for (const section of page.sections) {
    nodes.push({
      kind: "section", title: section.title, subtitle: String(section.count), collapsed: null,
      actions: section.collapsed ? [stateAction("archived", section.collapsed.label, { archived: "1" }, "secondary")] : [],
      children: section.rows.length > 0 ? [{ kind: "list", thumb: "poster", total: section.count, items: section.rows.map(row), empty: null, more: null, select }] : [],
    });
  }
  if (page.serverQueue) {
    const q = page.serverQueue;
    nodes.push({ kind: "section", title: q.title, subtitle: q.subtitle, collapsed: null, actions: [], children: [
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
