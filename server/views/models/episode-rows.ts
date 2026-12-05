/* ------------------------------------------------------------------ */
/*  Vigie — Les épisodes d'une saison, ligne par ligne (fiche, feuille)  */
/* ------------------------------------------------------------------ */

/*
 * Ce que la fiche montre de chaque épisode (M-16) : son numéro et son nom,
 * le jour LOCAL de sa diffusion (Sonarr d'abord, avec l'heure), sa durée, un
 * résumé court, sa vignette, et SON état — disponible, en route (et son
 * pourcentage), en import, bloqué, demandé, manquant, pas encore sorti.
 * Sonarr dit l'état épisode par épisode quand il suit la série ; sinon, seul
 * l'état de la saison (Jellyseerr) le dit, quand il vaut pour tous.
 */

import type { SeriesEpisodeStates } from "../../../src/api/types-releases";
import { episodeStatus } from "../../../src/utils/season-status";
import { isRequestedSeasonStatus } from "../../../src/utils/media-status";
import { episodeStillUrl } from "../../../src/utils/tmdb-path";
import { airTimeOf, localDayFromUtc, todayOf } from "../format";
import { platformKey, type Translate } from "../text";
import type { ViewContext } from "../view-context";
import { shortDate } from "./channel";

export interface SeasonEpisode {
  episodeNumber: number;
  name?: string;
  airDate?: string;
  stillPath?: string;
  overview?: string;
  runtime?: number;
}

export type EpisodeState = "available" | "downloading" | "importing" | "stalled" | "requested" | "missing" | "unaired";

export interface EpisodeRowModel {
  number: number;
  title: string;
  /** « 12 mars 2017 · 21:15 · 24 min ». */
  subtitle: string;
  /** Le résumé, coupé à un mot près sous `OVERVIEW_MAX`. */
  overview: string | null;
  stillUrl: string | null;
  state: { state: EpisodeState; label: string; percent: number | null } | null;
  /** « Dans 3 jours », pour ce qui n'est pas encore sorti. */
  soon: string | null;
}

/** Au-delà, le résumé s'arrête au mot (deux lignes à la largeur d'une fiche). */
export const OVERVIEW_MAX = 180;

export function shortOverview(text: string | undefined): string | null {
  const clean = (text ?? "").replace(/\s+/g, " ").trim();
  if (!clean) return null;
  if (clean.length <= OVERVIEW_MAX) return clean;
  const cut = clean.slice(0, OVERVIEW_MAX);
  const at = cut.lastIndexOf(" ");
  return `${(at > OVERVIEW_MAX / 2 ? cut.slice(0, at) : cut).replace(/[\s,;:.—-]+$/, "")}…`;
}

function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / 86_400_000);
}

/**
 * L'état d'UN épisode. `day` : son jour local de diffusion ; `lock` : le statut
 * Jellyseerr de sa saison (5 là, 4 en partie, 2-3 demandée) ; `same` : TMDB et
 * Sonarr numérotent pareil. PUR, testé.
 */
export function episodeState(
  states: SeriesEpisodeStates | null, season: number, episode: SeasonEpisode, day: string | null, today: string,
  lock: number | undefined, same: boolean,
): { state: EpisodeState; percent: number | null } | null {
  const aired = day !== null && day <= today;
  const known = episodeStatus(states ?? undefined, season, episode.episodeNumber, episode.airDate, same);
  if (known) {
    // Demandé mais pas encore diffusé : il ne peut pas être là, il n'est pas « en retard ».
    if (known.state === "requested") return { state: aired ? "requested" : "unaired", percent: null };
    if (known.state === "partial") return { state: "available", percent: null };
    return { state: known.state, percent: known.state === "downloading" ? known.percent : null };
  }
  if (!aired) return { state: "unaired", percent: null };
  // Sonarr suit la série et ne connaît pas cet épisode diffusé : ni là, ni demandé.
  if (states?.tracked && same) return { state: "missing", percent: null };
  // Sans Sonarr, l'état de la saison ne vaut pour chaque épisode que s'il est entier.
  if (lock === 5) return { state: "available", percent: null };
  if (lock !== 4 && isRequestedSeasonStatus(lock)) return { state: "requested", percent: null };
  return null;
}

function stateLabel(state: EpisodeState, ctx: ViewContext, t: Translate): string {
  switch (state) {
    case "available": return t("stAvailable");
    case "downloading": return t(platformKey("stDownloading", ctx.platform));
    case "importing": return t("stImporting");
    case "stalled": return t("stStalled");
    case "requested": return t("stRequested");
    case "missing": return t("epMissing");
    case "unaired": return t("epNotAired");
  }
}

export interface EpisodeRowsInput {
  season: number;
  episodes: readonly SeasonEpisode[];
  states: SeriesEpisodeStates | null;
  /** « S1E4 » → l'heure UTC de diffusion (Sonarr). */
  airTimes: Readonly<Record<string, string>>;
  lock: number | undefined;
  same: boolean;
  /** La durée d'un épisode de la série, quand l'épisode ne dit pas la sienne. */
  runtime: number | null;
}

export function episodeRows(input: EpisodeRowsInput, ctx: ViewContext, t: Translate): EpisodeRowModel[] {
  const today = todayOf(ctx);
  return input.episodes.map((ep) => {
    const at = input.airTimes[`S${input.season}E${ep.episodeNumber}`] ?? null;
    // Le jour LOCAL de la diffusion quand Sonarr donne l'heure, sinon la date de la chaîne.
    const day = localDayFromUtc(at, ctx.timeZone) ?? ep.airDate ?? null;
    const time = airTimeOf(at, ctx);
    const minutes = ep.runtime && ep.runtime > 0 ? ep.runtime : input.runtime;
    const subtitle = [day ? shortDate(day, ctx) : t("dateTba"), time, minutes ? t("episodeRuntime", { count: minutes }) : null]
      .filter(Boolean).join(" · ");
    const state = episodeState(input.states, input.season, ep, day, today, input.lock, input.same);
    const until = day ? daysBetween(today, day) : -1;
    const soon = state?.state !== "unaired" || until < 0 ? null
      : until === 0 ? t("airsToday") : until === 1 ? t("airsTomorrow") : t("airsInDays", { count: until });
    return {
      number: ep.episodeNumber,
      title: `${ep.episodeNumber}. ${ep.name || t("episodeFallback", { number: ep.episodeNumber })}`,
      subtitle,
      overview: shortOverview(ep.overview),
      // Seerr 3.x rend `stillPath` en adresse absolue (TMDB, ou TVDB pour un animé), vide sans vignette (retour du 05/12).
      stillUrl: episodeStillUrl(ep.stillPath, "w300"),
      state: state ? { ...state, label: stateLabel(state.state, ctx, t), percent: state.percent != null ? Math.floor(state.percent) : null } : null,
      soon,
    };
  });
}

/** La saison que la fiche ouvre : celle du prochain épisode, sinon la première qui n'est pas entière, sinon la dernière. PUR, testé. */
export function defaultSeason(
  seasons: ReadonlyArray<{ number: number; state: { state: string } | null }>, next: number | null,
): number | null {
  const regular = seasons.filter((s) => s.number > 0);
  if (next !== null && seasons.some((s) => s.number === next)) return next;
  const open = regular.find((s) => s.state?.state !== "available");
  return open?.number ?? regular[regular.length - 1]?.number ?? seasons[0]?.number ?? null;
}

/** La saison ouverte dans la fiche : son numéro, sa ligne (« 10 épisodes · 2011 »), ses épisodes. */
export interface SeasonEpisodesModel {
  selected: number;
  detail: string;
  rows: EpisodeRowModel[];
}
