/* Vigie — Les profils de qualité d'un titre (module pur : bundle et serveur). */

import type { MediaType, SeerProfile } from "../api/types";

/** Les profils de qualité qui valent pour ce titre (film, série, animé). */
export function profilesFor(all: readonly SeerProfile[], mediaType?: MediaType, isAnime?: boolean): SeerProfile[] {
  return all.filter((p) => {
    const target = p.targetMediaType ?? "all";
    if (!mediaType) return true;
    if (mediaType === "movie") return target === "all" || target === "movie";
    if (isAnime) return target === "all" || target === "tv" || target === "anime";
    return target === "all" || target === "tv";
  });
}
