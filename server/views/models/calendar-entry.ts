/* ------------------------------------------------------------------ */
/*  Vigie — Une sortie du calendrier, toute dite par le serveur          */
/* ------------------------------------------------------------------ */

/*
 * Portage d'`AgendaEntry` / `ReleaseEntry` / `PlatformBadges` : le titre, ce
 * qui sort (« S5E1–E8 », « En ligne »), l'heure LOCALE du client, l'état (un
 * groupe d'épisodes : `groupStatus`, partagé avec le bundle) et les logos des
 * plateformes. Ouvrir une sortie ouvre la fiche du titre dans le hub.
 */

import type { CalendarItem } from "../../../src/api/types-releases";
import { collapseSeriesInDay, type CollapsedItem } from "../../../src/utils/calendar-collapse";
import { episodeLabel } from "../../../src/utils/episode-label";
import { groupStatus } from "../../../src/utils/title-state";
import { airTimeOf, tmdbImage } from "../format";
import type { ActionModel, StateBadgeModel } from "../model";
import type { Translate } from "../text";
import type { ViewContext } from "../view-context";
import { stateBadge } from "./state-badge";

export interface Provider {
  id: number;
  name: string;
  logoPath: string | null;
}

export interface CalendarEntryModel {
  id: string;
  title: string;
  posterUrl: string | null;
  /** Le fond 16:9 du titre : une colonne de semaine s'en pare. */
  backdropUrl: string | null;
  /** « S5E1–E8 », « S2E4 », ou le genre de sortie (« Au cinéma »). */
  what: string;
  /** Heure locale de diffusion ; vide si inconnue. */
  time: string;
  state: StateBadgeModel | null;
  /** Les trois premières plateformes ; `moreProviders` pour le reste. */
  providers: Array<{ name: string; logoUrl: string | null }>;
  moreProviders: number;
  open: ActionModel;
}

const KIND_KEY: Record<CalendarItem["kind"], string> = {
  digital: "releasesKindDigital",
  theatrical: "releasesKindTheatrical",
  physical: "releasesKindPhysical",
  episode: "releasesKindEpisode",
  premiere: "releasesKindPremiere",
};

const SHOWN_PROVIDERS = 3;

export function calendarEntry(
  item: CollapsedItem,
  providers: ReadonlyMap<number, Provider>,
  ctx: ViewContext,
  t: Translate,
): CalendarEntryModel {
  const known = item.providerIds.map((id) => providers.get(id)).filter((p): p is Provider => Boolean(p));
  return {
    id: item.id,
    title: item.title || t("untitled"),
    posterUrl: tmdbImage(item.posterPath, ctx.platform === "desktop" ? "w342" : "w154"),
    backdropUrl: tmdbImage(item.backdropPath, "w780"),
    what: item.kind === "episode"
      ? item.rangeLabel ?? episodeLabel(item.seasonNumber, item.episodeNumber)
      : t(KIND_KEY[item.kind]),
    time: airTimeOf(item.airDateUtc, ctx),
    state: stateBadge(groupStatus(item.group), ctx.platform, t),
    providers: known.slice(0, SHOWN_PROVIDERS).map((p) => ({ name: p.name, logoUrl: tmdbImage(p.logoPath, "w92") })),
    moreProviders: Math.max(0, known.length - SHOWN_PROVIDERS),
    open: {
      kind: "view", id: "open", label: item.title, style: "plain", presentation: "sheet",
      view: { path: "/views/title", params: { title: `${item.mediaType}:${item.tmdbId}` } },
    },
  };
}

/** Les sorties d'un jour, une série repliée en une ligne par saison. */
export function dayEntries(
  items: readonly CalendarItem[],
  providers: ReadonlyMap<number, Provider>,
  ctx: ViewContext,
  t: Translate,
): CalendarEntryModel[] {
  return collapseSeriesInDay(items).map((item) => calendarEntry(item, providers, ctx, t));
}
