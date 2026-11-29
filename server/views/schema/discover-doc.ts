/* ------------------------------------------------------------------ */
/*  Vigie — « Découvrir » dans le contrat des vues                       */
/* ------------------------------------------------------------------ */

import type { ViewGridItem, ViewNode } from "../contract/viewContractNodes";
import type { DiscoverSection } from "../models/discover-page";
import { action, image, stateBand, stateBadge } from "./build";
import { cardAction, posterGrid } from "./cards-doc";
import type { ViewIcon } from "../contract/viewContract";

/** Les quatre entrées du catalogue en TUILES à icône (`CatalogEntrances`) : films, séries, animés, filtres. */
const ENTRANCE_ICONS: Record<string, ViewIcon> = { movies: "film", tv: "tv", anime: "sparkle", filters: "filter" };

function section(title: string, subtitle: string | null, children: ViewNode[], icon: ViewIcon | null = null): ViewNode {
  return { kind: "section", icon, title, subtitle, collapsed: null, actions: [], children };
}

export function discoverNodes(sections: readonly DiscoverSection[]): ViewNode[] {
  return sections.map((s): ViewNode => {
    switch (s.kind) {
      case "hero":
        return { kind: "carousel", slides: s.slides.map((slide) => ({
          id: slide.key, eyebrow: s.eyebrow, title: slide.name, subtitle: slide.meta, text: slide.overview,
          backdrop: image(slide.backdropUrl, slide.name), poster: image(slide.posterUrl, slide.name),
          badges: slide.stateLabel ? [{ label: slide.stateLabel, tone: "info" as const }] : [],
          subject: slide.key, open: action(slide.more),
          actions: [...(slide.primary ? [cardAction(slide.primary)] : []), action(slide.more)],
        })) };
      case "entrances":
        return section(s.title, s.subtitle, [{ kind: "actions", style: "tiles", items: s.tiles.map((a) => ({ ...action(a), icon: ENTRANCE_ICONS[a.id] ?? null })) }]);
      case "requests": {
        const strip = s.strip;
        if (strip.kind === "howItWorks") {
          return { kind: "steps", items: strip.steps.map((step) => ({ title: step.title, state: "todo" as const, text: step.text, children: [] })) };
        }
        const items: ViewGridItem[] = strip.tiles.map((tile) => ({
          id: tile.id, title: tile.name, subtitle: tile.detail?.text ?? null, image: image(tile.imageUrl, tile.name), badges: [],
          band: stateBand(tile.state), lines: tile.gaps ? [tile.gaps] : [], logos: [], progress: null, rating: null,
          subject: null, open: action(tile.open), primary: null, actions: [],
        }));
        return section(strip.title, strip.subtitle, [{ kind: "grid", layout: "poster", row: true, total: null, items, empty: null, more: null, select: null, seeAll: action(strip.seeAll) }], "inbox");
      }
      case "week": {
        const items: ViewGridItem[] = s.strip.cards.map((card) => ({
          id: card.key, title: card.name, subtitle: card.ribbon, image: image(card.imageUrl, card.name),
          badges: [stateBadge(card.state, true)].filter((b): b is NonNullable<typeof b> => b !== null), band: null,
          lines: [], logos: [], progress: null, rating: null,
          subject: card.open.kind === "view" ? card.open.view.params?.title ?? null : null,
          open: action(card.open), primary: null, actions: [],
        }));
        return section(s.strip.title, s.strip.subtitle, [{ kind: "grid", layout: "poster", row: true, total: null, items, empty: null, more: null, select: null, seeAll: action(s.strip.seeAll) }], "calendar");
      }
      case "rail":
        return section(s.title, null, [posterGrid(s.cards, true, s.seeAll)]);
      case "platforms":
        return section(s.title, s.subtitle, [{ kind: "grid", layout: "square", row: true, total: null, empty: null, more: null, select: null, seeAll: null,
          items: s.tiles.map((tile, i) => ({ id: `provider-${i}`, title: tile.label, subtitle: null, image: image(tile.logoUrl, tile.label),
            badges: [], band: null, lines: [], logos: [], progress: null, rating: null, subject: null, open: action(tile.open), primary: null, actions: [] })) }]);
      // Plus de six gestes : une rangée de tuiles (un bloc `actions` en garde six).
      case "genres":
        return section(s.title, null, [{ kind: "grid", layout: "square", row: true, total: null, empty: null, more: null, select: null, seeAll: null,
          items: s.tiles.map((tile) => ({ id: tile.open.id, title: tile.label, subtitle: null, image: null, badges: [], band: null, lines: [],
            logos: [], progress: null, rating: null, subject: null, open: action(tile.open), primary: null, actions: [] })) }]);
      case "browseAll":
        return { kind: "actions", style: "buttons", items: [action(s.action)] };
    }
  });
}
