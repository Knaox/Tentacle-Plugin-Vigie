/* ------------------------------------------------------------------ */
/*  Vigie — Les bandeaux de « Découvrir » : vos demandes, la semaine    */
/* ------------------------------------------------------------------ */

/*
 * Portage de `MyRequestsStrip`, `RequestTile`, `HowItWorks` et
 * `ThisWeekStrip` : ce qui arrive puis ce qui est arrivé depuis sept jours
 * (14 au plus) ; sinon, une première fois, les trois gestes. La semaine :
 * une entrée par titre parmi vos demandes, sinon les sorties les plus
 * attendues du serveur (sans les émissions quotidiennes).
 */

import type { LocalRequest } from "../../../src/api/types";
import type { CalendarItem, ProgressItem } from "../../../src/api/types-releases";
import { groupOf, recentlyArrived } from "../../../src/requests/requestGroups";
import { requestView } from "../../../src/requests/requestPhrase";
import { episodeLabel } from "../../../src/utils/episode-label";
import { gapText, restrictGaps } from "../../../src/utils/series-gaps";
import { calendarStatus } from "../../../src/utils/title-state";
import { dayMonthOf, etaOf, shortDayLabel, tmdbImage, todayOf } from "../format";
import type { ActionModel, PhraseModel, StateBadgeModel } from "../model";
import type { Translate } from "../text";
import type { ViewContext } from "../view-context";
import { calendarAsMedia } from "../../../src/utils/as-media";
import { emptyTitleContext, type TitleContext } from "../sources/title-context";
import { revealOf } from "./journey";
import { openTitleSheet, posterCard, type PosterCardModel } from "./poster-card";
import { stateBadge } from "./state-badge";

const MAX_TILES = 14;

export interface RequestTileModel {
  id: string;
  name: string;
  imageUrl: string | null;
  state: StateBadgeModel | null;
  detail: PhraseModel | null;
  gaps: string | null;
  /** La part de ses couleurs que l'affiche a déjà (`journey.ts`). */
  reveal: number | null;
  open: ActionModel;
}

export type RequestsStrip =
  | { kind: "tiles"; title: string; subtitle: string; seeAll: ActionModel; tiles: RequestTileModel[] }
  | { kind: "howItWorks"; title: string; steps: Array<{ title: string; text: string }> };

const tab = (id: string, label: string, params: Record<string, string>): ActionModel =>
  ({ kind: "view", id, label, style: "plain", presentation: "push", view: { path: "/views/hub", params } });

export function requestsStrip(
  list: readonly LocalRequest[],
  progress: ReadonlyMap<string, ProgressItem>,
  gaps: (tmdbId: number) => { missing: number[]; partial: number[] } | null,
  activeCount: number,
  ctx: ViewContext,
  t: Translate,
): RequestsStrip | null {
  if (list.length === 0) {
    return { kind: "howItWorks", title: t("howTitle"), steps: [
      { title: t("howSearch"), text: t("howSearchText") },
      { title: t("howRequest"), text: t("howRequestText") },
      { title: t("howWatch"), text: t("howWatchText") },
    ] };
  }
  const now = ctx.now.getTime();
  const arriving = list.filter((r) => groupOf(r, progress.has(r.id)) === "active");
  const arrived = list.filter((r) => recentlyArrived(r, now) && groupOf(r, progress.has(r.id)) !== "active");
  const shown = [...arriving, ...arrived].slice(0, MAX_TILES);
  if (shown.length === 0) return null;
  const format = { eta: (s: number | null | undefined) => etaOf(s, ctx), day: (iso: string) => dayMonthOf(iso, ctx) };
  return {
    kind: "tiles",
    title: t("stripRequests"),
    subtitle: t("stripRequestsHint", { count: activeCount }),
    seeAll: tab("seeAll", t("seeAll"), { tab: "requests" }),
    tiles: shown.map((request) => {
      const { status, detail } = requestView(request, progress.get(request.id), format);
      return {
        id: request.id,
        name: request.title || t("untitled"),
        imageUrl: tmdbImage(request.posterPath, "w342"),
        state: stateBadge(status, ctx.platform, t),
        detail: detail ? { text: t(detail.key, detail.params), tone: detail.tone } : null,
        reveal: revealOf(status?.state, progress.get(request.id)?.download?.percent ?? status?.percent),
        gaps: request.mediaType === "tv" ? gapText(restrictGaps(gaps(request.tmdbId), request.seasons), t, "short") : null,
        open: openTitleSheet({ mediaType: request.mediaType, tmdbId: request.tmdbId }, request.title),
      };
    }),
  };
}

/** Une entrée par titre : trois épisodes d'une même série ne prennent qu'une place. */
export function onePerTitle(items: readonly CalendarItem[]): CalendarItem[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = `${item.mediaType}:${item.tmdbId}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Ce qu'on a envie de demander, pas les émissions quotidiennes (trentième saison, centième épisode). */
export function worthRequesting(item: CalendarItem): boolean {
  if (item.kind !== "episode" && item.kind !== "premiere") return true;
  return (item.seasonNumber ?? 0) <= 10 && (item.episodeNumber ?? 0) <= 40;
}

export interface WeekCard {
  key: string;
  name: string;
  imageUrl: string | null;
  /** « Demain · S2E4 ». */
  ribbon: string;
  state: StateBadgeModel | null;
  open: ActionModel;
  /** La MÊME carte que les rangées (`ThisWeekStrip` rend un `PosterCard`) : son survol, ses gestes. */
  poster: PosterCardModel;
}

export interface WeekStrip {
  title: string;
  subtitle: string;
  seeAll: ActionModel;
  cards: WeekCard[];
}

const KIND_KEY: Record<CalendarItem["kind"], string> = {
  digital: "releasesKindDigital", theatrical: "releasesKindTheatrical", physical: "releasesKindPhysical",
  episode: "releasesKindEpisode", premiere: "releasesKindPremiere",
};

/** `mine` : la semaine du compte (jour local posé) ; `global` : le repli, lu seulement si `mine` est vide. */
export function weekStrip(mine: readonly CalendarItem[], global: readonly CalendarItem[], ctx: ViewContext, t: Translate,
  titles: Pick<TitleContext, "marksOf" | "maskedAllowed"> = emptyTitleContext()): WeekStrip | null {
  const from = todayOf(ctx);
  const own = onePerTitle(mine);
  const items = own.length > 0 ? own : onePerTitle(
    global.filter((i) => i.date >= from && i.posterPath && worthRequesting(i))
      .sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))
      .slice(0, 40),
  ).slice(0, MAX_TILES).sort((a, b) => a.date.localeCompare(b.date));
  if (items.length === 0) return null;
  return {
    title: t(own.length > 0 ? "stripWeekMine" : "stripWeekAll"),
    subtitle: own.length > 0 ? t("stripWeekMineHint", { count: own.length }) : t("stripWeekAllHint"),
    seeAll: tab("calendar", t("openCalendar"), { tab: "calendar" }),
    cards: items.slice(0, MAX_TILES).map((item) => {
      const what = item.kind === "episode" ? episodeLabel(item.seasonNumber, item.episodeNumber) : t(KIND_KEY[item.kind]);
      const day = shortDayLabel(item.date, ctx, t);
      const status = calendarStatus(item);
      // Sans « + » rapide : `ThisWeekStrip` ne passe pas `onQuickRequest` à son `PosterCard`.
      const poster = posterCard({ item: calendarAsMedia(item), status, marks: titles.marksOf(`${item.mediaType}:${item.tmdbId}`),
        caption: null, maskedAllowed: titles.maskedAllowed, quickRequest: false }, ctx.platform, t);
      return {
        key: item.id,
        name: item.title || t("untitled"),
        imageUrl: tmdbImage(item.posterPath, "w342"),
        ribbon: what ? `${day} · ${what}` : day,
        state: stateBadge(status, ctx.platform, t),
        open: openTitleSheet({ mediaType: item.mediaType, tmdbId: item.tmdbId }, item.title),
        poster,
      };
    }),
  };
}
