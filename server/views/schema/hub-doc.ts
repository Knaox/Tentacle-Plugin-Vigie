/* ------------------------------------------------------------------ */
/*  Vigie — Le document du hub (contrat des vues de Tentacle)           */
/* ------------------------------------------------------------------ */

/*
 * Un document par lecture : le nom du hub, ses quatre onglets (`tab`), le
 * champ de recherche (`q`, anti-rebond 220 ms : la recherche « complète » du
 * bundle), puis le corps de l'onglet. L'ÉTAT de la vue (onglet, filtres,
 * page…) est renvoyé tel que lu : l'app le repose à chaque relecture.
 */

import { VIEW_CONTRACT, type ViewIcon, type ViewOpen } from "../contract/viewContract";
import type { ViewDocument, ViewNode } from "../contract/viewContractNodes";
import type { HubHeaderModel } from "../models/hub-header";

/** Les icônes des onglets du hub, comme la référence (`HubHeader`). */
const TAB_ICONS: Record<string, ViewIcon> = { discover: "compass", catalog: "layers", requests: "list", calendar: "calendar" };

export function hubDocument(
  header: HubHeaderModel,
  shown: string,
  state: Record<string, string>,
  body: ViewNode[],
  refreshMs: number | null,
  open: ViewOpen | null = null,
): ViewDocument {
  const top: ViewNode[] = [
    // La recherche AVANT les onglets, comme `HubHeader`.
    { kind: "filters", live: true, resultCount: null, sections: [{ title: null, summary: null, collapsed: false, fields: [{
      key: header.search.param, kind: "search", label: header.search.placeholder, hint: null, placeholder: header.search.placeholder,
      required: false, secretSet: false, value: header.search.value, options: [], min: null, max: null, step: null,
      debounceMs: 220, change: null,
    }] }] },
    // Accrochés sous la barre du haut au défilement (`HubHeader` : `sticky top-0`), chacun à son icône.
    { kind: "tabs", sticky: true, param: header.tabParam, style: "tabs", selected: shown === "search" ? null : shown,
      tabs: header.tabs.map((t) => ({ value: t.value, label: t.label, icon: TAB_ICONS[t.value] ?? null,
        badge: t.badge ? { label: t.badge, tone: "info" } : null })) },
  ];
  return {
    contract: VIEW_CONTRACT,
    title: header.title,
    subtitle: header.subtitle,
    state,
    refreshMs,
    toolbar: [],
    body: [...top, ...body],
    open,
  };
}
