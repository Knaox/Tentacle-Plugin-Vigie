/* ------------------------------------------------------------------ */
/*  Vigie — L'onglet « Découvrir », décidé par le serveur               */
/* ------------------------------------------------------------------ */

/*
 * Portage de `DiscoverHome` dans son ordre : vitrine (six titres tendance à
 * décor), entrées du catalogue, vos demandes, la semaine, tendances, films
 * populaires, séries populaires, par plateforme, à venir, animés, mieux notés,
 * par genre, puis « Parcourir tout le catalogue ». Chaque « Tout voir » ouvre
 * le Catalogue sur son parcours (`preset`).
 */

import type { SeerrSearchResult } from "../../../src/api/types";
import { channelCaption } from "./poster-card";
import { MOVIE_GENRES } from "../../../src/constants/genres";
import { mediaStateOf } from "../../../src/utils/media-status";
import { tmdbImage } from "../format";
import type { ActionModel } from "../model";
import type { Translate } from "../text";
import type { ViewPlatform } from "../view-context";
import type { TitleContext } from "../sources/title-context";
import type { Provider } from "./calendar-entry";
import type { RequestsStrip, WeekStrip } from "./discover-strips";
import { chooseSeasonsAction, mediaName, mediaYear, openTitleSheet, posterCard, requestMovieAction, titleRefOf, type PosterCardModel } from "./poster-card";

export type RailId = "trending" | "movies" | "series" | "upcoming" | "anime" | "top";

/** Le parcours du Catalogue que « Tout voir » ouvre (mêmes identifiants que `browse/presets.ts`). */
export const RAIL_PRESET: Record<RailId, string> = {
  trending: "trending", movies: "popular:movies", series: "popular:tv", upcoming: "upcoming:movies",
  anime: "popular:anime", top: "top:movies",
};
const RAIL_TITLE: Record<RailId, string> = {
  trending: "railTrending", movies: "railPopularMovies", series: "railPopularSeries", upcoming: "railUpcomingMovies",
  anime: "railPopularAnime", top: "railTopMovies",
};

export interface HeroSlide {
  key: string;
  name: string;
  backdropUrl: string | null;
  posterUrl: string | null;
  meta: string;
  overview: string | null;
  primary: ActionModel | null;
  /** Ni « Regarder » ni « Demander » : l'état, en pastille. */
  stateLabel: string | null;
  more: ActionModel;
}

export type DiscoverSection =
  | { kind: "hero"; label: string; eyebrow: string; slides: HeroSlide[] }
  | { kind: "entrances"; title: string; subtitle: string; tiles: ActionModel[] }
  | { kind: "requests"; strip: RequestsStrip }
  | { kind: "week"; strip: WeekStrip }
  | { kind: "rail"; id: RailId; title: string; seeAll: ActionModel; cards: PosterCardModel[] }
  | { kind: "platforms"; title: string; subtitle: string; tiles: Array<{ label: string; logoUrl: string | null; open: ActionModel }> }
  | { kind: "genres"; title: string; tiles: Array<{ label: string; tone: number; open: ActionModel }> }
  | { kind: "browseAll"; action: ActionModel };

export interface DiscoverData {
  rails: Readonly<Record<RailId, readonly SeerrSearchResult[]>>;
  requests: RequestsStrip | null;
  week: WeekStrip | null;
  providers: readonly Provider[];
  /** La semaine au pied de la page, sans rien pousser : elle est venue après les rangées. */
  weekLast?: boolean;
}

export function catalogAction(id: string, label: string, params: Record<string, string>): ActionModel {
  return { kind: "view", id, label, style: "plain", presentation: "push", view: { path: "/views/hub", params: { tab: "catalog", ...params } } };
}

function heroSlide(item: SeerrSearchResult, t: Translate): HeroSlide {
  const title = titleRefOf(item);
  const name = mediaName(item) || t("untitled");
  const state = mediaStateOf(item.mediaInfo?.status);
  const meta = [t(title.mediaType === "tv" ? "typeSeries" : "typeMovie"), mediaYear(item),
    (item.voteAverage ?? 0) > 0 ? `★ ${item.voteAverage!.toFixed(1)}` : ""].filter(Boolean).join(" · ");
  let primary: ActionModel | null = null;
  if (state === "available" || state === "partial") {
    primary = { kind: "host", id: "watch", label: t("watch"), style: "primary", host: { type: "title", act: "play", title } };
  } else if (state === null) {
    primary = title.mediaType === "movie" ? requestMovieAction(item, t) : chooseSeasonsAction(item, t("chooseSeasons"));
  }
  return {
    key: `${title.mediaType}:${title.tmdbId}`, name, meta,
    backdropUrl: tmdbImage(item.backdropPath, "w1280"),
    posterUrl: tmdbImage(item.posterPath, "w780"),
    overview: item.overview ?? null,
    primary,
    stateLabel: state === "processing" ? t("stateProcessing") : state === "requested" ? t("stateRequested") : null,
    more: { ...openTitleSheet(title, name), label: t("moreInfo"), style: "secondary" },
  };
}

const TONES = 4;

export function discoverPage(data: DiscoverData, titles: TitleContext, platform: ViewPlatform, t: Translate): DiscoverSection[] {
  const cards = (items: readonly SeerrSearchResult[]) => items
    .filter((i) => i.mediaType === "movie" || i.mediaType === "tv")
    .map((item) => posterCard({
      item, status: titles.statusOf(item), marks: titles.marksOf(`${item.mediaType}:${item.id}`), freeSeasons: titles.hasFreeSeasons(item.id),
      caption: channelCaption(titles, item), maskedAllowed: titles.maskedAllowed, quickRequest: true,
    }, platform, t));
  const rail = (id: RailId): DiscoverSection => ({
    kind: "rail", id, title: t(RAIL_TITLE[id]), seeAll: catalogAction("seeAll", t("seeAll"), { preset: RAIL_PRESET[id] }),
    cards: cards(data.rails[id]),
  });
  const hero = data.rails.trending.filter((i) => i.mediaType !== "person" && i.backdropPath).slice(0, 6);
  const withLogo = data.providers.filter((p) => p.logoPath).slice(0, 12);

  const week: DiscoverSection | null = data.week ? { kind: "week", strip: data.week } : null;
  const sections: Array<DiscoverSection | null> = [
    hero.length > 0 ? { kind: "hero", label: t("heroLabel"), eyebrow: t("heroEyebrow"), slides: hero.map((i) => heroSlide(i, t)) } : null,
    { kind: "entrances", title: t("browseCatalog"), subtitle: t("browseCatalogHint"), tiles: [
      catalogAction("movies", t("filterMovies"), { type: "movies" }),
      catalogAction("tv", t("filterSeries"), { type: "tv" }),
      catalogAction("anime", t("filterAnimes"), { type: "anime" }),
      catalogAction("filters", t("filtersAdvanced"), { filters: "1" }),
    ] },
    data.requests ? { kind: "requests", strip: data.requests } : null,
    data.weekLast ? null : week,
    rail("trending"), rail("movies"), rail("series"),
    withLogo.length > 0 ? { kind: "platforms", title: t("byPlatform"), subtitle: t("byPlatformHint"), tiles: withLogo.map((p) => ({
      label: p.name, logoUrl: tmdbImage(p.logoPath, "w154"), open: catalogAction(`provider-${p.id}`, p.name, { preset: `provider:movies:${p.id}` }),
    })) } : null,
    rail("upcoming"), rail("anime"), rail("top"),
    { kind: "genres", title: t("byGenre"), tiles: MOVIE_GENRES.filter((g) => g.id !== 10770).map((g, i) => ({
      label: t(g.key), tone: i % TONES, open: catalogAction(`genre-${g.id}`, t(g.key), { preset: `genre:movie:${g.id}` }),
    })) },
    data.weekLast ? week : null,
    { kind: "browseAll", action: { ...catalogAction("browseAll", t("browseEverything"), {}), style: "secondary" } },
  ];
  return sections.filter((s): s is DiscoverSection => s !== null && (s.kind !== "rail" || s.cards.length > 0));
}
