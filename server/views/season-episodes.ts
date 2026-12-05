/* ------------------------------------------------------------------ */
/*  Vigie — Les épisodes d'une saison : `GET /views/season?title&season` */
/* ------------------------------------------------------------------ */

/*
 * La feuille d'une saison (ouverte d'une ligne de saison) et la saison
 * OUVERTE dans la fiche (M-16) se lisent pareil : les épisodes de TMDB (par
 * le relais Jellyseerr), l'état de chaque épisode (Sonarr), l'heure de
 * diffusion (Sonarr) — puis les lignes de `episode-rows`.
 */

import type { FastifyInstance, FastifyRequest } from "fastify";
import type { SeerrTvDetail } from "../../src/api/types";
import type { SeriesEpisodeStates } from "../../src/api/types-releases";
import { numberingMatches } from "../../src/utils/season-status";
import { VIEW_CONTRACT } from "./contract/viewContract";
import type { ViewDocument } from "./contract/viewContractNodes";
import { episodeRows, type EpisodeRowModel, type SeasonEpisode, type SeasonEpisodesModel } from "./models/episode-rows";
import { seasonName } from "./models/season-pick";
import type { TitleBodyModel } from "./models/title-body";
import { titleParam } from "./params";
import { episodeList } from "./schema/sheets-doc";
import { toWire } from "./schema/wire";
import { selfFetch, type SelfFetch } from "./sources/self-fetch";
import { translator, type Translate } from "./text";
import type { ViewContext } from "./view-context";

export type { SeasonEpisode } from "./models/episode-rows";

/** Au plus autant d'épisodes par saison (un animé en une saison de 1 000 épisodes reste lisible). */
const MAX_EPISODES = 200;

interface SeasonRead { name?: string; episodes: SeasonEpisode[]; states: SeriesEpisodeStates | null; times: Record<string, string> }

async function readSeason(fetch: SelfFetch, tmdbId: number, season: number, lang: string,
  states?: SeriesEpisodeStates | null): Promise<SeasonRead> {
  const [detail, read, times] = await Promise.all([
    fetch.get<{ name?: string; episodes?: SeasonEpisode[] }>(`/seerr/api/v1/tv/${tmdbId}/season/${season}`, { language: lang, _lang: lang }),
    states !== undefined ? Promise.resolve(states) : fetch.get<SeriesEpisodeStates>("/episodes/states", { tmdbId: String(tmdbId) }),
    fetch.get<{ times?: Record<string, string> }>("/calendar/airtimes", { tmdbId: String(tmdbId) }),
  ]);
  return { name: detail?.name, episodes: (detail?.episodes ?? []).slice(0, MAX_EPISODES), states: read, times: times?.times ?? {} };
}

const runtimeOf = (detail: SeerrTvDetail | null): number | null =>
  ((detail as { episodeRunTime?: number[] } | null)?.episodeRunTime ?? []).find((n) => n > 0) ?? null;

/** La saison ouverte dans la fiche ; `null` si TMDB ne dit rien d'elle. */
export async function loadSeasonEpisodes(
  fetch: SelfFetch, tmdbId: number, season: number, detail: SeerrTvDetail, states: SeriesEpisodeStates | null,
  locks: ReadonlyMap<number, number>, seasons: NonNullable<TitleBodyModel["seasons"]>, ctx: ViewContext, t: Translate,
): Promise<SeasonEpisodesModel | null> {
  const read = await readSeason(fetch, tmdbId, season, ctx.lang, states);
  if (read.episodes.length === 0) return null;
  const regular = (detail.seasons ?? []).filter((s) => s.seasonNumber > 0).length;
  const rows = episodeRows({ season, episodes: read.episodes, states: read.states, airTimes: read.times, lock: locks.get(season),
    same: numberingMatches(read.states ?? undefined, regular), runtime: runtimeOf(detail) }, ctx, t);
  const line = seasons.items.find((s) => s.number === season);
  // « 10 épisodes · 2011 · Disponible en partie » : l'état de la saison en MOTS (sa pastille n'en garde que le court).
  const detailLine = [line?.detail ?? t("episodeCount", { count: rows.length }), line?.state?.label].filter(Boolean).join(" · ");
  return { selected: season, detail: detailLine, rows };
}

export function seasonEpisodesDocument(
  tmdbId: number, season: number, name: string | undefined, rows: readonly EpisodeRowModel[], t: Translate,
): ViewDocument {
  return {
    contract: VIEW_CONTRACT, open: null, title: seasonName(name, season, t), subtitle: t("episodeCount", { count: rows.length }),
    state: { title: `tv:${tmdbId}`, season: String(season) },
    // Ce qui vient bientôt ou descend se relit plus vite.
    refreshMs: rows.some((r) => r.soon || r.state?.state === "downloading") ? 20_000 : null,
    toolbar: [], body: [episodeList(rows, t("noEpisodeDates"))],
  };
}

export async function seasonView(app: FastifyInstance, request: FastifyRequest, ctx: ViewContext) {
  const query = (request.query ?? {}) as Record<string, unknown>;
  const title = titleParam(query.title);
  const season = Number(query.season);
  const t = translator(ctx.lang);
  if (!title || title.mediaType !== "tv" || !Number.isInteger(season) || season < 0 || season > 200) return toWire(seasonEpisodesDocument(0, 0, undefined, [], t));
  const fetch = selfFetch(app, request);
  const [read, show] = await Promise.all([
    readSeason(fetch, title.tmdbId, season, ctx.lang),
    fetch.get<SeerrTvDetail>(`/seerr/api/v1/tv/${title.tmdbId}`, { language: ctx.lang, _lang: ctx.lang }),
  ]);
  const regular = (show?.seasons ?? []).filter((s) => s.seasonNumber > 0).length;
  const rows = episodeRows({ season, episodes: read.episodes, states: read.states, airTimes: read.times,
    lock: show?.mediaInfo?.seasons?.find((s) => s.seasonNumber === season)?.status,
    same: numberingMatches(read.states ?? undefined, regular), runtime: runtimeOf(show) }, ctx, t);
  return toWire(seasonEpisodesDocument(title.tmdbId, season, read.name, rows, t));
}
