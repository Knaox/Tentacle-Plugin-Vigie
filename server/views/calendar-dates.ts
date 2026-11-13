/* ------------------------------------------------------------------ */
/*  Vigie — Semaines, mois et intitulés du calendrier (côté serveur)    */
/* ------------------------------------------------------------------ */

/*
 * Portage de `src/utils/calendar-groups.ts` sans la page : les dates restent
 * des chaînes 'YYYY-MM-DD', calculées en UTC à midi (jamais un jour décalé),
 * les intitulés dans la langue du client. La semaine commence le lundi.
 */

import { addDays, longDayLabel, todayOf } from "./format";
import type { Translate } from "./text";
import type { ViewContext } from "./view-context";

const noon = (date: string) => new Date(`${date}T12:00:00Z`);

/** Lundi de la semaine contenant `date`. */
export function startOfWeek(date: string): string {
  const offset = (noon(date).getUTCDay() + 6) % 7;
  return addDays(date, -offset);
}

export function weekDays(date: string): string[] {
  const monday = startOfWeek(date);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

export function startOfMonth(date: string): string {
  return `${date.slice(0, 7)}-01`;
}

/** La grille d'un mois : semaines du lundi, cases des mois voisins comprises, 5 ou 6 lignes. */
export function monthMatrix(date: string): string[][] {
  const first = startOfMonth(date);
  const month = first.slice(5, 7);
  const start = startOfWeek(first);
  const weeks: string[][] = [];
  for (let w = 0; w < 6; w++) {
    const week = Array.from({ length: 7 }, (_, d) => addDays(start, w * 7 + d));
    weeks.push(week);
    if (w >= 4 && week[6].slice(5, 7) !== month) break;
  }
  return weeks;
}

/** « 11 – 17 août 2026 », le mois répété seulement si la semaine change de mois. */
export function weekHeading(date: string, ctx: Pick<ViewContext, "lang">): string {
  const days = weekDays(date);
  const sameMonth = days[0].slice(5, 7) === days[6].slice(5, 7);
  const left = new Intl.DateTimeFormat(ctx.lang, sameMonth
    ? { day: "numeric", timeZone: "UTC" }
    : { day: "numeric", month: "short", timeZone: "UTC" }).format(noon(days[0]));
  const right = new Intl.DateTimeFormat(ctx.lang, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
    .format(noon(days[6]));
  return `${left} – ${right}`;
}

/** « août 2026 ». */
export function monthHeading(date: string, ctx: Pick<ViewContext, "lang">): string {
  return new Intl.DateTimeFormat(ctx.lang, { month: "long", year: "numeric", timeZone: "UTC" }).format(noon(date));
}

/** « Aujourd'hui », « Demain », sinon « jeudi 25 septembre ». */
export function dayHeading(date: string, ctx: ViewContext, t: Translate): string {
  const ref = todayOf(ctx);
  if (date === ref) return t("releasesToday");
  if (date === addDays(ref, 1)) return t("releasesTomorrow");
  return longDayLabel(date, ctx);
}

/** « L M M J V S D » dans la langue du client, lundi d'abord. */
export function weekdayInitials(ctx: Pick<ViewContext, "lang">): string[] {
  const fmt = new Intl.DateTimeFormat(ctx.lang, { weekday: "narrow", timeZone: "UTC" });
  return weekDays("2026-01-05").map((d) => fmt.format(noon(d)));
}
