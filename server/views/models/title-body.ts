/* ------------------------------------------------------------------ */
/*  Vigie — Le corps de la fiche, décidé par le serveur                  */
/* ------------------------------------------------------------------ */

/*
 * Portage de `MediaDetailBody`, `NextEpisodeBanner`, `SeasonsSection`,
 * `CastRow`, `DetailInfo` et `CollectionRail` : le synopsis (replié au-delà
 * de 260 caractères), le prochain épisode à l'heure du client, les saisons et
 * leur état (Sonarr d'abord quand il suit la série), la distribution, les
 * trois cartes d'infos (plateformes, sorties, fiche technique), la saga (dans
 * l'ordre où elle se regarde) et les titres semblables.
 */

import { channelCaption } from "./poster-card";
import type { SeerrMovieDetail, SeerrSearchResult, SeerrTvDetail } from "../../../src/api/types";
import type { AvailabilityVerdict, SeriesEpisodeStates } from "../../../src/api/types-releases";
import { partsHere, sortParts } from "../../../src/utils/collection";
import { numberingMatches, seasonStatus } from "../../../src/utils/season-status";
import { longDayLabel } from "../format";
import type { ActionModel, StateBadgeModel } from "../model";
import type { Translate } from "../text";
import type { ViewContext } from "../view-context";
import type { TitleContext } from "../sources/title-context";
import { outlookLine, releaseLines } from "./channel";
import { personOpen } from "./search-page";
import { posterCard, type PosterCardModel } from "./poster-card";
import { seasonName } from "./season-pick";
import { stateBadge } from "./state-badge";

const TV_STATUS_KEY: Record<string, string> = {
  "Returning Series": "tvStatusReturning", Planned: "tvStatusPlanned", "In Production": "tvStatusInProduction",
  Ended: "tvStatusEnded", Canceled: "tvStatusCancelled", Cancelled: "tvStatusCancelled", Pilot: "tvStatusPilot",
  Released: "prodStatusReleased", "Post Production": "prodStatusPost",
};

export interface TitleBodyModel {
  synopsis: { title: string; tagline: string | null; text: string; collapsedAt: number } | null;
  nextEpisode: { title: string; code: string; name: string; when: string; open: ActionModel } | null;
  seasons: { title: string; hint: string | null; items: Array<{ number: number; name: string; detail: string; state: StateBadgeModel | null }> } | null;
  cast: { title: string; people: Array<{ name: string; role: string | null; imageUrl: string | null; open: ActionModel }> } | null;
  facts: { title: string; rows: Array<{ label: string; value: string }> } | null;
  releases: { title: string; lines: string[]; outlook: string | null } | null;
  collection: { title: string; subtitle: string; cards: PosterCardModel[] } | null;
  similar: { title: string; cards: PosterCardModel[] } | null;
}

function languageName(code: string, lang: string): string {
  try { return new Intl.DisplayNames([lang], { type: "language" }).of(code) ?? code; } catch { return code; }
}

const usd = (n: number | undefined, lang: string) => n && n > 0
  ? new Intl.NumberFormat(lang, { style: "currency", currency: "USD", notation: "compact" }).format(n) : null;

export interface BodyInput {
  detail: SeerrMovieDetail | SeerrTvDetail;
  mediaType: "movie" | "tv";
  verdict: AvailabilityVerdict | null;
  episodes: SeriesEpisodeStates | null;
  locks: ReadonlyMap<number, number>;
  collection: readonly SeerrSearchResult[];
  similar: readonly SeerrSearchResult[];
}

export function titleBody(input: BodyInput, titles: TitleContext, ctx: ViewContext, t: Translate): TitleBodyModel {
  const { detail, mediaType } = input;
  const tv = mediaType === "tv" ? (detail as SeerrTvDetail) : null;
  const movie = mediaType === "movie" ? (detail as SeerrMovieDetail) : null;
  const card = (item: SeerrSearchResult) => posterCard({ item, status: titles.statusOf(item),
    marks: titles.marksOf(`${item.mediaType}:${item.id}`), freeSeasons: titles.hasFreeSeasons(item.id), caption: channelCaption(titles, item), maskedAllowed: titles.maskedAllowed, quickRequest: true }, ctx.platform, t);

  const next = tv?.nextEpisodeToAir;
  const nextDay = next?.airDate ?? null;
  const seasons = (tv?.seasons ?? []).filter((s) => s.seasonNumber > 0 || (s.episodeCount ?? 0) > 0);
  const same = numberingMatches(input.episodes ?? undefined, seasons.filter((s) => s.seasonNumber > 0).length);
  const crew = movie?.credits?.crew ?? [];
  const directors = crew.filter((c) => c.job === "Director").map((c) => c.name);
  const rows: Array<{ label: string; value: string }> = [];
  if (directors.length > 0) rows.push({ label: t("detailDirector"), value: directors.join(", ") });
  if (tv?.createdBy?.length) rows.push({ label: t("detailCreator"), value: tv.createdBy.map((c) => c.name).join(", ") });
  if (detail.status) rows.push({ label: t("detailStatus"), value: TV_STATUS_KEY[detail.status] ? t(TV_STATUS_KEY[detail.status]) : detail.status });
  if (detail.originalLanguage) rows.push({ label: t("detailLanguage"), value: languageName(detail.originalLanguage, ctx.lang) });
  if (tv?.networks?.length) rows.push({ label: t("detailNetwork"), value: tv.networks.map((n) => n.name).join(", ") });
  const budget = usd(movie?.budget, ctx.lang);
  if (budget) rows.push({ label: t("detailBudget"), value: budget });
  const revenue = usd(movie?.revenue, ctx.lang);
  if (revenue) rows.push({ label: t("detailRevenue"), value: revenue });
  if (detail.productionCompanies?.length) rows.push({ label: t("detailStudios"), value: detail.productionCompanies.slice(0, 8).map((c) => c.name).join(", ") });
  const parts = sortParts(input.collection);
  const releaseText = input.verdict ? releaseLines(input.verdict, ctx, t) : [];

  return {
    synopsis: detail.overview ? { title: t("synopsisTitle"), tagline: detail.tagline ? `« ${detail.tagline} »` : null, text: detail.overview, collapsedAt: 260 } : null,
    nextEpisode: next && nextDay ? {
      title: t("nextEpisodeTitle"),
      code: `S${next.seasonNumber}E${next.episodeNumber}`,
      name: next.name && !/^(Episode|Épisode) \d+$/i.test(next.name) ? next.name : t("episodeFallback", { number: next.episodeNumber }),
      when: longDayLabel(nextDay, ctx),
      open: { kind: "view", id: "calendar", label: t("openCalendar"), style: "plain", presentation: "push",
        view: { path: "/views/hub", params: { tab: "calendar", date: nextDay, scope: "all" } } },
    } : null,
    seasons: tv && seasons.length > 0 ? {
      title: t("seasonsTitle"),
      hint: input.episodes?.tracked ? t("seasonsTrackedHint") : null,
      items: seasons.map((s) => ({
        number: s.seasonNumber,
        name: seasonName(s.name, s.seasonNumber, t),
        detail: [t("episodeCount", { count: s.episodeCount ?? 0 }), (s.airDate ?? "").slice(0, 4)].filter(Boolean).join(" · "),
        state: stateBadge(seasonStatus(s.seasonNumber, s.episodeCount ?? 0, input.locks.get(s.seasonNumber), input.episodes ?? undefined, same), ctx.platform, t),
      })),
    } : null,
    cast: detail.credits?.cast?.length ? { title: t("castTitle"), people: detail.credits.cast.slice(0, 20).map((c) => ({
      name: c.name, role: c.character ?? null, imageUrl: c.profilePath ? `https://image.tmdb.org/t/p/w185${c.profilePath}` : null, open: personOpen(c.id, c.name),
    })) } : null,
    facts: rows.length > 0 ? { title: t("detailFacts"), rows } : null,
    releases: releaseText.length > 0 ? { title: t("detailReleases"), lines: releaseText, outlook: input.verdict ? outlookLine(input.verdict, t) : null } : null,
    collection: parts.length >= 2 && movie?.collection ? {
      title: movie.collection.name,
      subtitle: [t("collectionSubtitle", { count: parts.length }), t("collectionHere", { here: partsHere(parts), count: parts.length })].join(" · "),
      cards: parts.map(card),
    } : null,
    similar: input.similar.length > 0 ? { title: t("similarMedia"), cards: input.similar.slice(0, 10).map(card) } : null,
  };
}
