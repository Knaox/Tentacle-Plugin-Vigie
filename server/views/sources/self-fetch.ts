/* ------------------------------------------------------------------ */
/*  Vigie — Les vues lisent les routes de Vigie, sans réseau            */
/* ------------------------------------------------------------------ */

/*
 * Une vue déclarative rassemble ce que le bundle demandait route par route
 * (`/requests`, `/requests/progress`, `/series/gaps`…). Elle les lit ICI, par
 * `inject` (aucun réseau, aucun port), avec l'identité de la demande d'origine :
 * mêmes caches, même contrôle parental, mêmes réponses que pour le bundle —
 * jamais une seconde implémentation qui divergerait. L'authentification du
 * cœur se garde cinq minutes en mémoire : la relire ne coûte rien.
 */

import type { FastifyInstance, FastifyRequest } from "fastify";

export interface SelfFetch {
  /** `null` : la route a refusé ou échoué — la vue montre ce qu'elle a. */
  get<T>(path: string, query?: Readonly<Record<string, string | undefined>>): Promise<T | null>;
  /** Le code et le corps, pour distinguer un refus (contrôle parental) d'une panne. */
  read?<T>(path: string, query?: Readonly<Record<string, string | undefined>>): Promise<{ status: number; body: T | null }>;
  /** Une LECTURE servie en POST (`/availability` : un lot de titres dans le corps). */
  post?<T>(path: string, body: unknown): Promise<T | null>;
  /**
   * La vue est relue JUSTE APRÈS un geste de l'app (`fresh=1`) : ce que Jellyfin
   * dit du compte ne se sert pas d'une copie gardée (les marques d'un titre de la
   * bibliothèque : Ma liste, favori).
   */
  fresh?: boolean;
}

/** Les en-têtes qui portent l'identité du compte, et rien d'autre. */
const FORWARDED = ["authorization", "cookie", "user-agent", "x-forwarded-for", "x-real-ip"] as const;

function queryString(query: Readonly<Record<string, string | undefined>> | undefined): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) if (value !== undefined) params.set(key, value);
  const text = params.toString();
  return text ? `?${text}` : "";
}

export function selfFetch(app: FastifyInstance, origin: FastifyRequest): SelfFetch {
  const headers: Record<string, string> = {};
  for (const name of FORWARDED) {
    const value = origin.headers[name];
    if (typeof value === "string") headers[name] = value;
  }
  const read = async <T>(path: string, query?: Readonly<Record<string, string | undefined>>): Promise<{ status: number; body: T | null }> => {
    try {
      const res = await app.inject({ method: "GET", url: `${app.prefix}${path}${queryString(query)}`, headers });
      let body: T | null = null;
      try { body = res.json() as T; } catch { body = null; }
      return { status: res.statusCode, body };
    } catch {
      return { status: 0, body: null };
    }
  };
  const post = async <T>(path: string, body: unknown): Promise<T | null> => {
    try {
      const res = await app.inject({ method: "POST", url: `${app.prefix}${path}`, headers: { ...headers, "content-type": "application/json" }, payload: JSON.stringify(body) });
      return res.statusCode >= 200 && res.statusCode < 300 ? (res.json() as T) : null;
    } catch {
      return null;
    }
  };
  return {
    read,
    post,
    fresh: (origin.query as { fresh?: unknown } | undefined)?.fresh === "1",
    async get<T>(path: string, query?: Readonly<Record<string, string | undefined>>): Promise<T | null> {
      try {
        const res = await app.inject({ method: "GET", url: `${app.prefix}${path}${queryString(query)}`, headers });
        if (res.statusCode < 200 || res.statusCode >= 300) return null;
        return res.json() as T;
      } catch {
        return null;
      }
    },
  };
}
