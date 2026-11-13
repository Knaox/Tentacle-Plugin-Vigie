/* ------------------------------------------------------------------ */
/*  Vigie — Les formats de la page (bundle seulement)                   */
/* ------------------------------------------------------------------ */

import { formatEta } from "../utils/format-bytes";
import type { PhraseFormat } from "./requestPhrase";

/** Langue de la page, fuseau du navigateur : ce que lit le bundle en iframe ou WebView. */
export const PAGE_FORMAT: PhraseFormat = {
  eta: (seconds) => formatEta(seconds),
  day: (iso) => {
    const when = Date.parse(iso);
    return Number.isFinite(when) ? new Date(when).toLocaleDateString(undefined, { day: "numeric", month: "short" }) : null;
  },
};
