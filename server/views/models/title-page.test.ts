import { test } from "node:test";
import assert from "node:assert/strict";
import type { SeerrMovieDetail, SeerrTvDetail } from "../../../src/api/types";
import type { AvailabilityVerdict } from "../../../src/api/types-releases";
import { emptyTitleContext } from "../sources/title-context";
import { translator } from "../text";
import type { ViewContext } from "../view-context";
import { channelOf, shortDate } from "./channel";
import { titleBody } from "./title-body";
import { formatRuntime, titleHeader } from "./title-header";

const t = translator("fr");
const ctx: ViewContext = { lang: "fr", platform: "web", screen: "wide", timeZone: "Europe/Paris", now: new Date("2026-11-13T10:00:00Z"), user: { userId: "u", username: "u", isAdmin: false } };
const movie = (over: Partial<SeerrMovieDetail> = {}): SeerrMovieDetail => ({
  id: 603, title: "Matrix", originalTitle: "The Matrix", overview: "Neo.", releaseDate: "1999-03-31", runtime: 136,
  voteAverage: 8.2, voteCount: 25000, genres: [{ id: 28, name: "Action" }, { id: 878, name: "SF" }, { id: 1, name: "A" }, { id: 2, name: "B" }],
  credits: { cast: [{ id: 6384, name: "Keanu Reeves", character: "Neo" }], crew: [{ id: 1, name: "Lana W.", job: "Director" }] },
  budget: 63_000_000, ...over,
} as SeerrMovieDetail);
const verdict = (over: Partial<AvailabilityVerdict> = {}): AvailabilityVerdict => ({
  mediaType: "movie", tmdbId: 603, channels: [], outlook: "likely", providerIds: [], kind: "released" as never,
  date: null, theatricalDate: null, digitalDate: null, physicalDate: null, obtainable: true, ...over,
});
const header = (over: Partial<Parameters<typeof titleHeader>[0]> = {}) => titleHeader({
  title: { mediaType: "movie", tmdbId: 603 }, detail: movie(), status: null, verdict: verdict(), profiles: [],
  maskedAllowed: false, freeSeasons: 0, hasTrailer: true, ...over,
}, ctx, t);

test("le haut de la fiche : méta, note, trois genres, titre original", () => {
  const h = header();
  assert.equal(h.eyebrow, "Film · 1999 · 2h 16min");
  assert.equal(h.originalName, "The Matrix");
  assert.deepEqual(h.genres, ["Action", "SF", "A"]);
  assert.equal(h.rating?.value, "8.2");
  assert.equal(formatRuntime(60), "1h");
});

test("un film libre se demande ; rien de sorti : « Demander quand même »", () => {
  assert.equal(header().request?.submit.label, t("request"));
  const later = header({ verdict: verdict({ obtainable: false }) });
  assert.equal(later.request?.submit.label, t("availRequestAnyway"));
  // Pas encore sorti : la feuille dit pourquoi, et rien d'autre (pas de profil à choisir).
  assert.equal(later.request?.submit.confirm?.message, t("availRequestAnywayHint"));
  assert.equal(later.request?.submit.confirm?.fields.length, 0);
  assert.equal(header({ status: { state: "requested", percent: null } }).request, null);
  assert.equal(header({ detail: movie({ mediaInfo: { status: 5 } }) }).actions[0].id, "watch");
  assert.equal(header({ detail: movie({ mediaInfo: { status: 6 } }) }).closedNote, t("maskedRequestClosed"));
});

test("la fiche d'un titre demandé montre son parcours ; libre ou déjà là, non", () => {
  const steps = (state: "requested" | "downloading") => header({ status: { state, percent: null } }).journey?.steps.map((s) => s.state);
  assert.deepEqual(steps("requested"), ["current", "todo", "todo", "todo"]);
  assert.deepEqual(steps("downloading"), ["done", "current", "todo", "todo"]);
  assert.equal(header().journey, null);
  assert.equal(header({ status: { state: "available", percent: null } }).journey, null);
});

test("la demande d'un film : un clic, sauf s'il y a un profil à choisir", () => {
  const one = [{ id: "hd", name: "HD", targetMediaType: "movie" as const }];
  const two = [...one, { id: "uhd", name: "4K", targetMediaType: "movie" as const }];
  assert.equal(header({ profiles: [] }).request?.submit.confirm, undefined);
  assert.equal(header({ profiles: one }).request?.submit.confirm, undefined);
  const sheet = header({ profiles: two }).request?.submit.confirm;
  assert.equal(sheet?.title, t("requestTitle", { title: "Matrix" }));
  assert.equal(sheet?.message, null);
  // « Qualité par défaut » d'abord, choisie : sans y toucher, la demande part comme en un clic.
  const field = sheet?.fields[0];
  assert.ok(field?.kind === "select" && field.value === "" && field.options[0].label === t("profileDefaultChoice"));
  assert.deepEqual(field?.kind === "select" ? field.options.map((o) => o.value) : [], ["", "hd", "uhd"]);
});

test("le canal : la date sans l'année de l'an en cours, tu quand le titre est là", () => {
  assert.equal(shortDate("2026-12-16", ctx), "16 déc.");
  assert.equal(shortDate("2027-01-05", ctx), "5 janv. 2027");
  const v = verdict({ channels: [{ id: "theatrical", released: false, date: "2026-12-16" } as never] });
  assert.equal(channelOf(v, ctx, t), t("chTheaterOn", { date: "16 déc." }));
  assert.equal(header({ verdict: v, status: { state: "available", percent: null } }).channel, null);
});

test("le corps : synopsis, distribution vers la personne, fiche technique, saga d'au moins deux volets", () => {
  const body = titleBody({ detail: movie({ collection: { id: 2344, name: "Matrix" } }), mediaType: "movie", verdict: null, episodes: null,
    locks: new Map(), collection: [{ id: 604, mediaType: "movie", releaseDate: "2003-05-15" }, { id: 603, mediaType: "movie", releaseDate: "1999-03-31", mediaInfo: { status: 5 } }], similar: [] }, emptyTitleContext(), ctx, t);
  assert.equal(body.cast?.people[0].open.kind, "view");
  assert.ok(body.facts?.rows.some((r) => r.label === t("detailDirector") && r.value === "Lana W."));
  assert.deepEqual(body.collection?.cards.map((c) => c.title.tmdbId), [603, 604]);
  assert.match(body.collection?.subtitle ?? "", /1 sur 2/);
});

test("les saisons d'une série : Sonarr d'abord quand il suit", () => {
  const tv = { id: 1, name: "S", overview: "", seasons: [{ id: 1, seasonNumber: 1, episodeCount: 2 }] } as unknown as SeerrTvDetail;
  const eps = { tracked: true, states: { S1E1: "available", S1E2: "downloading" }, percents: { S1E2: 50 } } as never;
  const body = titleBody({ detail: tv, mediaType: "tv", verdict: null, episodes: eps, locks: new Map(), collection: [], similar: [] }, emptyTitleContext(), ctx, t);
  assert.equal(body.seasons?.items[0].state?.state, "downloading");
  assert.equal(body.seasons?.hint, t("seasonsTrackedHint"));
});

test("M-16 : Ma liste, J'aime, Noter sur la fiche — « à son arrivée » pour un titre absent", () => {
  const absent = header({ marks: { library: false, watched: false, watchlist: false, pending: true, liked: true, score: null } });
  const ids = absent.actions.map((a) => a.id);
  assert.deepEqual(ids.slice(-3), ["watchlist", "like", "rate"]);
  const [list, like, rate] = absent.actions.slice(-3);
  assert.equal(list.label, t("gestureRemoveOnArrival"));
  assert.equal(list.pressed, true);
  assert.equal(like.label, t("gestureRemoveFavoriteOnArrival"));
  assert.equal(like.pressed, true);
  assert.equal(rate.pressed, undefined);
  // Rien de posé : éteints. Marques pas lues (Tentacle ou Jellyfin muets) : les gestes restent, sans dire « non ».
  const last = (h: ReturnType<typeof header>) => h.actions.slice(-3).map((a) => [a.id, a.pressed]);
  assert.deepEqual(last(header({ marks: null })), [["watchlist", false], ["like", false], ["rate", undefined]]);
  assert.deepEqual(last(header()), [["watchlist", undefined], ["like", undefined], ["rate", undefined]]);
});
