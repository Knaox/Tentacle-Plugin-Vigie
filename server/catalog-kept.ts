/* ------------------------------------------------------------------ */
/*  Vigie — Les pages du catalogue gardées pour les vues                */
/* ------------------------------------------------------------------ */

/*
 * Une fiche, ses semblables, une saga, une saison, une rangée : ce que
 * Jellyseerr relit chez TMDB à chaque demande (un quart de seconde, souvent
 * bien plus), et qui ne bouge guère d'une minute à l'autre. Les VUES les
 * lisent ici : une page connue se rend aussitôt, et se relit derrière dès
 * qu'elle a passé sa fraîcheur ; deux demandes de la même page n'en font
 * qu'une chez Jellyseerr. Partagé entre les comptes : ces pages ne dépendent
 * pas de qui regarde, et l'état de leurs titres se corrige au service
 * (`live/catalog-correct.ts`), jamais dans le cache.
 *
 * Le bundle déjà livré n'y passe pas (il redemande une fiche pour voir la
 * demande qu'il vient de faire) : seules les vues posent `_keep`, et
 * `_fresh` après un geste — la FICHE se relit alors tout de suite (elle dit où
 * en est la demande ; une rangée, une saison, une saga n'en savent rien de
 * plus que les demandes du compte, lues à part).
 */

import { bound, cached, isStale, put } from "./cache";
import { PROXY_TTL_MS, readCatalogJson, type Json, type Query } from "./proxy-upstream";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

const DETAIL = /^api\/v1\/(movie|tv)\/\d+$/;

/** Fraîche `freshMs`, puis servie telle quelle le temps de la relire pendant `staleMs`. */
export interface Life { freshMs: number; staleMs: number }

/** Autant de pages gardées au plus (quelques dizaines de Kio chacune). */
const MAX_PAGES = 400;
const PREFIX = "seer:kept";

/** Ce que vaut chaque lecture du catalogue. PUR, testé. */
export function lifeOf(path: string, query: Query): Life {
  // La fiche dit où en est la demande : une minute, pas plus.
  if (DETAIL.test(path)) return { freshMs: MINUTE, staleMs: 30 * MINUTE };
  if (/\/season\/\d+$/.test(path)) return { freshMs: 30 * MINUTE, staleMs: 12 * HOUR };
  if (/^api\/v1\/(collection\/|person\/|(movie|tv)\/\d+\/similar$)/.test(path)) return { freshMs: 10 * MINUTE, staleMs: 6 * HOUR };
  // Les premières pages de la découverte : ce que tout le monde ouvre. Les suivantes, un court instant.
  if (path.startsWith("api/v1/discover/") && (query.page ?? "1") === "1") return { freshMs: PROXY_TTL_MS, staleMs: 12 * HOUR };
  return { freshMs: PROXY_TTL_MS, staleMs: 10 * MINUTE };
}

/** Les paramètres que Jellyseerr ne voit pas. */
export function upstreamQuery(query: Query): Query {
  const { _keep, _fresh, ...rest } = query;
  return rest;
}

/** La clé d'une page : son chemin et ses paramètres triés, langue comprise. PUR, testé. */
export function keptKey(path: string, query: Query): string {
  const params = Object.entries(upstreamQuery(query)).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return `${PREFIX}:${path}?${params.map(([k, v]) => `${k}=${v}`).join("&")}`;
}

/** Jellyseerr a répondu, mais pas une page : son code. */
export class NotAPage extends Error {
  constructor(readonly status: number) { super(`catalogue : ${status}`); }
}

/** La page, et si elle est d'avant (elle se relit derrière). Lève `NotAPage`, ou la panne du réseau. */
export async function keptPage(seerrUrl: string, apiKey: string, path: string, query: Query): Promise<{ data: Json; stale: boolean }> {
  const [key, life] = [keptKey(path, query), lifeOf(path, query)];
  const load = async (): Promise<Json> => {
    const { status, data } = await readCatalogJson(seerrUrl, apiKey, path, upstreamQuery(query));
    if (!data) throw new NotAPage(status);
    return data;
  };
  if (query._fresh === "1" && DETAIL.test(path)) {
    const data = await load();
    put(key, data, life.freshMs, life.staleMs);
    return { data, stale: false };
  }
  const stale = isStale(key);
  const data = await cached(key, life.freshMs, load, { staleMs: life.staleMs });
  bound(PREFIX, MAX_PAGES);
  return { data, stale };
}
