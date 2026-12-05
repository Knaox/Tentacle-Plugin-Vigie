/* ------------------------------------------------------------------ */
/*  Vigie — La fiche d'un titre : `GET /views/title?title=movie:603`     */
/* ------------------------------------------------------------------ */

/*
 * Ce que `MediaDetailModal` lisait en quinze requêtes, lu ici en parallèle
 * par les routes de Vigie (relais Jellyseerr compris) : la fiche, les
 * saisons demandées localement, les semblables, la saga, le verdict de
 * sortie, l'état de chaque épisode (Sonarr), les profils et l'état du compte.
 * `locked` / `profile` : « Ajouter des saisons » d'une demande existante.
 */

import type { FastifyInstance, FastifyRequest } from "fastify";
import type { SeerProfile, SeerrMovieDetail, SeerrPagedResponse, SeerrSearchResult, SeerrTvDetail } from "../../src/api/types";
import type { AvailabilityResponse, SeriesEpisodeStates } from "../../src/api/types-releases";
import { regionForLanguage } from "../../src/utils/region";
import { isAnimeTitle, seasonLocks } from "../../src/utils/season-locks";
import { defaultSeason } from "./models/episode-rows";
import { seasonPick } from "./models/season-pick";
import { titleBody } from "./models/title-body";
import { titleHeader } from "./models/title-header";
import { text, titleParam } from "./params";
import { loadSeasonEpisodes } from "./season-episodes";
import { loadDetail } from "./seasons-route";
import { selfFetch } from "./sources/self-fetch";
import { loadTitleContext } from "./sources/title-context";
import { withChannels } from "./sources/channels";
import { translator } from "./text";
import { restrictedDocument, titleDocument } from "./schema/sheets-doc";
import { toWire } from "./schema/wire";
import type { ViewContext } from "./view-context";

export async function titleView(app: FastifyInstance, request: FastifyRequest, ctx: ViewContext) {
  const query = (request.query ?? {}) as Record<string, unknown>;
  const title = titleParam(query.title);
  const t = translator(ctx.lang);
  if (!title) return { view: "title", model: null };
  const fetch = selfFetch(app, request);
  const lang = { language: ctx.lang, _lang: ctx.lang };
  const tv = title.mediaType === "tv";
  const [titles, { detail, restricted }, lookup, similar, verdicts, episodes, profiles] = await Promise.all([
    loadTitleContext(fetch),
    loadDetail<SeerrMovieDetail & SeerrTvDetail>(fetch, `/seerr/api/v1/${title.mediaType}/${title.tmdbId}`, ctx.lang),
    tv ? fetch.get<{ seasons: number[] }>("/requests/lookup", { mediaType: "tv", tmdbId: String(title.tmdbId) }) : Promise.resolve(null),
    fetch.get<SeerrPagedResponse>(`/seerr/api/v1/${title.mediaType}/${title.tmdbId}/similar`, lang),
    fetch.post!<AvailabilityResponse>("/availability", { items: [title], region: regionForLanguage(ctx.lang, "FR") }),
    tv ? fetch.get<SeriesEpisodeStates>("/episodes/states", { tmdbId: String(title.tmdbId) }) : Promise.resolve(null),
    fetch.get<{ profiles: SeerProfile[] }>("/profiles"),
  ]);
  if (restricted) return query.format === "model"
    ? { view: "title", restricted: { title: t("restrictedTitle"), text: t("restrictedTitleHint") }, model: null }
    : toWire(restrictedDocument(t("restrictedTitle"), t("restrictedTitleHint")));
  if (!detail) return { view: "title", model: null };
  const collectionId = !tv ? detail.collection?.id : undefined;
  const collection = collectionId
    ? await fetch.get<{ parts?: SeerrSearchResult[] }>(`/seerr/api/v1/collection/${collectionId}`, lang) : null;

  const locked = text(query.locked, 200).split(",").map(Number).filter((n) => Number.isInteger(n) && n >= 0);
  const local = lookup?.seasons ?? [];
  // `statusOf` ne lit de la fiche que son statut et ce qui descend (types de Jellyseerr plus larges).
  const status = titles.statusOf({ id: title.tmdbId, mediaType: title.mediaType, mediaInfo: detail.mediaInfo as never });
  const pick = tv ? seasonPick(detail, local, titles.specialSeasons, profiles?.profiles ?? [],
    isAnimeTitle(detail, { originCountry: (detail as { originCountry?: string[] }).originCountry }), ctx.platform, t, locked,
    text(query.profile, 80) || null) : null;
  const verdict = verdicts?.results?.find((v) => v.tmdbId === title.tmdbId && v.mediaType === title.mediaType) ?? null;
  const parts = (collection?.parts ?? []).map((p) => ({ ...p, mediaType: "movie" as const }));
  const alike = (similar?.results ?? []).map((s) => ({ ...s, mediaType: s.mediaType ?? title.mediaType }));
  // La sortie de la saga et des similaires (« En streaming · 2003 »), en un appel.
  const lit = await withChannels(fetch, titles, [...parts, ...alike], ctx, t);
  const locks = seasonLocks(detail.mediaInfo, [...local, ...locked]);
  const body = titleBody({
    detail, mediaType: title.mediaType, verdict, episodes, locks,
    collection: parts,
    similar: alike,
  }, lit, ctx, t);
  // La saison ouverte (M-16) : celle que le client a choisie (`season`), sinon celle de la règle ; ses épisodes.
  const raw = text(query.season, 4);
  const asked = raw === "" ? Number.NaN : Number(raw);
  const shown = !body.seasons ? null : body.seasons.items.some((s) => s.number === asked) ? asked
    : defaultSeason(body.seasons.items, (detail as SeerrTvDetail).nextEpisodeToAir?.seasonNumber ?? null);
  const seasonEpisodes = tv && shown !== null && body.seasons
    ? await loadSeasonEpisodes(fetch, title.tmdbId, shown, detail as SeerrTvDetail, episodes, locks, body.seasons, ctx, t) : null;
  const model = {
      header: titleHeader({
        title, detail, status, verdict, profiles: profiles?.profiles ?? [], maskedAllowed: titles.maskedAllowed,
        freeSeasons: pick ? pick.seasons.filter((s) => s.free).length : 0,
        // La bande-annonce, l'hôte la cherche lui-même (catalogue du serveur, TMDB) : le geste est toujours offert.
        hasTrailer: true,
        marks: titles.marksOf(`${title.mediaType}:${title.tmdbId}`),
      }, ctx, t),
      body,
      seasonsForm: pick,
      episodes: seasonEpisodes,
  };
  if (query.format === "model") return { view: "title", model };
  const state: Record<string, string> = { title: `${title.mediaType}:${title.tmdbId}` };
  if (locked.length > 0) state.locked = locked.join(",");
  if (seasonEpisodes) state.season = String(seasonEpisodes.selected);
  return toWire(titleDocument(model.header, model.body, pick, state, seasonEpisodes));
}
