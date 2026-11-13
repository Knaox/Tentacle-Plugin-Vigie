/* ------------------------------------------------------------------ */
/*  Vigie — Les mots des vues, côté serveur (FR / EN)                   */
/* ------------------------------------------------------------------ */

/*
 * UNE source de mots : les dictionnaires du bundle (`src/i18n/{fr,en}`),
 * relus tels quels — une vue déclarative dit exactement ce que disait la page
 * en iframe. Même grammaire qu'i18next : `{{nom}}` interpolé, pluriel par
 * `_one` / `_other` (règles d'`Intl.PluralRules`), clé absente → la clé
 * elle-même (jamais une exception au milieu d'une vue).
 */

import fr from "../../src/i18n/fr";
import en from "../../src/i18n/en";
import { isAppPlatform, type ViewLang, type ViewPlatform } from "./view-context";

type Dictionary = Readonly<Record<string, string>>;

const DICTIONARIES: Readonly<Record<ViewLang, Dictionary>> = {
  fr: fr as Dictionary,
  en: en as Dictionary,
};

export type TextVars = Readonly<Record<string, string | number>>;

/** Le traducteur d'une vue : la langue est fixée une fois pour toutes. */
export type Translate = (key: string, vars?: TextVars) => string;

function interpolate(template: string, vars: TextVars | undefined): string {
  if (!vars) return template;
  return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (whole, name: string) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : whole,
  );
}

/** La clé à lire : la forme plurielle quand `count` est donné et qu'elle existe. */
function pluralKey(dict: Dictionary, lang: ViewLang, key: string, vars: TextVars | undefined): string {
  const count = vars?.count;
  if (typeof count !== "number") return key;
  const form = new Intl.PluralRules(lang).select(count);
  const candidate = `${key}_${form}`;
  if (candidate in dict) return candidate;
  return `${key}_other` in dict ? `${key}_other` : key;
}

/** Les clés du bundle s'écrivaient « seer:clé » : le préfixe d'espace est toléré. */
function bareKey(key: string): string {
  return key.startsWith("seer:") ? key.slice(5) : key;
}

export function translator(lang: ViewLang): Translate {
  const dict = DICTIONARIES[lang];
  const fallback = DICTIONARIES.fr;
  return (rawKey, vars) => {
    const key = bareKey(rawKey);
    const chosen = pluralKey(dict, lang, key, vars);
    const template = dict[chosen] ?? fallback[pluralKey(fallback, "fr", key, vars)] ?? key;
    return interpolate(template, vars);
  };
}

/** Le dictionnaire connaît-il cette clé ? (tests, gardes) */
export function hasText(lang: ViewLang, key: string): boolean {
  return bareKey(key) in DICTIONARIES[lang];
}

/**
 * Les clés en deux variantes, `…Web` / `…App` : l'application (mobile, TV) ne
 * dit jamais « téléchargement ». Rend la clé à lire pour cette plateforme.
 */
export function platformKey(base: string, platform: ViewPlatform): string {
  return `${base}${isAppPlatform(platform) ? "App" : "Web"}`;
}
