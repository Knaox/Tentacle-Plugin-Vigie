/* ------------------------------------------------------------------ */
/*  Vigie — Le haut de la fiche : qui, quoi, où en est-il, quoi faire    */
/* ------------------------------------------------------------------ */

/*
 * Portage de `DetailHero` et `DetailActions` : décor, affiche, « Série · 4
 * saisons » / « Film · 2h 35min », titre original, note et votes, âge, trois
 * genres, l'état (ce qui manque s'il est en partie là), le canal (tu quand
 * l'état dit « là »), les plateformes du pays du client, et les gestes :
 * Regarder (en bibliothèque), Demander le film (avec son profil ; « Demander
 * quand même » si rien n'est sorti), Choisir les saisons, Bande-annonce.
 */

import type { SeerProfile, SeerrMovieDetail, SeerrTvDetail } from "../../../src/api/types";
import type { AvailabilityVerdict } from "../../../src/api/types-releases";
import { isInLibraryStatus } from "../../../src/utils/media-status";
import { gapText, gapsFromSeasons } from "../../../src/utils/series-gaps";
import { hasActiveRequest } from "../../../src/utils/season-locks";
import { pickWatchProviders } from "../../../src/utils/watch-providers";
import { profilesFor } from "../../../src/utils/profiles-for";
import { regionForLanguage } from "../../../src/utils/region";
import { tmdbImage } from "../format";
import type { ActionModel, ConfirmModel, FieldModel, StateBadgeModel, TitleRef } from "../model";
import type { Translate } from "../text";
import type { ViewContext } from "../view-context";
import type { TitleStatus } from "../../../src/utils/title-state";
import type { TitleMarks } from "../../../src/hub/marks-merge";
import type { ViewJourney } from "../contract/viewContractNodes";
import { channelOf } from "./channel";
import { journeyOf } from "./journey";
import { markActions } from "./poster-card";
import { stateBadge } from "./state-badge";

export interface TitleHeaderModel {
  title: TitleRef;
  name: string;
  originalName: string | null;
  backdropUrl: string | null;
  posterUrl: string | null;
  eyebrow: string;
  rating: { value: string; votes: string } | null;
  certification: string | null;
  genres: string[];
  state: StateBadgeModel | null;
  /** Où en est la demande de ce titre, en ruban ; `null` : pas demandé, ou déjà là. */
  journey: ViewJourney | null;
  gaps: string | null;
  channel: string | null;
  providers: Array<{ name: string; logoUrl: string | null }>;
  /** « Disponible sur » : le panneau des plateformes de la colonne de côté. */
  providersTitle: string;
  actions: ActionModel[];
  /**
   * Le film à demander : le geste PRINCIPAL de l'en-tête (« Demander », en tête des actions, comme
   * `DetailActions`), `null` s'il n'est pas libre. Sa confirmation n'existe que si elle sert : un
   * profil à choisir (deux au moins), ou un film pas encore sorti (« Demander quand même » et pourquoi).
   */
  request: { submit: Extract<ActionModel, { kind: "call" }> & { feedback: { success: string; error: string } } } | null;
  /** Masqué et l'administrateur ne le laisse pas demander. */
  closedNote: string | null;
}

export function formatRuntime(minutes?: number): string {
  if (!minutes) return "";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h === 0 ? `${m}min` : m === 0 ? `${h}h` : `${h}h ${m}min`;
}

export interface HeaderInput {
  title: TitleRef;
  detail: SeerrMovieDetail | SeerrTvDetail;
  status: TitleStatus | null;
  verdict: AvailabilityVerdict | null;
  profiles: readonly SeerProfile[];
  maskedAllowed: boolean;
  /** Les saisons libres de la série (fiche) : 0 → pas de « Choisir les saisons ». */
  freeSeasons: number;
  hasTrailer: boolean;
  /** Les marques du compte sur ce titre (`/marks`) : l'état des bascules Ma liste, J'aime, Noter. */
  marks?: TitleMarks | null | undefined;
}

export function titleHeader(input: HeaderInput, ctx: ViewContext, t: Translate): TitleHeaderModel {
  const { title, detail, status, verdict } = input;
  const tv = title.mediaType === "tv" ? (detail as SeerrTvDetail) : null;
  const movie = title.mediaType === "movie" ? (detail as SeerrMovieDetail) : null;
  const name = (movie?.title ?? tv?.name) || t("untitled");
  const original = movie?.originalTitle ?? tv?.originalName ?? null;
  const mediaStatus = detail.mediaInfo?.status ?? 0;
  const here = status?.state === "available" || status?.state === "partial";
  const masked = mediaStatus === 6;
  const closed = masked && !input.maskedAllowed;
  const seasonCount = tv?.seasons?.filter((s) => s.seasonNumber > 0).length || tv?.numberOfSeasons;
  const eyebrow = [t(tv ? "typeSeries" : "typeMovie"), ((movie?.releaseDate ?? tv?.firstAirDate) ?? "").slice(0, 4),
    movie?.runtime ? formatRuntime(movie.runtime) : seasonCount ? t("seasonsCount", { count: seasonCount }) : ""].filter(Boolean).join(" · ");
  const actions: ActionModel[] = [];
  if (isInLibraryStatus(mediaStatus)) {
    actions.push({ kind: "host", id: "watch", label: t(tv ? "libraryGoSeries" : "libraryGoMovie"), style: "primary", host: { type: "title", act: "play", title } });
  }
  if (tv && input.freeSeasons > 0 && !closed) {
    actions.push({ kind: "view", id: "seasons", label: t(isInLibraryStatus(mediaStatus) ? "requestMoreSeasons" : "chooseSeasons"),
      style: isInLibraryStatus(mediaStatus) ? "secondary" : "primary", presentation: "sheet",
      view: { path: "/views/seasons", params: { title: `tv:${title.tmdbId}` } } });
  }
  if (input.hasTrailer) actions.push({ kind: "host", id: "trailer", label: t("watchTrailer"), style: "secondary", host: { type: "title", act: "trailer", title } });
  // Ma liste, J'aime, Noter : les gestes des cartes, sur la fiche aussi (M-16) — l'étoile pleine si le compte a noté.
  const inLibrary = input.marks?.library === true || isInLibraryStatus(mediaStatus);
  const noted = input.marks?.score != null;
  actions.push(...markActions(title, input.marks, inLibrary, t).map((a) => a.id === "rate" && noted ? { ...a, pressed: true } : a));
  // Un film déjà pris ne se redemande pas ; supprimé (statut 7) ou masqué permis, si.
  const movieFree = !!movie && !closed && (mediaStatus < 2 || mediaStatus === 6 || mediaStatus === 7)
    && !hasActiveRequest(detail.mediaInfo) && status === null;
  const usable = profilesFor(input.profiles, "movie");
  const obtainable = verdict?.obtainable !== false;
  const providers = pickWatchProviders(detail.watchProviders, regionForLanguage(ctx.lang, "FR"));
  return {
    title, name, originalName: original && original !== name ? original : null,
    backdropUrl: tmdbImage(detail.backdropPath, "w1280"),
    posterUrl: tmdbImage(detail.posterPath, "w342"),
    eyebrow,
    rating: (detail.voteAverage ?? 0) > 0
      ? { value: detail.voteAverage!.toFixed(1), votes: new Intl.NumberFormat(ctx.lang, { notation: "compact" }).format(detail.voteCount ?? 0) } : null,
    certification: detail.certification ?? null,
    genres: (detail.genres ?? []).slice(0, 3).map((g) => g.name),
    state: stateBadge(status, ctx.platform, t),
    journey: here ? null : journeyOf(status?.state, null, ctx, t),
    gaps: status?.state === "partial" ? gapText(gapsFromSeasons(tv?.mediaInfo?.seasons), t, "long") : null,
    channel: verdict && !here ? channelOf(verdict, ctx, t) : null,
    providers: providers.map((p) => ({ name: p.name, logoUrl: tmdbImage(p.logoPath, "w92") })),
    providersTitle: t("availableOn"),
    actions,
    request: movieFree ? {
      submit: { kind: "call", id: "request", label: t(obtainable ? "request" : "availRequestAnyway"), style: "primary", method: "POST", path: "/requests",
        body: { mediaType: "movie", tmdbId: title.tmdbId, title: name, posterPath: detail.posterPath ?? null,
          backdropPath: detail.backdropPath ?? null, overview: detail.overview ?? null, year: (movie?.releaseDate ?? "").slice(0, 4) },
        confirm: requestConfirm(name, usable, obtainable, t),
        feedback: { success: t("requestAdded"), error: t("requestError") } },
    } : null,
    closedNote: closed ? t("maskedRequestClosed") : null,
  };
}

/**
 * La feuille de la demande d'un film, seulement quand elle sert : le profil (« Qualité par défaut »
 * d'abord, comme le sélecteur de `DetailActions`) s'il y a un choix, et l'avertissement d'un film pas
 * encore sorti. Sinon `undefined` : un clic, et c'est demandé.
 */
export function requestConfirm(name: string, usable: readonly SeerProfile[], obtainable: boolean, t: Translate): ConfirmModel | undefined {
  const choose = usable.length >= 2;
  if (!choose && obtainable) return undefined;
  const fields: FieldModel[] = choose ? [{ kind: "select", key: "profileId", label: t("profileLabel"), value: "",
    options: [{ value: "", label: t("profileDefaultChoice") }, ...usable.map((p) => ({ value: p.id, label: p.name }))] }] : [];
  return { title: t("requestTitle", { title: name }), message: obtainable ? null : t("availRequestAnywayHint"), fields,
    submit: { label: t(obtainable ? "request" : "availRequestAnyway"), tone: "primary" } };
}
