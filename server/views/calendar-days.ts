/* ------------------------------------------------------------------ */
/*  Vigie — Chaque sortie au jour où elle sort CHEZ LE CLIENT            */
/* ------------------------------------------------------------------ */

/*
 * Portage à l'identique d'`applyLocalDays` (src/utils/calendar-localtime.ts),
 * avec le fuseau transmis par le client au lieu de celui du navigateur : la
 * date de TMDB est celle de la chaîne d'origine, l'heure UTC de Sonarr dit le
 * vrai jour. Point d'application unique, à l'entrée de chaque vue datée.
 */

import type { CalendarItem } from "../../src/api/types-releases";
import { localDayFromUtc } from "./format";

export function applyLocalDays(items: readonly CalendarItem[], timeZone: string): CalendarItem[] {
  return items.map((item) => {
    const day = localDayFromUtc(item.airDateUtc, timeZone);
    if (!day || day === item.date) return item;
    // L'identifiant porte la date : sans le recaler, deux entrées pour un même épisode.
    return { ...item, date: day, id: item.id.replace(/:[^:]+$/, `:${day}`) };
  });
}
