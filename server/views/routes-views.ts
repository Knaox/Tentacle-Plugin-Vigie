/* ------------------------------------------------------------------ */
/*  Vigie — Les routes des vues déclaratives                            */
/* ------------------------------------------------------------------ */

/*
 * `GET /views/<surface>` : le modèle de la surface, calculé ici, pour les
 * apps qui DESSINENT les vues (web et bureau Dioxus, mobile et TV React
 * Native) au lieu de charger le bundle. Le bundle et ses routes restent pour
 * les clients déjà livrés.
 */

import type { FastifyInstance } from "fastify";
import type { VigieDb } from "../storage/vigie-db";
import { accountLang } from "../arrival/account-lang";
import { viewContextOf } from "./context";
import { requestsPage, type RequestsParams } from "./models/requests-page";
import { calendarPage, LIST_DAYS, type CalendarParams } from "./models/calendar-page";
import { readReleasesFilters } from "./models/calendar-filters";
import { dateParam, flag, oneOf, text } from "./params";
import { loadCalendarData } from "./sources/calendar-source";
import { selfFetch } from "./sources/self-fetch";
import { loadRequestsData } from "./sources/requests-source";
import { translator } from "./text";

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

export function registerViewRoutes(app: FastifyInstance, db: VigieDb): void {
  const langOf = (userId: string) => accountLang(db, userId);

  app.get("/views/requests", async (request) => {
    const ctx = await viewContextOf(request, langOf);
    const params = readRequestsParams((request.query ?? {}) as Record<string, unknown>, ctx.user.isAdmin);
    const data = await loadRequestsData(selfFetch(app, request), params.scope === "all", ctx);
    return { view: "requests", model: requestsPage(params, data, ctx, translator(ctx.lang)) };
  });

  app.get("/views/calendar", async (request) => {
    const ctx = await viewContextOf(request, langOf);
    const params = readCalendarParams((request.query ?? {}) as Record<string, unknown>);
    const data = await loadCalendarData(selfFetch(app, request), params, ctx);
    return { view: "calendar", model: calendarPage(params, data, ctx, translator(ctx.lang)) };
  });
}
