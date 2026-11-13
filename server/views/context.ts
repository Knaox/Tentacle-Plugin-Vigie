/* ------------------------------------------------------------------ */
/*  Vigie — Le contexte d'une vue, lu dans la demande                   */
/* ------------------------------------------------------------------ */

/*
 * Langue, plateforme et fuseau : paramètres `lang`, `platform`, `tz` de la
 * demande, ou en-têtes `x-tentacle-lang` / `-platform` / `-tz` (la forme
 * exacte suit le contrat des vues de Tentacle). Sans langue : celle du compte
 * (gardée par Tentacle), puis le français.
 */

import type { FastifyRequest } from "fastify";
import { getUser } from "../seerr-unified";
import { viewLang, viewPlatform, viewTimeZone, type ViewContext, type ViewLang } from "./view-context";

function read(request: FastifyRequest, name: string): string | undefined {
  const query = (request.query ?? {}) as Record<string, unknown>;
  const fromQuery = query[name];
  if (typeof fromQuery === "string") return fromQuery;
  const header = request.headers[`x-tentacle-${name === "tz" ? "tz" : name}`];
  return typeof header === "string" ? header : undefined;
}

export async function viewContextOf(
  request: FastifyRequest,
  accountLang: (userId: string) => Promise<ViewLang>,
  now: Date = new Date(),
): Promise<ViewContext> {
  const user = getUser(request);
  const asked = read(request, "lang");
  const lang = asked ? viewLang(asked) : await accountLang(user.userId).catch(() => "fr" as const);
  return {
    lang,
    platform: viewPlatform(read(request, "platform")),
    timeZone: viewTimeZone(read(request, "tz")),
    now,
    user: { userId: user.userId, username: user.username, isAdmin: user.isAdmin === true },
  };
}
