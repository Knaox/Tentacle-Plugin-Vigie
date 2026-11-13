/* ------------------------------------------------------------------ */
/*  Vigie — L'en-tête du hub : son nom, ses onglets, sa recherche       */
/* ------------------------------------------------------------------ */

/*
 * Portage de `HubHeader` : le nom que l'administrateur a donné à l'onglet
 * (`labelFor`, partagé), sinon « Vigie » ; quatre onglets, Demandes et
 * Calendrier avec leur pastille (« 99+ » au-delà) ; le champ de recherche —
 * dès deux caractères, le hub montre la recherche.
 */

import { DEFAULT_NAV_LABEL, labelFor } from "../../../src/utils/nav-labels";
import type { ChipModel } from "../model";
import type { Translate } from "../text";
import type { ViewLang } from "../view-context";

export type HubTab = "discover" | "catalog" | "requests" | "calendar";
export const HUB_TABS: readonly HubTab[] = ["discover", "catalog", "requests", "calendar"];

/** Le hub montre la recherche dès deux caractères (`MIN_SEARCH` du bundle). */
export const MIN_SEARCH = 2;

export interface HubHeaderModel {
  title: string;
  subtitle: string;
  /** Le paramètre de vue de l'onglet. */
  tabParam: "tab";
  tabs: Array<ChipModel & { shortLabel: string; badge: string | null }>;
  search: { param: "q"; value: string; placeholder: string; minLength: number };
}

function badge(count: number): string | null {
  return count <= 0 ? null : count > 99 ? "99+" : String(count);
}

export function hubHeader(
  tab: HubTab,
  query: string,
  counts: { active: number; week: number },
  navLabels: { fr?: string; en?: string } | null,
  lang: ViewLang,
  t: Translate,
): HubHeaderModel {
  const named = navLabels ? labelFor({ fr: navLabels.fr ?? "", en: navLabels.en ?? "" }, lang) : DEFAULT_NAV_LABEL;
  const searching = query.trim().length >= MIN_SEARCH;
  const entry = (value: HubTab, key: string, short: string, count = 0) => ({
    value, label: t(key), shortLabel: t(short), selected: !searching && tab === value, badge: badge(count),
  });
  return {
    title: named === DEFAULT_NAV_LABEL ? t("hubTitle") : named,
    subtitle: t("hubSubtitle"),
    tabParam: "tab",
    tabs: [
      entry("discover", "tabDiscover", "tabDiscover"),
      entry("catalog", "tabCatalog", "tabCatalog"),
      entry("requests", "tabRequests", "tabRequestsShort", counts.active),
      entry("calendar", "tabCalendar", "tabCalendar", counts.week),
    ],
    search: { param: "q", value: query, placeholder: t("hubSearchPlaceholder"), minLength: MIN_SEARCH },
  };
}
