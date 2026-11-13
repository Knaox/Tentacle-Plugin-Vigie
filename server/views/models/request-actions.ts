/* ------------------------------------------------------------------ */
/*  Vigie — Les gestes sur une demande, servis tout faits               */
/* ------------------------------------------------------------------ */

/*
 * Portage de `useRequestActions`, `SeasonActionModal` et `MarkMenuSheet` :
 * pour chaque action que la règle permet (`availableActions`, partagée avec
 * le bundle), la route de Vigie qu'elle appelle, la feuille qui la confirme
 * (saisons, fichiers, profil) et les mots du résultat.
 */

import type { LocalRequest, SeerProfile } from "../../../src/api/types";
import { availableActions, primaryAction, type RequestAction } from "../../../src/requests/requestActions";
import { profilesFor } from "../../../src/utils/profiles-for";
import type { ActionModel, ConfirmModel, FieldModel } from "../model";
import type { Translate } from "../text";

/** Les mots du résultat d'un geste, servis avec lui. */
export interface Feedback {
  success: string;
  error: string;
}

export type CallAction = Extract<ActionModel, { kind: "call" }> & { feedback: Feedback };
export type RequestActionModel = Exclude<ActionModel, { kind: "call" }> | CallAction;

const enc = encodeURIComponent;

function seasonsField(request: LocalRequest, t: Translate): FieldModel[] {
  const seasons = request.seasons ?? [];
  if (seasons.length === 0) return [];
  return [{
    kind: "checkboxes",
    key: "seasons",
    label: t("seasonActionSelected"),
    options: [...seasons].sort((a, b) => a - b).map((n) => ({
      value: n, label: t("progressSeason", { season: n }), checked: true, disabled: false,
    })),
  }];
}

function profileField(request: LocalRequest, profiles: readonly SeerProfile[], t: Translate): FieldModel[] {
  const usable = profilesFor(profiles, request.mediaType, request.isAnime);
  if (usable.length === 0) return [];
  return [{
    kind: "select", key: "profileId", label: t("profileLabel"), value: request.profileId ?? null,
    options: usable.map((p) => ({ value: p.id, label: p.name })),
  }];
}

function deleteConfirm(request: LocalRequest, t: Translate): ConfirmModel {
  const hasSeasons = (request.seasons?.length ?? 0) > 0;
  return {
    title: hasSeasons ? t("seasonActionDeleteTitle") : t("confirmDelete"),
    message: null,
    fields: [
      ...seasonsField(request, t),
      { kind: "toggle", key: "deleteFiles", label: t("deleteAlsoFiles"), hint: t("deleteAlsoFilesHint"), value: true },
    ],
    submit: { label: t("seasonActionConfirm"), tone: "danger" },
  };
}

function retryConfirm(request: LocalRequest, profiles: readonly SeerProfile[], t: Translate): ConfirmModel {
  const hasSeasons = (request.seasons?.length ?? 0) > 0;
  return {
    title: hasSeasons ? t("seasonActionRetryTitle") : t("confirmRetry"),
    message: null,
    fields: [
      ...seasonsField(request, t),
      ...profileField(request, profiles, t),
      { kind: "toggle", key: "forceRedownload", label: t("forceRedownload"), hint: t("forceRedownloadHint"), value: false },
    ],
    submit: { label: t("seasonActionConfirm"), tone: "primary" },
  };
}

function markConfirm(request: LocalRequest, t: Translate): ConfirmModel {
  const targets = ["available", ...(request.mediaType === "tv" ? ["partial"] : []), "processing", "unknown"];
  const key: Record<string, string> = {
    available: "markAsAvailable", partial: "markAsPartial", processing: "markAsProcessing", unknown: "markAsUnknown",
  };
  return {
    title: t("markAs"),
    message: null,
    fields: [{
      kind: "select", key: "status", label: t("markAs"), value: "available",
      options: targets.map((value) => ({ value, label: t(key[value]) })),
    }],
    submit: { label: t("seasonActionConfirm"), tone: "primary" },
  };
}

/** Une action, toute prête ; `null` pour ce qui n'a pas de sens ici. */
export function requestAction(
  action: RequestAction,
  request: LocalRequest,
  profiles: readonly SeerProfile[],
  t: Translate,
): RequestActionModel {
  const title = { mediaType: request.mediaType, tmdbId: request.tmdbId };
  const path = `/requests/${enc(request.id)}`;
  const label = action === "retryDelete" && request.status === "deleting" ? t("action_retryDeleteForce") : t(`action_${action}`);
  switch (action) {
    case "open":
      return { kind: "view", id: action, label, style: "plain", presentation: "sheet",
        view: { path: "/views/title", params: { title: `${request.mediaType}:${request.tmdbId}` } } };
    case "watch":
      return { kind: "host", id: action, label, style: "primary", host: { type: "title", act: "play", title } };
    case "addSeasons":
      return { kind: "view", id: action, label, style: "plain", presentation: "sheet",
        view: { path: "/views/title", params: { title: `tv:${request.tmdbId}`, locked: (request.seasons ?? []).join(","), profile: request.profileId ?? "" } } };
    case "retry":
      return { kind: "call", id: action, label, style: "secondary", method: "POST", path: `${path}/retry`,
        confirm: retryConfirm(request, profiles, t), feedback: { success: t("requestRetried"), error: t("requestRetryError") } };
    case "mark":
      return { kind: "call", id: action, label, style: "plain", method: "POST", path: `${path}/mark`,
        confirm: markConfirm(request, t), feedback: { success: t("markedSuccess"), error: t("markedError") } };
    case "retryDelete":
      return { kind: "call", id: action, label, style: "plain", method: "POST", path: `${path}/retry-delete`,
        feedback: { success: t("requestDeleting"), error: t("requestDeleteError") } };
    case "forget":
      return { kind: "call", id: action, label, style: "plain", method: "POST", path: `${path}/forget`,
        feedback: { success: t("requestForgotten", { title: request.title }), error: t("requestForgetError") } };
    case "delete":
      return { kind: "call", id: action, label, style: "danger", method: "DELETE", path,
        confirm: deleteConfirm(request, t), feedback: { success: t("requestDeleting"), error: t("requestDeleteError") } };
  }
}

/** Le menu « ⋯ » d'une demande : tout ce que la règle permet, la suppression en dernier. */
export function requestMenu(request: LocalRequest, profiles: readonly SeerProfile[], t: Translate): RequestActionModel[] {
  return availableActions(request).map((action) => requestAction(action, request, profiles, t));
}

/** Le bouton posé sur la ligne (Regarder, Redemander), s'il y en a un. */
export function requestPrimary(request: LocalRequest, profiles: readonly SeerProfile[], t: Translate): RequestActionModel | null {
  const action = primaryAction(request);
  if (!action) return null;
  const model = requestAction(action, request, profiles, t);
  return action === "watch" ? { ...model, label: t("watch") } : { ...model, label: t("retry") };
}

/** La phrase sous « Retirer la demande seulement ». */
export function forgetHint(t: Translate): string {
  return t("action_forgetHint");
}
