/* ------------------------------------------------------------------ */
/*  Vigie — Par où chaque titre d'un écran est sorti, en un appel      */
/* ------------------------------------------------------------------ */

/*
 * La ligne sous une affiche (« En streaming · 2008 », `ChannelLine` du bundle) : le bundle la lisait carte par
 * carte par la route groupée `/availability` ; la vue la sert pour TOUT l'écran en un appel (120 titres au plus,
 * servis de la mémoire des fiches, sans attendre : ce qui manque se remplit en fond, et la vue se relit pour le montrer).
 */

import type { SeerrSearchResult } from "../../../src/api/types";
import type { AvailabilityResponse } from "../../../src/api/types-releases";
import { regionForLanguage } from "../../../src/utils/region";
import { channelOf } from "../models/channel";
import type { Translate } from "../text";
import type { ViewContext } from "../view-context";
import type { SelfFetch } from "./self-fetch";
import type { TitleContext } from "./title-context";

const MAX = 120;

/** Le contexte des titres, avec la ligne de sortie de chacun des `items` (rien si la route ne répond pas). */
export async function withChannels(fetch: SelfFetch, titles: TitleContext, items: readonly SeerrSearchResult[],
  ctx: ViewContext, t: Translate): Promise<TitleContext> {
  const refs = [...new Map(items.filter((i) => i.mediaType === "movie" || i.mediaType === "tv")
    .map((i) => [`${i.mediaType}:${i.id}`, { mediaType: i.mediaType, tmdbId: i.id }])).values()].slice(0, MAX);
  if (refs.length === 0 || !fetch.post) return titles;
  const found = await fetch.post<AvailabilityResponse>("/availability", { items: refs, region: regionForLanguage(ctx.lang, "FR"), wait: false });
  if ((found?.pending ?? 0) > 0) fetch.late?.note();
  const lines = new Map<string, string>();
  for (const verdict of found?.results ?? []) {
    const line = channelOf(verdict, ctx, t);
    if (line) lines.set(`${verdict.mediaType}:${verdict.tmdbId}`, line);
  }
  return { ...titles, channelOf: (key) => lines.get(key) ?? null };
}
