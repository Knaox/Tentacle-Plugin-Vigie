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
import { withChannels } from "./sources/channels";
import type { Provider } from "./models/calendar-entry";
import { regionForLanguage } from "../../src/utils/region";
import { discoverData, readDiscover } from "./sources/discover-source";
import { loadHubHeader } from "./sources/hub-source";
import { loadRequestsData } from "./sources/requests-source";
import { selfFetch, within, type SelfFetch } from "./sources/self-fetch";
import { loadTitleContext } from "./sources/title-context";
import { translator } from "./text";
import type { ViewContext } from "./view-context";
import { VIEW_RESERVED_PARAMS } from "./contract/viewContract";
import type { ViewNode } from "./contract/viewContractNodes";
import { DEEP_LINK_KEYS, deepLinkOpen } from "./deep-link";
import { todayOf } from "./format";
import { calendarNodes } from "./schema/calendar-doc";
import { catalogNodes, searchNodes } from "./schema/catalog-doc";
import { discoverNodes } from "./schema/discover-doc";
import { hubDocument } from "./schema/hub-doc";
import { requestsNodes } from "./schema/requests-doc";
import { serveMore, toWire } from "./schema/wire";

type Query = Record<string, unknown>;

/** Le temps laissé aux logos des plateformes, une fois les titres là. */
const LOGOS_MS = 40;

interface TabResult {
  /** Le modèle neutre (`?format=model` : débogage, tests). */
  model: unknown;
  nodes: ViewNode[];
  refreshMs: number | null;
}

const none = (model: unknown): TabResult => ({ model, nodes: [], refreshMs: null });

async function tabModel(fetch: SelfFetch, tab: HubTab | "search", query: Query, ctx: ViewContext): Promise<TabResult> {
  const t = translator(ctx.lang);
  switch (tab) {
    case "discover": {
      const [base, read] = await Promise.all([loadTitleContext(fetch), readDiscover(fetch, ctx)]);
      const titles = await withChannels(fetch, base, Object.values(read.rails).flat(), ctx, t);
      const model = discoverPage(discoverData(read, base, ctx, t), titles, ctx.platform, t);
      return { model, nodes: discoverNodes(model), refreshMs: 60_000 };
    }
    case "requests": {
      const params = readRequestsParams(query, ctx.user.isAdmin);
      const model = requestsPage(params, await loadRequestsData(fetch, params.scope === "all", ctx, params.filter === "server"), ctx, t);
      return { model, nodes: requestsNodes(model, t), refreshMs: model.refreshAfterMs };
    }
    case "calendar": {
      const params = readCalendarParams(query);
      const model = calendarPage(params, await loadCalendarData(fetch, params, ctx), ctx, t);
      return { model, nodes: calendarNodes(model, params.anchor ?? todayOf(ctx)), refreshMs: model.refreshAfterMs };
    }
    case "catalog": {
      const params = readCatalogParams(query);
      const logos = fetch.get<{ results: Provider[] }>("/calendar/providers", { region: regionForLanguage(ctx.lang, "FR") });
      const [titles, page] = await Promise.all([loadTitleContext(fetch), loadCatalogPage(fetch, params, ctx)]);
      const providers = await within(fetch, logos, LOGOS_MS);
      const lit = await withChannels(fetch, titles, page.items, ctx, t);
      const model = catalogPage(params, { ...page, providers: providers?.results ?? [] }, lit, ctx, t);
      return { model, nodes: catalogNodes(model), refreshMs: null };
    }
    case "search": {
      const page = Number(query.page);
      const [titles, found] = await Promise.all([
        loadTitleContext(fetch),
        // `showBlocked=1` : les masqués viennent toujours, le masquage se fait ici (`masked=hide`).
        fetch.get<VigieSearchResponse>("/search", {
          q: text(query.q).trim(), mode: fetch.fresh ? "full" : "swift", lang: ctx.lang, showBlocked: "1",
          page: Number.isInteger(page) && page > 1 && page <= 50 ? String(page) : "1",
          exact: query.exact === "1" ? "1" : undefined,
        }),
      ]);
      if (!found) return none(null);
      const shown = [...(found.top?.kind === "media" ? [found.top.item] : []), ...found.movies, ...found.series];
      const lit = await withChannels(fetch, titles, shown, ctx, t);
      const model = searchPage(found, query.masked === "hide", lit, ctx.platform, t);
      return { model, nodes: searchNodes(model), refreshMs: null };
    }
  }
}

/**
 * L'état de la vue, tel que lu : l'app le repose à chaque relecture (clés réservées et vides retirées). Un lien
 * profond n'en est pas : relu, il rouvrirait sa feuille.
 */
function viewState(query: Query): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(query)) {
    if (typeof value !== "string" || value === "" || (VIEW_RESERVED_PARAMS as readonly string[]).includes(key) || key === "format" || key === "fresh") continue;
    if (DEEP_LINK_KEYS.includes(key)) continue;
    out[key] = value.slice(0, 200);
  }
  return out;
}

export async function hubView(app: FastifyInstance, request: FastifyRequest, ctx: ViewContext) {
  const query = (request.query ?? {}) as Query;
  const q = text(query.q).trim();
  const tab = oneOf(query.tab, HUB_TABS, "discover");
  const shown = q.length >= MIN_SEARCH ? "search" as const : tab;
  const fetch = selfFetch(app, request);
  const reading = tabModel(fetch, shown, query, ctx);
  const [header, result] = await Promise.all([loadHubHeader(fetch, ctx, reading), reading]);
  const head = hubHeader(tab, q, header.counts, header.navLabels, ctx.lang, translator(ctx.lang));
  if (query.format === "model") return { view: "hub", tab: shown, header: head, model: result.model };
  return toWire(hubDocument(head, shown, viewState(query), result.nodes, fetch.late?.refresh(result.refreshMs) ?? result.refreshMs, deepLinkOpen(query)));
}

/** La page suivante du Catalogue : `GET /views/hub/more?…&page=n` → `{ items, more }`. */
export async function hubMore(app: FastifyInstance, request: FastifyRequest, ctx: ViewContext) {
  const query = (request.query ?? {}) as Query;
  const result = await tabModel(selfFetch(app, request), "catalog", query, ctx);
  const grid = result.nodes.find((n): n is Extract<ViewNode, { kind: "grid" }> => n.kind === "grid");
  return serveMore(grid?.items ?? [], grid?.more ?? null);
}
