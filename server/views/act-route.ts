/* ------------------------------------------------------------------ */
/*  Vigie — La porte des gestes d'une vue : `/views/act/<route>`        */
/* ------------------------------------------------------------------ */

/*
 * Un geste d'une vue (`do.kind = "call"`) appelle `/views/act` suivi de la
 * route de Vigie qu'il vise (`/requests`, `/requests/{id}/retry`…). La porte
 * la rejoue telle quelle par `inject` (même identité, mêmes gardes : un
 * non-administrateur reste refusé), puis rend le résultat que le contrat
 * attend (`ViewActionResult`) : réussi ou non, et les MOTS — choisis dans une
 * liste fermée (`vigieOp`), dans la langue du compte, jamais un texte venu du
 * client. Seules les routes de gestes connues passent.
 */

import type { FastifyInstance, FastifyRequest } from "fastify";
import type { ViewActionResult } from "./contract/viewContract";
import { accountLang } from "../arrival/account-lang";
import type { VigieDb } from "../storage/vigie-db";
import { tmdbImage } from "./format";
import { FEEDBACK_KEY, type FeedbackOp } from "./schema/build";
import { translator } from "./text";

/** Les routes de gestes que la porte rejoue (méthode + motif). */
const ALLOWED: ReadonlyArray<[string, RegExp]> = [
  ["POST", /^\/requests$/],
  ["DELETE", /^\/requests\/[\w-]{1,80}$/],
  ["POST", /^\/requests\/[\w-]{1,80}\/(retry|mark|retry-delete|forget)$/],
  ["POST", /^\/requests\/bulk-(delete|retry)$/],
];

const FEEDBACK: Record<FeedbackOp, { ok: string; ko: string }> = {
  request: { ok: "requestAddedTitle", ko: "requestError" },
  requestSeasons: { ok: "quickSeasonsDone", ko: "requestError" },
  retry: { ok: "requestRetried", ko: "requestRetryError" },
  delete: { ok: "requestDeleting", ko: "requestDeleteError" },
  mark: { ok: "markedSuccess", ko: "markedError" },
  retryDelete: { ok: "requestDeleting", ko: "requestDeleteError" },
  forget: { ok: "requestForgotten", ko: "requestForgetError" },
  bulkDelete: { ok: "bulkDeleteSuccess", ko: "bulkError" },
  bulkRetry: { ok: "bulkRetrySuccess", ko: "bulkError" },
};

const isOp = (v: unknown): v is FeedbackOp => typeof v === "string" && Object.prototype.hasOwnProperty.call(FEEDBACK, v);

export function actResult(op: FeedbackOp | null, ok: boolean, body: Record<string, unknown>, t: (k: string, v?: Record<string, unknown>) => string): ViewActionResult {
  const count = Array.isArray(body.seasons) ? body.seasons.length : Array.isArray(body.ids) ? body.ids.length : 0;
  const vars = { title: typeof body.title === "string" ? body.title : "", count };
  const message = op ? t(ok ? FEEDBACK[op].ok : FEEDBACK[op].ko, vars) : null;
  const poster = typeof body.posterPath === "string" ? tmdbImage(body.posterPath, "w92") : null;
  return {
    ok, message, tone: ok ? "success" : "danger",
    image: ok && poster ? { url: poster, auth: false, alt: null } : null,
    error: ok ? null : "failed", after: null, open: null,
  };
}

export function registerActRoute(app: FastifyInstance, db: VigieDb): void {
  app.route({
    method: ["POST", "PUT", "DELETE"],
    url: "/views/act/*",
    handler: async (request: FastifyRequest, reply) => {
      const target = `/${(request.params as { "*": string })["*"] ?? ""}`;
      if (!ALLOWED.some(([m, re]) => m === request.method && re.test(target))) {
        return reply.status(404).send({ ok: false, error: "unknown_action", message: null });
      }
      const raw = (request.body && typeof request.body === "object" ? request.body : {}) as Record<string, unknown>;
      const op = isOp(raw[FEEDBACK_KEY]) ? raw[FEEDBACK_KEY] : null;
      const forwarded = Object.fromEntries(Object.entries(raw).filter(([k]) => k !== FEEDBACK_KEY));
      // Un multi-choix rend des chaînes (contrat) : les routes de Vigie attendent des numéros de saison.
      if (Array.isArray(forwarded.seasons)) forwarded.seasons = forwarded.seasons.map(Number).filter((n) => Number.isInteger(n) && n >= 0);
      const headers: Record<string, string> = { "content-type": "application/json" };
      for (const name of ["authorization", "cookie", "user-agent", "x-forwarded-for", "x-real-ip"]) {
        const v = request.headers[name];
        if (typeof v === "string") headers[name] = v;
      }
      const res = await app.inject({ method: request.method as "POST", url: `${app.prefix}${target}`, headers, payload: JSON.stringify(forwarded) });
      const user = (request as unknown as { user?: { userId: string } }).user;
      const lang = user ? await accountLang(db, user.userId).catch(() => "fr" as const) : "fr";
      return actResult(op, res.statusCode >= 200 && res.statusCode < 300, forwarded, translator(lang));
    },
  });
}
