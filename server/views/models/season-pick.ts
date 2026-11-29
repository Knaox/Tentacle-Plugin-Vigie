/* ------------------------------------------------------------------ */
/*  Vigie — Choisir des saisons à demander                              */
/* ------------------------------------------------------------------ */

/*
 * Portage de `QuickSeasonsSheet` et de la partie « saisons » de la fiche :
 * les saisons demandables (`requestableSeasons` : la saison 0 en dernier, si
 * Jellyseerr la laisse demander), verrouillées quand elles sont là, en partie
 * là ou déjà demandées (`seasonLocks`, demandes locales comprises), le profil
 * de qualité qui vaut pour la série, et le geste : `POST /requests`.
 */

import type { SeerProfile, SeerrTvDetail } from "../../../src/api/types";
import { requestableSeasons } from "../../../src/utils/request-seasons";
import { seasonLocks } from "../../../src/utils/season-locks";
import { lockStatus } from "../../../src/utils/season-status";
import { profilesFor } from "../../../src/utils/profiles-for";
import { tmdbImage } from "../format";
import type { ActionModel, FieldModel } from "../model";
import type { Translate } from "../text";
import type { ViewPlatform } from "../view-context";
import { stateBadge } from "./state-badge";

/** Portage de `seasonName` : « Saison 3 » quand TMDB ne la nomme que par son numéro. */
export function seasonName(name: string | undefined, seasonNumber: number, t: Translate): string {
  const trimmed = (name ?? "").trim();
  if (trimmed && !/^\d+$/.test(trimmed)) return trimmed;
  return seasonNumber === 0 ? t("seasonSpecials") : t("seasonFallback", { number: seasonNumber });
}

export interface SeasonPickModel {
  title: string;
  posterUrl: string | null;
  hint: string;
  /** Plus rien à choisir. */
  allTaken: string | null;
  seasons: Array<{ number: number; name: string; detail: string; state: ReturnType<typeof stateBadge>; free: boolean }>;
  /** Le formulaire : saisons libres à cocher, profil ; envoyé par `submit`. */
  fields: FieldModel[];
  /** « Tout cocher (4) » quand il y a plus d'une saison libre. */
  selectAll: string | null;
  submit: Extract<ActionModel, { kind: "call" }> & { feedback: { success: string; error: string } };
  /** « Demander N saisons » : l'hôte remplace `{count}` par le nombre coché ; rien de coché : `emptyLabel`. */
  submitTemplate: string;
  emptyLabel: string;
  /** Le libellé du bouton d'envoi d'un formulaire (le nombre coché, l'app ne le connaît pas). */
  submitLabel: string;
}

export function seasonPick(
  detail: SeerrTvDetail,
  localSeasons: readonly number[],
  specials: boolean,
  profiles: readonly SeerProfile[],
  isAnime: boolean,
  platform: ViewPlatform,
  t: Translate,
  /** Les saisons d'une demande qu'on complète (« Ajouter des saisons »). */
  lockedExtra: readonly number[] = [],
  defaultProfileId: string | null = null,
): SeasonPickModel {
  const name = detail.name || t("untitled");
  const locks = seasonLocks(detail.mediaInfo, [...localSeasons, ...lockedExtra]);
  const seasons = requestableSeasons(detail.seasons ?? [], specials);
  const rows = seasons.map((s) => {
    const status = lockStatus(locks.get(s.seasonNumber));
    const year = (s.airDate ?? "").slice(0, 4);
    return {
      number: s.seasonNumber,
      name: seasonName(s.name, s.seasonNumber, t),
      detail: [t("episodeCount", { count: s.episodeCount ?? 0 }), year].filter(Boolean).join(" · "),
      state: stateBadge(status, platform, t),
      free: status === null,
    };
  });
  const free = rows.filter((r) => r.free);
  const usable = profilesFor(profiles, "tv", isAnime);
  const fields: FieldModel[] = free.length === 0 ? [] : [
    // Toutes les saisons, comme `QuickSeasonsSheet` : les libres à cocher (leurs épisodes en aide), les prises
    // VERROUILLÉES avec leur état en aide (l'app le pose à droite, en pastille).
    // Sans aide : la feuille la dit déjà en tête (`QuickSeasonsSheet` ne la répète pas sous la liste).
    { kind: "checkboxes", key: "seasons", label: t("seasonsTitle"), hint: null,
      options: rows.map((r) => ({ value: r.number, label: r.name, checked: false, disabled: !r.free,
        hint: r.free ? r.detail : (r.state?.label ?? r.detail) })) },
    ...(usable.length > 0 ? [{ kind: "select" as const, key: "profileId", label: t("profileLabel"), value: defaultProfileId,
      options: usable.map((p) => ({ value: p.id, label: p.name })) }] : []),
  ];
  return {
    title: name,
    posterUrl: tmdbImage(detail.posterPath, "w185"),
    hint: t("quickSeasonsHint"),
    allTaken: free.length === 0 ? t("allSeasonsRequested") : null,
    seasons: rows,
    fields,
    selectAll: free.length > 1 ? t("quickSeasonsAll", { count: free.length }) : null,
    submit: {
      kind: "call", id: "requestSeasons", label: t("requestSeasons", { count: free.length }), style: "primary", method: "POST", path: "/requests",
      body: { mediaType: "tv", tmdbId: detail.id, title: name, posterPath: detail.posterPath ?? null,
        backdropPath: detail.backdropPath ?? null, overview: detail.overview ?? null, year: (detail.firstAirDate ?? "").slice(0, 4) },
      feedback: { success: t("quickSeasonsDone", { title: name, count: "{count}" }), error: t("requestError") },
    },
    submitTemplate: t("requestSeasons", { count: "{count}" }),
    emptyLabel: t("selectSeasonsPrompt"),
    submitLabel: t("request"),
  };
}
