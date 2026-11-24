/* ------------------------------------------------------------------ */
/*  Vigie — Le lien profond d'arrivée sur le hub                        */
/* ------------------------------------------------------------------ */
/*
 * `/discover?media=movie:603`, `?request=tv:1399`, `?person=6384` : les liens que posent les cartes et la
 * recherche du cœur (`titles.state` › `href`, `search` › `moreHref`) et les notifications. Le bundle
 * (`src/hub/deepLink.ts`) les lisait dans l'adresse de l'hôte ; la vue les dit à l'app par le champ `open`
 * du document : la feuille à ouvrir UNE fois par-dessus la page.
 */
import type { ViewOpen } from "./contract/viewContract";
import { text } from "./params";

/** Les liens profonds d'arrivée (`/discover?media=…|request=…|person=…` : cartes et recherche du cœur, notifications). */
export const DEEP_LINK_KEYS = ["media", "request", "person"];
const TITLE_KEY = /^(movie|tv):(\d{1,10})$/;

/**
 * Le lien profond : la feuille que l'app ouvre UNE fois par-dessus la page (champ `open` du document) —
 * `media` la fiche, `request` le choix des saisons d'une série (la fiche d'un film), `person` la personne.
 */
export function deepLinkOpen(query: Record<string, unknown>): ViewOpen | null {
  const media = text(query.media).match(TITLE_KEY);
  if (media) return { path: "/views/title", params: { title: `${media[1]}:${media[2]}` }, as: "sheet" };
  const request = text(query.request).match(TITLE_KEY);
  if (request) {
    const path = request[1] === "tv" ? "/views/seasons" : "/views/title";
    return { path, params: { title: `${request[1]}:${request[2]}` }, as: "sheet" };
  }
  const person = Number(text(query.person));
  if (Number.isSafeInteger(person) && person > 0) return { path: "/views/person", params: { id: String(person) }, as: "sheet" };
  return null;
}
