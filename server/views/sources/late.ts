/* ------------------------------------------------------------------ */
/*  Vigie — Ce qui n'est pas arrivé à temps pour une vue                */
/* ------------------------------------------------------------------ */

/*
 * Une vue ne fait pas attendre sa première rangée pour une légende : elle part
 * avec ce qu'elle a, et se relit peu après pour montrer le reste. Chaque
 * lecture qui n'est pas essentielle a un temps compté ; dépassé, elle continue
 * seule (les routes de Vigie gardent ce qu'elles lisent) et la vue le NOTE —
 * sa relecture tombe alors dans deux secondes, le plancher du contrat. Ce qui
 * manque encore à la relecture fait attendre la suivante davantage : un
 * service en panne ne fait pas relire une vue toutes les deux secondes.
 *
 * Une RANGÉE en retard ne revient pas à sa place : elle pousserait toutes les
 * suivantes sous le pointeur. Elle se pose au pied, et y reste tant que la vue
 * est regardée (`trailing`) ; à la visite suivante, elle a retrouvé son rang.
 */

export const SOON_MS = 2_000;
/** Les relectures qui se suivent sans que rien n'arrive. */
const STEPS_MS = [SOON_MS, 3_000, 6_000, 15_000, 30_000];
/** Une vue qu'on n'a pas relue depuis ce temps repart du premier pas. */
const FORGET_MS = 90_000;
const MAX_VIEWS = 500;

const streaks = new Map<string, { times: number; at: number }>();
/** Les rangées posées au pied d'une vue, et sa dernière lecture. */
const trailing = new Map<string, number>();

/** Range en fin de file, et oublie les plus anciennes. */
function put<T>(known: Map<string, T>, key: string, value: T): void {
  known.delete(key);
  known.set(key, value);
  for (const old of known.keys()) { if (known.size <= MAX_VIEWS) break; known.delete(old); }
}

export class Late {
  private missing = false;

  /** `view` : la vue et qui la regarde — ses relectures se comptent ensemble. */
  constructor(private readonly view = "") {}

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

  /** Cette rangée se pose-t-elle au pied ? `late` : elle manque à cette lecture. */
  trailing(row: string, late: boolean, now = Date.now()): boolean {
    const key = `${this.view} ${row}`;
    const at = trailing.get(key);
    if (!late && (at === undefined || now - at >= FORGET_MS)) {
      trailing.delete(key);
      return false;
    }
    put(trailing, key, now);
    return true;
  }

  /** Dans combien de temps relire : bientôt s'il manque quelque chose, sinon quand la vue le dit. */
  refresh(otherwise: number | null, now = Date.now()): number | null {
    if (!this.missing) {
      streaks.delete(this.view);
      return otherwise;
    }
    const known = streaks.get(this.view);
    const times = this.view && known && now - known.at < FORGET_MS ? known.times + 1 : 0;
    put(streaks, this.view, { times, at: now });
    const step = STEPS_MS[Math.min(times, STEPS_MS.length - 1)];
    return Math.min(step, otherwise ?? step);
  }
}

const LATE = Symbol("late");
