/* ------------------------------------------------------------------ */
/*  Vigie — La page d'administration : `GET /views/admin?tab=…`         */
/* ------------------------------------------------------------------ */

/*
 * Portage de `SeerConfigPage` : en-tête (« affiché comme … », état de la
 * connexion), trois onglets (Réglages, Utilisateurs, Profils). Gardée par
 * `requireAdmin` comme toutes les routes qu'elle lit.
 */

import type { FastifyInstance, FastifyRequest } from "fastify";
import type { SeerProfile, UsersOverview } from "../../../src/api/types";
import { USER_FILTERS } from "../../../src/components/admin/users/userFilters";
import { DEFAULT_NAV_LABEL, labelFor } from "../../../src/utils/nav-labels";
import { VIEW_CONTRACT } from "../contract/viewContract";
import type { ViewDocument, ViewNode } from "../contract/viewContractNodes";
import { navLabelsOf } from "../../plugin-config";
import { oneOf, text } from "../params";
import { toWire } from "../schema/wire";
import { selfFetch } from "../sources/self-fetch";
import { translator } from "../text";
import type { ViewContext } from "../view-context";
import type { AdminConfigPort } from "./admin-routes";
import { profileDocument, profilesNodes, type ArrOptions } from "./profiles-doc";
import { emptyProfile } from "../../../src/components/admin/profiles/profileSummary";
import { settingsNodes, type AdminHealth } from "./settings-doc";
import { connectionDocument, labelDocument } from "./settings-sheets";
import { userDocument, usersNodes } from "./users-doc";

const TABS = ["settings", "users", "profiles"] as const;

export async function adminView(app: FastifyInstance, request: FastifyRequest, ctx: ViewContext, config: AdminConfigPort): Promise<unknown> {
  const query = (request.query ?? {}) as Record<string, unknown>;
  const tab = oneOf(query.tab, TABS, "settings");
  const t = translator(ctx.lang);
  const fetch = selfFetch(app, request);
  const current = config.read();
  const configured = Boolean(current.url && current.apiKey);
  const health = configured
    ? await fetch.post!<AdminHealth>("/admin/test-connection", { url: current.url, apiKey: current.apiKey }) : null;
  let body: ViewNode[];
  if (tab === "users") {
    const overview = await fetch.get<UsersOverview>("/admin/users");
    body = overview ? usersNodes(overview, oneOf(query.users, USER_FILTERS, "all"), text(query.uq, 60), t)
      : [{ kind: "notice", tone: "danger", title: null, text: t("admLoadError"), actions: [] }];
  } else if (tab === "profiles") {
    const options = await fetch.get<ArrOptions>("/profiles/options");
    body = profilesNodes(current, options, t);
  } else {
    const publicConfig = await fetch.get<{ specialSeasons?: boolean }>("/config");
    body = settingsNodes(current, health, publicConfig?.specialSeasons === true, t);
  }
  const labels = navLabelsOf(current) as { fr?: string; en?: string };
  const shown = labelFor({ fr: labels.fr ?? "", en: labels.en ?? "" }, ctx.lang);
  const status = !configured ? { label: t("statusNotConfigured"), tone: "neutral" as const }
    : health?.ok ? { label: t("statusConnected"), tone: "success" as const } : { label: t("statusError"), tone: "danger" as const };
  const doc: ViewDocument = {
    contract: VIEW_CONTRACT, open: null, title: "Vigie", subtitle: t("admSubtitle"), state: { tab, ...(query.users ? { users: String(query.users) } : {}) },
    refreshMs: tab === "users" ? 15_000 : null, toolbar: [],
    body: [
      { kind: "header", title: "Vigie", subtitle: shown !== DEFAULT_NAV_LABEL ? t("admTabShownAs", { label: shown }) : t("admSubtitle"),
        image: null, backdrop: null, meta: [], text: null, badges: [status], logos: [], subject: null, open: null, actions: [], icon: "compass" },
      { kind: "tabs", sticky: false, param: "tab", style: "segmented", selected: tab, tabs: [
        { value: "settings", label: t("admTabSettings"), badge: null, icon: "sliders" },
        { value: "users", label: t("admTabUsers"), badge: null, icon: "users" },
        { value: "profiles", label: t("admTabProfiles"), badge: null, icon: "layers" },
      ] },
      ...body,
    ],
  };
  return toWire(doc);
}

export async function adminUserView(app: FastifyInstance, request: FastifyRequest, ctx: ViewContext): Promise<unknown> {
  const id = text((request.query as Record<string, unknown>)?.id, 80);
  const overview = await selfFetch(app, request).get<UsersOverview>("/admin/users");
  const user = overview?.users.find((u) => u.jellyfinUserId === id);
  const t = translator(ctx.lang);
  if (!user || !overview) {
    return toWire({ contract: VIEW_CONTRACT, open: null, title: t("admTabUsers"), subtitle: null, state: { id }, refreshMs: null, toolbar: [],
      body: [{ kind: "notice", tone: "danger", title: null, text: t("admLoadError"), actions: [] }] });
  }
  return toWire(userDocument(user, overview.defaults.dailyLimit, t));
}

export async function adminProfileView(app: FastifyInstance, request: FastifyRequest, ctx: ViewContext, config: AdminConfigPort): Promise<unknown> {
  const id = text((request.query as Record<string, unknown>)?.id, 80);
  const profiles = (config.read().profiles as SeerProfile[] | undefined) ?? [];
  const found = profiles.find((p) => p.id === id);
  const options = await selfFetch(app, request).get<ArrOptions>("/profiles/options");
  return toWire(profileDocument(found ?? emptyProfile(), !found, options, translator(ctx.lang)));
}

/** Les feuilles d'édition des Réglages : la connexion à Jellyseerr, le nom de l'onglet. */
export function adminSettingsSheet(which: "connection" | "label", ctx: ViewContext, config: AdminConfigPort): unknown {
  const t = translator(ctx.lang);
  return toWire(which === "connection" ? connectionDocument(config.read(), t) : labelDocument(config.read(), t));
}
