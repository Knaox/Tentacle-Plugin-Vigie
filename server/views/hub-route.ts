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
import { catalogPage } from "./models/catalog-page";
import { readCatalogParams } from "./models/catalog-params";
import { discoverPage } from "./models/discover-page";
import { requestsPage } from "./models/requests-page";
import { searchPage } from "./models/search-page";
import type { VigieSearchResponse } from "../../src/api/types-search";
import { oneOf, text } from "./params";
import { readCalendarParams, readRequestsParams } from "./read-params";
import { loadCalendarData } from "./sources/calendar-source";
import { loadCatalogPage } from "./sources/catalog-source";
import type { Provider } from "./models/calendar-entry";
import { regionForLanguage } from "../../src/utils/region";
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
      return requestsPage(params, await loadRequestsData(fetch, params.scope === "all", ctx, params.filter === "server"), ctx, t);
    }
    case "calendar": {
      const params = readCalendarParams(query);
      return calendarPage(params, await loadCalendarData(fetch, params, ctx), ctx, t);
    }
    case "catalog": {
      const params = readCatalogParams(query);
      const [titles, page, providers] = await Promise.all([
        loadTitleContext(fetch),
        loadCatalogPage(fetch, params, ctx),
        fetch.get<{ results: Provider[] }>("/calendar/providers", { region: regionForLanguage(ctx.lang, "FR") }),
      ]);
      return catalogPage(params, { ...page, providers: providers?.results ?? [] }, titles, ctx, t);
    }
    case "search": {
      const page = Number(query.page);
      const [titles, found] = await Promise.all([
        loadTitleContext(fetch),
        // `showBlocked=1` : les masqués viennent toujours, le masquage se fait ici (`masked=hide`).
        fetch.get<VigieSearchResponse>("/search", {
          q: text(query.q).trim(), mode: "full", lang: ctx.lang, showBlocked: "1",
          page: Number.isInteger(page) && page > 1 && page <= 50 ? String(page) : "1",
          exact: query.exact === "1" ? "1" : undefined,
        }),
      ]);
      return found ? searchPage(found, query.masked === "hide", titles, ctx.platform, t) : null;
    }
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
