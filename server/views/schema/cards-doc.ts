/* ------------------------------------------------------------------ */
/*  Vigie — Affiches et rangées dans le contrat des vues                 */
/* ------------------------------------------------------------------ */

import type { ViewAction } from "../contract/viewContract";
import type { ViewGridItem, ViewNode } from "../contract/viewContractNodes";
import type { ActionModel } from "../model";
import type { PosterCardModel } from "../models/poster-card";
import { action, image, stateBand, titleKey } from "./build";

/** Le geste d'une affiche : demander un film rend ses mots (« « Dune » est demandé… »). */
export function cardAction(a: ActionModel): ViewAction {
  const request = a.kind === "call" && a.id === "request";
  // « Demander » et « Choisir les saisons » portent le « + » de la référence (`DetailActions`) : bouton de la
  // vitrine, plateau des affiches, en-tête de la fiche — le même geste se reconnaît partout.
  const plus = request || (a.kind === "view" && a.id === "seasons");
  return { ...action(a, request ? "request" : null), icon: plus ? "plus" : null };
}

/** Une affiche : bandeau d'état, lignes (canal, manques, masqué), note, sujet TMDB (aperçu et marques de l'app). */
export function gridItem(card: PosterCardModel): ViewGridItem {
  return {
    id: card.key,
    title: card.name,
    // « En streaming · 2008 » : la sortie, puis l'année (`ChannelLine` du bundle).
    subtitle: [card.channel, card.year].filter(Boolean).join(" · ") || null,
    image: image(card.imageUrl, card.name),
    backdrop: image(card.backdropUrl, card.name),
    badges: card.marks.slice(0, 4).map((m) => ({ label: m, tone: "neutral" as const })),
    band: stateBand(card.state),
    lines: [card.caption, card.masked].filter((x): x is string => Boolean(x)),
    logos: [],
    progress: null,
    // La note sur 10 : la sienne (l'app y pose aussi SES marques par le sujet), sinon celle de TMDB.
    rating: card.rating?.value ?? null,
    subject: titleKey(card.title),
    open: cardAction(card.open),
    primary: card.primary ? cardAction(card.primary) : null,
    actions: card.actions.slice(0, 6).map(cardAction),
  };
}

/** Une grille d'affiches, ou une rangée (`row`) avec son « Tout voir ». */
export function posterGrid(cards: readonly PosterCardModel[], row: boolean, seeAll: ActionModel | null = null, total: number | null = null): ViewNode {
  return { kind: "grid", layout: "poster", row, total, items: cards.map(gridItem), empty: null, more: null, select: null,
    seeAll: seeAll ? action(seeAll) : null };
}
