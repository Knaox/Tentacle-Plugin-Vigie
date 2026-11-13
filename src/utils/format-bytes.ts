import { getCurrentLanguage } from "./media-helpers";
import { formatBytesIn, formatEtaIn } from "./format-units";

/** « 12,4 Go » / « 12.4 GB », dans la langue de la page (ou celle donnée). */
export function formatBytes(bytes: number | null | undefined, lang: string = getCurrentLanguage()): string {
  return formatBytesIn(lang, bytes);
}

/** « 18 min », « 2 h 05 », « 3 j », dans la langue de la page (ou celle donnée). */
export function formatEta(seconds: number | null | undefined, lang: string = getCurrentLanguage()): string {
  return formatEtaIn(lang, seconds);
}
