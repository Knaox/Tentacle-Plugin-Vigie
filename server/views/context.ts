/* ------------------------------------------------------------------ */
/*  Vigie — Le contexte d'une vue, lu dans la demande                   */
/* ------------------------------------------------------------------ */

/*
 * Les paramètres RÉSERVÉS du contrat des vues de Tentacle (`lang`, `client`,
 * `tz`, `screen`, `contract`), que l'app pose sur chaque demande ; `platform`
 * reste lu comme ancien nom de `client`. Sans langue : celle du compte (gardée
 * par Tentacle), puis le français.
 */

import type { FastifyRequest } from "fastify";
import { getUser } from "../seerr-unified";
import { viewLang, viewPlatform, viewScreen, viewTimeZone, type ViewContext, type ViewLang } from "./view-context";

function read(request: FastifyRequest, name: string): string | undefined {
  const query = (request.query ?? {}) as Record<string, unknown>;
  const fromQuery = query[name];
  if (typeof fromQuery === "string") return fromQuery;
  return undefined;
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
    platform: viewPlatform(read(request, "client") ?? read(request, "platform")),
    screen: viewScreen(read(request, "screen")),
    timeZone: viewTimeZone(read(request, "tz")),
    now,
    user: { userId: user.userId, username: user.username, isAdmin: user.isAdmin === true },
  };
}
