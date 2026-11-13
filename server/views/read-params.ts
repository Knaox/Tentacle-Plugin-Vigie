/* ------------------------------------------------------------------ */
/*  Vigie — Les paramètres des onglets, lus dans des listes fermées     */
/* ------------------------------------------------------------------ */

import { LIST_DAYS, type CalendarParams } from "./models/calendar-page";
import { readReleasesFilters } from "./models/calendar-filters";
import type { RequestsParams } from "./models/requests-page";
import { dateParam, flag, oneOf, text } from "./params";

export function readRequestsParams(query: Record<string, unknown>, isAdmin: boolean): RequestsParams {
  const filter = oneOf(query.filter, ["all", "active", "partial", "available", "attention", "archived", "server"] as const, "all");
  return {
    scope: isAdmin ? oneOf(query.scope, ["mine", "all"] as const, "mine") : "mine",
    filter: filter === "server" && !isAdmin ? "all" : filter,
    type: oneOf(query.type, ["all", "movie", "tv"] as const, "all"),
    query: text(query.q).trim(),
    showArchived: flag(query.archived),
    focusId: text(query.focus, 80) || null,
  };
}

export function readCalendarParams(query: Record<string, unknown>): CalendarParams {
  const scope = oneOf(query.scope, ["mine", "everyone", "all"] as const, "mine");
  const days = Number(query.days);
  return {
    scope,
    layout: oneOf(query.layout, ["week", "list", "month"] as const, "week"),
    anchor: dateParam(query.date),
    // Par paliers de 60 jours, un an au plus : une fenêtre bornée.
    listDays: Number.isInteger(days) && days > 0 ? Math.min(Math.ceil(days / LIST_DAYS) * LIST_DAYS, 360) : LIST_DAYS,
    showPast: flag(query.past),
    filters: readReleasesFilters(query, scope === "all"),
  };
}
