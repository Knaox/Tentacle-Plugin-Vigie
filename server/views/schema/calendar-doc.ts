/* ------------------------------------------------------------------ */
/*  Vigie — Le calendrier dans le contrat des vues                       */
/* ------------------------------------------------------------------ */

/*
 * Un nœud `calendar` : le mode (semaine, mois, agenda), le jour qui situe la
 * période (`date`), son intitulé et ses voisines — calculés ici, dans le
 * fuseau du client ; chaque sortie au jour LOCAL, avec son heure, son état
 * (teinte), ses plateformes et son sujet TMDB. Au-dessus : la portée, la
 * disposition, les filtres ; dessous, en agenda, le passé et la suite.
 */

import type { ViewCalendarEvent, ViewNode } from "../contract/viewContractNodes";
import type { CalendarEntryModel } from "../models/calendar-entry";
import type { CalendarPageModel, DayModel } from "../models/calendar-page";
import { action, empty, image, stateAction, stateBadge, stateBand } from "./build";
import { filterSections } from "./catalog-doc";

function event(day: DayModel, e: CalendarEntryModel): ViewCalendarEvent {
  const band = stateBand(e.state);
  return {
    id: e.id, date: day.date, time: e.time || null, title: e.title, subtitle: e.what || null,
    image: image(e.posterUrl, e.title), tone: band?.tone ?? "neutral",
    badges: [stateBadge(e.state, true)].filter((b): b is NonNullable<typeof b> => b !== null),
    logos: e.providers.map((p) => ({ label: p.name, image: image(p.logoUrl, p.name) })),
    subject: e.open.kind === "view" ? e.open.view.params?.title ?? null : null,
    open: action(e.open),
    ...(e.backdropUrl ? { backdrop: image(e.backdropUrl, e.title)! } : {}),
  };
}

export function calendarNodes(page: CalendarPageModel, anchor: string): ViewNode[] {
  const nodes: ViewNode[] = [
    { kind: "tabs", sticky: false, param: "scope", style: "segmented", selected: page.scope.options.find((o) => o.selected)?.value ?? null,
      tabs: page.scope.options.map((o) => ({ value: o.value, label: o.label, badge: null, icon: null })) },
    // Comme `CalendarToolbar` : la portée à gauche, la disposition et les filtres au BOUT de la même rangée,
    // puis la phrase de la portée.
    { kind: "tabs", sticky: false, param: "layout", style: "segmented", align: "end", selected: page.layout.options.find((o) => o.selected)?.value ?? null,
      tabs: page.layout.options.map((o) => ({ value: o.value, label: o.label, badge: null, icon: null })) },
    { kind: "filters", look: "chips", live: false, align: "end", resultCount: null, sections: filterSections(page.filters) },
    { kind: "text", text: page.scope.hint, style: "caption", tone: "neutral", clamp: null },
  ];
  if (page.building) nodes.push({ kind: "notice", tone: "info", title: null, text: page.building, actions: [] });
  const days = page.week ?? page.month?.weeks.flat() ?? page.list?.days ?? [];
  const mode = page.week ? "week" : page.month ? "month" : "agenda";
  nodes.push({
    kind: "calendar", mode, param: "date", value: anchor, title: page.nav?.title ?? page.layout.options.find((o) => o.selected)?.label ?? "",
    prev: page.nav?.prev.params.date ?? null, next: page.nav?.next.params.date ?? null,
    // Toujours dit, l'agenda compris : le client encadre ce jour-là (M-15).
    today: page.today,
    events: days.flatMap((d) => d.entries.map((e) => event(d, e))).slice(0, 500),
  });
  if (page.list) {
    nodes.push({ kind: "actions", style: "buttons", items: [
      ...(page.list.past ? [stateAction("past", page.list.past.label, page.list.past.params)] : []),
      stateAction("more", page.list.more.label, page.list.more.params, "secondary"),
    ] });
  }
  if (page.empty) nodes.push({ kind: "empty", empty: empty(page.empty)! });
  return nodes;
}
