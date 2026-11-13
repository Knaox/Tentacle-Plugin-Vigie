/* ------------------------------------------------------------------ */
/*  Vigie — « Tous » : films et séries entrelacés (module pur)          */
/* ------------------------------------------------------------------ */

/* Un film, une série, un film… puis la plus longue des deux. Partagé par le
 * bundle (useMixedCatalog) et le serveur de Vigie (pages du Catalogue). */

export interface Slot {
  source: 0 | 1;
  offset: number;
}

/** La source et la position, dans sa source, de la case `index`. */
export function locate(index: number, a: number | null, b: number | null): Slot {
  const pair = (i: number): Slot => (i % 2 === 0 ? { source: 0, offset: i / 2 } : { source: 1, offset: (i - 1) / 2 });
  if (a === null || b === null) return pair(index);
  const shared = Math.min(a, b);
  if (index < 2 * shared) return pair(index);
  return { source: a > b ? 0 : 1, offset: shared + (index - 2 * shared) };
}

/** Pour les cases [from, to], la plage à charger dans chaque source (ou `null`). */
export function sourceRanges(from: number, to: number, a: number | null, b: number | null): [[number, number] | null, [number, number] | null] {
  const ranges: [[number, number] | null, [number, number] | null] = [null, null];
  for (let i = Math.max(0, from); i <= to; i++) {
    const { source, offset } = locate(i, a, b);
    const cur = ranges[source];
    ranges[source] = cur ? [Math.min(cur[0], offset), Math.max(cur[1], offset)] : [offset, offset];
  }
  return ranges;
}

/** Deux catalogues à accès direct, vus comme un seul — actif seulement pour « Tous ». */
