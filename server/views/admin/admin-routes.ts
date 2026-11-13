/* ------------------------------------------------------------------ */
/*  Vigie — Les gestes de l'administration d'une vue                    */
/* ------------------------------------------------------------------ */

/*
 * `PATCH /views/admin/config` (un réglage) et `POST /views/admin/test`
 * (éprouver Jellyseerr) rendent un `ViewActionResult`. Les mots du test sont
 * ceux du manifeste (`setup.success`, `setup.errors`) : une seule source.
 * Gardés par `requireAdmin` comme leurs routes d'origine.
 */

import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import type { ViewActionResult } from "../contract/viewContract";
import type { PluginConfig } from "../../plugin-config";
import manifest from "../../../plugin.json";
import { translator } from "../text";
import { viewLang, type ViewLang } from "../view-context";
import { patchConfig } from "./config-patch";

export interface AdminConfigPort {
  read(): PluginConfig;
  write(next: PluginConfig): PluginConfig | null;
}

const result = (ok: boolean, message: string): ViewActionResult =>
  ({ ok, message, tone: ok ? "success" : "danger", image: null, error: ok ? null : "failed", after: "refresh", open: null });

const SETUP = manifest.setup as unknown as { success: Record<ViewLang, string>; errors: Record<string, Record<ViewLang, string>> };

export function registerAdminRoutes(
  app: FastifyInstance,
  config: AdminConfigPort,
  requireAdmin: (req: FastifyRequest, reply: FastifyReply) => Promise<void>,
  langOf: (userId: string) => Promise<ViewLang>,
): void {
  const lang = async (request: FastifyRequest) => {
    const asked = (request.query as Record<string, unknown> | undefined)?.lang;
    const user = (request as unknown as { user?: { userId: string } }).user;
    return asked ? viewLang(asked) : user ? langOf(user.userId).catch(() => "fr" as const) : "fr";
  };

  app.patch("/views/admin/config", { preHandler: requireAdmin }, async (request) => {
    const t = translator(await lang(request));
    const next = patchConfig(config.read(), (request.body ?? {}) as Record<string, unknown>);
    if (!next) return result(false, t("configSaveError"));
    return config.write(next) ? result(true, t("admSaved")) : result(false, t("configSaveError"));
  });

  app.post("/views/admin/test", { preHandler: requireAdmin }, async (request) => {
    const l = await lang(request);
    const body = (request.body ?? {}) as { url?: unknown; apiKey?: unknown };
    const current = config.read();
    const url = typeof body.url === "string" && body.url.trim() ? body.url.trim() : String(current.url ?? "");
    const apiKey = typeof body.apiKey === "string" && body.apiKey.trim() ? body.apiKey.trim() : String(current.apiKey ?? "");
    const res = await app.inject({ method: "POST", url: `${app.prefix}/admin/test-connection`,
      headers: { authorization: String(request.headers.authorization ?? ""), cookie: String(request.headers.cookie ?? ""), "content-type": "application/json" },
      payload: JSON.stringify({ url, apiKey }) });
    const out = (() => { try { return res.json() as { ok?: boolean; error?: string; version?: string }; } catch { return {}; } })();
    if (out.ok) return result(true, SETUP.success[l].replace("{{version}}", out.version ?? ""));
    const text = (out.error && SETUP.errors[out.error]?.[l]) || SETUP.errors.unreachable[l];
    return result(false, text);
  });
}
