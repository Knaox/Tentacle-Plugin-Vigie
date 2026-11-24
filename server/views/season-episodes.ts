/* ------------------------------------------------------------------ */
/*  Vigie — Les épisodes d'une saison : `GET /views/season?title&season` */
/* ------------------------------------------------------------------ */

/*
 * Portage d'`EpisodeList` (l'accordéon de la fiche, chargé au dépliage) en
 * feuille : numéro, nom (« Épisode 4 » si TMDB n'en a pas), date et heure
 * LOCALES (Sonarr d'abord), « Dans 3 jours » pour ce qui vient, et l'état de
 * l'épisode lui-même (`episodeStatus`, partagé).
 */

import type { FastifyInstance, FastifyRequest } from "fastify";
import type { SeriesEpisodeStates } from "../../src/api/types-releases";
import { episodeStatus } from "../../src/utils/season-status";
import { VIEW_CONTRACT } from "./contract/viewContract";
import type { ViewDocument, ViewListItem } from "./contract/viewContractNodes";
import { airTimeOf, localDayFromUtc, todayOf } from "./format";
import { shortDate } from "./models/channel";
import { seasonName } from "./models/season-pick";
import { stateBadge } from "./models/state-badge";
import { titleParam } from "./params";
import { image, stateBadge as badge } from "./schema/build";
import { toWire } from "./schema/wire";
import { selfFetch } from "./sources/self-fetch";
import { translator, type Translate } from "./text";
import type { ViewContext } from "./view-context";

export interface SeasonEpisode { episodeNumber: number; name?: string; airDate?: string; stillPath?: string }

function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / 86_400_000);
}

export function seasonEpisodesDocument(
  tmdbId: number, season: number, name: string | undefined, episodes: readonly SeasonEpisode[],
  states: SeriesEpisodeStates | null, airTimes: Readonly<Record<string, string>>, ctx: ViewContext, t: Translate,
): ViewDocument {
  const today = todayOf(ctx);
  const items = episodes.map((ep): ViewListItem => {
    const at = airTimes[`S${season}E${ep.episodeNumber}`] ?? null;
    // Le jour LOCAL de la diffusion quand Sonarr donne l'heure, sinon la date de la chaîne.
    const day = localDayFromUtc(at, ctx.timeZone) ?? ep.airDate ?? null;
    const time = airTimeOf(at, ctx);
    const date = day ? (time ? t("episodeAirTime", { date: shortDate(day, ctx), time }) : shortDate(day, ctx)) : t("dateTba");
    const until = day ? daysBetween(today, day) : -1;
    const soon = until < 0 ? null : until === 0 ? t("airsToday") : until === 1 ? t("airsTomorrow") : t("airsInDays", { count: until });
    const status = badge(stateBadge(episodeStatus(states ?? undefined, season, ep.episodeNumber, ep.airDate), ctx.platform, t));
    return {
      id: `e${ep.episodeNumber}`, title: `${ep.episodeNumber}. ${ep.name || t("episodeFallback", { number: ep.episodeNumber })}`,
      subtitle: date, text: null, image: image(ep.stillPath ? `https://image.tmdb.org/t/p/w300${ep.stillPath}` : null, null), icon: null,
      badges: [status, soon && !status ? { label: soon, tone: "info" as const } : null].filter((b): b is NonNullable<typeof b> => b !== null),
      meta: [], logos: [], progress: null, subject: null, open: null, primary: null, actions: [], controls: [], detail: [],
    };
  });
  return {
    contract: VIEW_CONTRACT, open: null, title: seasonName(name, season, t), subtitle: t("episodeCount", { count: episodes.length }),
    state: { title: `tv:${tmdbId}`, season: String(season) }, refreshMs: items.some((i) => i.badges.some((b) => b.tone === "info")) ? 20_000 : null,
    toolbar: [], body: [{ kind: "list", thumb: "square", total: items.length, items, more: null, select: null,
      empty: { icon: null, title: t("noEpisodeDates"), text: null, action: null } }],
  };
}

export async function seasonView(app: FastifyInstance, request: FastifyRequest, ctx: ViewContext) {
  const query = (request.query ?? {}) as Record<string, unknown>;
  const title = titleParam(query.title);
  const season = Number(query.season);
  const t = translator(ctx.lang);
  if (!title || title.mediaType !== "tv" || !Number.isInteger(season) || season < 0 || season > 200) return toWire(seasonEpisodesDocument(0, 0, undefined, [], null, {}, ctx, t));
  const fetch = selfFetch(app, request);
  const [detail, states, times] = await Promise.all([
    fetch.get<{ name?: string; episodes?: SeasonEpisode[] }>(`/seerr/api/v1/tv/${title.tmdbId}/season/${season}`, { language: ctx.lang, _lang: ctx.lang }),
    fetch.get<SeriesEpisodeStates>("/episodes/states", { tmdbId: String(title.tmdbId) }),
    fetch.get<{ times?: Record<string, string> }>("/calendar/airtimes", { tmdbId: String(title.tmdbId) }),
  ]);
  return toWire(seasonEpisodesDocument(title.tmdbId, season, detail?.name, (detail?.episodes ?? []).slice(0, 200), states, times?.times ?? {}, ctx, t));
}
