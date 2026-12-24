/* ------------------------------------------------------------------ */
/*  Vigie — Hors de ses pages : l'accueil, une fiche, sa ligne          */
/* ------------------------------------------------------------------ */

/*
 * Les EMPLACEMENTS que Vigie déclare au manifeste (`views.slots`) : l'app les pose là où elle le veut, sous son
 * propre titre. Une vue qui n'a rien à dire répond 404 : elle ne prend aucune place.
 *
 * - `/views/slot/home`  : ce qui arrive, sur l'accueil ;
 * - `/views/slot/title` : ce qui manque au titre d'une fiche — des saisons à demander, la suite d'une saga ;
 * - `/views/badge`      : combien de demandes sont en cours, au bout de la ligne de Vigie.
 */

import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import type { LocalRequestsResponse, SeerProfile, SeerrMovieDetail, SeerrSearchResult, SeerrTvDetail } from "../../src/api/types";
import type { ProgressItem } from "../../src/api/types-releases";
import { countByGroup } from "../../src/requests/requestGroups";
import { sortParts } from "../../src/utils/collection";
import { VIEW_CONTRACT } from "./contract/viewContract";
import type { ViewDocument, ViewGridItem, ViewNode } from "./contract/viewContractNodes";
import { tmdbImage } from "./format";
import { requestsStrip } from "./models/discover-strips";
import { posterCard } from "./models/poster-card";
import { seasonPick } from "./models/season-pick";
import { titleParam } from "./params";
import { action, image } from "./schema/build";
import { posterGrid } from "./schema/cards-doc";
import { discoverNodes } from "./schema/discover-doc";
import { toWire } from "./schema/wire";
import { loadDetail } from "./seasons-route";
import { selfFetch } from "./sources/self-fetch";
import { loadTitleContext } from "./sources/title-context";
import { translator } from "./text";
import type { ViewContext } from "./view-context";

const nothing = (reply: FastifyReply) => reply.code(404).send({ error: "nothing" });

const slot = (title: string, body: ViewNode[], refreshMs: number | null): unknown => toWire({
  contract: VIEW_CONTRACT, title, subtitle: null, state: {}, refreshMs, toolbar: [], body, open: null,
} satisfies ViewDocument);

/** Ce qui ARRIVE (les demandes en cours, les plus avancées d'abord) et ce qui vient d'arriver. */
export async function homeSlot(app: FastifyInstance, request: FastifyRequest, reply: FastifyReply, ctx: ViewContext) {
  const fetch = selfFetch(app, request);
  const t = translator(ctx.lang);
  const [requests, progress] = await Promise.all([
    fetch.get<LocalRequestsResponse>("/requests", { page: "1", limit: "100" }),
    fetch.get<{ items: ProgressItem[] }>("/requests/progress"),
  ]);
  const live = new Map((progress?.items ?? []).map((p) => [p.id, p]));
  const list = (requests?.results ?? []).map((r) => {
    const status = live.get(r.id)?.status;
    return status && status !== r.status ? { ...r, status } : r;
  });
  const percent = (id: string) => live.get(id)?.download?.percent ?? -1;
  const strip = requestsStrip([...list].sort((a, b) => percent(b.id) - percent(a.id)), live, () => null,
    countByGroup(requests?.stats?.byStatus).active, ctx, t);
  // Une première visite (« Comment ça marche ») n'a rien à faire sur l'accueil.
  if (!strip || strip.kind !== "tiles") return nothing(reply);
  const moving = [...live.values()].some((p) => p.download);
  return slot(strip.title, discoverNodes([{ kind: "requests", strip }]), moving ? 30_000 : 300_000);
}

/** Les saisons qu'une série n'a pas et qu'on peut demander, une affiche grise par saison. */
async function missingSeasons(fetch: ReturnType<typeof selfFetch>, tmdbId: number, ctx: ViewContext): Promise<ViewNode | null> {
  const t = translator(ctx.lang);
  const [{ detail, restricted }, lookup, titles, profiles] = await Promise.all([
    loadDetail<SeerrTvDetail>(fetch, `/seerr/api/v1/tv/${tmdbId}`, ctx.lang),
    fetch.get<{ seasons: number[] }>("/requests/lookup", { mediaType: "tv", tmdbId: String(tmdbId) }),
    loadTitleContext(fetch),
    fetch.get<{ profiles: SeerProfile[] }>("/profiles"),
  ]);
  if (!detail || restricted) return null;
  const pick = seasonPick(detail, lookup?.seasons ?? [], titles.specialSeasons, profiles?.profiles ?? [], false, ctx.platform, t);
  // Des saisons déjà là, ou demandées : seulement alors les autres MANQUENT (une série absente a sa fiche à elle).
  const free = pick.seasons.filter((season) => season.free);
  if (free.length === 0 || free.length === pick.seasons.length) return null;
  const posterOf = new Map((detail.seasons ?? []).map((s) => [s.seasonNumber, s.posterPath]));
  const choose = action({ kind: "view", id: "seasons", label: t("chooseSeasons"), style: "primary", presentation: "sheet",
    view: { path: "/views/seasons", params: { title: `tv:${tmdbId}` } } });
  const items = free.map((season): ViewGridItem => ({
    id: `season-${season.number}`, title: season.name, subtitle: season.detail,
    image: image(tmdbImage(posterOf.get(season.number) ?? detail.posterPath, "w342"), season.name),
    badges: [], band: null, lines: [], logos: [], progress: null, rating: null, subject: null, open: choose, primary: null, actions: [], reveal: 0,
  }));
  return { kind: "section", icon: null, title: t("slotSeasons", { count: free.length }), subtitle: t("slotSeasonsHint"), collapsed: null,
    actions: [{ ...choose, icon: "plus" }],
    children: [{ kind: "grid", layout: "poster", row: true, total: null, items, empty: null, more: null, select: null, seeAll: null }] };
}

/** Les films d'une saga qui ne sont pas encore là, dans l'ordre où elle se regarde. */
async function missingParts(fetch: ReturnType<typeof selfFetch>, tmdbId: number, ctx: ViewContext): Promise<ViewNode | null> {
  const t = translator(ctx.lang);
  const { detail, restricted } = await loadDetail<SeerrMovieDetail>(fetch, `/seerr/api/v1/movie/${tmdbId}`, ctx.lang);
  if (!detail?.collection?.id || restricted) return null;
  const [saga, titles] = await Promise.all([
    fetch.get<{ parts?: SeerrSearchResult[] }>(`/seerr/api/v1/collection/${detail.collection.id}`, { language: ctx.lang, _lang: ctx.lang }),
    loadTitleContext(fetch),
  ]);
  const parts = sortParts((saga?.parts ?? []).map((part) => ({ ...part, mediaType: "movie" as const })));
  const here = (part: SeerrSearchResult) => {
    const state = titles.statusOf(part)?.state;
    return state === "available" || state === "partial";
  };
  const missing = parts.filter((part) => part.id !== tmdbId && !here(part));
  if (missing.length === 0) return null;
  const cards = missing.map((item) => posterCard({ item, status: titles.statusOf(item), marks: titles.marksOf(`movie:${item.id}`),
    caption: null, maskedAllowed: titles.maskedAllowed, quickRequest: true }, ctx.platform, t));
  return { kind: "section", icon: null, title: detail.collection.name, subtitle: t("slotSaga", { count: missing.length }), collapsed: null,
    actions: [], children: [posterGrid(cards, true)] };
}

export async function titleSlot(app: FastifyInstance, request: FastifyRequest, reply: FastifyReply, ctx: ViewContext) {
  const title = titleParam((request.query as Record<string, unknown> | undefined)?.title);
  if (!title) return nothing(reply);
  const fetch = selfFetch(app, request);
  const node = title.mediaType === "tv" ? await missingSeasons(fetch, title.tmdbId, ctx) : await missingParts(fetch, title.tmdbId, ctx);
  return node ? slot(translator(ctx.lang)("hubTitle"), [node], null) : nothing(reply);
}

/** Combien de demandes sont en cours ; aucune : pas de compteur. */
export async function navBadge(app: FastifyInstance, request: FastifyRequest) {
  const requests = await selfFetch(app, request).get<LocalRequestsResponse>("/requests", { page: "1", limit: "1" });
  const active = countByGroup(requests?.stats?.byStatus).active;
  return { badge: active > 0 ? { label: active > 99 ? "99+" : String(active), tone: "info" } : null };
}
