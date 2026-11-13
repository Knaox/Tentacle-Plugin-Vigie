/* ------------------------------------------------------------------ */
/*  Vigie — Le bandeau d'état, dans les mots de la plateforme           */
/* ------------------------------------------------------------------ */

/*
 * Le portage côté serveur de `src/utils/state-labels.ts` : six états, un mot
 * long et un mot court. Sur le mobile et la TV, « En route » au lieu de « En
 * téléchargement » (`platformKey`), comme le bundle dans la WebView.
 */

import type { TitleStatus } from "../../../src/utils/title-state";
import type { StateBadgeModel } from "../model";
import { platformKey, type Translate } from "../text";
import type { ViewPlatform } from "../view-context";

function labels(state: TitleStatus["state"], platform: ViewPlatform, t: Translate): { long: string; short: string } {
  switch (state) {
    case "requested":
      return { long: t("stRequested"), short: t("stRequested") };
    case "downloading":
      return { long: t(platformKey("stDownloading", platform)), short: t(platformKey("stDownloadingShort", platform)) };
    case "importing":
      return { long: t("stImporting"), short: t("stImportingShort") };
    case "stalled":
      return { long: t("stStalled"), short: t("stStalled") };
    case "available":
      return { long: t("stAvailable"), short: t("stAvailable") };
    case "partial":
      return { long: t("stPartial"), short: t("stPartialShort") };
  }
}

export function stateBadge(status: TitleStatus | null, platform: ViewPlatform, t: Translate): StateBadgeModel | null {
  if (!status) return null;
  const { long, short } = labels(status.state, platform, t);
  const percent = status.state === "downloading" && status.percent != null ? Math.floor(status.percent) : null;
  return { state: status.state, label: long, shortLabel: short, percent };
}
