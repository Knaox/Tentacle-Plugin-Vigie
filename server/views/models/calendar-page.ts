/* ------------------------------------------------------------------ */
/*  Vigie — Le calendrier des sorties, décidé par le serveur            */
/* ------------------------------------------------------------------ */

/*
 * Portage de `CalendarView` et de ses trois dispositions (semaine, mois,
 * liste) : la portée, la fusion « Toutes les sorties » (les miennes d'abord,
 * elles portent l'état), le jour LOCAL, les filtres et le tri (règles
 * partagées), le repli d'une saison publiée d'un coup, les intitulés et la
 * navigation. Les dates de la fenêtre se calculent ici ; le client ne fait
 * que dessiner la grille qu'on lui donne.
 */

import type { CalendarItem } from "../../../src/api/types-releases";
import { matchesReleaseFilters, sortReleases, type ReleasesFilterState } from "../../../src/utils/calendar-filter";
import { applyLocalDays } from "../calendar-days";
import { dayHeading, monthHeading, monthMatrix, startOfMonth, weekDays, weekHeading, weekdayInitials } from "../calendar-dates";
import { addDays, todayOf } from "../format";
import type { ActionModel, ChipModel, EmptyModel, FilterSheetModel, ViewTarget } from "../model";
import type { Translate } from "../text";
import type { ViewContext } from "../view-context";
import { dayEntries, type CalendarEntryModel, type Provider } from "./calendar-entry";
import { releasesFilterSheet } from "./calendar-filters";

export type CalendarScope = "mine" | "everyone" | "all";
export type CalendarLayout = "week" | "list" | "month";

export interface CalendarParams {
  scope: CalendarScope;
  layout: CalendarLayout;
  /** Le jour qui situe la semaine ou le mois ; `null` : aujourd'hui. */
  anchor: string | null;
  /** Liste : combien de jours devant. */
  listDays: number;
  showPast: boolean;
  filters: ReleasesFilterState;
}

export const LIST_DAYS = 60;

/** La fenêtre à lire pour cette disposition. */
export function calendarWindow(params: CalendarParams, ctx: ViewContext): { from: string; to: string } {
  const today = todayOf(ctx);
  const anchor = params.anchor ?? today;
  if (params.layout === "list") return { from: addDays(today, -7), to: addDays(today, params.listDays) };
  if (params.layout === "week") { const days = weekDays(anchor); return { from: days[0], to: days[6] }; }
  const weeks = monthMatrix(anchor);
  return { from: weeks[0][0], to: weeks[weeks.length - 1][6] };
}

export interface CalendarData {
  personal: readonly CalendarItem[];
  /** Portée « Toutes les sorties » seulement. */
  global: readonly CalendarItem[];
  partial: boolean;
  providers: readonly Provider[];
}

export interface DayModel {
  date: string;
  heading: string;
  /** Le numéro du jour seul (grille du mois). */
  dayNumber: number;
  isToday: boolean;
  inMonth: boolean;
  entries: CalendarEntryModel[];
}

export interface CalendarPageModel {
  scope: { label: string; hint: string; options: Array<ChipModel & { shortLabel: string }> };
  layout: { label: string; options: ChipModel[] };
  nav: { title: string; prev: { label: string; params: Record<string, string> }; next: { label: string; params: Record<string, string> }; today: { label: string; params: Record<string, string> } } | null;
  filters: FilterSheetModel;
  week: DayModel[] | null;
  month: { initials: string[]; weeks: DayModel[][]; maxPerCell: number } | null;
  list: { days: DayModel[]; past: { label: string; params: Record<string, string> } | null; more: { label: string; params: Record<string, string> } } | null;
  /** Le calendrier se construit encore : on repasse vite. */
  building: string | null;
  empty: EmptyModel | null;
  refreshAfterMs: number;
}

/** Les miennes d'abord : elles portent l'état ; une sortie n'apparaît qu'une fois. */
export function mergeScopes(personal: readonly CalendarItem[], global: readonly CalendarItem[]): CalendarItem[] {
  const seen = new Set<string>();
  const out: CalendarItem[] = [];
  for (const item of [...personal, ...global]) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
  }
  return out;
}

function chip<T extends string>(value: T, label: string, current: T): ChipModel {
  return { value, label, selected: value === current };
}

export function calendarPage(params: CalendarParams, data: CalendarData, ctx: ViewContext, t: Translate): CalendarPageModel {
  const today = todayOf(ctx);
  const anchor = params.anchor ?? today;
  const source = params.scope === "all" ? mergeScopes(data.personal, data.global) : [...data.personal];
  const items = sortReleases(applyLocalDays(source, ctx.timeZone).filter((i) => matchesReleaseFilters(i, params.filters)), params.filters.sortBy);
  const byDay = new Map<string, CalendarItem[]>();
  for (const item of items) byDay.set(item.date, [...(byDay.get(item.date) ?? []), item]);
  const providers = new Map(data.providers.map((p) => [p.id, p]));
  const day = (date: string, inMonth = true): DayModel => ({
    date, heading: dayHeading(date, ctx, t), dayNumber: Number(date.slice(8, 10)), isToday: date === today, inMonth,
    entries: dayEntries(byDay.get(date) ?? [], providers, ctx, t),
  });

  const filters = releasesFilterSheet(params.filters, data.providers, items.length, params.scope === "all", t);
  const month = params.layout === "month";
  // Le mois voisin : du 1er, un jour en arrière ou 31 en avant, puis son 1er.
  const prevDate = month ? startOfMonth(addDays(startOfMonth(anchor), -1)) : addDays(anchor, -7);
  const nextDate = month ? startOfMonth(addDays(startOfMonth(anchor), 31)) : addDays(anchor, 7);
  const nav = params.layout === "list" ? null : {
    title: month ? monthHeading(anchor, ctx) : weekHeading(anchor, ctx),
    prev: { label: t(month ? "releasesMonthPrev" : "releasesWeekPrev"), params: { date: prevDate } },
    next: { label: t(month ? "releasesMonthNext" : "releasesWeekNext"), params: { date: nextDate } },
    today: { label: t(month ? "releasesThisMonth" : "releasesThisWeek"), params: { date: today } },
  };

  const pastDays = [...byDay.keys()].filter((d) => d < today).length;
  const listDays = [...byDay.keys()].sort().filter((d) => params.showPast || d >= today);
  const seeAll: ActionModel = { kind: "view", id: "seeAll", label: t("seeAllReleases"), style: "primary", presentation: "push", view: { path: "/views/hub", params: { tab: "calendar", scope: "all" } } satisfies ViewTarget };
  const empty: EmptyModel | null = items.length > 0 ? null
    : params.scope === "mine" && filters.activeCount === 0 ? { title: t("calendarEmptyMine"), hint: t("calendarEmptyMineHint"), action: seeAll }
    : filters.activeCount > 0 ? { title: t("releasesEmptyFiltered"), hint: t("releasesEmptyFilteredHint"), action: null }
    : { title: t("releasesEmptyGlobal"), hint: null, action: null };

  return {
    scope: {
      label: t("calendarScope"), hint: t(`scopeHint_${params.scope}`),
      options: ([["mine", "scopeMine", "scopeMineShort"], ["everyone", "scopeEveryone", "scopeEveryoneShort"], ["all", "scopeAll", "scopeAllShort"]] as const)
        .map(([value, key, short]) => ({ ...chip(value, t(key), params.scope), shortLabel: t(short) })),
    },
    layout: {
      label: t("calendarLayout"),
      options: [chip("week", t("releasesViewWeek"), params.layout), chip("list", t("releasesViewList"), params.layout), chip("month", t("releasesViewMonth"), params.layout)],
    },
    nav,
    filters,
    week: params.layout === "week" ? weekDays(anchor).map((d) => day(d)) : null,
    month: month ? {
      initials: weekdayInitials(ctx), maxPerCell: 3,
      weeks: monthMatrix(anchor).map((week) => week.map((d) => day(d, d.slice(0, 7) === anchor.slice(0, 7)))),
    } : null,
    list: params.layout === "list" ? {
      days: listDays.map((d) => day(d)),
      past: pastDays === 0 ? null : params.showPast
        ? { label: t("hidePastReleases"), params: { past: "" } }
        : { label: t("showPastReleases", { count: [...byDay.entries()].filter(([d]) => d < today).reduce((n, [, l]) => n + l.length, 0) }), params: { past: "1" } },
      more: { label: t("loadMoreDays", { count: LIST_DAYS }), params: { days: String(params.listDays + LIST_DAYS) } },
    } : null,
    building: data.partial ? t("releasesBuilding") : null,
    empty,
    refreshAfterMs: data.partial ? 10_000 : 300_000,
  };
}
