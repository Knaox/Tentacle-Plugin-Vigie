/* ------------------------------------------------------------------ */
/*  Vigie — La feuille des saisons : `GET /views/seasons?title=tv:…`     */
/* ------------------------------------------------------------------ */

/*
 * Ouverte par « Choisir les saisons » d'une affiche, sans la fiche : les
 * saisons libres d'un geste. Un titre que le contrôle parental du profil
 * cache ne se nomme pas (`restricted`).
 */

import type { FastifyInstance, FastifyRequest } from "fastify";
import type { SeerProfile, SeerrTvDetail } from "../../src/api/types";
import { isAnimeTitle } from "../../src/utils/season-locks";
import { seasonPick } from "./models/season-pick";
import { titleParam } from "./params";
import { selfFetch, type SelfFetch } from "./sources/self-fetch";
import { loadTitleContext } from "./sources/title-context";
import { translator } from "./text";
import { action } from "./schema/build";
import { restrictedDocument, seasonsDocument } from "./schema/sheets-doc";
import { toWire } from "./schema/wire";
import type { ViewContext } from "./view-context";

/** La fiche Jellyseerr d'un titre ; `restricted` : le contrôle parental la refuse à ce profil. */
export async function loadDetail<T>(fetch: SelfFetch, path: string, lang: string): Promise<{ detail: T | null; restricted: boolean }> {
  const res = await fetch.read!<T & { code?: string; errorKey?: string }>(path, { language: lang, _lang: lang });
  if (res.status >= 200 && res.status < 300) return { detail: res.body, restricted: false };
  const restricted = res.body?.code === "restricted_title" || res.body?.errorKey === "seer:errRestrictedTitle";
  return { detail: null, restricted };
}

export async function seasonsView(app: FastifyInstance, request: FastifyRequest, ctx: ViewContext) {
  const query = (request.query ?? {}) as Record<string, unknown>;
  const title = titleParam(query.title);
  const t = translator(ctx.lang);
  if (!title || title.mediaType !== "tv") return { view: "seasons", model: null };
  const fetch = selfFetch(app, request);
  const [titles, { detail, restricted }, lookup, profiles] = await Promise.all([
    loadTitleContext(fetch),
    loadDetail<SeerrTvDetail>(fetch, `/seerr/api/v1/tv/${title.tmdbId}`, ctx.lang),
    fetch.get<{ seasons: number[] }>("/requests/lookup", { mediaType: "tv", tmdbId: String(title.tmdbId) }),
    fetch.get<{ profiles: SeerProfile[] }>("/profiles"),
  ]);
  if (restricted) return query.format === "model"
    ? { view: "seasons", restricted: { title: t("restrictedTitle"), text: t("restrictedTitleHint") }, model: null }
    : toWire(restrictedDocument(t("restrictedTitle"), t("restrictedTitleHint")));
  if (!detail) return { view: "seasons", model: null };
  const model = seasonPick(detail, lookup?.seasons ?? [], titles.specialSeasons, profiles?.profiles ?? [],
    isAnimeTitle(detail, { originCountry: (detail as { originCountry?: string[] }).originCountry }), ctx.platform, t);
  if (query.format === "model") return { view: "seasons", model };
  const more = action({ kind: "view", id: "more", label: t("moreInfo"), style: "secondary", presentation: "sheet", view: { path: "/views/title", params: { title: `tv:${title.tmdbId}` } } });
  return toWire(seasonsDocument(model, more, { title: `tv:${title.tmdbId}` }));
}
