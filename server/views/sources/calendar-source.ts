/* ------------------------------------------------------------------ */
/*  Vigie — Ce que le calendrier lit, en une fois                       */
/* ------------------------------------------------------------------ */

import type { CalendarResponse } from "../../../src/api/types-releases";
import { regionForLanguage } from "../../../src/utils/region";
import type { Provider } from "../models/calendar-entry";
import { calendarWindow, type CalendarData, type CalendarParams } from "../models/calendar-page";
import type { ViewContext } from "../view-context";
import type { SelfFetch } from "./self-fetch";

export async function loadCalendarData(fetch: SelfFetch, params: CalendarParams, ctx: ViewContext): Promise<CalendarData> {
  const { from, to } = calendarWindow(params, ctx);
  // Le repli du bundle pour l'agenda et la disponibilité : la France.
  const region = regionForLanguage(ctx.lang, "FR");
  const [personal, global, providers] = await Promise.all([
    fetch.get<CalendarResponse>("/calendar/personal", {
      region, from, to, all: "1", everyone: params.scope === "everyone" ? "1" : undefined,
    }),
    params.scope === "all" ? fetch.get<CalendarResponse>("/calendar/global", { region, from, to }) : Promise.resolve(null),
    fetch.get<{ results: Provider[] }>("/calendar/providers", { region }),
  ]);
  return {
    personal: personal?.items ?? [],
    global: global?.items ?? [],
    partial: Boolean(personal?.partial || global?.partial),
    providers: providers?.results ?? [],
  };
}
