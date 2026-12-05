/* ------------------------------------------------------------------ */
/*  Vigie — Dates, durées, tailles et images d'une vue (côté serveur)   */
/* ------------------------------------------------------------------ */

/*
 * Le bundle formatait avec la langue de la page et le fuseau du navigateur.
 * Le serveur reçoit les deux dans le contexte de la vue (view-context.ts) :
 * les mêmes formats, calculés ici. Règle du calendrier tenue : une date de
 * sortie est une CHAÎNE 'YYYY-MM-DD' ; pour la formater, on la pose à midi
 * UTC et on formate en UTC — jamais de jour décalé par un fuseau.
 */

import { formatBytesIn, formatEtaIn } from "../../src/utils/format-units";
import { tmdbPath } from "../../src/utils/tmdb-path";
import type { Translate } from "./text";
import type { ViewContext } from "./view-context";

const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

/** L'adresse absolue d'une image TMDB, ou `null` sans chemin. */
export function tmdbImage(path: string | null | undefined, size: string): string | null {
  // Un chemin ou une adresse TMDB (Seerr 3.x : `stillPath` absolu), toujours à la taille demandée.
  const clean = tmdbPath(path);
  return clean ? `${TMDB_IMAGE_BASE}/${size}${clean}` : null;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Le jour d'un instant dans un fuseau, en 'YYYY-MM-DD'. */
export function dayIn(at: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" })
    .formatToParts(at);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** Aujourd'hui, chez le client. */
export function todayOf(ctx: Pick<ViewContext, "now" | "timeZone">): string {
  return dayIn(ctx.now, ctx.timeZone);
}

/** 'YYYY-MM-DD' + n jours, en arithmétique UTC (aucun fuseau). */
export function addDays(date: string, days: number): string {
  const at = new Date(`${date}T12:00:00Z`);
  at.setUTCDate(at.getUTCDate() + days);
  return `${at.getUTCFullYear()}-${pad(at.getUTCMonth() + 1)}-${pad(at.getUTCDate())}`;
}

/** Le jour LOCAL (fuseau du client) d'un instant ISO ; `null` s'il est illisible. */
export function localDayFromUtc(iso: string | null | undefined, timeZone: string): string | null {
  if (!iso) return null;
  const at = new Date(iso);
  return Number.isNaN(at.getTime()) ? null : dayIn(at, timeZone);
}

function noonUtc(date: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const at = new Date(`${date}T12:00:00Z`);
  return Number.isNaN(at.getTime()) ? null : at;
}

/** « Aujourd'hui », « Demain », sinon « jeu. 25 ». */
export function shortDayLabel(date: string, ctx: ViewContext, t: Translate): string {
  const ref = todayOf(ctx);
  if (date === ref) return t("releasesToday");
  if (date === addDays(ref, 1)) return t("releasesTomorrow");
  const at = noonUtc(date);
  return at ? new Intl.DateTimeFormat(ctx.lang, { weekday: "short", day: "numeric", timeZone: "UTC" }).format(at) : date;
}

/** « jeudi 25 septembre ». */
export function longDayLabel(date: string, ctx: Pick<ViewContext, "lang">): string {
  const at = noonUtc(date);
  return at
    ? new Intl.DateTimeFormat(ctx.lang, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(at)
    : date;
}

/** « 3 mars » d'un instant ISO, dans le fuseau du client ; `null` s'il est illisible. */
export function dayMonthOf(iso: string, ctx: Pick<ViewContext, "lang" | "timeZone">): string | null {
  const at = new Date(iso);
  if (Number.isNaN(at.getTime())) return null;
  return new Intl.DateTimeFormat(ctx.lang, { day: "numeric", month: "short", timeZone: ctx.timeZone }).format(at);
}

/** « 17:15 » / « 5:15 PM » dans le fuseau du client ; vide sans instant. */
export function airTimeOf(iso: string | null | undefined, ctx: Pick<ViewContext, "lang" | "timeZone">): string {
  if (!iso) return "";
  const at = new Date(iso);
  if (Number.isNaN(at.getTime())) return "";
  return new Intl.DateTimeFormat(ctx.lang, { hour: "numeric", minute: "2-digit", timeZone: ctx.timeZone }).format(at);
}

/** « 18 min », « 2 h 05 », « 3 j ». */
export function etaOf(seconds: number | null | undefined, ctx: Pick<ViewContext, "lang">): string {
  return formatEtaIn(ctx.lang, seconds);
}

/** « 12,4 Go » / « 12.4 GB ». */
export function bytesOf(bytes: number | null | undefined, ctx: Pick<ViewContext, "lang">): string {
  return formatBytesIn(ctx.lang, bytes);
}
