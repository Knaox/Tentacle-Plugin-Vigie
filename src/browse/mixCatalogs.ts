/* ------------------------------------------------------------------ */
/*  Vigie — « Tous » : films et séries dans une même grille             */
/* ------------------------------------------------------------------ */

/*
 * TMDB ne mélange pas les types dans une découverte : « Tous » alterne donc
 * deux catalogues — un film, une série, un film… — tant que les deux en ont,
 * puis finit sur le plus long. Chaque case sait d'où elle vient : l'accès
 * direct du catalogue est intact (l'ascenseur a sa vraie taille, seules les
 * pages regardées se chargent, dans chacune des deux sources).
 */

import { useCallback, useMemo } from "react";
import type { SparseCatalog } from "./useSparseCatalog";

import { locate, sourceRanges, type Slot } from "./mix-slots";

export { locate, sourceRanges, type Slot };

export function useMixedCatalog(first: SparseCatalog, second: SparseCatalog, active: boolean): SparseCatalog {
  const a = first.total;
  const b = second.total;
  const { itemAt: firstAt, ensureRange: firstRange, retry: firstRetry } = first;
  const { itemAt: secondAt, ensureRange: secondRange, retry: secondRetry } = second;

  const itemAt = useCallback((index: number) => {
    const { source, offset } = locate(index, a, b);
    return source === 0 ? firstAt(offset) : secondAt(offset);
  }, [a, b, firstAt, secondAt]);

  const ensureRange = useCallback((from: number, to: number) => {
    const [ra, rb] = sourceRanges(from, to, a, b);
    if (ra) firstRange(ra[0], ra[1]);
    if (rb) secondRange(rb[0], rb[1]);
  }, [a, b, firstRange, secondRange]);

  const retry = useCallback(() => { firstRetry(); secondRetry(); }, [firstRetry, secondRetry]);

  return useMemo<SparseCatalog>(() => (active ? {
    total: a === null || b === null ? null : a + b,
    capped: first.capped || second.capped,
    version: first.version + second.version,
    itemAt,
    ensureRange,
    // Une source en panne n'éteint pas l'autre ; les deux : on le dit.
    error: first.error && second.error,
    retry,
  } : first), [active, a, b, first, second, itemAt, ensureRange, retry]);
}
