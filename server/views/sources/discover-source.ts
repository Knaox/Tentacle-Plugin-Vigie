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
import { within, type SelfFetch } from "./self-fetch";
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

/** Ce que « Découvrir » a lu, avant d'être habillé des titres du compte. */
export interface DiscoverRead {
  today: string;
  to: string;
  rails: Record<RailId, SeerrSearchResult[]>;
  requests: LocalRequestsResponse | null;
  progress: ProgressItem[];
  mine: CalendarResponse | null;
  global: CalendarResponse | null;
  providers: Provider[];
  /** La semaine est venue en retard : elle se pose au pied de la page (`late.ts`). */
  weekLast: boolean;
}

/** Le temps laissé, une fois la première rangée là, à ce qui se lit en plusieurs fois : les demandes en cours, la semaine. */
const AFTER_MS = 90;
/**
 * Celui laissé aux autres rangées, lues d'un trait en même temps que la première : elles s'attendent, sinon chacune
 * pousserait les suivantes en arrivant. Un service en panne ne retient pas la page plus longtemps que cela.
 */
const ROW_MS = 1_500;

/**
 * Tout part ensemble. La vitrine et sa rangée (les tendances) s'attendent ; le
 * reste a son temps compté, et vient à la relecture de la vue s'il le dépasse.
 */
export async function readDiscover(fetch: SelfFetch, ctx: ViewContext): Promise<DiscoverRead> {
  const today = todayOf(ctx);
  const region = regionForLanguage(ctx.lang, "FR");
  const week = { region, from: today, to: addDays(today, 6) };
  const rails = RAILS.map((id) => rail(fetch, id, today, ctx.lang));
  const strips = [
    fetch.get<{ items: ProgressItem[] }>("/requests/progress"),
    fetch.get<CalendarResponse>("/calendar/personal", { ...week, all: "1" }),
    fetch.get<{ results: Provider[] }>("/calendar/providers", { region }),
  ] as const;
  const requests = fetch.get<LocalRequestsResponse>("/requests", { page: "1", limit: "100" });
  await rails[0];
  const [shown, progress, mine, providers] = await Promise.all([
    Promise.all(rails.map((reading) => within(fetch, reading, ROW_MS))),
    within(fetch, strips[0], AFTER_MS), within(fetch, strips[1], AFTER_MS), within(fetch, strips[2], ROW_MS),
  ]);
  // Rien pour soi cette semaine : ce que tout le monde attend (lu seulement alors).
  const own = ownWeek(mine, today, week.to, ctx);
  const global = own.length > 0 || !mine ? null : await within(fetch, fetch.get<CalendarResponse>("/calendar/global", week), AFTER_MS);
  const weekLast = fetch.late?.trailing("week", !mine || (own.length === 0 && !global)) ?? false;
  return {
    weekLast, today, to: week.to, requests: await requests, progress: progress?.items ?? [], mine, global, providers: providers?.results ?? [],
    rails: Object.fromEntries(RAILS.map((id, i) => [id, shown[i]?.results ?? []])) as Record<RailId, SeerrSearchResult[]>,
  };
}

function ownWeek(mine: CalendarResponse | null, from: string, to: string, ctx: ViewContext) {
  return applyLocalDays(mine?.items ?? [], ctx.timeZone).filter((i) => i.date >= from && i.date <= to)
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function discoverData(read: DiscoverRead, titles: TitleContext, ctx: ViewContext, t: Translate): DiscoverData {
  const byId = new Map(read.progress.map((p) => [p.id, p]));
  const list = (read.requests?.results ?? []).map((r) => {
    const status = byId.get(r.id)?.status;
    return status && status !== r.status ? { ...r, status } : r;
  });
  const own = ownWeek(read.mine, read.today, read.to, ctx);
  return {
    rails: read.rails,
    requests: read.requests ? requestsStrip(list, byId, titles.gapsOf, countByGroup(read.requests.stats?.byStatus).active, ctx, t) : null,
    week: read.mine ? weekStrip(own, applyLocalDays(read.global?.items ?? [], ctx.timeZone), ctx, t, titles) : null,
    providers: read.providers,
    weekLast: read.weekLast,
  };
}
