/* ------------------------------------------------------------------ */
/*  Vigie — Le chemin d'une image TMDB, quelle que soit sa forme        */
/* ------------------------------------------------------------------ */

/*
 * Jellyseerr rend la plupart des images en CHEMIN (`/abc.jpg`) — mais Seerr
 * 3.x rend la vignette d'un épisode (`stillPath`) en adresse ABSOLUE, à la
 * taille d'origine : `https://image.tmdb.org/t/p/original//abc.jpg`. Collée
 * derrière `…/t/p/w300`, elle donnait une adresse impossible (retour de
 * Damien du 05/12 : aucune vignette d'épisode dans la fiche). Une image
 * s'écrit donc toujours par ce chemin ramené à sa forme courte, et à la
 * taille demandée — jamais l'original (plusieurs Mo pour une vignette).
 */

const TMDB_ABSOLUTE = /^https?:\/\/image\.tmdb\.org\/t\/p\/[^/]+\/+(.+)$/i;

/** `/abc.jpg` depuis un chemin ou une adresse TMDB ; `null` pour rien ou une autre adresse. */
export function tmdbPath(path: string | null | undefined): string | null {
  const text = (path ?? "").trim();
  if (!text) return null;
  if (text.startsWith("/")) return `/${text.replace(/^\/+/, "")}`;
  const absolute = TMDB_ABSOLUTE.exec(text);
  return absolute ? `/${absolute[1]}` : null;
}
