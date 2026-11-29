/* ------------------------------------------------------------------ */
/*  Vigie — La vue d'une personne : `GET /views/person?id=…&type=…`     */
/* ------------------------------------------------------------------ */

import type { FastifyInstance, FastifyRequest } from "fastify";
import type { PersonCredits, PersonDetail } from "../../src/person/filmography";
import { personPage } from "./models/person-page";
import { oneOf } from "./params";
import { selfFetch } from "./sources/self-fetch";
import { loadTitleContext } from "./sources/title-context";
import { withChannels } from "./sources/channels";
import { filmography } from "../../src/person/filmography";
import { translator } from "./text";
import { personDocument } from "./schema/sheets-doc";
import { toWire } from "./schema/wire";
import type { ViewContext } from "./view-context";

export async function personView(app: FastifyInstance, request: FastifyRequest, ctx: ViewContext) {
  const query = (request.query ?? {}) as Record<string, unknown>;
  const id = Number(query.id);
  if (!Number.isInteger(id) || id <= 0 || id > 1e9) return { view: "person", model: null };
  const fetch = selfFetch(app, request);
  // Par le relais Jellyseerr de Vigie, dans la langue du client (comme le bundle).
  const lang = { language: ctx.lang, _lang: ctx.lang };
  const [titles, detail, credits] = await Promise.all([
    loadTitleContext(fetch),
    fetch.get<PersonDetail>(`/seerr/api/v1/person/${id}`, lang),
    fetch.get<PersonCredits>(`/seerr/api/v1/person/${id}/combined_credits`, lang),
  ]);
  const filter = oneOf(query.type, ["all", "movie", "tv"] as const, "all");
  // La sortie de chaque titre de la filmographie (« En streaming · 2008 »), en un appel.
  const lit = detail ? await withChannels(fetch, titles, filmography(credits ?? undefined, detail.knownForDepartment), ctx, translator(ctx.lang)) : titles;
  const model = personPage(detail, credits, filter, lit, ctx.platform, translator(ctx.lang));
  if (query.format === "model" || !model) return { view: "person", model };
  return toWire(personDocument(model, { id: String(id), ...(filter !== "all" ? { type: filter } : {}) }));
}
