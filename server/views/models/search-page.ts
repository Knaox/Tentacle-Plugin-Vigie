/* ------------------------------------------------------------------ */
/*  Vigie — La recherche du hub, décidée par le serveur                  */
/* ------------------------------------------------------------------ */

/*
 * Portage de `SearchView`, `TopResult`, `SearchFacets`, `PeopleRow` et du
 * masquage (`masked.ts`, partagé) : « Résultats pour X · Rechercher Y quand
 * même », le meilleur résultat (un titre et son geste, ou une personne et ses
 * quatre titres les plus connus), les pastilles qui ouvrent le Catalogue, les
 * personnes, les films (avec le « + » rapide) puis les séries (sans), la
 * suite, et le bandeau des résultats masqués — montrés par défaut, cachés
 * d'un geste (`masked=hide`) sans nouvelle requête à Jellyseerr.
 */

import { channelCaption } from "./poster-card";
import type { SearchPerson, VigieSearchResponse } from "../../../src/api/types-search";
import { countMasked, withoutMasked } from "../../../src/search/masked";
import { tmdbImage } from "../format";
import type { ActionModel, EmptyModel } from "../model";
import type { Translate } from "../text";
import type { ViewPlatform } from "../view-context";
import type { TitleContext } from "../sources/title-context";
import { catalogAction } from "./discover-page";
import { posterCard, type PosterCardModel } from "./poster-card";

export interface PersonChip {
  id: number;
  name: string;
  imageUrl: string | null;
  department: string | null;
  knownFor: string[];
  open: ActionModel;
}

export type TopResult =
  | { kind: "media"; label: string; card: PosterCardModel; backdropUrl: string | null; overview: string | null; typeLabel: string; moreInfo: string }
  | { kind: "person"; label: string; person: PersonChip; works: PosterCardModel[]; more: ActionModel };

export interface SearchPageModel {
  correction: { text: string; instead: ActionModel } | null;
  notice: string | null;
  top: TopResult | null;
  facets: { label: string; items: Array<{ label: string; logoUrl: string | null; open: ActionModel }> } | null;
  people: { title: string; items: PersonChip[] } | null;
  movies: { title: string; cards: PosterCardModel[] } | null;
  series: { title: string; cards: PosterCardModel[] } | null;
  more: { label: string; params: Record<string, string> } | null;
  masked: { text: string; toggle: { label: string; params: Record<string, string> } } | null;
  empty: EmptyModel | null;
}

export function personOpen(id: number, name: string): ActionModel {
  return { kind: "view", id: "person", label: name, style: "plain", presentation: "sheet", view: { path: "/views/person", params: { id: String(id) } } };
}

function department(dept: string | undefined, t: Translate): string | null {
  if (!dept) return null;
  const text = t(`dept_${dept}`);
  return text === `dept_${dept}` ? dept : text;
}

function personChip(p: SearchPerson, t: Translate): PersonChip {
  return {
    id: p.id, name: p.name, imageUrl: tmdbImage(p.profilePath, "w185"), department: department(p.knownForDepartment, t),
    knownFor: p.knownFor.map((k) => k.title ?? k.name ?? "").filter(Boolean).slice(0, 4), open: personOpen(p.id, p.name),
  };
}

export function searchPage(raw: VigieSearchResponse, hideMasked: boolean, titles: TitleContext, platform: ViewPlatform, t: Translate): SearchPageModel {
  const maskedCount = countMasked(raw);
  const data = hideMasked ? withoutMasked(raw) : raw;
  const card = (quick: boolean) => (item: VigieSearchResponse["movies"][number]) => posterCard({
    item, status: titles.statusOf(item), marks: titles.marksOf(`${item.mediaType}:${item.id}`), freeSeasons: titles.hasFreeSeasons(item.id),
    caption: channelCaption(titles, item), maskedAllowed: titles.maskedAllowed, quickRequest: quick,
  }, platform, t);

  let top: TopResult | null = null;
  if (data.top?.kind === "media") {
    const item = data.top.item;
    top = { kind: "media", label: t("topResult"), card: card(true)(item), backdropUrl: tmdbImage(item.backdropPath, "w1280"), overview: item.overview ?? null,
      typeLabel: t(item.mediaType === "tv" ? "typeSeries" : "typeMovie"), moreInfo: t("moreInfo") };
  } else if (data.top?.kind === "person") {
    const person = personChip(data.top.person, t);
    top = { kind: "person", label: t("topResult"), person,
      works: data.top.person.knownFor.slice(0, 4).map(card(true)),
      more: { ...person.open, label: t("seeFilmography"), style: "secondary" } };
  }
  const nothing = !data.top && data.movies.length === 0 && data.series.length === 0 && data.people.length === 0;
  return {
    correction: data.correction ? {
      text: `${t("resultsFor")} « ${data.searched} »`,
      instead: { kind: "view", id: "exact", label: t("searchInstead", { query: data.query }), style: "plain", presentation: "push",
        view: { path: "/views/hub", params: { q: data.query, exact: "1" } } },
    } : null,
    notice: data.indexing ? t("searchIndexing") : null,
    top,
    facets: data.facets.length > 0 ? { label: t("browseBy"), items: data.facets.map((f) => f.kind === "genre"
      ? { label: `${f.label} · ${t(f.mediaType === "movie" ? "filterMovies" : "filterSeries")}`, logoUrl: null,
          open: catalogAction(`genre-${f.id}`, f.label, { preset: `genre:${f.mediaType}:${f.id}`, from: "discover" }) }
      : { label: f.logoPath ? f.label : `${f.label} · ${t("platform")}`, logoUrl: tmdbImage(f.logoPath, "w92"),
          open: catalogAction(`provider-${f.id}`, f.label, { preset: `provider:movies:${f.id}`, from: "discover" }) }) } : null,
    people: data.people.length > 0 ? { title: t("resultsPeople"), items: data.people.map((p) => personChip(p, t)) } : null,
    movies: data.movies.length > 0 ? { title: t("resultsMovies"), cards: data.movies.map(card(true)) } : null,
    // Les séries de la recherche n'ont pas le « + » rapide (le bundle non plus).
    series: data.series.length > 0 ? { title: t("resultsSeries"), cards: data.series.map(card(false)) } : null,
    more: data.hasMore ? { label: t("searchMore"), params: { page: String(data.page + 1) } } : null,
    masked: maskedCount > 0 ? {
      text: hideMasked ? t("blockedHidden", { count: maskedCount }) : t("blockedShownCount", { count: maskedCount }),
      toggle: { label: t(hideMasked ? "blockedShowAnyway" : "blockedHideAgain"), params: { masked: hideMasked ? "" : "hide" } },
    } : null,
    empty: nothing ? { title: t("searchNothing", { query: data.query }), hint: t("searchNothingHint"), action: null } : null,
  };
}
