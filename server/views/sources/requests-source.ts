/* ------------------------------------------------------------------ */
/*  Vigie — Ce que « Mes demandes » lit, en une fois                    */
/* ------------------------------------------------------------------ */

/*
 * Les cinq lectures du bundle, en parallèle : la liste (les miennes, ou tous
 * les comptes pour un administrateur), l'avancement réel, les manques des
 * séries, les sorties du mois, les profils de qualité. Chaque lecture qui
 * échoue laisse sa part vide : la vue se montre avec ce qu'elle a.
 */

import type { LocalRequest, LocalRequestsResponse, SeerProfile } from "../../../src/api/types";
import type { CalendarResponse, ProgressItem, QueueEntry, SeriesGaps } from "../../../src/api/types-releases";
import { regionForLanguage } from "../../../src/utils/region";
import { applyLocalDays } from "../calendar-days";
import { addDays, todayOf } from "../format";
import type { RequestsData } from "../models/requests-page";
import type { ViewContext } from "../view-context";
import type { SelfFetch } from "./self-fetch";

/** Le bundle chargeait TOUTES les pages dès qu'on cherchait : la vue les a toujours toutes. */
const PAGE_SIZE = 100;
const MAX_PAGES = 20;

async function allRequests(fetch: SelfFetch, path: string): Promise<{ list: LocalRequest[]; first: LocalRequestsResponse | null }> {
  const first = await fetch.get<LocalRequestsResponse>(path, { page: "1", limit: String(PAGE_SIZE) });
  if (!first) return { list: [], first: null };
  const pages = Math.min(first.pages ?? 1, MAX_PAGES);
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, pages - 1) }, (_, i) =>
      fetch.get<LocalRequestsResponse>(path, { page: String(i + 2), limit: String(PAGE_SIZE) })),
  );
  return { list: [first, ...rest].flatMap((r) => r?.results ?? []), first };
}

export async function loadRequestsData(fetch: SelfFetch, everyone: boolean, ctx: ViewContext, withQueue = false): Promise<RequestsData> {
  const from = todayOf(ctx);
  const region = regionForLanguage(ctx.lang, "FR");
  const [requests, progress, gaps, month, profiles, queue] = await Promise.all([
    allRequests(fetch, everyone ? "/admin/requests" : "/requests"),
    fetch.get<{ updatedAt: string; items: ProgressItem[] }>(everyone ? "/admin/requests/progress" : "/requests/progress"),
    fetch.get<{ items: Record<string, SeriesGaps> }>("/series/gaps"),
    fetch.get<CalendarResponse>("/calendar/personal", { region, from, to: addDays(from, 30), all: "1" }),
    fetch.get<{ profiles: SeerProfile[] }>("/profiles"),
    withQueue ? fetch.get<{ updatedAt: string; items: QueueEntry[]; unreachable: string[] }>("/downloads") : Promise.resolve(null),
  ]);
  const gapsById: Record<number, SeriesGaps> = {};
  for (const [id, value] of Object.entries(gaps?.items ?? {})) gapsById[Number(id)] = value;
  return {
    list: requests.list,
    byStatus: requests.first?.stats?.byStatus,
    progress: new Map((progress?.items ?? []).map((p) => [p.id, p])),
    progressAt: progress?.updatedAt ?? ctx.now.toISOString(),
    gaps: gapsById,
    upcoming: applyLocalDays(month?.items ?? [], ctx.timeZone),
    profiles: profiles?.profiles ?? [],
    metaPending: requests.first?.metaPending ?? 0,
    queue,
  };
}
