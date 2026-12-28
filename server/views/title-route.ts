/* ------------------------------------------------------------------ */
/*  Vigie — La fiche d'un titre : `GET /views/title?title=movie:603`     */
/* ------------------------------------------------------------------ */

/*
 * Ce que `MediaDetailModal` lisait en quinze requêtes, lu ici en parallèle
 * par les routes de Vigie (relais Jellyseerr compris) : la fiche, les
 * saisons demandées localement, les semblables, la saga, l'état de chaque
 * épisode (Sonarr), les profils et l'état du compte ; le verdict de sortie se
 * tire de la fiche. Seule la fiche s'attend : la saga et les semblables, au
 * pied de la vue, viennent à sa relecture s'ils tardent.
 * `locked` / `profile` : « Ajouter des saisons » d'une demande existante.
 */

import type { FastifyInstance, FastifyRequest } from "fastify";
import type { SeerProfile, SeerrMovieDetail, SeerrPagedResponse, SeerrSearchResult, SeerrTvDetail } from "../../src/api/types";
import type { AvailabilityVerdict, SeriesEpisodeStates } from "../../src/api/types-releases";
import { regionForLanguage } from "../../src/utils/region";
import { isAnimeTitle, seasonLocks } from "../../src/utils/season-locks";
import { defaultSeason } from "./models/episode-rows";
import { seasonPick } from "./models/season-pick";
import { titleBody } from "./models/title-body";
import { titleHeader } from "./models/title-header";
import { text, titleParam } from "./params";
import { loadSeasonEpisodes } from "./season-episodes";
import { loadDetail } from "./seasons-route";
import { selfFetch, within } from "./sources/self-fetch";
import { loadTitleContext } from "./sources/title-context";
import { withChannels } from "./sources/channels";
import { translator } from "./text";
import { restrictedDocument, titleDocument } from "./schema/sheets-doc";
import { toWire } from "./schema/wire";
import type { ViewContext } from "./view-context";
import type { TitleRef } from "./model";
import { classifyAvailability } from "../availability";
import { parseDetailToMeta, type SeerrDetailRaw } from "../tmdb-fetch";

/** Le temps laissé, la fiche lue, à la saga et aux semblables ; et à Sonarr, depuis le départ. */
const FOOT_MS = 80;
const SONARR_MS = 400;

/** Par où ce titre est sorti, d'après la fiche qu'on vient de lire (la route groupée la relirait chez Jellyseerr). */
function verdictOf(title: TitleRef, detail: SeerrMovieDetail | SeerrTvDetail, region: string): AvailabilityVerdict {
  return classifyAvailability(parseDetailToMeta(detail as unknown as SeerrDetailRaw, title, region));
}

export async function titleView(app: FastifyInstance, request: FastifyRequest, ctx: ViewContext) {
  const query = (request.query ?? {}) as Record<string, unknown>;
  const title = titleParam(query.title);
  const t = translator(ctx.lang);
  if (!title) return { view: "title", model: null };
  const fetch = selfFetch(app, request);
  const lang = { language: ctx.lang, _lang: ctx.lang };
  const tv = title.mediaType === "tv";
  const read = `/seerr/api/v1/${title.mediaType}/${title.tmdbId}`;
  const raw = text(query.season, 4);
  const asked = raw === "" ? Number.NaN : Number(raw);
  const similarRead = fetch.get<SeerrPagedResponse>(`${read}/similar`, lang);
  // La saison que la fiche ouvrira, demandée sans attendre de la connaître : celle du client, sinon la première. Le
  // relais la garde — juste, elle est là quand la fiche arrive ; fausse, elle sert au premier clic.
  if (tv) void fetch.get(`${read}/season/${Number.isInteger(asked) && asked >= 0 ? asked : 1}`, lang);
  const [titles, { detail, restricted }, lookup, episodes, profiles] = await Promise.all([
    loadTitleContext(fetch),
    loadDetail<SeerrMovieDetail & SeerrTvDetail>(fetch, read, ctx.lang),
    tv ? fetch.get<{ seasons: number[] }>("/requests/lookup", { mediaType: "tv", tmdbId: String(title.tmdbId) }) : Promise.resolve(null),
    tv ? within(fetch, fetch.get<SeriesEpisodeStates>("/episodes/states", { tmdbId: String(title.tmdbId) }), SONARR_MS) : Promise.resolve(null),
    fetch.get<{ profiles: SeerProfile[] }>("/profiles"),
  ]);
  if (restricted) return query.format === "model"
    ? { view: "title", restricted: { title: t("restrictedTitle"), text: t("restrictedTitleHint") }, model: null }
    : toWire(restrictedDocument(t("restrictedTitle"), t("restrictedTitleHint")));
  if (!detail) return { view: "title", model: null };
  const collectionId = !tv ? detail.collection?.id : undefined;
  const [similar, collection] = await Promise.all([
    within(fetch, similarRead, FOOT_MS),
    collectionId ? within(fetch, fetch.get<{ parts?: SeerrSearchResult[] }>(`/seerr/api/v1/collection/${collectionId}`, lang), FOOT_MS) : Promise.resolve(null),
  ]);

  const locked = text(query.locked, 200).split(",").map(Number).filter((n) => Number.isInteger(n) && n >= 0);
  const local = lookup?.seasons ?? [];
  // `statusOf` ne lit de la fiche que son statut et ce qui descend (types de Jellyseerr plus larges).
  const status = titles.statusOf({ id: title.tmdbId, mediaType: title.mediaType, mediaInfo: detail.mediaInfo as never });
  const pick = tv ? seasonPick(detail, local, titles.specialSeasons, profiles?.profiles ?? [],
    isAnimeTitle(detail, { originCountry: (detail as { originCountry?: string[] }).originCountry }), ctx.platform, t, locked,
    text(query.profile, 80) || null) : null;
  const verdict = verdictOf(title, detail, regionForLanguage(ctx.lang, "FR"));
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
  const shown = !body.seasons ? null : body.seasons.items.some((s) => s.number === asked) ? asked
    : defaultSeason(body.seasons.items, (detail as SeerrTvDetail).nextEpisodeToAir?.seasonNumber ?? null);
  const seasonEpisodes = tv && shown !== null && body.seasons
    ? await loadSeasonEpisodes(fetch, title.tmdbId, shown, detail as SeerrTvDetail, episodes, locks, body.seasons, ctx, t) : null;
  const model = {
      header: titleHeader({
        title, detail, status, verdict, profiles: profiles?.profiles ?? [], maskedAllowed: titles.maskedAllowed,
        // Notre file n'a pas répondu : une saison demandée y passerait pour libre. Rien ne s'offre dans le doute.
        freeSeasons: pick && lookup ? pick.seasons.filter((s) => s.free).length : 0,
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
  const doc = titleDocument(model.header, model.body, pick, state, seasonEpisodes);
  return toWire({ ...doc, refreshMs: fetch.late?.refresh(doc.refreshMs) ?? doc.refreshMs });
}
