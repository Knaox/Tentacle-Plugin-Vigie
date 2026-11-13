/* ------------------------------------------------------------------ */
/*  Vigie — Le contexte d'une vue : qui la demande, d'où, dans quelle   */
/*  langue, à quelle heure                                              */
/* ------------------------------------------------------------------ */

/*
 * Les vues déclaratives sont calculées ICI, sur le serveur de Vigie : le
 * client (web et bureau Dioxus, mobile et TV React Native) ne fait que les
 * dessiner. Tout ce que le bundle lisait dans la page (langue de i18next,
 * WebView mobile ou non, fuseau du navigateur) arrive donc avec la demande.
 *
 * Une valeur absente ou inconnue ne fait jamais échouer une vue : la langue
 * retombe sur celle du compte (puis le français, comme le cœur), la plateforme
 * sur « web », le fuseau sur UTC.
 */

export type ViewLang = "fr" | "en";

/** D'où la vue est demandée — décide surtout des mots (« téléchargement » proscrit hors web et bureau). */
export type ViewPlatform = "web" | "desktop" | "mobile" | "tv";

export interface ViewUser {
  userId: string;
  username: string;
  isAdmin: boolean;
}

/** La largeur de l'écran qui dessine : le calendrier mois devient compact au téléphone. */
export type ViewScreen = "phone" | "wide";

export interface ViewContext {
  lang: ViewLang;
  platform: ViewPlatform;
  screen: ViewScreen;
  /** Fuseau IANA du client (« Europe/Paris ») : le jour LOCAL d'une diffusion se calcule ici. */
  timeZone: string;
  /** L'instant de la demande ; injecté pour les tests. */
  now: Date;
  user: ViewUser;
}

const PLATFORMS: readonly ViewPlatform[] = ["web", "desktop", "mobile", "tv"];

export function viewLang(value: unknown, fallback: ViewLang = "fr"): ViewLang {
  if (typeof value !== "string") return fallback;
  const base = value.trim().toLowerCase().slice(0, 2);
  return base === "en" ? "en" : base === "fr" ? "fr" : fallback;
}

export function viewPlatform(value: unknown): ViewPlatform {
  return PLATFORMS.includes(value as ViewPlatform) ? (value as ViewPlatform) : "web";
}

export function viewScreen(value: unknown): ViewScreen {
  return value === "phone" ? "phone" : "wide";
}

/** Un fuseau que l'horloge de Node connaît, sinon UTC. */
export function viewTimeZone(value: unknown): string {
  if (typeof value !== "string" || value.length === 0 || value.length > 64) return "UTC";
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return value;
  } catch {
    return "UTC";
  }
}

/** Le mobile et la TV sont des APPLICATIONS : le mot « téléchargement » y est proscrit. */
export function isAppPlatform(platform: ViewPlatform): boolean {
  return platform === "mobile" || platform === "tv";
}
