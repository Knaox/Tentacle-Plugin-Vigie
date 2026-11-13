/* ------------------------------------------------------------------ */
/*  Vigie — La barre d'avancement d'une demande, dite par le serveur    */
/* ------------------------------------------------------------------ */

/*
 * Portage de `RequestProgressBar` (mesure, ETA, pause, validation) et de
 * `groupBySeason` (détail par saison). L'interpolation d'une seconde à
 * l'autre reste au client : il reçoit `percent`, `etaSeconds` et `at`.
 */

import type { DownloadProgress } from "../../../src/api/types-releases";
import { groupBySeason } from "../../../src/utils/group-downloads";
import { bytesOf, etaOf } from "../format";
import type { ProgressModel } from "../model";
import type { Translate } from "../text";
import type { ViewContext } from "../view-context";

export interface SeasonProgressModel {
  seasonNumber: number | null;
  label: string;
  progress: ProgressModel | null;
  /** Demandée, rien n'a commencé. */
  waiting: boolean;
  waitingLabel: string | null;
}

function caption(download: DownloadProgress, ctx: ViewContext, t: Translate): string {
  const paused = download.status === "paused" || download.status === "delay";
  if (download.validating) return t("progressValidating");
  const parts: string[] = [];
  if (download.size) parts.push(`${bytesOf(download.size - (download.sizeLeft ?? 0), ctx)} / ${bytesOf(download.size, ctx)}`);
  const eta = etaOf(download.etaSeconds, ctx);
  if (eta && !paused) parts.push(t("progressRemaining", { eta }));
  if (paused) parts.push(t("progressPaused"));
  return parts.join(" · ");
}

export function progressModel(download: DownloadProgress, at: string, ctx: ViewContext, t: Translate): ProgressModel {
  const validating = download.validating === true;
  return {
    percent: download.percent,
    etaSeconds: download.etaSeconds,
    at,
    paused: download.status === "paused" || download.status === "delay",
    validating,
    caption: caption(download, ctx, t),
    hint: download.percent == null && !validating ? t("progressSearching") : null,
  };
}

/** Le détail par saison, quand il y a quelque chose à déplier ; `[]` sinon. */
export function seasonProgress(
  downloads: readonly DownloadProgress[] | undefined,
  requestedSeasons: readonly number[] | null,
  at: string,
  ctx: ViewContext,
  t: Translate,
): SeasonProgressModel[] {
  const episodes = downloads?.length ?? 0;
  if (episodes <= 1 && (requestedSeasons?.length ?? 0) <= 1) return [];
  return groupBySeason(downloads, requestedSeasons).map((season) => ({
    seasonNumber: season.seasonNumber,
    label: season.seasonNumber == null ? t("progressNoSeason") : t("progressSeason", { season: season.seasonNumber }),
    waiting: season.waiting,
    waitingLabel: season.waiting ? t("progressSeasonWaiting") : null,
    progress: season.waiting ? null : {
      percent: season.percent,
      etaSeconds: null,
      at,
      paused: false,
      validating: season.validating,
      caption: season.validating ? t("statusValidating") : t("progressEpisodes", { count: season.episodes.length }),
      hint: null,
    },
  }));
}
