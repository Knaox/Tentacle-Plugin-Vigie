/* ------------------------------------------------------------------ */
/*  Vigie — Le vocabulaire des modèles de vue (neutre)                  */
/* ------------------------------------------------------------------ */

/*
 * Ce que le serveur de Vigie DÉCIDE pour chaque surface, déjà traduit et
 * formaté, sans rien dire de la façon de le dessiner. Un adaptateur fin le
 * traduit dans les schémas du contrat des vues de Tentacle (`views/schema/`) :
 * tant que le contrat bouge, seuls ces adaptateurs bougent.
 */

export type Tone = "brand" | "info" | "success" | "warning" | "error" | "muted";

export type TitleStateKind = "requested" | "downloading" | "importing" | "stalled" | "available" | "partial";

/** Le bandeau d'état d'un titre ou d'une demande. */
export interface StateBadgeModel {
  state: TitleStateKind;
  label: string;
  /** Sous une affiche étroite. */
  shortLabel: string;
  percent: number | null;
}

/** Une ligne de texte teintée (« En attente de validation »). */
export interface PhraseModel {
  text: string;
  tone: Tone;
}

/**
 * Un avancement que le client EXTRAPOLE chaque seconde d'après l'ETA (jamais
 * en recul, plafond 99,5) : `at` dit quand le serveur l'a mesuré.
 */
export interface ProgressModel {
  /** `null` : taille inconnue, barre indéterminée (« Recherche en cours »). */
  percent: number | null;
  etaSeconds: number | null;
  at: string;
  paused: boolean;
  validating: boolean;
  /** « 3,1 Go / 8,2 Go · Reste 12 min » — la mesure, déjà dite. */
  caption: string;
  /** Sous une barre indéterminée. */
  hint: string | null;
}

/** Une référence de titre TMDB : ce que l'hôte sait en faire (regarder, noter, Ma liste…). */
export interface TitleRef {
  mediaType: "movie" | "tv";
  tmdbId: number;
}

/** Ce que l'hôte sait faire d'un titre TMDB (contrat des vues : `do.kind = "title"`). */
export type TitleAct = "open" | "play" | "trailer" | "rate" | "watchlist" | "like";

/** Un geste de l'HÔTE, pas une route de Vigie. */
export type HostAction =
  | { type: "title"; act: TitleAct; title: TitleRef }
  | { type: "openExternal"; url: string };

/** Une vue de Vigie : son chemin et ses paramètres. */
export interface ViewTarget {
  path: string;
  params?: Readonly<Record<string, string>>;
}

export type FieldModel =
  | {
      kind: "checkboxes";
      key: string;
      label: string;
      hint?: string;
      options: ReadonlyArray<{ value: string | number; label: string; checked: boolean; disabled: boolean; hint?: string }>;
    }
  | { kind: "toggle"; key: string; label: string; hint: string | null; value: boolean }
  | { kind: "select"; key: string; label: string; value: string | null; options: ReadonlyArray<{ value: string; label: string }> };

/** Ce qui s'ouvre avant d'envoyer : les champs se joignent au corps, par leur clé. */
export interface ConfirmModel {
  title: string;
  message: string | null;
  fields: readonly FieldModel[];
  submit: { label: string; tone: "primary" | "danger" };
}

export type ActionStyle = "primary" | "secondary" | "danger" | "plain";

interface ActionBase {
  id: string;
  label: string;
  style: ActionStyle;
  /** L'état d'une bascule (« Ma liste », « J'aime ») : allumée ou éteinte ; absent, rien n'est dit. */
  pressed?: boolean;
}

export type ActionModel =
  | (ActionBase & {
      kind: "call";
      method: "GET" | "POST" | "PUT" | "DELETE";
      /** Relatif à la racine de Vigie (`/api/plugins/seer`). */
      path: string;
      body?: Readonly<Record<string, unknown>>;
      confirm?: ConfirmModel;
    })
  | (ActionBase & { kind: "host"; host: HostAction })
  | (ActionBase & { kind: "view"; view: ViewTarget; presentation: "push" | "sheet" });

/** Une pastille de filtre ou d'onglet. */
export interface ChipModel {
  value: string;
  label: string;
  count?: number;
  selected: boolean;
}

/** Une vue vide : un titre, une phrase, une issue. */
export interface EmptyModel {
  title: string;
  hint: string | null;
  action: ActionModel | null;
}

/** Une option d'un filtre ; `imageUrl` : le logo d'une plateforme. */
export interface FilterOption {
  value: string;
  label: string;
  imageUrl?: string | null;
  selected: boolean;
}

/**
 * Une section d'une feuille de filtres. Chaque section porte le PARAMÈTRE de
 * la vue qu'elle règle : la vue est redemandée avec la nouvelle valeur.
 */
export type FilterSection =
  | { kind: "single"; param: string; title: string; summary: string | null; options: FilterOption[] }
  | {
      kind: "multi";
      param: string;
      title: string;
      summary: string | null;
      options: FilterOption[];
      /** Au-delà : un champ de recherche dans la liste (plateformes). */
      searchAbove: number | null;
      hint: string | null;
    }
  | { kind: "slider"; param: string; title: string; summary: string | null; min: number; max: number; step: number; value: number | null; anyLabel: string }
  | { kind: "toggle"; param: string; title: string; value: boolean }
  /** Une plage (années) : la valeur de l'état s'écrit « bas,haut ». */
  | { kind: "range"; param: string; title: string; summary: string | null; min: number; max: number; step: number; value: [number, number] | null };

export interface FilterSheetModel {
  title: string;
  /** Combien de familles de filtres sont actives (le chiffre du bouton « Filtres »). */
  activeCount: number;
  sections: FilterSection[];
  reset: { label: string; params: Readonly<Record<string, string>> };
  /** « Voir 12 sorties ». */
  submitLabel: string;
}
