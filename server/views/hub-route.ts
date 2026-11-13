/* ------------------------------------------------------------------ */
/*  Vigie — La vue du hub : un en-tête, l'onglet demandé                */
/* ------------------------------------------------------------------ */

/*
 * `GET /views/hub?tab=discover|catalog|requests|calendar&q=…` — la page que
 * l'entrée de navigation de Vigie ouvre. L'onglet et ses réglages sont des
 * paramètres de la vue ; dès deux caractères dans `q`, la recherche.
 */

import type { FastifyInstance, FastifyRequest } from "fastify";
import { hubHeader, HUB_TABS, MIN_SEARCH, type HubTab } from "./models/hub-header";
import { calendarPage } from "./models/calendar-page";
import { discoverPage } from "./models/discover-page";
import { requestsPage } from "./models/requests-page";
import { oneOf, text } from "./params";
import { readCalendarParams, readRequestsParams } from "./read-params";
import { loadCalendarData } from "./sources/calendar-source";
import { loadDiscoverData } from "./sources/discover-source";
import { loadHubHeader } from "./sources/hub-source";
import { loadRequestsData } from "./sources/requests-source";
import { selfFetch } from "./sources/self-fetch";
import { loadTitleContext } from "./sources/title-context";
import { translator } from "./text";
import type { ViewContext } from "./view-context";

type Query = Record<string, unknown>;

async function tabModel(app: FastifyInstance, request: FastifyRequest, tab: HubTab | "search", query: Query, ctx: ViewContext): Promise<unknown> {
  const fetch = selfFetch(app, request);
  const t = translator(ctx.lang);
  switch (tab) {
    case "discover": {
      const titles = await loadTitleContext(fetch);
      return discoverPage(await loadDiscoverData(fetch, titles, ctx, t), titles, ctx.platform, t);
    }
    case "requests": {
      const params = readRequestsParams(query, ctx.user.isAdmin);
      return requestsPage(params, await loadRequestsData(fetch, params.scope === "all", ctx), ctx, t);
    }
    case "calendar": {
      const params = readCalendarParams(query);
      return calendarPage(params, await loadCalendarData(fetch, params, ctx), ctx, t);
    }
    // Le Catalogue et la recherche arrivent dans les étapes suivantes.
    case "catalog":
    case "search":
      return null;
  }
}

export async function hubView(app: FastifyInstance, request: FastifyRequest, ctx: ViewContext) {
  const query = (request.query ?? {}) as Query;
  const q = text(query.q).trim();
  const tab = oneOf(query.tab, HUB_TABS, "discover");
  const shown = q.length >= MIN_SEARCH ? "search" as const : tab;
  const [header, model] = await Promise.all([
    loadHubHeader(selfFetch(app, request), ctx),
    tabModel(app, request, shown, query, ctx),
  ]);
  return {
    view: "hub",
    tab: shown,
    header: hubHeader(tab, q, header.counts, header.navLabels, ctx.lang, translator(ctx.lang)),
    model,
  };
}
