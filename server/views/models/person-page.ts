/* ------------------------------------------------------------------ */
/*  Vigie — La feuille d'une personne, décidée par le serveur           */
/* ------------------------------------------------------------------ */

/*
 * Portage de `PersonSheet` : portrait, métier, biographie (repliée au-delà de
 * 280 caractères), Tout / Films / Séries, et la filmographie (`filmography`,
 * partagée : une ligne par œuvre, sans les « lui-même », les plus connues
 * d'abord) en affiches, avec le « + » rapide.
 */

import { channelCaption } from "./poster-card";
import type { SeerrSearchResult } from "../../../src/api/types";
import { filmography, type PersonCredits, type PersonDetail } from "../../../src/person/filmography";
import { tmdbImage } from "../format";
import type { ChipModel } from "../model";
import type { Translate } from "../text";
import type { ViewPlatform } from "../view-context";
import type { TitleContext } from "../sources/title-context";
import { posterCard, type PosterCardModel } from "./poster-card";

export type PersonFilter = "all" | "movie" | "tv";

export interface PersonPageModel {
  name: string;
  imageUrl: string | null;
  department: string | null;
  bio: { text: string; collapsedAt: number; more: string; less: string } | null;
  filmography: { title: string; count: number; filter: { param: "type"; options: ChipModel[] }; cards: PosterCardModel[] };
}

export function personPage(
  detail: PersonDetail | null,
  credits: PersonCredits | null,
  filter: PersonFilter,
  titles: TitleContext,
  platform: ViewPlatform,
  t: Translate,
): PersonPageModel | null {
  if (!detail) return null;
  const works = filmography(credits ?? undefined, detail.knownForDepartment);
  const shown = works.filter((w: SeerrSearchResult) => filter === "all" || w.mediaType === filter);
  const dept = detail.knownForDepartment ? t(`dept_${detail.knownForDepartment}`) : null;
  return {
    name: detail.name,
    imageUrl: tmdbImage(detail.profilePath, "w342"),
    department: dept && dept !== `dept_${detail.knownForDepartment}` ? dept : detail.knownForDepartment ?? null,
    bio: detail.biography ? { text: detail.biography, collapsedAt: 280, more: t("showMore"), less: t("showLess") } : null,
    filmography: {
      title: t("filmography"),
      count: works.length,
      filter: { param: "type", options: [
        { value: "all", label: t("filterAllType"), selected: filter === "all" },
        { value: "movie", label: t("filterMovies"), selected: filter === "movie" },
        { value: "tv", label: t("filterSeries"), selected: filter === "tv" },
      ] },
      cards: shown.map((item) => posterCard({
        item, status: titles.statusOf(item), marks: titles.marksOf(`${item.mediaType}:${item.id}`), freeSeasons: titles.hasFreeSeasons(item.id),
        caption: channelCaption(titles, item), maskedAllowed: titles.maskedAllowed, quickRequest: true,
      }, platform, t)),
    },
  };
}
