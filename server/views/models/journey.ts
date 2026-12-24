/* ------------------------------------------------------------------ */
/*  Vigie — Le parcours d'une demande, et ce que son affiche a déjà     */
/* ------------------------------------------------------------------ */

/*
 * Quatre étapes, les mêmes pour un film et une série : demandé, en route,
 * rangement, chez vous. L'app les dessine en ruban ; la phrase dit la suite
 * (« Arrive vers 21:40 »). `reveal` : la part de ses couleurs que l'affiche a
 * déjà — grise tant que rien n'est là, entière à l'arrivée.
 */

import type { ViewJourney, ViewStepState } from "../contract/viewContractNodes";
import { airTimeOf, dayIn, shortDayLabel, todayOf } from "../format";
import type { StateBadgeModel } from "../model";
import type { Translate } from "../text";
import type { ViewContext } from "../view-context";

type State = StateBadgeModel["state"];

/** L'étape où en est chaque état, et si elle coince. */
const AT: Record<State, { step: number; error?: boolean }> = {
  requested: { step: 0 }, downloading: { step: 1 }, stalled: { step: 1, error: true }, importing: { step: 2 },
  partial: { step: 3 }, available: { step: 4 },
};
const STEPS = ["journeyRequested", "journeyComing", "journeyFiling", "journeyHere"] as const;

/** « Arrive vers 21:40 », « Arrive demain vers 02:10 » ; `null` sans estimation. */
export function arrivalHint(etaSeconds: number | null | undefined, ctx: ViewContext, t: Translate): string | null {
  if (etaSeconds == null || !Number.isFinite(etaSeconds) || etaSeconds < 0) return null;
  const at = new Date(ctx.now.getTime() + etaSeconds * 1000);
  const day = dayIn(at, ctx.timeZone);
  const time = airTimeOf(at.toISOString(), ctx);
  return day === todayOf(ctx) ? t("arrivesAt", { time }) : t("arrivesOn", { day: shortDayLabel(day, ctx, t).toLocaleLowerCase(ctx.lang), time });
}

export function journeyOf(state: State | null | undefined, etaSeconds: number | null | undefined, ctx: ViewContext, t: Translate): ViewJourney | null {
  if (!state) return null;
  const at = AT[state];
  const steps = STEPS.map((key, index): { label: string; state: ViewStepState } => ({
    label: t(key),
    state: index < at.step ? "done" : index > at.step ? "todo" : at.error ? "error" : "current",
  }));
  return { steps, hint: state === "downloading" ? arrivalHint(etaSeconds, ctx, t) : null };
}

/** Ce que l'affiche a déjà de ses couleurs ; `null` : l'app en juge. */
export function revealOf(state: State | null | undefined, percent: number | null | undefined,
  gaps: { missing: readonly number[]; partial: readonly number[] } | null = null, seasons: readonly number[] | null = null): number | null {
  switch (state) {
    case "requested": return 0;
    case "downloading": case "stalled": return percent == null ? 0 : Math.min(1, Math.max(0, percent / 100));
    case "importing": case "available": return 1;
    case "partial": {
      const asked = seasons?.length ?? 0;
      if (!gaps || asked === 0) return null;
      const missing = gaps.missing.filter((n) => seasons!.includes(n)).length;
      const partial = gaps.partial.filter((n) => seasons!.includes(n)).length;
      return Math.max(0, (asked - missing - partial / 2) / asked);
    }
    default: return null;
  }
}
