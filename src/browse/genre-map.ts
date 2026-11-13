/* ------------------------------------------------------------------ */
/*  Vigie — Les genres d'un type à l'autre (module pur)                 */
/* ------------------------------------------------------------------ */

/* TMDB n'a pas les mêmes genres pour les films et les séries : passer de l'un
 * à l'autre traduit ceux qui ont un équivalent et retire les autres. Partagé
 * par le bundle et le serveur de Vigie. */

import type { BrowseType } from "../api/types";

const MOVIE_TO_TV: Record<number, number> = {
  28: 10759, 12: 10759, 16: 16, 35: 35, 80: 80, 99: 99, 18: 18, 10751: 10751,
  14: 10765, 878: 10765, 9648: 9648, 10752: 10768, 37: 37,
};

const TV_TO_MOVIE: Record<number, number> = {
  10759: 28, 16: 16, 35: 35, 80: 80, 99: 99, 18: 18, 10751: 10751, 10762: 10751,
  10765: 878, 9648: 9648, 10768: 10752, 37: 37,
};

/* « Tous » filtre avec le dictionnaire des films : la source séries reçoit sa traduction. */
const isMovies = (type: BrowseType) => type === "movies" || type === "all";

/** Les genres retenus, traduits dans le dictionnaire de l'autre type. */
export function mapGenres(genres: readonly number[], from: BrowseType, to: BrowseType): number[] {
  if (isMovies(from) === isMovies(to)) return [...genres];
  const table = isMovies(from) ? MOVIE_TO_TV : TV_TO_MOVIE;
  return [...new Set(genres.map((g) => table[g]).filter((g): g is number => g !== undefined))];
}
