/* ------------------------------------------------------------------ */
/*  Vigie — Le document du hub (contrat des vues de Tentacle)           */
/* ------------------------------------------------------------------ */

/*
 * Un document par lecture : le nom du hub, ses quatre onglets (`tab`), le
 * champ de recherche (`q`, anti-rebond 220 ms : la recherche « complète » du
 * bundle), puis le corps de l'onglet. L'ÉTAT de la vue (onglet, filtres,
 * page…) est renvoyé tel que lu : l'app le repose à chaque relecture.
 */

import { VIEW_CONTRACT, type ViewOpen } from "../contract/viewContract";
import type { ViewDocument, ViewNode } from "../contract/viewContractNodes";
import type { HubHeaderModel } from "../models/hub-header";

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
    { kind: "tabs", param: header.tabParam, style: "tabs", selected: shown === "search" ? null : shown,
      tabs: header.tabs.map((t) => ({ value: t.value, label: t.label, badge: t.badge ? { label: t.badge, tone: "info" } : null })) },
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
