/* ------------------------------------------------------------------ */
/*  Vigie — Les routes des vues déclaratives                            */
/* ------------------------------------------------------------------ */

/*
 * Les vues que dessinent les apps sans bundle (web et bureau Dioxus, mobile
 * et TV React Native) : `GET /views/hub` (Découvrir, Catalogue, Demandes,
 * Calendrier, recherche), puis la fiche, les saisons, une personne. Le
 * bundle et ses routes restent pour les clients déjà livrés.
 */

import type { FastifyInstance } from "fastify";
import type { VigieDb } from "../storage/vigie-db";
import { accountLang } from "../arrival/account-lang";
import { viewContextOf } from "./context";
import { hubMore, hubView } from "./hub-route";
import { personView } from "./person-route";
import { seasonsView } from "./seasons-route";
import { titleView } from "./title-route";
import { registerActRoute } from "./act-route";

export { readCalendarParams, readRequestsParams } from "./read-params";

export function registerViewRoutes(app: FastifyInstance, db: VigieDb): void {
  const langOf = (userId: string) => accountLang(db, userId);
  registerActRoute(app, db);

  app.get("/views/hub", async (request) => hubView(app, request, await viewContextOf(request, langOf)));
  app.get("/views/hub/more", async (request) => hubMore(app, request, await viewContextOf(request, langOf)));
  app.get("/views/title", async (request) => titleView(app, request, await viewContextOf(request, langOf)));
  app.get("/views/seasons", async (request) => seasonsView(app, request, await viewContextOf(request, langOf)));
  app.get("/views/person", async (request) => personView(app, request, await viewContextOf(request, langOf)));
}
