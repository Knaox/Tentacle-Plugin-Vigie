/* ------------------------------------------------------------------ */
/*  Vigie — Ce qu'une demande permet, selon où elle en est             */
/* ------------------------------------------------------------------ */

/*
 * Règles PURES, partagées par le bundle (feuille « ⋯ », ligne de demande) et
 * par le serveur de Vigie, qui les sert dans ses vues déclaratives.
 */

import type { LocalRequest } from "../api/types";

export type RequestAction = "open" | "watch" | "addSeasons" | "retry" | "mark" | "retryDelete" | "forget" | "delete";

/** Ce qu'une demande permet, selon où elle en est. */
export function availableActions(request: Pick<LocalRequest, "status" | "mediaType" | "seasons" | "seerrMediaId">): RequestAction[] {
  const { status } = request;
  const out: RequestAction[] = ["open"];
  if (status === "available" || status === "partially_available") out.push("watch");
  const tvWithSeasons = request.mediaType === "tv" && (request.seasons?.length ?? 0) > 0;
  if (tvWithSeasons && !["deleting", "processing", "delete_failed"].includes(status)) out.push("addSeasons");
  if (!["processing", "deleting", "delete_failed"].includes(status)) out.push("retry");
  if (request.seerrMediaId && ["downloading", "failed", "approved", "sent_to_seer", "partially_available", "available", "unavailable", "deleted"].includes(status)) {
    out.push("mark");
  }
  if (status === "deleting" || status === "delete_failed") out.push("retryDelete");
  if (status === "failed" || status === "delete_failed") out.push("forget");
  if (!["processing", "deleting"].includes(status)) out.push("delete");
  return out;
}

/** L'action posée sur la ligne même : Regarder ce qui est là, Réessayer ce qui a échoué. */
export function primaryAction(request: Pick<LocalRequest, "status">): "watch" | "retry" | null {
  if (request.status === "available" || request.status === "partially_available") return "watch";
  return request.status === "failed" ? "retry" : null;
}

/** Une demande qui part ou qu'on supprime ne se coche pas (actions groupées). */
export function canSelectRequest(request: Pick<LocalRequest, "status">): boolean {
  return !["deleting", "processing"].includes(request.status);
}
