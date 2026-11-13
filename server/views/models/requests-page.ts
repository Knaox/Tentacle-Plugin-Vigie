/* ------------------------------------------------------------------ */
/*  Vigie — La page « Mes demandes », décidée par le serveur            */
/* ------------------------------------------------------------------ */

/*
 * Portage de `RequestsView` / `RequestsToolbar` / `RequestsBulkUI` : la portée
 * (les miennes, tous les comptes pour un administrateur), les pastilles de
 * groupe (13 statuts → 5 groupes, `requestGroups.ts` partagé avec le bundle),
 * le type, la recherche, les sections dans l'ordre, les archives repliées, les
 * actions groupées et le rafraîchissement. Le client ne décide plus rien.
 */

import type { LocalRequest } from "../../../src/api/types";
import type { CalendarItem, ProgressItem } from "../../../src/api/types-releases";
import { GROUP_ORDER, countByGroup, groupRequests, type RequestGroup } from "../../../src/requests/requestGroups";
import { matchesRequestQuery } from "../../../src/requests/requestSearch";
import { episodeLabel } from "../../../src/utils/episode-label";
import { shortDayLabel, todayOf } from "../format";
import type { ActionModel, ChipModel, EmptyModel } from "../model";
import type { Translate } from "../text";
import type { ViewContext } from "../view-context";
import { requestRow, type NextRelease, type RequestRowInput, type RequestRowModel } from "./request-row";
import { serverQueue, type ServerQueueModel } from "./server-queue";
import type { QueueEntry } from "../../../src/api/types-releases";

export type RequestsFilter = "all" | RequestGroup | "server";
export type RequestsType = "all" | "movie" | "tv";

export interface RequestsParams {
  scope: "mine" | "all";
  filter: RequestsFilter;
  type: RequestsType;
  query: string;
  showArchived: boolean;
  /** La demande qu'une notification désigne (`?request=` / `?focus=`). */
  focusId: string | null;
}

export interface RequestsData {
  list: readonly LocalRequest[];
  byStatus: Record<string, number> | undefined;
  progress: ReadonlyMap<string, ProgressItem>;
  progressAt: string;
  gaps: Readonly<Record<number, { missing: number[]; partial: number[] }>>;
  /** Les sorties du mois (jour LOCAL déjà posé), pour « prochaine sortie ». */
  upcoming: readonly CalendarItem[];
  profiles: RequestRowInput["profiles"];
  /** > 0 : des fiches se remplissent encore. */
  metaPending: number;
  /** La file du serveur (filtre « File du serveur », administrateur). */
  queue?: { updatedAt: string; items: QueueEntry[]; unreachable: string[] } | null;
}

export interface RequestsSection {
  group: RequestGroup;
  title: string;
  count: number;
  /** Les archives restent repliées derrière un bouton tant qu'on ne les ouvre pas. */
  collapsed: { label: string } | null;
  rows: RequestRowModel[];
}

export interface RequestsPageModel {
  scope: { label: string; value: "mine" | "all"; options: ChipModel[] } | null;
  filters: ChipModel[];
  types: ChipModel[] | null;
  search: { value: string; placeholder: string };
  sections: RequestsSection[];
  /** La file entière du serveur (filtre « File du serveur », administrateur). */
  serverQueue: ServerQueueModel | null;
  /**
   * Les actions groupées : l'hôte joint les identifiants cochés au corps sous
   * `selectionKey`, et remplace `{count}` du libellé par leur nombre.
   */
  bulk: { selectLabel: string; cancelLabel: string; selectionKey: "ids"; actions: ActionModel[] };
  empty: EmptyModel | null;
  refreshAfterMs: number;
}

const SECTION_TITLE: Record<RequestGroup, string> = {
  active: "groupActive", partial: "groupPartial", available: "groupAvailable",
  attention: "groupAttention", archived: "groupArchived",
};

/** Le statut que Sonarr et Radarr donnent prime sur celui de la liste (`withLiveStatus` du bundle). */
function withLiveStatus(list: readonly LocalRequest[], live: ReadonlyMap<string, ProgressItem>): LocalRequest[] {
  return list.map((r) => {
    const status = live.get(r.id)?.status;
    return status && status !== r.status ? { ...r, status } : r;
  });
}

/** La prochaine sortie de chaque série suivie, sur la fenêtre reçue. */
export function nextReleases(items: readonly CalendarItem[], ctx: ViewContext, t: Translate): Map<number, NextRelease> {
  const from = todayOf(ctx);
  const out = new Map<number, NextRelease>();
  for (const item of [...items].sort((a, b) => a.date.localeCompare(b.date))) {
    if (item.date < from || out.has(item.tmdbId)) continue;
    const what = item.kind === "episode" ? episodeLabel(item.seasonNumber, item.episodeNumber) : "";
    out.set(item.tmdbId, { label: [shortDayLabel(item.date, ctx, t), what].filter(Boolean).join(" · "), date: item.date });
  }
  return out;
}

function filterChips(counts: Record<RequestGroup, number>, filter: RequestsFilter, isAdmin: boolean, t: Translate): ChipModel[] {
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const chip = (value: RequestsFilter, key: string, count?: number): ChipModel => ({ value, label: t(key), count, selected: filter === value });
  return [
    chip("all", "reqFilterAll", total),
    chip("active", "reqFilterActive", counts.active),
    ...(counts.partial > 0 ? [chip("partial", "reqFilterPartial", counts.partial)] : []),
    chip("available", "reqFilterAvailable", counts.available),
    ...(counts.attention > 0 ? [chip("attention", "reqFilterAttention", counts.attention)] : []),
    ...(isAdmin ? [chip("server", "serverQueue")] : []),
  ];
}

/** 4 s tant que des fiches arrivent, 10 s pendant un téléchargement, 30 s s'il y a du mouvement, 60 s sinon. */
export function requestsRefresh(data: Pick<RequestsData, "metaPending" | "progress">): number {
  if (data.metaPending > 0) return 4_000;
  const items = [...data.progress.values()];
  if (items.some((p) => p.download)) return 10_000;
  return items.length > 0 ? 30_000 : 60_000;
}

export function requestsPage(params: RequestsParams, data: RequestsData, ctx: ViewContext, t: Translate): RequestsPageModel {
  const isAdmin = ctx.user.isAdmin;
  const everyone = isAdmin && params.scope === "all";
  const all = withLiveStatus(data.list, data.progress);
  const filtered = all.filter((r) => (params.type === "all" || r.mediaType === params.type)
    && matchesRequestQuery(r, params.query, everyone));
  const groups = groupRequests(filtered, (id) => Boolean(data.progress.get(id)?.download));
  const next = nextReleases(data.upcoming, ctx, t);
  const visible = params.filter === "all" || params.filter === "server" ? GROUP_ORDER : [params.filter];

  const sections: RequestsSection[] = params.filter === "server" ? [] : visible.flatMap((group) => {
    const list = groups.get(group) ?? [];
    if (list.length === 0) return [];
    const collapsed = group === "archived" && params.filter === "all" && !params.showArchived
      ? { label: t("showArchived", { count: list.length }) } : null;
    const rows = collapsed ? [] : list.map((request) => requestRow({
      request,
      progress: data.progress.get(request.id),
      progressAt: data.progressAt,
      gaps: request.mediaType === "tv" ? data.gaps[request.tmdbId] ?? null : null,
      nextRelease: request.mediaType === "tv" ? next.get(request.tmdbId) ?? null : null,
      profiles: data.profiles,
      showRequester: everyone,
      highlighted: request.id === params.focusId,
    }, ctx, t));
    return [{ group, title: t(SECTION_TITLE[group]), count: list.length, collapsed, rows }];
  });

  const noRequests = data.list.length === 0;
  const discover: ActionModel = {
    kind: "view", id: "discover", label: t("discoverButton"), style: "primary", presentation: "push",
    view: { path: "/views/hub", params: { tab: "discover" } },
  };
  const empty: EmptyModel | null = noRequests
    ? { title: t(everyone ? "requestsAllEmptyTitle" : "requestsEmptyTitle"), hint: t(everyone ? "requestsAllEmptyHint" : "requestsEmptyHint"), action: discover }
    : params.filter !== "server" && filtered.length === 0 ? { title: t("requestsNothingFiltered"), hint: null, action: null } : null;

  return {
    scope: isAdmin ? {
      label: t("requestsScope"), value: params.scope,
      options: [
        { value: "mine", label: t("scopeMine"), selected: params.scope === "mine" },
        { value: "all", label: t("scopeEveryone"), selected: params.scope === "all" },
      ],
    } : null,
    filters: noRequests ? [] : filterChips(countByGroup(data.byStatus), params.filter, isAdmin, t),
    types: noRequests || params.filter === "server" ? null : [
      { value: "movie", label: t("filterMovies"), selected: params.type === "movie" },
      { value: "tv", label: t("filterSeries"), selected: params.type === "tv" },
    ],
    search: { value: params.query, placeholder: t(everyone ? "searchAllRequestsPlaceholder" : "searchRequestsPlaceholder") },
    sections,
    serverQueue: isAdmin && params.filter === "server" && data.queue
      ? serverQueue(data.queue.items, data.queue.unreachable, data.queue.updatedAt, ctx, t) : null,
    bulk: {
      selectLabel: t("bulkSelect"),
      cancelLabel: t("bulkCancel"),
      selectionKey: "ids",
      actions: [
        { kind: "call", id: "bulkRetry", label: t("bulkRetry", { count: "{count}" }), style: "secondary", method: "POST", path: "/requests/bulk-retry" },
        { kind: "call", id: "bulkDelete", label: t("bulkDelete", { count: "{count}" }), style: "danger", method: "POST", path: "/requests/bulk-delete" },
      ],
    },
    empty,
    refreshAfterMs: requestsRefresh(data),
  };
}
