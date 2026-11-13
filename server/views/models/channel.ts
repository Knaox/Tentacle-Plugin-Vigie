/* ------------------------------------------------------------------ */
/*  Vigie — Où sort un titre : salle, streaming, Blu-ray (serveur)      */
/* ------------------------------------------------------------------ */

/*
 * Portage de `ChannelLine.channelOf` et de `utils/availability-labels.ts`
 * avec la langue et l'horloge du client : « Au cinéma le 3 sept. » (l'année
 * seulement si elle n'est pas celle d'aujourd'hui), la phrase longue de la
 * fiche, et celle qui oriente sans promettre. Jamais « Disponible » : sur
 * Vigie ce mot veut dire « dans la bibliothèque ».
 */

import type { AvailabilityChannel, AvailabilityVerdict } from "../../../src/api/types-releases";
import { todayOf } from "../format";
import type { Translate } from "../text";
import type { ViewContext } from "../view-context";

/** « 3 sept. », l'année si elle diffère de celle du client. */
export function shortDate(date: string, ctx: Pick<ViewContext, "lang" | "now" | "timeZone">): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
  const sameYear = date.slice(0, 4) === todayOf(ctx).slice(0, 4);
  return new Intl.DateTimeFormat(ctx.lang, sameYear
    ? { day: "numeric", month: "short", timeZone: "UTC" }
    : { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
}

export function isUncharted(verdict: AvailabilityVerdict | null | undefined): boolean {
  return !!verdict && (verdict.channels?.length ?? 0) === 0 && verdict.outlook === "likely";
}

/** La ligne sous une affiche, ou la pastille de la fiche ; `null` : rien à dire. */
export function channelOf(verdict: AvailabilityVerdict, ctx: ViewContext, t: Translate): string | null {
  const first = verdict.channels?.[0];
  if (first) {
    const date = first.date ? shortDate(first.date, ctx) : "";
    switch (first.id) {
      case "theatrical": return first.released ? t("chTheater") : t("chTheaterOn", { date });
      case "digital": return first.released ? t("chStreaming") : t("chStreamingOn", { date });
      case "streaming": return t("chStreaming");
      case "physical": return first.released ? t("chPhysical") : t("chPhysicalOn", { date });
    }
  }
  if (verdict.kind === "not_aired") return verdict.date ? t("chAirsOn", { date: shortDate(verdict.date, ctx) }) : t("chNotAired");
  if (verdict.kind === "upcoming" && verdict.date) return t("chReleaseOn", { date: shortDate(verdict.date, ctx) });
  return isUncharted(verdict) ? t("chUncharted") : null;
}

const LONG: Record<AvailabilityChannel["id"], { out: string; soon: string }> = {
  physical: { out: "availPhysicalOutLong", soon: "availPhysicalSoonLong" },
  digital: { out: "availDigitalOutLong", soon: "availOnlineOnLong" },
  streaming: { out: "availStreamingNowLong", soon: "availStreamingNowLong" },
  theatrical: { out: "availInTheatersLong", soon: "availTheatricalSoonLong" },
};

/** Les phrases de la carte « Sorties » de la fiche. */
export function releaseLines(verdict: AvailabilityVerdict, ctx: ViewContext, t: Translate): string[] {
  const lines = verdict.channels.map((c) => t(c.released ? LONG[c.id].out : LONG[c.id].soon, { date: c.date ? shortDate(c.date, ctx) : "" }));
  if (lines.length === 0 && verdict.kind === "not_aired") lines.push(verdict.date ? t("availAirsOnLong", { date: shortDate(verdict.date, ctx) }) : t("availNotAiredYet"));
  if (lines.length === 0 && verdict.kind === "upcoming" && verdict.date) lines.push(t("availReleaseOnLong", { date: shortDate(verdict.date, ctx) }));
  if (lines.length === 0 && isUncharted(verdict)) lines.push(t("availUnchartedLong"));
  return lines;
}

/** Oriente sans promettre ; muette sans canal connu. */
export function outlookLine(verdict: AvailabilityVerdict, t: Translate): string | null {
  if (verdict.channels.length === 0) return null;
  const key = { likely: "availOutlookLikely", unlikely: "availOutlookUnlikely", not_yet: "availOutlookNotYet" }[verdict.outlook];
  return key ? t(key) : null;
}
