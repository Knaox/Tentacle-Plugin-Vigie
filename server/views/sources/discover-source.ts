/* ------------------------------------------------------------------ */
/*  Vigie — Ce que « Découvrir » lit, en une fois                       */
/* ------------------------------------------------------------------ */

/*
 * Les six rangées passent par le relais Jellyseerr de Vigie (`/seerr/*` : liste
 * blanche, contrôle parental, `_lang`), exactement comme le bundle ; la
 * semaine et vos demandes, par les routes de Vigie.
 */

import type { LocalRequestsResponse, SeerrPagedResponse, SeerrSearchResult } from "../../../src/api/types";
import type { CalendarResponse, ProgressItem } from "../../../src/api/types-releases";
import { DEFAULT_FILTERS, discoverQuery } from "../../../src/api/discover-query";
import { regionForLanguage } from "../../../src/utils/region";
import { applyLocalDays } from "../calendar-days";
import { addDays, todayOf } from "../format";
import type { Provider } from "../models/calendar-entry";
import type { DiscoverData, RailId } from "../models/discover-page";
import { requestsStrip, weekStrip } from "../models/discover-strips";
import { countByGroup } from "../../../src/requests/requestGroups";
import type { Translate } from "../text";
import type { ViewContext } from "../view-context";
import type { SelfFetch } from "./self-fetch";
import type { TitleContext } from "./title-context";

/** Une page de découverte Jellyseerr par le relais de Vigie. */
export function seerrDiscover(fetch: SelfFetch, path: string, params: Record<string, string>, lang: string) {
  return fetch.get<SeerrPagedResponse>(`/seerr${path}`, { ...params, _lang: lang });
}

function rail(fetch: SelfFetch, id: RailId, today: string, lang: string): Promise<SeerrPagedResponse | null> {
  if (id === "trending") return seerrDiscover(fetch, "/api/v1/discover/trending", { page: "1" }, lang);
  const spec = {
    movies: { type: "movies", filters: {} }, series: { type: "tv", filters: {} }, anime: { type: "anime", filters: {} },
    upcoming: { type: "movies", filters: {}, upcoming: true },
    top: { type: "movies", filters: { sortBy: "vote_average", ratingMin: 7 } },
  }[id] as { type: "movies" | "tv" | "anime"; filters: Partial<typeof DEFAULT_FILTERS>; upcoming?: boolean };
  // Le pays des plateformes : le repli du catalogue est les États-Unis (inchangé).
  const q = discoverQuery(spec.type, 1, { ...DEFAULT_FILTERS, ...spec.filters }, false, spec.upcoming ? today : undefined, "US");
  return seerrDiscover(fetch, q.path, q.params, lang);
}

const RAILS: readonly RailId[] = ["trending", "movies", "series", "upcoming", "anime", "top"];

export async function loadDiscoverData(fetch: SelfFetch, titles: TitleContext, ctx: ViewContext, t: Translate): Promise<DiscoverData> {
  const today = todayOf(ctx);
  const region = regionForLanguage(ctx.lang, "FR");
  const week = { region, from: today, to: addDays(today, 6) };
  const [rails, requests, progress, mine, providers] = await Promise.all([
    Promise.all(RAILS.map((id) => rail(fetch, id, today, ctx.lang))),
    fetch.get<LocalRequestsResponse>("/requests", { page: "1", limit: "100" }),
    fetch.get<{ items: ProgressItem[] }>("/requests/progress"),
    fetch.get<CalendarResponse>("/calendar/personal", { ...week, all: "1" }),
    fetch.get<{ results: Provider[] }>("/calendar/providers", { region }),
  ]);
  const own = applyLocalDays(mine?.items ?? [], ctx.timeZone).filter((i) => i.date >= today && i.date <= week.to)
    .sort((a, b) => a.date.localeCompare(b.date));
  // Rien pour soi cette semaine : ce que tout le monde attend (lu seulement alors).
  const global = own.length > 0 ? null : await fetch.get<CalendarResponse>("/calendar/global", week);
  const byId = new Map((progress?.items ?? []).map((p) => [p.id, p]));
  const list = (requests?.results ?? []).map((r) => {
    const status = byId.get(r.id)?.status;
    return status && status !== r.status ? { ...r, status } : r;
  });
  const results = (r: SeerrPagedResponse | null): SeerrSearchResult[] => r?.results ?? [];
  return {
    rails: Object.fromEntries(RAILS.map((id, i) => [id, results(rails[i])])) as Record<RailId, SeerrSearchResult[]>,
    requests: requests ? requestsStrip(list, byId, titles.gapsOf, countByGroup(requests.stats?.byStatus).active, ctx, t) : null,
    week: weekStrip(own, applyLocalDays(global?.items ?? [], ctx.timeZone), ctx, t, titles),
    providers: providers?.results ?? [],
  };
}
