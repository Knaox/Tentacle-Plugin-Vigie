/* ------------------------------------------------------------------ */
/*  Seer Plugin — Routes du calendrier des sorties                     */
/* ------------------------------------------------------------------ */

/*
 * Les deux vues se servent du CALENDRIER MAÎTRE (calendar-store) : construit
 * une fois par région pour toute l'instance, tranché ici par fenêtre et par
 * utilisateur. Le global n'a plus de cache de réponse — le store EST le
 * cache, et l'ancienne clé par combinaison de filtres multipliait les entrées
 * froides pour un même contenu.
 */

import type { FastifyInstance } from "fastify";
import type { VigieDb } from "./storage/vigie-db";
import { cached } from "./cache";
import { getUser, type WorkerCfg } from "./seerr-unified";
import { buildMergedRows, type MergedRows } from "./requests-list";
import { buildPersonalFromStore } from "./calendar-personal-store";
import { loadEveryoneRows } from "./calendar-everyone";
import { buildGlobalFromStore } from "./calendar-service";
import { initCalendarStoreMaintenance } from "./calendar-store";
import { isDayString, addDays, type CalendarResponse } from "./calendar-types";
import { todayString } from "./tmdb-fetch";
import { rowsCacheKey } from "./routes-requests-read";
import { DEFAULT_REGION } from "./tmdb-resolver";
import { sonarrSeriesAirTimes } from "./sonarr-schedule";
import { attachItemStates, seriesEpisodeStates } from "./item-states";
import { allowsTitle, filterTitles } from "./policy/content-gate";

/** Le personnel bouge avec les demandes ; le store maître vit sa propre vie. */
const PERSONAL_TTL_MS = 15 * 60_000;
const PERSONAL_STALE_MS = 6 * 3_600_000;
/**
 * Une réponse incomplète ne vaut pas un quart d'heure : le remplissage de fond
 * la complète en moins d'une minute. La garder aussi longtemps — puis six heures
 * de service périmé par-dessus — faisait qu'une carence passagère survivait à
 * la journée, et qu'une bascule vers « Toutes les demandes » redonnait
 * indéfiniment la première réponse tronquée.
 */
const PARTIAL_TTL_MS = 10_000;
/**
 * « Tout le monde » brasse les demandes de toute l'instance, dont beaucoup n'ont
 * jamais transité par le plugin et manquent donc en mémoire. Le budget de
 * récupération immédiate y est plus large — sans excès : chaque fiche coûte un
 * aller-retour, et le reste part de toute façon en tâche de fond.
 */
const EVERYONE_FETCH_BUDGET = 60;
/** Plafond de plateformes combinables — au-delà, le filtre ne filtre plus. */
const MAX_PROVIDERS = 8;

const DEFAULT_WINDOW_DAYS = 90;
/** Fenêtre plafonnée : sans borne, un `to=2099-01-01` déclencherait un scan inutile. */
const MAX_WINDOW_DAYS = 370;

function readWindow(q: { from?: string; to?: string }): { from: string; to: string } {
  const today = todayString();
  const from = isDayString(q.from) ? q.from : today;
  const fallback = addDays(from, DEFAULT_WINDOW_DAYS);
  const to = isDayString(q.to) ? q.to : fallback;
  const hardMax = addDays(from, MAX_WINDOW_DAYS);
  return { from, to: to > hardMax ? hardMax : to < from ? from : to };
}

function readRegion(q: { region?: string }): string {
  return typeof q.region === "string" && /^[a-z]{2}$/i.test(q.region)
    ? q.region.toUpperCase()
    : DEFAULT_REGION;
}

const EMPTY = (from: string, to: string): CalendarResponse => ({ from, to, items: [], partial: false });

export function registerCalendarRoutes(
  app: FastifyInstance,
  db: VigieDb,
  getWorkerConfig: () => Promise<WorkerCfg | null>,
): void {
  const warn = (err: unknown, msg: string) => app.log?.warn?.({ err }, msg);

  /* Préchauffage + entretien du calendrier maître. Branché ici plutôt que
   * dans index.ts, déjà au-delà du budget de lignes du projet. */
  const stopMaintenance = initCalendarStoreMaintenance(db, getWorkerConfig, warn);
  app.addHook("onClose", async () => stopMaintenance());

  /* ── Les sorties des demandes — les miennes, ou celles de tout le monde ── */
  app.get("/calendar/personal", async (request) => {
    const user = getUser(request);
    const q = request.query as {
      from?: string; to?: string; all?: string; everyone?: string; region?: string;
    };
    const { from, to } = readWindow(q);
    const includeSettled = q.all === "1";
    const everyone = q.everyone === "1";
    const region = readRegion(q);

    const config = await getWorkerConfig();
    if (!config) return EMPTY(from, to);

    /* Vue « tout le monde » : le résultat ne dépend d'aucun utilisateur, donc
     * une seule entrée de cache sert toute l'instance. La vue personnelle,
     * elle, reste préfixée par le compte. La région fait partie de la clé :
     * elle décide des plateformes affichées sur chaque entrée. */
    const key = everyone
      ? `seer:cal:everyone:${region}:${from}:${to}:${includeSettled ? "all" : "up"}`
      : `seer-cache:${user.userId}:cal:${region}:${from}:${to}:${includeSettled ? "all" : "up"}`;

    const res = await cached(
      key,
      PERSONAL_TTL_MS,
      async () => {
        // Réutilise la liste déjà chargée : arriver depuis « Mes demandes »
        // ne coûte alors aucun appel réseau.
        const rows: MergedRows = everyone
          ? await loadEveryoneRows(db, config, warn)
          : await cached(
              rowsCacheKey(user.userId),
              60_000,
              () => buildMergedRows(db, config, user, warn),
              { staleMs: 600_000 },
            );
        return buildPersonalFromStore(db, config, rows, {
          from, to, includeSettled, region,
          maxFetch: everyone ? EVERYONE_FETCH_BUDGET : undefined,
        }, warn);
      },
      {
        staleMs: PERSONAL_STALE_MS,
        ttlFor: (value) => (value.partial ? PARTIAL_TTL_MS : PERSONAL_TTL_MS),
      },
    );
    // L'état de chaque sortie se lit à la minute, hors du cache d'un quart d'heure ;
    // le contrôle parental du compte aussi (policy/content-gate.ts).
    const shown = { ...res, items: await filterTitles(user.userId, res.items, (i) => i) };
    return attachItemStates(config, shown, todayString());
  });

  /* ── Tout ce qui sort — indépendant des demandes ──
   *
   * Pas de cached() ici : la tranche d'un store en mémoire coûte une boucle,
   * et la pastille « demandé » doit rester à jour à la minute. */
  app.get("/calendar/global", async (request) => {
    const q = request.query as {
      providerIds?: string; mediaType?: string;
      region?: string; from?: string; to?: string;
    };
    const { from, to } = readWindow(q);

    const config = await getWorkerConfig();
    if (!config) return EMPTY(from, to);

    /* Params encore envoyés par un bundle client antérieur — le client actuel
     * filtre tout chez lui et ne les envoie plus. */
    const providerIds = String(q.providerIds ?? "")
      .split(",")
      .map(Number)
      .filter((n) => Number.isFinite(n) && n > 0)
      .slice(0, MAX_PROVIDERS);
    const mediaType = q.mediaType === "movie" || q.mediaType === "tv" ? q.mediaType : "both";

    const res = await buildGlobalFromStore(db, config, {
      providerIds, mediaType, region: readRegion(q), from, to,
    }, warn);
    const shown = { ...res, items: await filterTitles(getUser(request).userId, res.items, (i) => i) };
    return attachItemStates(config, shown, todayString());
  });

  /* ── Heures de diffusion d'une série, pour la fiche détaillée ──
   *
   * TMDB ne donne que la date. Sonarr connaît l'instant, mais uniquement pour
   * les séries qu'il suit : une réponse vide signifie « on ne sait pas », et la
   * fiche affiche alors la date seule plutôt qu'une heure inventée. */
  app.get("/calendar/airtimes", async (request) => {
    const q = request.query as { tmdbId?: string };
    const tmdbId = Number(q.tmdbId);
    if (!Number.isFinite(tmdbId) || tmdbId <= 0) return { times: {} };
    if (!(await allowsTitle(getUser(request).userId, { mediaType: "tv", tmdbId }))) return { times: {} };

    const config = await getWorkerConfig();
    if (!config) return { times: {} };

    try {
      const times = await sonarrSeriesAirTimes(config, tmdbId);
      return { times: Object.fromEntries(times) };
    } catch {
      // Sonarr muet : réponse vide NON cachée — la fiche affiche la date
      // seule, et le prochain passage retentera au lieu de resservir le vide.
      return { times: {} };
    }
  });

  /* ── L'état de chaque épisode d'une série, pour sa fiche ──
   *
   * « La saison 4 est demandée » ne dit pas si l'épisode 18 est arrivé :
   * Sonarr le sait, épisode par épisode. Réponse vide (`tracked: false`)
   * quand il ne suit pas la série — la fiche s'en tient alors aux saisons. */
  app.get("/episodes/states", async (request) => {
    const tmdbId = Number((request.query as { tmdbId?: string }).tmdbId);
    const empty = { tracked: false, states: {}, percents: {}, dates: {}, seasons: [] };
    if (!Number.isFinite(tmdbId) || tmdbId <= 0) return empty;
    if (!(await allowsTitle(getUser(request).userId, { mediaType: "tv", tmdbId }))) return empty;
    const config = await getWorkerConfig();
    if (!config) return empty;
    try {
      return await seriesEpisodeStates(config, tmdbId);
    } catch {
      return empty;
    }
  });

  /* ── Catalogue des plateformes de la région ──
   *
   * Les deux catalogues (films et séries) sont FUSIONNÉS : ils ne se recouvrent
   * pas entièrement, et un film peut être proposé par une plateforme absente de
   * la liste séries. Sans la fusion, son logo manquerait sans raison visible.
   * Le sélecteur de plateforme comme les vignettes lisent la même table. */
  app.get("/calendar/providers", async (request) => {
    const q = request.query as { region?: string };
    const config = await getWorkerConfig();
    if (!config) return { results: [] };

    const region = readRegion(q);

    try {
      return await cached(`seer:providers:all:${region}`, 24 * 3_600_000, async () => {
        const merged = new Map<number, { id: number; name: string; logoPath: string | null }>();
        let pannes = 0;

        const read = async (path: "tv" | "movies") => {
          const res = await fetch(
            `${config.seerrUrl}/api/v1/watchproviders/${path}?watchRegion=${region}`,
            { headers: { "X-Api-Key": config.seerrApiKey }, signal: AbortSignal.timeout(10_000) },
          );
          if (!res.ok) throw new Error(`watchproviders/${path} → ${res.status}`);
          return (await res.json()) as Array<{ id?: number; name?: string; logoPath?: string }>;
        };
        // Ensemble ; les séries d'abord dans la fusion. Un catalogue indisponible ne doit pas vider l'autre.
        for (const catalogue of await Promise.allSettled([read("tv"), read("movies")])) {
          if (catalogue.status === "rejected") { pannes++; continue; }
          for (const p of Array.isArray(catalogue.value) ? catalogue.value : []) {
            if (typeof p.id !== "number" || !p.name || merged.has(p.id)) continue;
            merged.set(p.id, { id: p.id, name: p.name, logoPath: p.logoPath ?? null });
          }
        }
        // Les DEUX catalogues muets = panne : lever, ne pas graver un sélecteur
        // de plateformes vide pour vingt-quatre heures.
        if (pannes === 2) throw new Error("watchproviders : aucun catalogue ne répond");

        return { results: Array.from(merged.values()) };
        // La liste de la veille se rend le temps de relire celle du jour.
      }, { staleMs: 7 * 24 * 3_600_000 });
    } catch {
      // Réponse vide NON cachée : le prochain ouvrage du filtre retentera.
      return { results: [] };
    }
  });
}
