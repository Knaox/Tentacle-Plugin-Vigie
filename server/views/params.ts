/* ------------------------------------------------------------------ */
/*  Vigie — Les paramètres d'une vue, lus sans jamais faire confiance   */
/* ------------------------------------------------------------------ */

/** Une valeur d'une liste FERMÉE, sinon le défaut. */
export function oneOf<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === "string" && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}

/** Un texte borné (recherche, identifiant). */
export function text(value: unknown, max = 120): string {
  return typeof value === "string" ? value.slice(0, max) : "";
}

export function flag(value: unknown): boolean {
  return value === "1" || value === "true";
}

/** `movie:603` → la référence ; `null` si ce n'en est pas une. */
export function titleParam(value: unknown): { mediaType: "movie" | "tv"; tmdbId: number } | null {
  if (typeof value !== "string") return null;
  const match = /^(movie|tv):(\d{1,9})$/.exec(value);
  return match ? { mediaType: match[1] as "movie" | "tv", tmdbId: Number(match[2]) } : null;
}

/** '2026-11-13' ou rien. */
export function dateParam(value: unknown): string | null {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
}
