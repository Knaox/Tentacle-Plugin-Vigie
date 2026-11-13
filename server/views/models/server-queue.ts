/* ------------------------------------------------------------------ */
/*  Vigie — La file du serveur (administrateur), dite par le serveur    */
/* ------------------------------------------------------------------ */

/* Portage de `DownloadsPanel` : ce que Sonarr et Radarr récupèrent pour tout
 * le serveur, demandes des autres comprises — d'où la garde d'administration
 * de `GET /downloads`, posée sur la route et pas seulement ici. */

import type { QueueEntry } from "../../../src/api/types-releases";
import { episodeLabel } from "../../../src/utils/episode-label";
import { bytesOf, etaOf } from "../format";
import type { ProgressModel } from "../model";
import type { Translate } from "../text";
import type { ViewContext } from "../view-context";

export interface ServerQueueModel {
  title: string;
  subtitle: string;
  unreachable: string | null;
  empty: string | null;
  items: Array<{ id: string; title: string; detail: string; progress: ProgressModel }>;
}

export function serverQueue(items: readonly QueueEntry[], unreachable: readonly string[], at: string, ctx: ViewContext, t: Translate): ServerQueueModel {
  return {
    title: t("downloadsTab"),
    subtitle: t("downloadsSubtitle"),
    unreachable: unreachable.length > 0 ? t("downloadsUnreachable", { service: unreachable.join(", ") }) : null,
    empty: items.length === 0 ? t("downloadsEmpty") : null,
    items: items.map((entry) => {
      const parts: string[] = [];
      if (entry.validating) parts.push(t("progressValidating"));
      else {
        if (entry.size) parts.push(bytesOf(entry.size, ctx));
        const eta = etaOf(entry.etaSeconds, ctx);
        if (eta && !entry.paused) parts.push(t("progressRemaining", { eta }));
        if (entry.paused) parts.push(t("progressPaused"));
      }
      if (entry.warning) parts.push(entry.warning);
      const code = episodeLabel(entry.seasonNumber, entry.episodeNumber);
      return {
        id: entry.id,
        title: entry.title,
        detail: [code, entry.episodeTitle].filter(Boolean).join(" · ") || t(entry.mediaType === "movie" ? "typeMovie" : "typeSeries"),
        progress: { percent: entry.percent, etaSeconds: entry.etaSeconds, at, paused: entry.paused, validating: entry.validating,
          caption: parts.join(" · "), hint: null },
      };
    }),
  };
}
