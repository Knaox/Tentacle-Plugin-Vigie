/* ------------------------------------------------------------------ */
/*  Vigie — Ce que l'en-tête du hub lit : le nom, deux compteurs        */
/* ------------------------------------------------------------------ */

import type { LocalRequestsResponse } from "../../../src/api/types";
import type { CalendarResponse } from "../../../src/api/types-releases";
import { countByGroup } from "../../../src/requests/requestGroups";
import { regionForLanguage } from "../../../src/utils/region";
import { applyLocalDays } from "../calendar-days";
import { addDays, todayOf } from "../format";
import type { ViewContext } from "../view-context";
import { within, type SelfFetch } from "./self-fetch";

/** Le temps laissé au calendrier du compte, une fois le reste prêt. */
const WEEK_MS = 15;

export interface HubHeaderData {
  navLabels: { fr?: string; en?: string } | null;
  counts: { active: number; week: number };
}

/** `shown` : le corps de la page est prêt — le compteur du calendrier ne le retient pas, il vient à la relecture. */
export async function loadHubHeader(fetch: SelfFetch, ctx: ViewContext, shown: Promise<unknown>): Promise<HubHeaderData> {
  const today = todayOf(ctx);
  const to = addDays(today, 6);
  const weekRead = fetch.get<CalendarResponse>("/calendar/personal", { region: regionForLanguage(ctx.lang, "FR"), from: today, to, all: "1" });
  const [config, requests] = await Promise.all([
    fetch.get<{ navLabels?: { fr?: string; en?: string } }>("/config"),
    fetch.get<LocalRequestsResponse>("/requests", { page: "1", limit: "100" }),
    shown,
  ]);
  const week = await within(fetch, weekRead, WEEK_MS);
  // La pastille du calendrier : les sorties de la semaine, au jour LOCAL (`weekItems` du bundle).
  const days = applyLocalDays(week?.items ?? [], ctx.timeZone).filter((i) => i.date >= today && i.date <= to);
  return {
    navLabels: config?.navLabels ?? null,
    counts: { active: countByGroup(requests?.stats?.byStatus).active, week: days.length },
  };
}
