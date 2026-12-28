/* ------------------------------------------------------------------ */
/*  Vigie — Ce qu'il faut savoir pour habiller une affiche              */
/* ------------------------------------------------------------------ */

/*
 * Portage de `TitleStatesProvider`, `UserMarks` et de la lecture de `/config`
 * du hub : l'état de chaque titre que le compte a demandé (avancement réel
 * compris), ses marques, ce qui manque aux séries en partie là, et les deux
 * réglages qui changent les gestes (saison 0, titres masqués). Lu une fois
 * par vue, en parallèle ; tout ce qui échoue reste vide. Les demandes et les
 * réglages s'attendent ; ce que disent Sonarr, Radarr et Jellyfin a son temps
 * compté : une vue ne se bloque pas derrière un service qui traîne.
 */

import type { LocalRequestsResponse, SeerrSearchResult } from "../../../src/api/types";
import type { ProgressItem, SeriesGaps } from "../../../src/api/types-releases";
import { toMarks, type MarkEntry, type TitleMarks } from "../../../src/hub/marks-merge";
import { mergeStatus, stateFromMedia, stateFromRequest, strongest, type TitleStatus } from "../../../src/utils/title-state";
import { within, type SelfFetch } from "./self-fetch";

/** Le temps laissé, les demandes lues, à ce qui n'est pas essentiel. */
const ASIDE_MS = 150;

export interface TitleContext {
  statusOf(item: Pick<SeerrSearchResult, "id" | "mediaType" | "mediaInfo">): TitleStatus | null;
  /** `null` : rien de posé. `undefined` : on n'a pas pu le lire, ce qui n'est pas « non ». */
  marksOf(key: string): TitleMarks | null | undefined;
  /** Cette série a-t-elle encore des saisons que personne n'a demandées ? Pas su : non, rien ne s'offre dans le doute. */
  hasFreeSeasons(tmdbId: number): boolean;
  gapsOf(tmdbId: number): SeriesGaps | null;
  maskedAllowed: boolean;
  specialSeasons: boolean;
  isAdmin: boolean;
  /** La ligne de sortie d'un titre (« En streaming »), quand l'écran l'a lue (`withChannels`). */
  channelOf?(key: string): string | null;
}

/** Une table vide : la vue se montre quand même, sans état ni marque. */
export function emptyTitleContext(): TitleContext {
  return { statusOf: (item) => stateFromMedia(item.mediaInfo), marksOf: () => null, gapsOf: () => null, hasFreeSeasons: () => false, maskedAllowed: false, specialSeasons: false, isAdmin: false };
}

export function buildTitleContext(
  requests: LocalRequestsResponse | null,
  progress: readonly ProgressItem[],
  marks: readonly MarkEntry[] | null,
  gaps: Readonly<Record<string, SeriesGaps>>,
  config: { maskedRequests?: boolean; specialSeasons?: boolean; isAdmin?: boolean } | null,
): TitleContext {
  const live = new Map(progress.map((p) => [p.id, p]));
  const mine = new Map<string, TitleStatus | null>();
  /** Les saisons déjà demandées d'une série ; `null` : la série entière. */
  const asked = new Map<number, Set<number> | null>();
  for (const request of requests?.results ?? []) {
    const key = `${request.mediaType}:${request.tmdbId}`;
    const status = stateFromRequest(request, live.get(request.id));
    mine.set(key, strongest(mine.get(key) ?? null, status));
    if (request.mediaType === "tv" && status !== null) {
      const before = asked.get(request.tmdbId);
      asked.set(request.tmdbId, before === null || request.seasons === null ? null : new Set([...(before ?? []), ...request.seasons.map(Number)]));
    }
  }
  const marksByKey = new Map((marks ?? []).map(([type, id, bits, score]) => [`${type}:${id}`, toMarks(bits, score)]));
  return {
    statusOf: (item) => mergeStatus(stateFromMedia(item.mediaInfo), mine.get(`${item.mediaType}:${item.id}`)),
    marksOf: (key) => marksByKey.get(key) ?? (marks === null ? undefined : null),
    hasFreeSeasons: (tmdbId) => {
      const seasons = asked.get(tmdbId);
      // Notre file n'a pas répondu : une saison demandée y passerait pour libre.
      return requests !== null && seasons !== null && (gaps[String(tmdbId)]?.missing ?? []).some((n) => !seasons?.has(n));
    },
    gapsOf: (tmdbId) => gaps[String(tmdbId)] ?? null,
    maskedAllowed: config?.maskedRequests === true,
    specialSeasons: config?.specialSeasons === true,
    isAdmin: config?.isAdmin === true,
  };
}

export async function loadTitleContext(fetch: SelfFetch): Promise<TitleContext> {
  const aside = [
    fetch.get<{ items: ProgressItem[] }>("/requests/progress"),
    // Après un geste de l'app, la bibliothèque du compte se relit chez Jellyfin (`/marks?fresh=1`).
    fetch.get<{ items: MarkEntry[]; partial?: true }>("/marks", fetch.fresh ? { fresh: "1" } : undefined),
    fetch.get<{ items: Record<string, SeriesGaps> }>("/series/gaps"),
  ] as const;
  const [requests, config] = await Promise.all([
    fetch.get<LocalRequestsResponse>("/requests", { page: "1", limit: "100" }),
    fetch.get<{ maskedRequests?: boolean; specialSeasons?: boolean; isAdmin?: boolean }>("/config"),
  ]);
  const [progress, marks, gaps] = await Promise.all([
    within(fetch, aside[0], ASIDE_MS), within(fetch, aside[1], ASIDE_MS), within(fetch, aside[2], ASIDE_MS),
  ]);
  // En retard ou muettes, les marques restent inconnues : la relecture de la vue dira le vrai, d'ici là rien ne dit « non ».
  return buildTitleContext(requests, progress?.items ?? [], marks && !marks.partial ? marks.items : null, gaps?.items ?? {}, config);
}
