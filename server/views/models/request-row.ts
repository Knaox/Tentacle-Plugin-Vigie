/* ------------------------------------------------------------------ */
/*  Vigie — Une ligne de « Mes demandes », toute dite par le serveur    */
/* ------------------------------------------------------------------ */

/*
 * Portage de `RequestRow` : l'affiche, « Série · 2024 · Saisons 1, 2 », le
 * bandeau d'état et sa nuance (`requestView`, partagée avec le bundle), ce
 * qui manque parmi les saisons DEMANDÉES, l'avancement, la prochaine sortie,
 * l'action posée sur la ligne et le menu « ⋯ ».
 */

import type { LocalRequest, SeerProfile } from "../../../src/api/types";
import type { ProgressItem, SeriesGaps } from "../../../src/api/types-releases";
import { requestView } from "../../../src/requests/requestPhrase";
import { canSelectRequest } from "../../../src/requests/requestActions";
import { gapText, restrictGaps } from "../../../src/utils/series-gaps";
import { dayMonthOf, etaOf, tmdbImage } from "../format";
import type { PhraseModel, ProgressModel, StateBadgeModel, ViewTarget } from "../model";
import type { Translate } from "../text";
import type { ViewContext } from "../view-context";
import { requestMenu, requestPrimary, type RequestActionModel } from "./request-actions";
import { progressModel, seasonProgress, type SeasonProgressModel } from "./request-progress";
import type { ViewJourney } from "../contract/viewContractNodes";
import { journeyOf, revealOf } from "./journey";
import { stateBadge } from "./state-badge";

export interface NextRelease {
  label: string;
  date: string;
}

export interface RequestRowInput {
  request: LocalRequest;
  progress: ProgressItem | undefined;
  /** Quand l'avancement a été mesuré (`/requests/progress` → `updatedAt`). */
  progressAt: string;
  gaps: SeriesGaps | null;
  nextRelease: NextRelease | null;
  profiles: readonly SeerProfile[];
  /** Tous les comptes : qui l'a demandée. */
  showRequester: boolean;
  highlighted: boolean;
}

export interface RequestRowModel {
  id: string;
  title: string;
  posterUrl: string | null;
  subtitle: string;
  /** « Demandé le 3 mars » / « Demandé par Léa le 3 mars ». */
  requested: string;
  state: StateBadgeModel | null;
  detail: PhraseModel | null;
  gaps: string | null;
  progress: ProgressModel | null;
  /** Le ruban d'étapes, et la part de ses couleurs que l'affiche a déjà (`journey.ts`). */
  journey: ViewJourney | null;
  reveal: number | null;
  seasons: SeasonProgressModel[];
  /** La dernière erreur, pour une demande en échec. */
  error: string | null;
  nextRelease: { label: string; view: ViewTarget } | null;
  primary: RequestActionModel | null;
  menu: RequestActionModel[];
  selectable: boolean;
  highlighted: boolean;
}

function subtitle(request: LocalRequest, t: Translate): string {
  const parts = [t(request.mediaType === "tv" ? "typeSeries" : "typeMovie")];
  if (request.year) parts.push(request.year);
  if (request.seasons && request.seasons.length > 0) {
    parts.push(t("seasonsShort", { seasons: request.seasons.join(", "), count: request.seasons.length }));
  }
  return parts.join(" · ");
}

export function requestRow(input: RequestRowInput, ctx: ViewContext, t: Translate): RequestRowModel {
  const { request, progress, progressAt } = input;
  const { status, detail } = requestView(request, progress, {
    eta: (seconds) => etaOf(seconds, ctx),
    day: (iso) => dayMonthOf(iso, ctx),
  });
  const download = progress?.download;
  const date = dayMonthOf(request.createdAt, ctx) ?? "";
  const gaps = !detail && status?.state === "partial" ? gapText(restrictGaps(input.gaps, request.seasons), t, "long") : null;
  return {
    id: request.id,
    title: request.title || t("untitled"),
    // Le bureau en fait un mur d'affiches : une image à leur taille.
    posterUrl: tmdbImage(request.posterPath, ctx.platform === "desktop" ? "w342" : "w185"),
    subtitle: subtitle(request, t),
    requested: input.showRequester
      ? t("requestedByOn", { name: request.username || "?", date })
      : t("requestedOn", { date }),
    state: stateBadge(status, ctx.platform, t),
    detail: detail ? { text: t(detail.key, detail.params), tone: detail.tone } : null,
    gaps,
    progress: download ? progressModel(download, progressAt, ctx, t) : null,
    journey: journeyOf(status?.state, download?.etaSeconds, ctx, t),
    reveal: revealOf(status?.state, download?.percent ?? status?.percent, input.gaps, request.seasons),
    seasons: download ? seasonProgress(progress?.downloads, request.seasons, progressAt, ctx, t) : [],
    error: request.status === "failed" ? request.lastError : null,
    nextRelease: input.nextRelease
      ? { label: input.nextRelease.label, view: { path: "/views/hub", params: { tab: "calendar", date: input.nextRelease.date, scope: "mine" } } }
      : null,
    primary: requestPrimary(request, input.profiles, t),
    menu: requestMenu(request, input.profiles, t),
    selectable: canSelectRequest(request),
    highlighted: input.highlighted,
  };
}
