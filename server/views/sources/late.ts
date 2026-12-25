/* ------------------------------------------------------------------ */
/*  Vigie — Ce qui n'est pas arrivé à temps pour une vue                */
/* ------------------------------------------------------------------ */

/*
 * Une vue ne fait pas attendre sa première rangée pour une légende : elle part
 * avec ce qu'elle a, et se relit peu après pour montrer le reste. Chaque
 * lecture qui n'est pas essentielle a un temps compté ; dépassé, elle continue
 * seule (les routes de Vigie gardent ce qu'elles lisent) et la vue le NOTE —
 * sa relecture tombe alors dans deux secondes, le plancher du contrat.
 */

export const SOON_MS = 2_000;

export class Late {
  private missing = false;

  /** Quelque chose manque, ou date : la vue se relira bientôt. */
  note(): void { this.missing = true; }

  get any(): boolean { return this.missing; }

  /** Le résultat s'il vient en `ms`, sinon `null` — noté. */
  async within<T>(reading: Promise<T>, ms: number): Promise<T | null> {
    let timer: NodeJS.Timeout | undefined;
    const patience = new Promise<typeof LATE>((ok) => { timer = setTimeout(() => ok(LATE), ms); });
    reading.catch(() => undefined);
    const first = await Promise.race([reading, patience]).finally(() => clearTimeout(timer));
    if (first !== LATE) return first as T;
    this.note();
    return null;
  }

  /** Dans combien de temps relire : bientôt s'il manque quelque chose, sinon quand la vue le dit. */
  refresh(otherwise: number | null): number | null {
    return this.missing ? Math.min(SOON_MS, otherwise ?? SOON_MS) : otherwise;
  }
}

const LATE = Symbol("late");
