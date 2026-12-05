import type { ViewNode } from "../contract/viewContractNodes";
import { test } from "node:test";
import assert from "node:assert/strict";
import type { SeerrMovieDetail, SeerrTvDetail } from "../../../src/api/types";
import { personPage } from "../models/person-page";
import { seasonPick } from "../models/season-pick";
import { titleBody } from "../models/title-body";
import { titleHeader } from "../models/title-header";
import { emptyTitleContext } from "../sources/title-context";
import { translator } from "../text";
import type { ViewContext } from "../view-context";
import { cardAction } from "./cards-doc";
import { personDocument, restrictedDocument, seasonsDocument, titleDocument } from "./sheets-doc";
import { plainSpaces, readBack } from "./testing";

const t = translator("fr");
const ctx: ViewContext = { lang: "fr", platform: "web", screen: "wide", timeZone: "Europe/Paris", now: new Date("2026-11-13T10:00:00Z"), user: { userId: "u", username: "u", isAdmin: false } };
const tv = { id: 1399, name: "GoT", overview: "Hiver.", tagline: "L'hiver vient", posterPath: "/p.jpg", backdropPath: "/b.jpg", firstAirDate: "2011-04-17",
  voteAverage: 8.4, voteCount: 21000, genres: [{ id: 18, name: "Drame" }], status: "Ended", originalLanguage: "en",
  seasons: [{ id: 1, seasonNumber: 1, name: "1", episodeCount: 10, airDate: "2011-04-17" }, { id: 2, seasonNumber: 2, name: "Saison 2", episodeCount: 10 }],
  mediaInfo: { status: 4, seasons: [{ id: 1, seasonNumber: 1, status: 5 }] },
  credits: { cast: [{ id: 22970, name: "Peter Dinklage", character: "Tyrion", profilePath: "/d.jpg" }] },
  nextEpisodeToAir: { id: 9, seasonNumber: 2, episodeNumber: 1, name: "Episode 1", airDate: "2026-11-20" },
} as unknown as SeerrTvDetail;

test("la fiche d'une série : servie puis relue = construite", () => {
  const pick = seasonPick(tv, [], false, [{ id: "p", name: "4K", targetMediaType: "tv" }], false, "web", t);
  const header = titleHeader({ title: { mediaType: "tv", tmdbId: 1399 }, detail: tv, status: { state: "partial", percent: null }, verdict: null,
    profiles: [], maskedAllowed: false, freeSeasons: 1, hasTrailer: true }, ctx, t);
  const body = titleBody({ detail: tv, mediaType: "tv", verdict: null, episodes: null, locks: new Map([[1, 5]]), collection: [], similar: [] }, emptyTitleContext(), ctx, t);
  const d = titleDocument(header, body, pick, { title: "tv:1399" });
  assert.deepEqual(readBack(d), plainSpaces(d));
  // Le formulaire des saisons vit dans la colonne principale (`columns` › section › section des saisons).
  const flat = (nodes: ViewNode[]): ViewNode[] => nodes.flatMap((n) =>
    n.kind === "section" || n.kind === "columns" ? [n, ...flat(n.children)] : [n]);
  const form = flat(d.body).find((n) => n.kind === "form");
  assert.ok(form?.kind === "form" && form.submit.do.kind === "call" && form.submit.do.path === "/views/act/requests");
  // Toutes les saisons sont là ; une seule est libre (les prises sont verrouillées, leur état en aide).
  assert.ok(form?.kind === "form" && form.fields.some((f) => f.key === "seasons" && f.options.filter((o) => !o.disabled).length === 1));
});

test("un film libre : « Demander » en TÊTE des actions de l'en-tête, plus de formulaire détaché", () => {
  const movie = { id: 603, title: "Matrix", overview: "Neo.", releaseDate: "1999-03-31", runtime: 136, posterPath: "/m.jpg" } as SeerrMovieDetail;
  const header = titleHeader({ title: { mediaType: "movie", tmdbId: 603 }, detail: movie, status: null, verdict: null,
    profiles: [{ id: "q", name: "1080p", targetMediaType: "movie" }], maskedAllowed: false, freeSeasons: 0, hasTrailer: true }, ctx, t);
  const body = titleBody({ detail: movie, mediaType: "movie", verdict: null, episodes: null, locks: new Map(), collection: [], similar: [] }, emptyTitleContext(), ctx, t);
  const d = titleDocument(header, body, null, { title: "movie:603" });
  assert.deepEqual(readBack(d), plainSpaces(d));
  assert.ok(!d.body.some((n) => n.kind === "form"));
  const head = d.body[0];
  assert.ok(head.kind === "header");
  const first = head.kind === "header" ? head.actions[0] : null;
  assert.equal(first?.id, "request");
  assert.equal(first?.tone, "primary");
  assert.equal(first?.icon, "plus");
  assert.ok(first?.do.kind === "call" && first.do.path === "/views/act/requests" && first.do.body.vigieOp === "request");
  // Un seul profil : rien à choisir, un clic suffit.
  assert.equal(first?.confirm, null);
  assert.equal(head.kind === "header" ? head.actions[1].id : null, "trailer");
});

test("saisons, personne, titre caché : servis puis relus = construits", () => {
  const seasons = seasonsDocument(seasonPick(tv, [], false, [], false, "web", t), null, { title: "tv:1399" });
  assert.deepEqual(readBack(seasons), plainSpaces(seasons));
  const person = personPage({ id: 1, name: "Keanu", knownForDepartment: "Acting", biography: "Né à Beyrouth." },
    { cast: [{ id: 603, mediaType: "movie", title: "Matrix", posterPath: "/m.jpg" }], crew: [] }, "all", emptyTitleContext(), "web", t)!;
  const p = personDocument(person, { id: "1" });
  assert.deepEqual(readBack(p), plainSpaces(p));
  const hidden = restrictedDocument(t("restrictedTitle"), t("restrictedTitleHint"));
  assert.deepEqual(readBack(hidden), plainSpaces(hidden));
});

test("« Choisir les saisons » porte le « + » de « Demander », partout où le geste paraît", () => {
  const seasons = cardAction({ kind: "view", id: "seasons", label: t("chooseSeasons"), style: "primary", presentation: "sheet",
    view: { path: "/views/seasons", params: { title: "tv:1399" } } });
  assert.equal(seasons.icon, "plus");
  const open = cardAction({ kind: "view", id: "open", label: "Plus d'infos", style: "secondary", presentation: "sheet",
    view: { path: "/views/title", params: { title: "tv:1399" } } });
  assert.equal(open.icon, null);
});

test("M-16 : la fiche en pleine largeur — saisons en pastilles, épisodes de la saison ouverte, gestes du compte", () => {
  const header = titleHeader({ title: { mediaType: "tv", tmdbId: 1399 }, detail: tv, status: { state: "partial", percent: null }, verdict: null,
    profiles: [], maskedAllowed: false, freeSeasons: 1, hasTrailer: true,
    marks: { library: true, watched: false, watchlist: true, pending: false, liked: false, score: 8 } as never }, ctx, t);
  const body = titleBody({ detail: tv, mediaType: "tv", verdict: null, episodes: null, locks: new Map([[1, 5]]), collection: [], similar: [] }, emptyTitleContext(), ctx, t);
  const episodes = { selected: 1, detail: "10 épisodes · 2011", rows: [
    { number: 1, title: "1. Winter", subtitle: "17 avr. · 58 min", overview: "Ned.", stillUrl: "https://image.tmdb.org/t/p/w300/e.jpg",
      state: { state: "available" as const, label: "Disponible", percent: null }, soon: null },
  ] };
  const d = titleDocument(header, body, null, { title: "tv:1399", season: "1" }, episodes);
  assert.deepEqual(readBack(d), plainSpaces(d));
  // Plus de colonne de côté : rien ne coupe la distribution ni les similaires (capture 1 de Damien).
  assert.ok(!d.body.some((n) => n.kind === "columns" && n.aside === true));
  const seasons = d.body.find((n) => n.kind === "section" && n.title === t("seasonsTitle"));
  assert.ok(seasons?.kind === "section");
  const [tabs, , list] = seasons.kind === "section" ? seasons.children : [];
  assert.ok(tabs?.kind === "tabs" && tabs.param === "season" && tabs.selected === "1" && tabs.tabs.length === 2);
  assert.ok(list?.kind === "list" && list.thumb === "wide" && list.items[0].badges[0].icon === "check");
  // Les bascules du compte, à la suite des gestes : signet plein (dans Ma liste), cœur vide, étoile pleine (noté).
  const head = d.body[0];
  const acts = head.kind === "header" ? head.actions : [];
  const mark = (id: string) => acts.find((a) => a.id === id);
  assert.ok(mark("watchlist")?.do.kind === "title" && mark("watchlist")?.pressed === true);
  assert.equal(mark("watchlist")?.label, t("gestureRemoveFromWatchlist"));
  assert.equal(mark("like")?.pressed, false);
  assert.equal(mark("rate")?.pressed, true);
});
