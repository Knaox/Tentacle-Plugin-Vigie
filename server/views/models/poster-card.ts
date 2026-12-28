/* ------------------------------------------------------------------ */
/*  Vigie — Une affiche de titre hors bibliothèque, décidée ici         */
/* ------------------------------------------------------------------ */

/*
 * Portage de `PosterCard`, `MarkPlate`, `ChannelLine`, `GapLine` et des règles
 * de `usePosterGestures` : le bandeau d'état, les marques (rien deux fois),
 * la note (la sienne sur 5, sinon celle de TMDB), la ligne « canal » ou ce
 * qui manque, et les gestes — Demander (film), Choisir les saisons (série),
 * Regarder (bibliothèque), Demander d'autres saisons, Ma liste / J'aime /
 * Noter par l'HÔTE. Un titre masqué ne se demande que si l'administrateur
 * le permet. La carte est la même dans Découvrir, le Catalogue, la recherche,
 * une filmographie, une saga.
 */

import type { SeerrSearchResult } from "../../../src/api/types";
import type { TitleMarks } from "../../../src/hub/marks-merge";
import { isMaskedItem } from "../../../src/search/masked";
import type { TitleStatus } from "../../../src/utils/title-state";
import { tmdbImage } from "../format";
import type { ActionModel, StateBadgeModel, TitleRef } from "../model";
import type { Translate } from "../text";
import type { ViewPlatform } from "../view-context";
import { stateBadge } from "./state-badge";

export interface PosterInput {
  item: SeerrSearchResult;
  status: TitleStatus | null;
  /** `undefined` : pas pu les lire ; les bascules ne disent alors aucun état. */
  marks: TitleMarks | null | undefined;
  /** Une série là en partie : reste-t-il des saisons que personne n'a demandées ? */
  freeSeasons?: boolean;
  /** La ligne sous l'affiche : le canal (« Au cinéma »), ou ce qui manque (« Il manque 2 saisons »). */
  caption: { kind: "channel" | "gap"; text: string } | null;
  /** L'administrateur laisse demander les titres masqués. */
  maskedAllowed: boolean;
  /** Le « + » rapide (désactivé là où le bundle ne l'offrait pas : séries de la recherche). */
  quickRequest: boolean;
}

export interface PosterCardModel {
  key: string;
  title: TitleRef;
  name: string;
  year: string;
  imageUrl: string | null;
  /** Le fond 16:9 du titre (w780) : la mini-carte de son aperçu s'y pose. */
  backdropUrl: string | null;
  state: StateBadgeModel | null;
  /** Les marques à montrer, en mots (la plaque d'icônes de l'app). */
  marks: string[];
  /** Note sur 10 (TMDB), ou la sienne. */
  rating: { value: number; mine: boolean } | null;
  caption: string | null;
  /** La ligne de SORTIE (« En streaming »), dite avec l'année sous l'affiche (`ChannelLine`). */
  channel: string | null;
  masked: string | null;
  open: ActionModel;
  primary: ActionModel | null;
  actions: ActionModel[];
}

/** La légende de sortie d'un titre, si l'écran l'a lue (`withChannels`). */
export function channelCaption(titles: { channelOf?(key: string): string | null }, item: Pick<SeerrSearchResult, "id" | "mediaType">): PosterInput["caption"] {
  const text = titles.channelOf?.(`${item.mediaType}:${item.id}`) ?? null;
  return text ? { kind: "channel", text } : null;
}

export const mediaName = (item: Pick<SeerrSearchResult, "title" | "name">): string => item.title ?? item.name ?? "";
export const mediaYear = (item: Pick<SeerrSearchResult, "releaseDate" | "firstAirDate">): string =>
  (item.releaseDate ?? item.firstAirDate ?? "").slice(0, 4);

export function titleRefOf(item: SeerrSearchResult): TitleRef {
  return { mediaType: item.mediaType === "tv" ? "tv" : "movie", tmdbId: item.id };
}

/** La fiche d'un titre dans le hub, en feuille. */
export function openTitleSheet(title: TitleRef, label: string, extra: Record<string, string> = {}): ActionModel {
  return { kind: "view", id: "open", label, style: "plain", presentation: "sheet",
    view: { path: "/views/title", params: { title: `${title.mediaType}:${title.tmdbId}`, ...extra } } };
}

/** Demander un film d'un geste : la même route que le hub, les mêmes mots. */
export function requestMovieAction(item: SeerrSearchResult, t: Translate): ActionModel & { feedback: { success: string; error: string } } {
  const name = mediaName(item) || t("untitled");
  return {
    kind: "call", id: "request", label: t("request"), style: "primary", method: "POST", path: "/requests",
    body: { mediaType: "movie", tmdbId: item.id, title: name, posterPath: item.posterPath ?? null,
      backdropPath: item.backdropPath ?? null, overview: item.overview ?? null, year: mediaYear(item) },
    feedback: { success: t("requestAddedTitle", { title: name }), error: t("requestError") },
  };
}

/** La feuille des saisons libres d'une série, cochées d'un geste. */
export function chooseSeasonsAction(item: SeerrSearchResult, label: string): ActionModel {
  return { kind: "view", id: "seasons", label, style: "primary", presentation: "sheet",
    view: { path: "/views/seasons", params: { title: `tv:${item.id}` } } };
}

function markWords(marks: TitleMarks | null, here: boolean, t: Translate): string[] {
  if (!marks) return [];
  const words: string[] = [];
  if (marks.library && !here) words.push(t("markLibrary"));
  if (marks.watched) words.push(t("markWatched"));
  if (marks.watchlist) words.push(t("markWatchlist"));
  if (!marks.watchlist && marks.pending) words.push(t("markWatchlistPending"));
  if (marks.liked) words.push(t("markLiked"));
  return words;
}

/** « Ajouter à ma liste » / « … dès son arrivée », ou le retrait (mêmes mots que les cartes de Tentacle). */
function watchlistKey(inLibrary: boolean, active: boolean): string {
  if (inLibrary) return active ? "gestureRemoveFromWatchlist" : "gestureAddToWatchlist";
  return active ? "gestureRemoveOnArrival" : "gestureAddOnArrival";
}

function likeKey(inLibrary: boolean, liked: boolean): string {
  if (inLibrary) return liked ? "gestureRemoveFromFavorites" : "gestureAddToFavorites";
  return liked ? "gestureRemoveFavoriteOnArrival" : "gestureAddFavoriteOnArrival";
}

/**
 * Les gestes de l'APP sur un titre — Ma liste, J'aime, Noter —, ceux des cartes de Tentacle : le serveur
 * Tentacle les porte aussi pour un titre ABSENT de la bibliothèque (mis de côté « à son arrivée » ; la
 * note, par sa clé TMDB). Les bascules disent leur état (`PosterHover` : signet plein si listé ou mis de
 * côté, cœur plein si aimé) ; l'étoile est pleine quand le compte a noté (la carte de la fiche, M-16).
 */
export function markActions(title: TitleRef, marks: TitleMarks | null | undefined, inLibrary: boolean, t: Translate): ActionModel[] {
  const host = (id: string, act: "watchlist" | "like" | "rate", label: string, pressed?: boolean): ActionModel =>
    ({ kind: "host", id, label, style: "plain", host: { type: "title", act, title }, ...(pressed !== undefined ? { pressed } : {}) });
  const listed = inLibrary ? marks?.watchlist === true : marks?.pending === true;
  const liked = marks?.liked === true;
  // Pas lues : la bascule ne dit pas « non ». L'app la montre sans état, et lit le vrai au moment du geste.
  const state = (on: boolean) => (marks === undefined ? undefined : on);
  return [
    host("watchlist", "watchlist", t(watchlistKey(inLibrary, listed)), state(listed)),
    host("like", "like", t(likeKey(inLibrary, liked)), state(liked)),
    host("rate", "rate", t("gestureRateTitle")),
  ];
}

export function posterCard(input: PosterInput, platform: ViewPlatform, t: Translate): PosterCardModel {
  const { item, status, marks } = input;
  const title = titleRefOf(item);
  const name = mediaName(item) || t("untitled");
  const here = status?.state === "available" || status?.state === "partial";
  const inLibrary = marks?.library === true || here;
  const masked = isMaskedItem(item);
  const openable = !masked || input.maskedAllowed;
  const requestable = input.quickRequest && marks?.library !== true && openable
    && (title.mediaType === "movie" ? status === null
      // Là en partie : seulement s'il reste une saison que personne n'a demandée.
      : status?.state === "partial" ? input.freeSeasons === true : status?.state !== "available");
  const incomplete = input.quickRequest && marks?.library === true && title.mediaType === "tv"
    && status !== null && status.state !== "available" && openable && input.freeSeasons === true;

  let primary: ActionModel | null = null;
  if (requestable) primary = title.mediaType === "tv" ? chooseSeasonsAction(item, t("chooseSeasons")) : requestMovieAction(item, t);
  else if (inLibrary) primary = { kind: "host", id: "watch", label: t("watch"), style: "primary", host: { type: "title", act: "play", title } };

  const actions: ActionModel[] = [
    ...(incomplete ? [chooseSeasonsAction(item, t("requestMoreSeasons"))] : []),
    ...markActions(title, marks, inLibrary, t),
  ];

  const score = marks?.score ?? null;
  const vote = item.voteAverage ?? 0;
  return {
    key: `${title.mediaType}:${title.tmdbId}`,
    title,
    name,
    year: mediaYear(item),
    imageUrl: tmdbImage(item.posterPath, "w342"),
    backdropUrl: tmdbImage(item.backdropPath, "w780"),
    state: stateBadge(status, platform, t),
    marks: markWords(marks ?? null, here, t),
    rating: score !== null ? { value: score, mine: true } : vote > 0 ? { value: Math.round(vote * 10) / 10, mine: false } : null,
    // Le canal se tait quand l'état dit déjà « là » ; ce qui manque, jamais.
    caption: input.caption?.kind === "gap" ? input.caption.text : null,
    channel: input.caption?.kind === "channel" && !here ? input.caption.text : null,
    masked: masked ? t("maskedResultLabel") : null,
    open: openTitleSheet(title, name),
    primary,
    actions,
  };
}
