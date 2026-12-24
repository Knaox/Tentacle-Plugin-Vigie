/* ------------------------------------------------------------------ */
/*  Vigie — Les routes des vues déclaratives                            */
/* ------------------------------------------------------------------ */

/*
 * Les vues que dessinent les apps sans bundle (web et bureau Dioxus, mobile
 * et TV React Native) : `GET /views/hub` (Découvrir, Catalogue, Demandes,
 * Calendrier, recherche), puis la fiche, les saisons, une personne. Le
 * bundle et ses routes restent pour les clients déjà livrés.
 */

import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import type { VigieDb } from "../storage/vigie-db";
import { accountLang } from "../arrival/account-lang";
import { viewContextOf } from "./context";
import { hubMore, hubView } from "./hub-route";
import { personView } from "./person-route";
import { seasonsView } from "./seasons-route";
import { titleView } from "./title-route";
import { seasonView } from "./season-episodes";
import { registerActRoute } from "./act-route";
import { homeSlot, navBadge, titleSlot } from "./slot-route";
import { registerAdminRoutes, type AdminConfigPort } from "./admin/admin-routes";
import { adminProfileView, adminSettingsSheet, adminUserView, adminView } from "./admin/admin-view";

export { readCalendarParams, readRequestsParams } from "./read-params";

export interface ViewRoutesOptions {
  config: AdminConfigPort;
  requireAdmin: (req: FastifyRequest, reply: FastifyReply) => Promise<void>;
}

export function registerViewRoutes(app: FastifyInstance, db: VigieDb, options?: ViewRoutesOptions): void {
  const langOf = (userId: string) => accountLang(db, userId);
  registerActRoute(app, db);
  if (options) {
    registerAdminRoutes(app, options.config, options.requireAdmin, langOf);
    const guard = { preHandler: options.requireAdmin };
    app.get("/views/admin", guard, async (request) => adminView(app, request, await viewContextOf(request, langOf), options.config));
    app.get("/views/admin/user", guard, async (request) => adminUserView(app, request, await viewContextOf(request, langOf)));
    app.get("/views/admin/profile", guard, async (request) => adminProfileView(app, request, await viewContextOf(request, langOf), options.config));
    app.get("/views/admin/connection", guard, async (request) => adminSettingsSheet("connection", await viewContextOf(request, langOf), options.config));
    app.get("/views/admin/label", guard, async (request) => adminSettingsSheet("label", await viewContextOf(request, langOf), options.config));
  }

  app.get("/views/hub", async (request) => hubView(app, request, await viewContextOf(request, langOf)));
  app.get("/views/hub/more", async (request) => hubMore(app, request, await viewContextOf(request, langOf)));
  app.get("/views/title", async (request) => titleView(app, request, await viewContextOf(request, langOf)));
  app.get("/views/season", async (request) => seasonView(app, request, await viewContextOf(request, langOf)));
  app.get("/views/seasons", async (request) => seasonsView(app, request, await viewContextOf(request, langOf)));
  app.get("/views/person", async (request) => personView(app, request, await viewContextOf(request, langOf)));
  // Hors des pages de Vigie (manifeste : `views.slots`, `views.pages[].badge`).
  app.get("/views/slot/home", async (request, reply) => homeSlot(app, request, reply, await viewContextOf(request, langOf)));
  app.get("/views/slot/title", async (request, reply) => titleSlot(app, request, reply, await viewContextOf(request, langOf)));
  app.get("/views/badge", async (request) => navBadge(app, request));
}
