// Seer Plugin — Server module (auto-generated, do not edit)

// server/index.ts
import { dirname } from "path";
import { fileURLToPath } from "url";

// server/storage/schema.ts
function col(name, create, add = create.replace(/\bNOT NULL\b(?!.*DEFAULT)/, "")) {
  return { name, create, add: add.trim() };
}
var TABLES = [
  {
    name: "seer_requests",
    columns: [
      col("id", "TEXT NOT NULL"),
      col("jellyfin_user_id", "TEXT NOT NULL", "TEXT NOT NULL DEFAULT ''"),
      col("username", "TEXT NOT NULL", "TEXT NOT NULL DEFAULT ''"),
      col("media_type", "TEXT NOT NULL", "TEXT NOT NULL DEFAULT 'movie'"),
      col("tmdb_id", "INTEGER NOT NULL", "INTEGER NOT NULL DEFAULT 0"),
      col("title", "TEXT NOT NULL", "TEXT NOT NULL DEFAULT ''"),
      col("poster_path", "TEXT"),
      col("backdrop_path", "TEXT"),
      col("overview", "TEXT"),
      col("year", "TEXT"),
      col("seasons", "TEXT"),
      col("status", "TEXT NOT NULL DEFAULT 'queued'"),
      col("seerr_request_id", "INTEGER"),
      col("seerr_media_id", "INTEGER"),
      col("seerr_media_status", "INTEGER"),
      col("retry_count", "INTEGER NOT NULL DEFAULT 0"),
      col("max_retries", "INTEGER NOT NULL DEFAULT 10"),
      col("last_error", "TEXT"),
      col("priority", "INTEGER NOT NULL DEFAULT 0"),
      col("created_at", "DATETIME NOT NULL", "DATETIME"),
      col("updated_at", "DATETIME NOT NULL", "DATETIME"),
      col("sent_at", "DATETIME"),
      col("completed_at", "DATETIME"),
      col("pending_cleanup_id", "TEXT"),
      col("profile_id", "TEXT"),
      col("is_anime", "INTEGER NOT NULL DEFAULT 0"),
      col("notified_seasons", "TEXT"),
      col("origin", "TEXT"),
      col("platform", "TEXT")
    ],
    primaryKey: ["id"],
    indexes: [
      { name: "idx_seer_req_user", columns: "jellyfin_user_id" },
      { name: "idx_seer_req_status", columns: "status" },
      { name: "idx_seer_req_queue", columns: "status, priority DESC, created_at ASC" }
    ]
  },
  {
    name: "seer_cleanup_queue",
    columns: [
      col("id", "TEXT NOT NULL"),
      col("action", "TEXT NOT NULL", "TEXT NOT NULL DEFAULT 'delete'"),
      col("media_type", "TEXT NOT NULL", "TEXT NOT NULL DEFAULT 'movie'"),
      col("tmdb_id", "INTEGER NOT NULL", "INTEGER NOT NULL DEFAULT 0"),
      col("title", "TEXT NOT NULL", "TEXT NOT NULL DEFAULT ''"),
      col("seerr_request_id", "INTEGER"),
      col("seerr_media_id", "INTEGER"),
      col("delete_files", "INTEGER NOT NULL DEFAULT 1"),
      col("retry_count", "INTEGER NOT NULL DEFAULT 0"),
      col("max_retries", "INTEGER NOT NULL DEFAULT 20"),
      col("last_error", "TEXT"),
      col("status", "TEXT NOT NULL DEFAULT 'pending'"),
      col("created_at", "DATETIME NOT NULL", "DATETIME"),
      col("next_retry_at", "DATETIME NOT NULL", "DATETIME"),
      col("request_id", "TEXT"),
      col("seasons", "TEXT"),
      col("jellyfin_user_id", "TEXT")
    ],
    primaryKey: ["id"],
    indexes: [{ name: "idx_cleanup_status", columns: "status, next_retry_at" }]
  },
  {
    name: "seer_user_settings",
    columns: [
      col("jellyfin_user_id", "TEXT NOT NULL"),
      col("username", "TEXT NOT NULL", "TEXT NOT NULL DEFAULT ''"),
      col("blocked", "INTEGER NOT NULL DEFAULT 0"),
      col("daily_limit", "INTEGER"),
      col("allow_movies", "INTEGER NOT NULL DEFAULT 1"),
      col("allow_tv", "INTEGER NOT NULL DEFAULT 1"),
      col("allow_anime", "INTEGER NOT NULL DEFAULT 1"),
      col("jellyseerr_user_id", "INTEGER"),
      col("jellyseerr_last_sync", "DATETIME"),
      col("created_at", "DATETIME NOT NULL", "DATETIME"),
      col("updated_at", "DATETIME NOT NULL", "DATETIME")
    ],
    primaryKey: ["jellyfin_user_id"],
    indexes: [{ name: "idx_seer_user_seerrid", columns: "jellyseerr_user_id" }]
  },
  {
    name: "seer_tmdb_cache",
    columns: [
      col("media_type", "TEXT NOT NULL"),
      col("tmdb_id", "INTEGER NOT NULL"),
      col("title", "TEXT NOT NULL DEFAULT ''"),
      col("poster_path", "TEXT"),
      col("backdrop_path", "TEXT"),
      col("overview", "TEXT"),
      col("release_date", "TEXT"),
      col("tmdb_status", "TEXT"),
      col("digital_date", "TEXT"),
      col("theatrical_date", "TEXT"),
      col("physical_date", "TEXT"),
      col("release_region", "TEXT"),
      col("next_air_date", "TEXT"),
      col("next_season", "INTEGER"),
      col("next_episode", "INTEGER"),
      col("last_air_date", "TEXT"),
      col("networks", "TEXT"),
      col("provider_ids", "TEXT"),
      col("vote_average", "REAL"),
      col("popularity", "REAL"),
      col("original_language", "TEXT"),
      col("genre_ids", "TEXT"),
      col("is_anime", "INTEGER NOT NULL DEFAULT 0"),
      col("fetched_at", "DATETIME NOT NULL", "DATETIME"),
      col("expires_at", "DATETIME NOT NULL", "DATETIME")
    ],
    primaryKey: ["media_type", "tmdb_id"],
    indexes: [
      { name: "idx_tmdbc_expires", columns: "expires_at" },
      { name: "idx_tmdbc_next_air", columns: "next_air_date" },
      { name: "idx_tmdbc_digital", columns: "digital_date" }
    ]
  },
  {
    name: "seer_search_titles",
    columns: [
      col("media_type", "TEXT NOT NULL"),
      col("tmdb_id", "INTEGER NOT NULL"),
      col("lang", "TEXT NOT NULL"),
      col("title", "TEXT NOT NULL DEFAULT ''"),
      col("original_title", "TEXT"),
      col("release_date", "TEXT"),
      col("popularity", "REAL"),
      col("vote_count", "INTEGER"),
      col("vote_average", "REAL"),
      col("poster_path", "TEXT"),
      col("backdrop_path", "TEXT"),
      col("original_language", "TEXT"),
      col("genre_ids", "TEXT"),
      col("updated_at", "DATETIME NOT NULL", "DATETIME")
    ],
    primaryKey: ["media_type", "tmdb_id", "lang"],
    indexes: []
  },
  {
    name: "seer_search_meta",
    columns: [
      col("meta_key", "TEXT NOT NULL"),
      col("meta_value", "TEXT NOT NULL DEFAULT ''"),
      col("updated_at", "DATETIME NOT NULL", "DATETIME")
    ],
    primaryKey: ["meta_key"],
    indexes: []
  },
  {
    /*
     * Les avis déjà envoyés (arrival/notice-store.ts) : un départ, un blocage
     * par cause — UNE fois par compte et par titre, jusqu'à son arrivée.
     */
    name: "seer_notices",
    columns: [
      col("jellyfin_user_id", "TEXT NOT NULL"),
      col("media_type", "TEXT NOT NULL"),
      col("tmdb_id", "INTEGER NOT NULL"),
      col("kind", "TEXT NOT NULL"),
      col("cause", "TEXT NOT NULL DEFAULT ''"),
      col("request_id", "TEXT"),
      col("created_at", "DATETIME NOT NULL", "DATETIME")
    ],
    primaryKey: ["jellyfin_user_id", "media_type", "tmdb_id", "kind", "cause"],
    indexes: []
  }
];
function createTableSql(table) {
  const columns = table.columns.map((c) => `${c.name} ${c.create}`);
  return `CREATE TABLE IF NOT EXISTS ${table.name} (${[...columns, `PRIMARY KEY (${table.primaryKey.join(", ")})`].join(", ")})`;
}

// server/storage/migrations.ts
async function reconcileTable(db, table) {
  const existing = new Set((await db.columns(table.name)).map((c) => c.toLowerCase()));
  if (existing.size === 0) {
    await db.execute(createTableSql(table));
  } else {
    const missingKey = table.primaryKey.filter((k) => !existing.has(k));
    if (missingKey.length > 0) {
      throw new Error(`${table.name} existe sans sa cl\xE9 (${missingKey.join(", ")}) \u2014 rien n'est modifi\xE9`);
    }
    for (const column of table.columns) {
      if (existing.has(column.name)) continue;
      await db.execute(`ALTER TABLE ${table.name} ADD COLUMN ${column.name} ${column.add}`);
      console.log(`[SeerDB] Colonne ajout\xE9e : ${table.name}.${column.name}`);
    }
  }
  for (const index of table.indexes) {
    await db.execute(`CREATE INDEX IF NOT EXISTS ${index.name} ON ${table.name} (${index.columns})`);
  }
}
var MIGRATIONS = [
  {
    version: 1,
    name: "tables de Vigie (cr\xE9ation ou reconnaissance)",
    up: async (db) => {
      for (const table of TABLES) await reconcileTable(db, table);
    }
  },
  {
    // Une base déjà passée par la 1 n'a pas la table venue après : même reconnaissance, cette table seule.
    version: 2,
    name: "avis d\xE9j\xE0 envoy\xE9s (seer_notices)",
    up: async (db) => {
      for (const table of TABLES.filter((t) => t.name === "seer_notices")) await reconcileTable(db, table);
    }
  }
];

// server/storage/vigie-db.ts
function bindParams(params) {
  return params.map((value2) => {
    if (value2 === void 0) return null;
    if (value2 instanceof Date) return value2.getTime();
    if (typeof value2 === "boolean") return value2 ? 1 : 0;
    return value2;
  });
}
function wrap(queries) {
  return {
    dialect: queries.dialect,
    sql: queries.sql,
    query: (sql, ...params) => queries.query(sql, ...bindParams(params)),
    execute: (sql, ...params) => queries.execute(sql, ...bindParams(params)),
    columns: (table) => queries.columns(table),
    tableExists: (table) => queries.tableExists(table)
  };
}
function createVigieDb(storage, core) {
  return {
    ...wrap(storage),
    transaction: (fn) => storage.transaction((tx) => fn(wrap(tx))),
    core
  };
}
function usableStorage(storage) {
  if (!storage || typeof storage !== "object") return false;
  const s = storage;
  return s.dialect === "sqlite" && typeof s.query === "function" && typeof s.execute === "function" && typeof s.transaction === "function" && typeof s.migrate === "function" && !!s.sql;
}

// server/policy/content-gate.ts
var bridge = null;
function setContentPolicy(next) {
  const complete = next && typeof next.isRestricted === "function" && typeof next.filterExternalTitles === "function" && typeof next.allowsExternalTitle === "function";
  bridge = complete ? next : null;
}
function titleKey(t) {
  return `${t.mediaType}:${t.tmdbId}`;
}
function asTitle(mediaType, tmdbId) {
  if (mediaType !== "movie" && mediaType !== "tv") return null;
  const id = Number(tmdbId);
  return Number.isSafeInteger(id) && id > 0 ? { mediaType, tmdbId: id } : null;
}
function titleFromKey(key) {
  if (typeof key !== "string") return null;
  const at = key.indexOf(":");
  return at < 0 ? null : asTitle(key.slice(0, at), key.slice(at + 1));
}
function warn(what, err) {
  console.warn(`[vigie-policy] ${what} : pont en \xE9chec, refus (${err instanceof Error ? err.name : "erreur"})`);
}
function restrictionOf(b, userId) {
  return {
    async filter(items, keyOf2) {
      const keys2 = items.map(keyOf2);
      const unique = /* @__PURE__ */ new Map();
      for (const k of keys2) if (k) unique.set(titleKey(k), k);
      if (unique.size === 0) return items.filter((_, i) => keys2[i] === null);
      let allowed;
      try {
        const kept = await b.filterExternalTitles(userId, [...unique.values()]);
        allowed = new Set((Array.isArray(kept) ? kept : []).flatMap((t) => {
          const k = asTitle(t?.mediaType, t?.tmdbId);
          return k ? [titleKey(k)] : [];
        }));
      } catch (err) {
        warn("filterExternalTitles", err);
        allowed = /* @__PURE__ */ new Set();
      }
      return items.filter((_, i) => {
        const k = keys2[i];
        return k === null || allowed.has(titleKey(k));
      });
    },
    async allows(title) {
      try {
        return await b.allowsExternalTitle(userId, title) === true;
      } catch (err) {
        warn("allowsExternalTitle", err);
        return false;
      }
    }
  };
}
var CLOSED = {
  async filter(items, keyOf2) {
    return items.filter((item) => keyOf2(item) === null);
  },
  async allows() {
    return false;
  }
};
async function restrictionFor(userId) {
  const b = bridge;
  if (!b) return null;
  if (typeof userId !== "string" || userId === "") return CLOSED;
  try {
    if (await b.isRestricted(userId) === false) return null;
  } catch (err) {
    warn("isRestricted", err);
    return CLOSED;
  }
  return restrictionOf(b, userId);
}
async function allowsTitle(userId, title) {
  const r = await restrictionFor(userId);
  return r === null || r.allows(title);
}
async function allowsRawTitle(userId, raw) {
  const t = asTitle(raw.mediaType, raw.tmdbId);
  return t ? allowsTitle(userId, t) : await restrictionFor(userId) === null;
}
async function filterTitles(userId, items, keyOf2) {
  const r = await restrictionFor(userId);
  return r === null ? items : r.filter(items, keyOf2);
}

// server/policy/notification-gate.ts
var titles = /* @__PURE__ */ new WeakMap();
function noteNotificationTitle(data, title) {
  if (Number.isSafeInteger(title.tmdbId) && title.tmdbId > 0) titles.set(data, title);
}
function gateNotifications(core) {
  return {
    ...core,
    notification: {
      async create(args) {
        const title = titles.get(args.data);
        const userId = args.data.jellyfinUserId;
        if (title && !await allowsTitle(typeof userId === "string" ? userId : "", title)) {
          console.log("[vigie-policy] notification tue : titre interdit au destinataire");
          return null;
        }
        return core.notification.create(args);
      }
    }
  };
}

// server/notify/core-notification.ts
var PLUGIN_ID = "seer";
var HUB_PATH = "/discover";
var MAX_FIND = 120;
function requestPageTarget(req) {
  return {
    kind: "extension",
    pluginId: PLUGIN_ID,
    path: HUB_PATH,
    params: { tab: "requests", find: req.title.slice(0, MAX_FIND), focus: req.id }
  };
}
function titleTarget(req) {
  if (!Number.isSafeInteger(req.tmdbId) || req.tmdbId <= 0) return requestPageTarget(req);
  return { kind: "title", mediaType: req.mediaType, tmdbId: req.tmdbId, fallback: requestPageTarget(req) };
}
function requestNotificationExtras(req, state2) {
  const target = state2 === "available" ? titleTarget(req) : requestPageTarget(req);
  return { target: JSON.stringify(target), state: state2 };
}
function requestNotificationData(req, text3, state2) {
  const data = {
    jellyfinUserId: req.jellyfinUserId,
    type: "request_status",
    title: text3.title,
    body: text3.body,
    refId: req.id,
    ...requestNotificationExtras(req, state2)
  };
  noteNotificationTitle(data, { mediaType: req.mediaType, tmdbId: req.tmdbId });
  return data;
}
var EXTRA_FIELDS = ["target", "state"];
function coreNotifications(core, announced) {
  const known = new Set(announced ?? []);
  const dropped = EXTRA_FIELDS.filter((f) => !known.has(f));
  if (dropped.length === 0) return core;
  return {
    ...core,
    notification: {
      create: (args) => {
        const data = { ...args.data };
        for (const field5 of dropped) delete data[field5];
        return core.notification.create({ ...args, data });
      }
    }
  };
}

// server/storage/startup.ts
async function openVigieDb(ctx) {
  if (!usableStorage(ctx.storage)) {
    console.error(
      "[SeerBackend] Pas de base SQLite pr\xEAt\xE9e par Tentacle (ctx.storage) : Vigie exige Tentacle 1.25.0 ou plus r\xE9cent. Rien n'est d\xE9marr\xE9, aucune donn\xE9e n'est touch\xE9e."
    );
    return null;
  }
  const applied = await ctx.storage.migrate(MIGRATIONS);
  if (applied.length > 0) console.log(`[SeerDB] Migrations appliqu\xE9es : ${applied.join(", ")}`);
  const core = ctx.getPrisma?.() ?? null;
  if (!core) throw new Error("[SeerBackend] Client du c\u0153ur absent (getPrisma) : notifications impossibles");
  const db = createVigieDb(ctx.storage, gateNotifications(coreNotifications(core, ctx.notificationFields)));
  const [{ cnt }] = await db.query("SELECT COUNT(*) AS cnt FROM seer_requests");
  console.log(`[SeerDB] Base pr\xEAte \u2014 ${cnt} demande(s)`);
  return db;
}

// server/plugin-config.ts
import { existsSync as existsSync2, readFileSync as readFileSync2, renameSync as renameSync2, statSync, writeFileSync as writeFileSync2 } from "fs";
import { resolve as resolve2 } from "path";

// server/nav-label.ts
import { existsSync, readFileSync, renameSync, writeFileSync } from "fs";
import { resolve } from "path";
var DEFAULT_NAV_LABEL = "Vigie";
var NAV_LABEL_MAX = 24;
var NAME_SUFFIX_FALLBACK = " \u2014 Jellyseerr (unofficial)";
function cleanNavLabel(raw) {
  if (typeof raw !== "string") return "";
  const cleaned = raw.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+[—–-]\s+/g, " \xB7 ").replace(/\s+/g, " ").trim();
  return Array.from(cleaned).slice(0, NAV_LABEL_MAX).join("").trim();
}
function cleanNavLabels(raw) {
  if (typeof raw === "string") {
    const one = cleanNavLabel(raw);
    return { fr: one, en: one };
  }
  const input = raw && typeof raw === "object" ? raw : {};
  return { fr: cleanNavLabel(input.fr), en: cleanNavLabel(input.en) };
}
function resolvedLabels(labels2) {
  return {
    fr: labels2.fr || labels2.en || DEFAULT_NAV_LABEL,
    en: labels2.en || labels2.fr || DEFAULT_NAV_LABEL
  };
}
var sameLabels = (value2, wanted) => {
  const labels2 = value2 ?? {};
  return labels2.fr === wanted.fr && labels2.en === wanted.en && Object.keys(labels2).length === 2;
};
function manifestWithLabels(manifest, labels2) {
  if (!Array.isArray(manifest.navItems)) return null;
  const wanted = resolvedLabels(labels2);
  let changed = false;
  const navItems = manifest.navItems.map((item) => {
    if (item.admin === true || sameLabels(item.labels, wanted)) return item;
    changed = true;
    return { ...item, labels: { ...wanted } };
  });
  let tab2 = manifest.tab;
  if (tab2 && !sameLabels(tab2.labels, wanted)) {
    tab2 = { ...tab2, labels: { ...wanted } };
    changed = true;
  }
  return changed ? { ...manifest, navItems, ...tab2 ? { tab: tab2 } : {} } : null;
}
function displayNameWithLabel(manifestName, label) {
  const wanted = label || DEFAULT_NAV_LABEL;
  const name = manifestName ?? "";
  const dash = name.indexOf(" \u2014 ");
  return `${wanted}${dash >= 0 ? name.slice(dash) : NAME_SUFFIX_FALLBACK}`;
}
function writeJsonAtomic(path, value2) {
  const tmp = `${path}.vigie-${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(value2, null, 2));
  renameSync(tmp, path);
}
function applyNavLabel(pluginDir, pluginId, rawLabels) {
  const labels2 = cleanNavLabels(rawLabels);
  try {
    const manifestPath = resolve(pluginDir, "plugin.json");
    if (!existsSync(manifestPath)) return;
    const manifest = JSON.parse(readFileSync(manifestPath, "utf-8"));
    let changed = false;
    const nextManifest = manifestWithLabels(manifest, labels2);
    if (nextManifest) {
      writeJsonAtomic(manifestPath, nextManifest);
      changed = true;
    }
    const installedPath2 = resolve(pluginDir, "..", "installed.json");
    if (existsSync(installedPath2)) {
      const installed = JSON.parse(readFileSync(installedPath2, "utf-8"));
      const entry = installed.find((p) => p.pluginId === pluginId || p.id === pluginId);
      const name = displayNameWithLabel(manifest.name, labels2.fr || labels2.en);
      if (entry && entry.name !== name) {
        entry.name = name;
        writeJsonAtomic(installedPath2, installed);
        changed = true;
      }
    }
    if (changed) {
      const shown = resolvedLabels(labels2);
      console.log(`[SeerBackend] Nom de l'onglet : \xAB ${shown.fr} \xBB / \xAB ${shown.en} \xBB`);
    }
  } catch (err) {
    console.warn("[SeerBackend] Nom de l'onglet non appliqu\xE9 :", err);
  }
}

// server/plugin-config.ts
var cfgCache = null;
function installedPath(pluginDir) {
  return resolve2(pluginDir, "..", "installed.json");
}
function findEntry(installed, pluginId) {
  if (!Array.isArray(installed)) return void 0;
  return installed.find(
    (p) => p.pluginId === pluginId || p.id === pluginId
  );
}
function readPluginConfig(pluginDir, pluginId) {
  try {
    const path = installedPath(pluginDir);
    if (!existsSync2(path)) return {};
    const mtimeMs = statSync(path).mtimeMs;
    if (cfgCache && cfgCache.mtimeMs === mtimeMs) return cfgCache.value;
    const entry = findEntry(JSON.parse(readFileSync2(path, "utf-8")), pluginId);
    const value2 = entry?.config || {};
    cfgCache = { mtimeMs, value: value2 };
    return value2;
  } catch {
    return {};
  }
}
function normalizeConfig(body) {
  const input = body && typeof body === "object" ? body : {};
  const limit = Math.floor(Number(input.userLimit));
  const {
    navLabel: legacyLabel,
    deleteRequestsWithMedia: _forget,
    deleteRequestsWithMediaSince: _since,
    ...rest
  } = input;
  return {
    ...rest,
    url: typeof input.url === "string" ? input.url.trim() : "",
    apiKey: typeof input.apiKey === "string" ? input.apiKey.trim() : "",
    enabled: input.enabled === true,
    autoApprove: input.autoApprove === true,
    // Les titres masqués (liste de blocage, mots-clés bloqués) se demandent-ils ?
    // Non par défaut : le masquage est un choix de l'administrateur.
    allowMaskedRequests: input.allowMaskedRequests === true,
    // Une série supprimée de Jellyfin part-elle en entier, même ce qui est encore
    // attendu (live/auto-forget-plan.ts) ? Non par défaut : la suite continue d'arriver.
    deleteWholeSeries: input.deleteWholeSeries === true,
    userLimit: Number.isFinite(limit) && limit > 0 ? limit : 0,
    // Un nom par langue ; l'ancienne forme (un seul nom) est reprise pour les deux.
    navLabels: cleanNavLabels(input.navLabels ?? legacyLabel),
    profiles: Array.isArray(input.profiles) ? input.profiles : []
  };
}
function navLabelsOf(config) {
  return cleanNavLabels(config.navLabels ?? config.navLabel);
}
function writePluginConfig(pluginDir, pluginId, body) {
  const path = installedPath(pluginDir);
  if (!existsSync2(path)) return null;
  const installed = JSON.parse(readFileSync2(path, "utf-8"));
  const entry = findEntry(installed, pluginId);
  if (!entry) return null;
  const config = normalizeConfig(body);
  entry.config = config;
  const tmp = `${path}.vigie-${process.pid}.tmp`;
  writeFileSync2(tmp, JSON.stringify(installed, null, 2));
  renameSync2(tmp, path);
  applyNavLabel(pluginDir, pluginId, config.navLabels);
  return config;
}
function defaultDailyLimit(config) {
  const n = Math.floor(Number(config.userLimit));
  return Number.isFinite(n) && n > 0 ? n : null;
}
function effectiveDailyLimit(own, fallback) {
  if (own === -1) return null;
  return own ?? fallback;
}

// server/cache.ts
var store = /* @__PURE__ */ new Map();
var inflight = /* @__PURE__ */ new Map();
var REFRESH_BACKOFF_MS = 3e4;
async function cached(key, ttlMs, loader, opts) {
  const now = Date.now();
  const hit = store.get(key);
  if (hit && hit.expires > now) return hit.value;
  if (hit && hit.stale > now) {
    const backoffOver = !hit.failedAt || now - hit.failedAt > REFRESH_BACKOFF_MS;
    if (backoffOver && !inflight.has(key)) {
      void refresh(key, ttlMs, loader, opts).catch(() => {
      });
    }
    return hit.value;
  }
  const pending2 = inflight.get(key);
  if (pending2) return pending2;
  return refresh(key, ttlMs, loader, opts);
}
function refresh(key, ttlMs, loader, opts) {
  const p = (async () => {
    try {
      const value2 = await loader();
      put(key, value2, opts?.ttlFor?.(value2) ?? ttlMs, opts?.staleMs ?? 0);
      return value2;
    } catch (err) {
      const prev = store.get(key);
      if (prev) prev.failedAt = Date.now();
      throw err;
    } finally {
      inflight.delete(key);
    }
  })();
  inflight.set(key, p);
  return p;
}
function put(key, value2, ttlMs, staleMs = 0) {
  const expires = Date.now() + ttlMs;
  store.delete(key);
  store.set(key, { value: value2, expires, stale: expires + staleMs });
}
function peek(key, allowStale = false) {
  const hit = store.get(key);
  if (!hit) return void 0;
  const now = Date.now();
  if (hit.expires > now) return hit.value;
  if (allowStale && hit.stale > now) return hit.value;
  return void 0;
}
function isStale(key) {
  const hit = store.get(key);
  const now = Date.now();
  if (!hit || hit.expires > now || hit.stale <= now) return false;
  return !hit.failedAt || now - hit.failedAt > REFRESH_BACKOFF_MS;
}
function bound(prefix, max) {
  const keys2 = Array.from(store.keys()).filter((key) => key.startsWith(`${prefix}:`));
  for (const key of keys2.slice(0, Math.max(0, keys2.length - max))) store.delete(key);
}
function invalidate(prefix) {
  for (const key of Array.from(store.keys())) {
    if (key === prefix || key.startsWith(prefix + ":")) {
      store.delete(key);
    }
  }
}
function invalidateRequestCaches(userId) {
  invalidate(userId ? `seer-cache:${userId}` : "seer-cache");
  invalidate("seer:rows:everyone");
  invalidate("seer:cal:everyone");
  invalidate("seer:requested:index");
  for (const key of Array.from(store.keys())) if (/^seer:kept:api\/v1\/(movie|tv)\/\d+\?/.test(key)) store.delete(key);
}
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store.entries()) {
    if (entry.stale <= now) store.delete(key);
  }
}, 6e4).unref?.();

// server/seerr-settings.ts
function getSeerrMainSettings(seerrUrl2, apiKey) {
  return cached(`seerr:settingsMain:${seerrUrl2}`, 5 * 6e4, async () => {
    try {
      const res = await fetch(`${seerrUrl2}/api/v1/settings/main`, {
        headers: { "X-Api-Key": apiKey },
        signal: AbortSignal.timeout(8e3)
      });
      if (!res.ok) return {};
      return await res.json();
    } catch {
      return {};
    }
  }, { staleMs: 24 * 36e5 });
}
async function specialSeasonsEnabled(seerrUrl2, apiKey) {
  return (await getSeerrMainSettings(seerrUrl2, apiKey)).enableSpecialEpisodes === true;
}
function specialSeasonsQuick(seerrUrl2, apiKey, capMs = 400) {
  let timer3;
  const late = new Promise((resolve3) => {
    timer3 = setTimeout(() => resolve3(false), capMs);
  });
  return Promise.race([specialSeasonsEnabled(seerrUrl2, apiKey), late]).finally(() => clearTimeout(timer3));
}

// server/db-helpers.ts
function uuid() {
  return crypto.randomUUID();
}
function rowToRequest(r) {
  return {
    id: r.id,
    jellyfinUserId: r.jellyfin_user_id,
    username: r.username,
    mediaType: r.media_type,
    tmdbId: r.tmdb_id,
    title: r.title,
    posterPath: r.poster_path || null,
    backdropPath: r.backdrop_path || null,
    overview: r.overview || null,
    year: r.year || null,
    seasons: r.seasons ? typeof r.seasons === "string" ? JSON.parse(r.seasons) : r.seasons : null,
    notifiedSeasons: r.notified_seasons ? typeof r.notified_seasons === "string" ? JSON.parse(r.notified_seasons) : r.notified_seasons : null,
    status: r.status,
    seerrRequestId: r.seerr_request_id || null,
    seerrMediaId: r.seerr_media_id || null,
    seerrMediaStatus: r.seerr_media_status || null,
    retryCount: r.retry_count || 0,
    maxRetries: r.max_retries || 10,
    lastError: r.last_error || null,
    priority: r.priority || 0,
    createdAt: toIso(r.created_at),
    updatedAt: toIso(r.updated_at),
    sentAt: r.sent_at ? toIso(r.sent_at) : null,
    completedAt: r.completed_at ? toIso(r.completed_at) : null,
    pendingCleanupId: r.pending_cleanup_id || null,
    profileId: r.profile_id || null,
    isAnime: Boolean(r.is_anime),
    origin: r.origin || null,
    platform: r.platform || null
  };
}
function rowToUserSettings(r) {
  return {
    jellyfinUserId: r.jellyfin_user_id,
    username: r.username,
    blocked: Boolean(r.blocked),
    dailyLimit: r.daily_limit === null || r.daily_limit === void 0 ? null : Number(r.daily_limit),
    allowMovies: Boolean(r.allow_movies),
    allowTv: Boolean(r.allow_tv),
    allowAnime: Boolean(r.allow_anime),
    jellyseerrUserId: r.jellyseerr_user_id === null || r.jellyseerr_user_id === void 0 ? null : Number(r.jellyseerr_user_id),
    jellyseerrLastSync: r.jellyseerr_last_sync ? toIso(r.jellyseerr_last_sync) : null,
    createdAt: toIso(r.created_at),
    updatedAt: toIso(r.updated_at)
  };
}
function readStoredDate(v) {
  if (v === null || v === void 0 || v === "") return null;
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : v;
  if (typeof v === "number" || typeof v === "bigint") return new Date(Number(v));
  if (typeof v !== "string") return null;
  if (/^\d+$/.test(v)) return new Date(Number(v));
  const text3 = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(v) && !/[zZ]|[+-]\d{2}:?\d{2}$/.test(v) ? `${v.replace(" ", "T")}Z` : v;
  const d = new Date(text3);
  return Number.isNaN(d.getTime()) ? null : d;
}
function toIso(v) {
  return (readStoredDate(v) ?? /* @__PURE__ */ new Date()).toISOString();
}

// server/db-origin.ts
var warned = false;
async function recordRequestOrigin(db, id, origin) {
  try {
    await db.execute(
      `UPDATE seer_requests SET updated_at = ${db.sql.now()}, origin = ?, platform = ? WHERE id = ?`,
      origin.origin,
      origin.platform,
      id
    );
  } catch (err) {
    if (!warned) console.warn("[SeerDB] Origine de la demande non gard\xE9e :", err);
    warned = true;
  }
}

// server/db-queries.ts
async function getUserRequests(db, jellyfinUserId, opts) {
  const page = opts.page || 1;
  const limit = Math.min(opts.limit || 20, 100);
  const offset = (page - 1) * limit;
  let where = `WHERE jellyfin_user_id = ? AND status != 'deleted'`;
  const params = [jellyfinUserId];
  if (opts.status) {
    const statuses2 = opts.status.split(",").map((s) => s.trim());
    where += ` AND status IN (${statuses2.map(() => "?").join(",")})`;
    params.push(...statuses2);
  }
  if (opts.mediaType) {
    where += ` AND media_type = ?`;
    params.push(opts.mediaType);
  }
  const countRows = await db.query(
    `SELECT COUNT(*) as cnt FROM seer_requests ${where}`,
    ...params
  );
  const total = Number(countRows[0].cnt);
  const rows = await db.query(
    `SELECT * FROM seer_requests ${where} ORDER BY created_at DESC, id ASC LIMIT ? OFFSET ?`,
    ...params,
    limit,
    offset
  );
  return { results: rows.map(rowToRequest), total, page, pages: Math.ceil(total / limit) || 1 };
}
async function getAllRequests(db, opts) {
  const page = opts.page || 1;
  const limit = Math.min(opts.limit || 20, 100);
  const offset = (page - 1) * limit;
  let where = `WHERE status != 'deleted'`;
  const params = [];
  if (opts.status) {
    const statuses2 = opts.status.split(",").map((s) => s.trim());
    where += ` AND status IN (${statuses2.map(() => "?").join(",")})`;
    params.push(...statuses2);
  }
  if (opts.mediaType) {
    where += ` AND media_type = ?`;
    params.push(opts.mediaType);
  }
  const countRows = await db.query(
    `SELECT COUNT(*) as cnt FROM seer_requests ${where}`,
    ...params
  );
  const total = Number(countRows[0].cnt);
  const rows = await db.query(
    `SELECT * FROM seer_requests ${where} ORDER BY created_at DESC, id ASC LIMIT ? OFFSET ?`,
    ...params,
    limit,
    offset
  );
  return { results: rows.map(rowToRequest), total, page, pages: Math.ceil(total / limit) || 1 };
}
async function getQueueStatus(db, jellyfinUserId) {
  const userFilter = jellyfinUserId ? ` AND jellyfin_user_id = ?` : "";
  const userParams = jellyfinUserId ? [jellyfinUserId] : [];
  const processingRows = await db.query(
    `SELECT * FROM seer_requests WHERE status = 'processing'${userFilter} ORDER BY id ASC LIMIT 1`,
    ...userParams
  );
  const countRows = await db.query(
    `SELECT
       SUM(CASE WHEN status = 'queued' THEN 1 ELSE 0 END) as queued,
       SUM(CASE WHEN status = 'retry_pending' THEN 1 ELSE 0 END) as retry_pending,
       SUM(CASE WHEN status = 'deleting' THEN 1 ELSE 0 END) as deleting
     FROM seer_requests WHERE status IN ('queued', 'retry_pending', 'deleting')${userFilter}`,
    ...userParams
  );
  return {
    processing: processingRows.length > 0 ? rowToRequest(processingRows[0]) : null,
    queued: Number(countRows[0].queued) || 0,
    retryPending: Number(countRows[0].retry_pending) || 0,
    deleting: Number(countRows[0].deleting) || 0
  };
}
async function getUserStats(db, jellyfinUserId) {
  const byStatus = await db.query(
    `SELECT status, COUNT(*) as cnt FROM seer_requests
     WHERE jellyfin_user_id = ? AND status != 'deleted'
     GROUP BY status`,
    jellyfinUserId
  );
  const byType = await db.query(
    `SELECT media_type, COUNT(*) as cnt FROM seer_requests
     WHERE jellyfin_user_id = ? AND status != 'deleted'
     GROUP BY media_type`,
    jellyfinUserId
  );
  const total = byStatus.reduce((n, r) => n + Number(r.cnt), 0);
  return {
    totalRequests: total,
    byStatus: Object.fromEntries(byStatus.map((r) => [r.status, Number(r.cnt)])),
    byType: Object.fromEntries(byType.map((r) => [r.media_type, Number(r.cnt)]))
  };
}
async function getGlobalStats(db) {
  const byStatus = await db.query(
    `SELECT status, COUNT(*) as cnt FROM seer_requests
     WHERE status != 'deleted' GROUP BY status`
  );
  const byType = await db.query(
    `SELECT media_type, COUNT(*) as cnt FROM seer_requests
     WHERE status != 'deleted' GROUP BY media_type`
  );
  const topRequested = await db.query(
    `SELECT title, tmdb_id, COUNT(*) as cnt FROM seer_requests
     WHERE status != 'deleted' GROUP BY title, tmdb_id ORDER BY cnt DESC, title ASC, tmdb_id ASC LIMIT 10`
  );
  const topUsers = await db.query(
    `SELECT jellyfin_user_id, username, MAX(created_at) AS last_at, COUNT(*) as cnt FROM seer_requests
     WHERE status != 'deleted' GROUP BY jellyfin_user_id ORDER BY cnt DESC, username ASC, jellyfin_user_id ASC LIMIT 10`
  );
  const total = byStatus.reduce((n, r) => n + Number(r.cnt), 0);
  const available = Number(byStatus.find((r) => r.status === "available")?.cnt || 0);
  return {
    totalRequests: total,
    byStatus: Object.fromEntries(byStatus.map((r) => [r.status, Number(r.cnt)])),
    byType: Object.fromEntries(byType.map((r) => [r.media_type, Number(r.cnt)])),
    topRequested: topRequested.map((r) => ({ title: r.title, tmdbId: r.tmdb_id, count: Number(r.cnt) })),
    topUsers: topUsers.map((r) => ({ username: r.username, count: Number(r.cnt) })),
    successRate: total > 0 ? Math.round(available / total * 100) : 0
  };
}

// server/db-cleanup.ts
function parseSeasons(raw) {
  if (raw == null) return null;
  try {
    const arr = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (Array.isArray(arr)) {
      const nums = arr.map(Number).filter((n) => Number.isFinite(n));
      return nums.length > 0 ? nums : null;
    }
  } catch {
  }
  return null;
}
function isAutoForget(action2) {
  return action2 === "forget" || action2 === "forget-series";
}
async function enqueueCleanup(db, job) {
  const id = uuid();
  const delay = Math.max(0, Math.floor(job.delaySeconds ?? 0));
  await db.execute(
    `INSERT INTO seer_cleanup_queue (id, action, media_type, tmdb_id, title, seerr_request_id, seerr_media_id, delete_files, seasons, request_id, jellyfin_user_id, created_at, next_retry_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ${db.sql.now()}, ${db.sql.shiftedNow(delay, "second")})`,
    id,
    job.action,
    job.mediaType,
    job.tmdbId,
    job.title,
    job.seerrRequestId ?? null,
    job.seerrMediaId ?? null,
    job.deleteFiles ? 1 : 0,
    job.seasons && job.seasons.length > 0 ? JSON.stringify(job.seasons) : null,
    job.requestId ?? null,
    job.jellyfinUserId ?? null
  );
  return id;
}
async function getPendingCleanups(db, limit = 25) {
  const rows = await db.query(
    `SELECT * FROM seer_cleanup_queue
     WHERE status = 'pending' AND next_retry_at <= ${db.sql.now()}
     ORDER BY created_at ASC, id ASC LIMIT ${Math.max(1, Math.min(100, limit))}`
  );
  return rows.map((r) => ({
    id: r.id,
    action: r.action,
    mediaType: r.media_type,
    tmdbId: r.tmdb_id,
    title: r.title,
    seerrRequestId: r.seerr_request_id || null,
    seerrMediaId: r.seerr_media_id || null,
    deleteFiles: Boolean(r.delete_files),
    seasons: parseSeasons(r.seasons),
    retryCount: r.retry_count || 0,
    maxRetries: r.max_retries || 20,
    lastError: r.last_error || null,
    status: r.status,
    nextRetryAt: toIso(r.next_retry_at),
    requestId: r.request_id || null,
    jellyfinUserId: r.jellyfin_user_id || null
  }));
}
async function updateCleanupJob(db, id, status, extra) {
  const sets = ["status = ?"];
  const params = [status];
  if (extra?.lastError !== void 0) {
    sets.push("last_error = ?");
    params.push(extra.lastError);
  }
  if (extra?.retryCount !== void 0) {
    sets.push("retry_count = ?");
    params.push(extra.retryCount);
  }
  if (extra?.nextRetryAt !== void 0) {
    sets.push("next_retry_at = ?");
    params.push(extra.nextRetryAt);
  }
  params.push(id);
  await db.execute(`UPDATE seer_cleanup_queue SET ${sets.join(", ")} WHERE id = ?`, ...params);
}
async function clearPendingCleanup(db, cleanupId) {
  await db.execute(
    `UPDATE seer_requests SET updated_at = ${db.sql.now()}, pending_cleanup_id = NULL WHERE pending_cleanup_id = ?`,
    cleanupId
  );
}
async function cancelCleanupsForRequest(db, requestId) {
  return db.execute(
    `DELETE FROM seer_cleanup_queue WHERE request_id = ? AND status <> 'completed'`,
    requestId
  );
}

// server/db-claims.ts
async function upsertContentClaim(db, tmdbId, jellyfinUserId, mediaType, title, ttlSeconds) {
  const expiresAt = db.sql.dateParam(new Date(Date.now() + ttlSeconds * 1e3));
  await db.execute(
    db.sql.upsert({
      table: "content_claims",
      columns: ["tmdbId", "jellyfinUserId", "mediaType", "title", "expiresAt"],
      conflict: ["tmdbId", "jellyfinUserId"],
      update: ["mediaType", "title", "expiresAt"]
    }),
    tmdbId,
    jellyfinUserId,
    mediaType,
    title,
    expiresAt
  );
}
async function purgeExpiredContentClaims(db) {
  await db.execute(`DELETE FROM content_claims WHERE expiresAt < ${db.sql.now()}`);
}

// server/db-users.ts
async function getOrCreateUserSettings(db, jellyfinUserId, username) {
  const rows = await db.query(
    `SELECT * FROM seer_user_settings WHERE jellyfin_user_id = ?`,
    jellyfinUserId
  );
  if (rows.length > 0) {
    if (username && rows[0].username !== username) {
      await db.execute(
        `UPDATE seer_user_settings SET updated_at = ${db.sql.now()}, username = ? WHERE jellyfin_user_id = ?`,
        username,
        jellyfinUserId
      );
      rows[0].username = username;
    }
    return rowToUserSettings(rows[0]);
  }
  await db.execute(
    `INSERT INTO seer_user_settings
      (jellyfin_user_id, username, blocked, daily_limit, allow_movies, allow_tv, allow_anime, created_at, updated_at)
     VALUES (?, ?, 0, NULL, 1, 1, 1, ${db.sql.now()}, ${db.sql.now()})`,
    jellyfinUserId,
    username || jellyfinUserId
  );
  const created = await db.query(
    `SELECT * FROM seer_user_settings WHERE jellyfin_user_id = ?`,
    jellyfinUserId
  );
  return rowToUserSettings(created[0]);
}
async function getUserSettings(db, jellyfinUserId) {
  const rows = await db.query(
    `SELECT * FROM seer_user_settings WHERE jellyfin_user_id = ?`,
    jellyfinUserId
  );
  return rows.length > 0 ? rowToUserSettings(rows[0]) : null;
}
async function updateUserSettings(db, jellyfinUserId, patch3) {
  const sets = [];
  const params = [];
  if (patch3.blocked !== void 0) {
    sets.push("blocked = ?");
    params.push(patch3.blocked ? 1 : 0);
  }
  if (patch3.dailyLimit !== void 0) {
    sets.push("daily_limit = ?");
    params.push(patch3.dailyLimit);
  }
  if (patch3.allowMovies !== void 0) {
    sets.push("allow_movies = ?");
    params.push(patch3.allowMovies ? 1 : 0);
  }
  if (patch3.allowTv !== void 0) {
    sets.push("allow_tv = ?");
    params.push(patch3.allowTv ? 1 : 0);
  }
  if (patch3.allowAnime !== void 0) {
    sets.push("allow_anime = ?");
    params.push(patch3.allowAnime ? 1 : 0);
  }
  if (patch3.jellyseerrUserId !== void 0) {
    sets.push("jellyseerr_user_id = ?");
    params.push(patch3.jellyseerrUserId);
  }
  if (patch3.jellyseerrLastSync !== void 0) {
    sets.push("jellyseerr_last_sync = ?");
    params.push(patch3.jellyseerrLastSync);
  }
  if (patch3.username !== void 0) {
    sets.push("username = ?");
    params.push(patch3.username);
  }
  if (sets.length === 0) return;
  params.push(jellyfinUserId);
  await db.execute(
    `UPDATE seer_user_settings SET updated_at = ${db.sql.now()}, ${sets.join(", ")} WHERE jellyfin_user_id = ?`,
    ...params
  );
}
async function countRequestsToday(db, jellyfinUserId) {
  const rows = await db.query(
    `SELECT COUNT(*) as cnt FROM seer_requests
     WHERE jellyfin_user_id = ?
       AND created_at >= ${db.sql.startOfToday()}
       AND status NOT IN ('failed', 'deleted')`,
    jellyfinUserId
  );
  return Number(rows[0].cnt);
}

// server/db.ts
async function createRequest(db, data) {
  const id = uuid();
  await db.execute(
    `INSERT INTO seer_requests
      (id, jellyfin_user_id, username, media_type, tmdb_id, title, poster_path,
       backdrop_path, overview, year, seasons, status, priority, profile_id, is_anime,
       pending_cleanup_id, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'queued', ?, ?, ?, ?, ${db.sql.now()}, ${db.sql.now()})`,
    id,
    data.jellyfinUserId,
    data.username,
    data.mediaType,
    data.tmdbId,
    data.title,
    data.posterPath || null,
    data.backdropPath || null,
    data.overview || null,
    data.year || null,
    data.seasons ? JSON.stringify(data.seasons) : null,
    data.priority || 0,
    data.profileId || null,
    data.isAnime ? 1 : 0,
    data.pendingCleanupId ?? null
  );
  if (data.origin) await recordRequestOrigin(db, id, data.origin);
  const rows = await db.query(
    `SELECT * FROM seer_requests WHERE id = ?`,
    id
  );
  return rowToRequest(rows[0]);
}
async function getRequestById(db, id) {
  const rows = await db.query(
    `SELECT * FROM seer_requests WHERE id = ?`,
    id
  );
  return rows.length > 0 ? rowToRequest(rows[0]) : null;
}
async function updateRequestStatus(db, id, status, extra) {
  const sets = ["status = ?"];
  const params = [status];
  if (extra?.seerrRequestId !== void 0) {
    sets.push("seerr_request_id = ?");
    params.push(extra.seerrRequestId);
  }
  if (extra?.seerrMediaId !== void 0) {
    sets.push("seerr_media_id = ?");
    params.push(extra.seerrMediaId);
  }
  if (extra?.seerrMediaStatus !== void 0) {
    sets.push("seerr_media_status = ?");
    params.push(extra.seerrMediaStatus);
  }
  if (extra?.lastError !== void 0) {
    sets.push("last_error = ?");
    params.push(extra.lastError);
  }
  if (extra?.retryCount !== void 0) {
    sets.push("retry_count = ?");
    params.push(extra.retryCount);
  }
  if (extra?.sentAt !== void 0) {
    sets.push("sent_at = ?");
    params.push(extra.sentAt);
  }
  if (extra?.completedAt !== void 0) {
    sets.push("completed_at = ?");
    params.push(extra.completedAt);
  }
  params.push(id);
  await db.execute(`UPDATE seer_requests SET updated_at = ${db.sql.now()}, ${sets.join(", ")} WHERE id = ?`, ...params);
}
async function deleteRequestById(db, id) {
  await db.execute(`DELETE FROM seer_requests WHERE id = ?`, id);
}
async function findDuplicate(db, jellyfinUserId, tmdbId, mediaType, seasons) {
  const rows = await db.query(
    `SELECT * FROM seer_requests
     WHERE jellyfin_user_id = ? AND tmdb_id = ? AND media_type = ?
       AND status NOT IN ('deleted', 'failed', 'available', 'deleting', 'delete_failed')`,
    jellyfinUserId,
    tmdbId,
    mediaType
  );
  if (rows.length === 0) return null;
  if (mediaType === "movie") return rowToRequest(rows[0]);
  const requestedSeasons = new Set(seasons ?? []);
  if (requestedSeasons.size === 0) return rowToRequest(rows[0]);
  for (const row3 of rows) {
    const existing = rowToRequest(row3);
    const existingSeasons = new Set(existing.seasons ?? []);
    if (existingSeasons.size === 0) return existing;
    for (const s of requestedSeasons) {
      if (existingSeasons.has(s)) return existing;
    }
  }
  return null;
}
async function findExistingTvRequest(db, jellyfinUserId, tmdbId) {
  const rows = await db.query(
    `SELECT * FROM seer_requests
     WHERE jellyfin_user_id = ? AND tmdb_id = ? AND media_type = 'tv'
       AND status NOT IN ('deleted', 'deleting', 'delete_failed', 'available', 'failed')
     ORDER BY created_at DESC, id ASC LIMIT 1`,
    jellyfinUserId,
    tmdbId
  );
  return rows.length > 0 ? rowToRequest(rows[0]) : null;
}
async function addSeasonsToRequest(db, id, seasons) {
  await db.execute(
    `UPDATE seer_requests SET updated_at = ${db.sql.now()}, seasons = ? WHERE id = ?`,
    JSON.stringify(seasons),
    id
  );
}
async function setNotifiedSeasons(db, id, seasons) {
  await db.execute(
    `UPDATE seer_requests SET updated_at = ${db.sql.now()}, notified_seasons = ? WHERE id = ?`,
    JSON.stringify(seasons),
    id
  );
}
async function getNextQueued(db, exclude = []) {
  const skip = exclude.slice(0, 500);
  const rows = await db.query(
    `SELECT * FROM seer_requests
     WHERE status IN ('queued', 'retry_pending')
       AND (pending_cleanup_id IS NULL OR NOT EXISTS (
         SELECT 1 FROM seer_cleanup_queue c WHERE c.id = seer_requests.pending_cleanup_id AND c.status = 'pending'))
       ${skip.length > 0 ? `AND id NOT IN (${skip.map(() => "?").join(", ")})` : ""}
     ORDER BY priority DESC, created_at ASC, id ASC
     LIMIT 1`,
    ...skip
  );
  return rows.length > 0 ? rowToRequest(rows[0]) : null;
}
async function getRequestsToSync(db) {
  const rows = await db.query(
    `SELECT * FROM seer_requests
     WHERE seerr_request_id IS NOT NULL
       AND status NOT IN ('available', 'failed', 'deleted', 'deleting', 'delete_failed')`
  );
  return rows.map(rowToRequest);
}

// server/anime.ts
var overridesCache = null;
async function fetchMediaDetail(seerrUrl2, apiKey, mediaType, tmdbId) {
  try {
    const res = await fetch(`${seerrUrl2}/api/v1/${mediaType}/${tmdbId}`, {
      headers: { "X-Api-Key": apiKey },
      signal: AbortSignal.timeout(1e4)
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
function isAnimeFromKeywords(detail) {
  if (!detail.keywords || !Array.isArray(detail.keywords)) return false;
  return detail.keywords.some((k) => k.name?.toLowerCase().includes("anime"));
}
async function fetchAnimeOverrides(seerrUrl2, apiKey) {
  if (overridesCache && Date.now() < overridesCache.expires) {
    return overridesCache.data;
  }
  try {
    const res = await fetch(`${seerrUrl2}/api/v1/settings/sonarr`, {
      headers: { "X-Api-Key": apiKey },
      signal: AbortSignal.timeout(1e4)
    });
    if (!res.ok) {
      overridesCache = { data: null, expires: Date.now() + 6e5 };
      return null;
    }
    const servers = await res.json();
    const defaultServer = servers.find((s) => s.isDefault);
    if (!defaultServer?.activeAnimeProfileId) {
      overridesCache = { data: null, expires: Date.now() + 6e5 };
      return null;
    }
    const data = {
      profileId: defaultServer.activeAnimeProfileId,
      rootFolder: defaultServer.activeAnimeDirectory,
      tags: defaultServer.animeTags || [],
      languageProfileId: defaultServer.activeAnimeLanguageProfileId
    };
    overridesCache = { data, expires: Date.now() + 6e5 };
    return data;
  } catch {
    overridesCache = { data: null, expires: Date.now() + 6e5 };
    return null;
  }
}

// server/season-availability.ts
var AVAILABLE = 5;
function releasedSuffix(gender, plural) {
  const v = plural ? gender === "f" ? "sont sorties" : "sont sortis" : gender === "f" ? "est sortie" : "est sorti";
  return `${v} sur Tentacle TV`;
}
var DELETED = 7;
function goneSeasons(requested2, mediaSeasons) {
  const deleted = new Set(
    (mediaSeasons ?? []).filter((s) => s.status === DELETED).map((s) => s.seasonNumber)
  );
  return (requested2 ?? []).filter((s) => deleted.has(s)).sort((a, b) => a - b);
}
function evaluateSeasons(requested2, mediaSeasons) {
  const req = requested2 ?? [];
  const availSet = new Set(
    (mediaSeasons ?? []).filter((s) => s.status === AVAILABLE).map((s) => s.seasonNumber)
  );
  const available = req.filter((s) => availSet.has(s)).sort((a, b) => a - b);
  return {
    requested: req,
    available,
    allAvailable: req.length > 0 && available.length === req.length
  };
}
function seasonNotification(request, newly, totalAvailable) {
  const sorted = [...newly].sort((a, b) => a - b);
  const multi = sorted.length > 1;
  const label = multi ? `Saisons ${sorted.join(", ")}` : `Saison ${sorted[0]}`;
  const requestedCount = request.seasons?.length ?? 0;
  const partial = requestedCount > 1 && totalAvailable < requestedCount ? ` (${totalAvailable}/${requestedCount} saisons)` : "";
  return {
    title: request.title,
    message: `${label} ${releasedSuffix("f", multi)}${partial}`
  };
}

// server/seer-availability-notify.ts
async function notifyAvailableSeasons(db, request, mediaSeasons) {
  const ev = evaluateSeasons(request.seasons, mediaSeasons);
  if (ev.available.length === 0) return null;
  const notified = new Set(request.notifiedSeasons ?? []);
  const newly = ev.available.filter((s) => !notified.has(s));
  if (newly.length > 0) {
    const n = seasonNotification(request, newly, ev.available.length);
    await db.core.notification.create({
      data: requestNotificationData(request, { title: n.title, body: n.message }, "available")
    });
    await setNotifiedSeasons(db, request.id, [.../* @__PURE__ */ new Set([...notified, ...ev.available])].sort((a, b) => a - b));
    console.log(`[SeerWorker] "${request.title}" saisons dispo [${newly.join(",")}] \u2192 notif`);
  }
  return ev.allAvailable ? "available" : "partially_available";
}
async function notifyMovieAvailable(db, request) {
  if ((request.notifiedSeasons ?? []).length > 0) return;
  await db.core.notification.create({
    data: requestNotificationData(request, {
      title: request.title,
      body: `\xAB ${request.title} \xBB ${releasedSuffix("m", false)}`
    }, "available")
  });
  await setNotifiedSeasons(db, request.id, [0]);
  console.log(`[SeerWorker] "${request.title}" (film) dispo \u2192 notif`);
}
async function releaseGoneSeasons(db, request, mediaSeasons) {
  const gone = goneSeasons(request.seasons, mediaSeasons);
  if (gone.length === 0) return request;
  const remaining = (request.seasons ?? []).filter((s) => !gone.includes(s));
  if (remaining.length === 0) {
    await updateRequestStatus(db, request.id, "deleted", {
      lastError: "Saisons supprim\xE9es c\xF4t\xE9 Jellyseerr"
    });
    invalidateRequestCaches(request.jellyfinUserId);
    console.log(`[SeerWorker] "${request.title}" : S${gone.join(", S")} supprim\xE9e(s) c\xF4t\xE9 Jellyseerr \u2192 demande close`);
    return null;
  }
  await addSeasonsToRequest(db, request.id, remaining);
  invalidateRequestCaches(request.jellyfinUserId);
  console.log(`[SeerWorker] "${request.title}" : S${gone.join(", S")} supprim\xE9e(s) c\xF4t\xE9 Jellyseerr \u2192 reste S${remaining.join(", S")}`);
  return { ...request, seasons: remaining };
}

// server/arr-service.ts
var sonarrCache = null;
var radarrCache = null;
async function getArrServerConfig(seerrUrl2, apiKey, type) {
  const cache = type === "sonarr" ? sonarrCache : radarrCache;
  if (cache && Date.now() < cache.expires) return cache.data;
  try {
    const res = await fetch(`${seerrUrl2}/api/v1/settings/${type}`, {
      headers: { "X-Api-Key": apiKey },
      signal: AbortSignal.timeout(1e4)
    });
    if (!res.ok) {
      setCacheForType(type, null, FAIL_TTL_MS);
      return null;
    }
    const servers = await res.json();
    const defaultServer = servers.find((s) => s.isDefault);
    if (!defaultServer) {
      setCacheForType(type, null, OK_TTL_MS);
      return null;
    }
    const data = {
      hostname: defaultServer.hostname,
      port: defaultServer.port,
      apiKey: defaultServer.apiKey,
      useSsl: !!defaultServer.useSsl,
      baseUrl: defaultServer.baseUrl || ""
    };
    setCacheForType(type, data, OK_TTL_MS);
    return data;
  } catch {
    setCacheForType(type, null, FAIL_TTL_MS);
    return null;
  }
}
var OK_TTL_MS = 6e5;
var FAIL_TTL_MS = 3e4;
function setCacheForType(type, data, ttlMs) {
  const entry = { data, expires: Date.now() + ttlMs };
  if (type === "sonarr") sonarrCache = entry;
  else radarrCache = entry;
}
function buildArrUrl(server) {
  const protocol = server.useSsl ? "https" : "http";
  const base = server.baseUrl ? `/${server.baseUrl.replace(/^\/|\/$/g, "")}` : "";
  return `${protocol}://${server.hostname}:${server.port}${base}`;
}
async function arrFetch(server, path, init) {
  return fetch(`${buildArrUrl(server)}${path}`, {
    ...init,
    headers: { "X-Api-Key": server.apiKey, ...init?.headers ?? {} },
    signal: AbortSignal.timeout(15e3)
  });
}
function isTargetedSeason(seasonNumber, seasons) {
  if (!seasons || seasons.length === 0) return true;
  return seasons.includes(seasonNumber);
}
async function unmonitorSonarrSeasons(server, seriesId, seasons) {
  try {
    const getRes = await arrFetch(server, `/api/v3/series/${seriesId}`);
    if (getRes.status === 404) return true;
    if (!getRes.ok) return false;
    const series = await getRes.json();
    for (const s of series.seasons ?? []) {
      if (isTargetedSeason(s.seasonNumber, seasons)) s.monitored = false;
    }
    if ((series.seasons ?? []).every((s) => !s.monitored)) series.monitored = false;
    const putRes = await arrFetch(server, `/api/v3/series/${seriesId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(series)
    });
    return putRes.ok || putRes.status === 404;
  } catch (err) {
    console.warn(`[ArrService] unmonitorSonarrSeasons #${seriesId} failed:`, err);
    return false;
  }
}
async function deleteSonarrSeasonFiles(server, seriesId, seasons) {
  try {
    const res = await arrFetch(server, `/api/v3/episodefile?seriesId=${seriesId}`);
    if (res.status === 404) return true;
    if (!res.ok) return false;
    const files = await res.json();
    const targets = files.filter((f) => isTargetedSeason(f.seasonNumber, seasons));
    if (targets.length === 0) return true;
    const bulk = await arrFetch(server, `/api/v3/episodefile/bulk`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ episodeFileIds: targets.map((f) => f.id) })
    });
    if (bulk.ok) return true;
    let ok = true;
    for (const f of targets) {
      const del = await arrFetch(server, `/api/v3/episodefile/${f.id}`, { method: "DELETE" });
      if (!del.ok && del.status !== 404) ok = false;
    }
    return ok;
  } catch (err) {
    console.warn(`[ArrService] deleteSonarrSeasonFiles #${seriesId} failed:`, err);
    return false;
  }
}
async function cancelSonarrQueue(server, seriesId, seasons) {
  try {
    const res = await arrFetch(server, `/api/v3/queue?pageSize=1000&includeSeries=false`);
    if (!res.ok) return;
    const data = await res.json();
    const records = data.records ?? [];
    for (const r of records) {
      if (r.seriesId !== seriesId) continue;
      if (r.seasonNumber !== void 0 && !isTargetedSeason(r.seasonNumber, seasons)) continue;
      await arrFetch(server, `/api/v3/queue/${r.id}?removeFromClient=true&blocklist=false`, {
        method: "DELETE"
      }).catch(() => {
      });
    }
  } catch (err) {
    console.warn(`[ArrService] cancelSonarrQueue #${seriesId} failed:`, err);
  }
}
async function cancelRadarrQueue(server, movieId) {
  try {
    const res = await arrFetch(server, `/api/v3/queue?pageSize=1000&includeMovie=false`);
    if (!res.ok) return;
    const data = await res.json();
    for (const r of data.records ?? []) {
      if (r.movieId !== movieId) continue;
      await arrFetch(server, `/api/v3/queue/${r.id}?removeFromClient=true&blocklist=false`, {
        method: "DELETE"
      }).catch(() => {
      });
    }
  } catch (err) {
    console.warn(`[ArrService] cancelRadarrQueue #${movieId} failed:`, err);
  }
}
async function triggerSeerrJob(seerrUrl2, apiKey, jobId) {
  try {
    await fetch(`${seerrUrl2}/api/v1/settings/jobs/${jobId}/run`, {
      method: "POST",
      headers: { "X-Api-Key": apiKey },
      signal: AbortSignal.timeout(1e4)
    });
  } catch (err) {
    console.warn(`[ArrService] triggerSeerrJob ${jobId} failed:`, err);
  }
}
async function blocklistAndResearch(server, recordId) {
  try {
    const res = await arrFetch(server, `/api/v3/queue/${recordId}?removeFromClient=true&blocklist=true&skipRedownload=false`, {
      method: "DELETE"
    });
    return res.ok || res.status === 404;
  } catch (err) {
    console.warn(`[ArrService] blocklistAndResearch #${recordId} failed:`, err);
    return false;
  }
}

// server/arrival/arrival-state.ts
var ITEM_ORDER = ["blocked", "pending", "downloading", "importing", "imported"];
var TITLE_ORDER = ["blocked", "pending", "importing", "downloading"];
function arrivalItemKey(seasonNumber, episodeNumber) {
  if (seasonNumber != null && episodeNumber != null) return `S${seasonNumber}E${episodeNumber}`;
  if (seasonNumber != null) return `S${seasonNumber}`;
  return "whole";
}
function rank(order, state2) {
  return order.indexOf(state2);
}
function moreAdvanced(a, b) {
  return rank(ITEM_ORDER, a) > rank(ITEM_ORDER, b);
}
function bestCopy(copies) {
  let best = null;
  for (const copy of copies) {
    if (!best || moreAdvanced(copy.state, best.state)) best = copy;
  }
  return best;
}
function bestCopies(entries) {
  const byItem = /* @__PURE__ */ new Map();
  for (const entry of entries) {
    const list = byItem.get(entry.item) ?? [];
    list.push(entry);
    byItem.set(entry.item, list);
  }
  return [...byItem.values()].map((copies) => bestCopy(copies));
}
function titleArrival(entries) {
  const items = bestCopies(entries);
  if (items.length === 0) return null;
  const remaining = items.filter((i) => i.state !== "imported");
  if (remaining.length === 0) return { state: "importing", blockedItems: 0 };
  let state2 = "blocked";
  let blockedItems = 0;
  for (const item of remaining) {
    const s = item.state;
    if (s === "blocked") blockedItems++;
    if (rank(TITLE_ORDER, s) > rank(TITLE_ORDER, state2)) state2 = s;
  }
  return { state: state2, blockedItems };
}
function entryState(signals) {
  if (signals.stalled) return "blocked";
  if (signals.imported) return "imported";
  if (signals.validating) return "importing";
  if (signals.waiting) return "pending";
  return "downloading";
}

// server/arrival/blocked-causes.ts
var MIN = 6e4;
var IMPORT = 2 * MIN;
var TRANSFER = 10 * MIN;
var CAUSES = {
  sample: { phase: "import", resolution: "admin", confirmMs: IMPORT },
  notUpgrade: { phase: "import", resolution: "admin", confirmMs: IMPORT },
  alreadyHere: { phase: "import", resolution: "admin", confirmMs: IMPORT },
  unrecognized: { phase: "import", resolution: "admin", confirmMs: IMPORT },
  missingEpisodes: { phase: "import", resolution: "admin", confirmMs: IMPORT },
  notVideo: { phase: "import", resolution: "admin", confirmMs: IMPORT },
  qualityRejected: { phase: "import", resolution: "admin", confirmMs: IMPORT },
  diskSpace: { phase: "import", resolution: "admin", confirmMs: IMPORT },
  fileAccess: { phase: "import", resolution: "admin", confirmMs: IMPORT },
  // Fichier verrouillé ou encore décompressé : Sonarr réessaie à la lecture suivante.
  busyFile: { phase: "import", resolution: "self", confirmMs: TRANSFER },
  // Sonarr attend jusqu'à 24 h le titre d'un épisode tout juste diffusé, puis range seul.
  awaitingTitle: { phase: "import", resolution: "self", confirmMs: TRANSFER },
  importRefused: { phase: "import", resolution: "unsure", confirmMs: IMPORT },
  // Plus personne ne partage le fichier : Vigie écarte la source et relance la
  // recherche s'il ne repart pas (arrival/stalled-research.ts).
  noSource: { phase: "transfer", resolution: "research", confirmMs: 20 * MIN },
  // Échec du transfert : la source est écartée, Sonarr ou Radarr en cherchent une autre.
  transferFailed: { phase: "transfer", resolution: "research", confirmMs: TRANSFER },
  clientUnreachable: { phase: "transfer", resolution: "unsure", confirmMs: 15 * MIN },
  paused: { phase: "transfer", resolution: "admin", confirmMs: TRANSFER },
  // Sonarr et Radarr relisent les nouvelles sorties de leurs indexeurs en continu.
  notFound: { phase: "search", resolution: "research", confirmMs: TRANSFER },
  unknown: { phase: "transfer", resolution: "unsure", confirmMs: TRANSFER }
};
var PATTERNS = [
  ["diskSpace", /free space|disk space|disk is full|disk full|no space left|not enough space/],
  ["fileAccess", /access to the path|access is denied|permission|read-only|not accessible|does not exist|doesn't exist|could not find (the )?path/],
  ["sample", /\bsample\b/],
  ["notUpgrade", /not an upgrade|not a custom format upgrade/],
  ["alreadyHere", /already imported|already exists|destination already/],
  ["awaitingTitle", /tba title|does not have a title|recently aired/],
  ["missingEpisodes", /missing from the release|expected in this release|were not imported/],
  ["notVideo", /no files found are eligible|no video files|unsupported extension|no audio tracks|executable|dangerous file|archive file|not a valid video/],
  ["unrecognized", /unable to parse|unknown (series|movie)|unable to identify|matched to (series|movie) by id|title mismatch|manual import|automatic import is not possible|invalid season or episode|unexpected considering/],
  ["qualityRejected", /quality|custom format|language|not wanted|cutoff/],
  ["noSource", /stalled|no connections|no peers|no seeds|seeders|downloading metadata/],
  ["clientUnreachable", /unable to (connect|communicate)|client (is )?unavailable|unavailable/],
  ["transferFailed", /fail|abort|cannot be completed|missing articles|repair/],
  ["busyFile", /locked|in use|being used|unpack|extract/]
];
var IMPORT_STATES = /* @__PURE__ */ new Set(["importBlocked", "importFailed"]);
var FAILED_STATES = /* @__PURE__ */ new Set(["failed", "failedPending"]);
function classifyBlocked(signals) {
  if (signals.status === "paused") return "paused";
  const text3 = signals.messages.join("\n").toLowerCase();
  if (text3) {
    for (const [cause, pattern] of PATTERNS) if (pattern.test(text3)) return cause;
  }
  if (signals.status === "downloadClientUnavailable") return "clientUnreachable";
  if (IMPORT_STATES.has(signals.trackedDownloadState ?? "") || signals.status === "completed") return "importRefused";
  if (FAILED_STATES.has(signals.trackedDownloadState ?? "") || signals.status === "failed") return "transferFailed";
  return "unknown";
}
function leadingCause(causes) {
  return causes.find((c) => CAUSES[c].resolution === "admin") ?? causes[0] ?? null;
}

// server/download-progress.ts
var STALLED_STATUSES = /* @__PURE__ */ new Set(["warning", "failed", "paused", "downloadClientUnavailable"]);
function isStalledStatus(status) {
  return typeof status === "string" && STALLED_STATUSES.has(status);
}
function parseTimeSpan(raw) {
  if (!raw || typeof raw !== "string") return null;
  let rest = raw.trim();
  let days = 0;
  const dot = rest.indexOf(".");
  if (dot > 0 && dot < rest.indexOf(":")) {
    days = Number(rest.slice(0, dot));
    rest = rest.slice(dot + 1);
    if (!Number.isFinite(days)) return null;
  }
  const parts = rest.split(":");
  if (parts.length < 2 || parts.length > 3) return null;
  const nums = parts.map((p) => Number(p));
  if (nums.some((n) => !Number.isFinite(n) || n < 0)) return null;
  const [h, m, s] = parts.length === 3 ? nums : [0, nums[0], nums[1]];
  const total = days * 86400 + h * 3600 + m * 60 + s;
  return total >= 0 ? Math.round(total) : null;
}
function etaFrom(item) {
  const fromSpan = parseTimeSpan(item.timeLeft);
  const at = item.estimatedCompletionTime ?? null;
  if (fromSpan != null) return { seconds: fromSpan, at };
  if (at) {
    const ms2 = new Date(at).getTime() - Date.now();
    if (Number.isFinite(ms2) && ms2 > 0) return { seconds: Math.round(ms2 / 1e3), at };
  }
  return { seconds: null, at };
}
function isValidating(size, sizeLeft, status) {
  if (status === "completed" || status === "importPending" || status === "importing") return true;
  return sizeLeft === 0 && size != null && size > 0;
}
function toDownloadProgress(item) {
  if (!item || typeof item !== "object") return null;
  const size = Number.isFinite(item.size) && item.size > 0 ? item.size : null;
  const sizeLeft = Number.isFinite(item.sizeLeft) ? Math.max(0, item.sizeLeft) : null;
  let percent = null;
  if (size != null && sizeLeft != null) {
    percent = Math.min(100, Math.max(0, (size - sizeLeft) / size * 100));
  }
  const eta = etaFrom(item);
  const status = typeof item.status === "string" ? item.status : "downloading";
  return {
    percent,
    size,
    sizeLeft,
    etaSeconds: eta.seconds,
    estimatedCompletionAt: eta.at,
    status,
    validating: isValidating(size, sizeLeft, status),
    stalled: isStalledStatus(status),
    ...isStalledStatus(status) ? { blockedCause: classifyBlocked({ status, messages: [] }) } : {},
    title: item.title ?? item.episode?.title ?? null,
    seasonNumber: item.episode?.seasonNumber ?? null,
    episodeNumber: item.episode?.episodeNumber ?? null
  };
}
var MAX_DETAIL_ITEMS = 24;
function relayedState(p) {
  return entryState({ stalled: !!p.stalled, validating: p.validating, waiting: p.status === "queued" || p.status === "delay" });
}
function aggregateDownloads(items, isBlocked) {
  if (!Array.isArray(items) || items.length === 0) return { summary: null, items: [] };
  const parsed = [];
  for (const raw of items) {
    const p = toDownloadProgress(raw);
    if (!p) continue;
    if (!p.stalled && raw.downloadId && isBlocked?.(raw.downloadId)) {
      p.stalled = true;
      p.validating = false;
      p.blockedCause = "importRefused";
    }
    parsed.push(p);
  }
  const tagged = parsed.map((p) => ({ item: arrivalItemKey(p.seasonNumber, p.episodeNumber), state: relayedState(p), p }));
  const arrival = titleArrival(tagged);
  if (!arrival) return { summary: null, items: [] };
  const chosen = bestCopies(tagged).map((t) => t.p);
  let totalSize = 0;
  let totalLeft = 0;
  let sized = 0;
  let maxEta = null;
  let latestAt = null;
  for (const p of chosen) {
    if (p.size != null && p.sizeLeft != null) {
      totalSize += p.size;
      totalLeft += p.sizeLeft;
      sized++;
    }
    if (p.etaSeconds != null && (maxEta === null || p.etaSeconds > maxEta)) maxEta = p.etaSeconds;
    if (p.estimatedCompletionAt && (!latestAt || p.estimatedCompletionAt > latestAt)) {
      latestAt = p.estimatedCompletionAt;
    }
  }
  const active = chosen.find((p) => p.status === "downloading") ?? chosen[0];
  const percent = sized > 0 && totalSize > 0 ? Math.min(100, Math.max(0, (totalSize - totalLeft) / totalSize * 100)) : null;
  const summary = {
    percent,
    size: sized > 0 ? totalSize : null,
    sizeLeft: sized > 0 ? totalLeft : null,
    etaSeconds: maxEta,
    estimatedCompletionAt: latestAt,
    status: arrival.state === "downloading" ? "downloading" : active.status,
    validating: arrival.state === "importing",
    stalled: arrival.state === "blocked",
    stalledCount: arrival.blockedItems,
    ...arrival.state === "blocked" ? { blockedCause: leadingCause(chosen.map((p) => p.blockedCause ?? "unknown")) ?? "unknown" } : {},
    title: chosen.length === 1 ? active.title : null,
    seasonNumber: chosen.length === 1 ? active.seasonNumber : null,
    episodeNumber: chosen.length === 1 ? active.episodeNumber : null
  };
  const detail = chosen.slice().sort((a, b) => (b.percent ?? -1) - (a.percent ?? -1)).slice(0, MAX_DETAIL_ITEMS);
  return { summary, items: detail, state: arrival.state };
}

// server/sonarr-schedule.ts
var SERIES_TTL_MS = 30 * 6e4;
var SERIES_STALE_MS = 6 * 36e5;
var CALENDAR_TTL_MS = 30 * 6e4;
var CALENDAR_STALE_MS = 6 * 36e5;
var EPISODES_TTL_MS = 36e5;
var EPISODES_STALE_MS = 12 * 36e5;
function airTimeKey(season, episode) {
  return `S${season}E${episode}`;
}
async function sonarr(cfg) {
  return getArrServerConfig(cfg.seerrUrl, cfg.seerrApiKey, "sonarr");
}
async function arrGet(server, path) {
  try {
    const res = await fetch(`${buildArrUrl(server)}${path}`, {
      headers: { "X-Api-Key": server.apiKey },
      signal: AbortSignal.timeout(15e3)
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
var SERIES_INDEX_KEY = "seer:sonarr:series";
var INDEX_RETRY_MS = 6e4;
var indexRereadAt = 0;
async function readSeriesIndex(cfg) {
  const server = await sonarr(cfg);
  if (!server) return /* @__PURE__ */ new Map();
  const rows = await arrGet(server, "/api/v3/series");
  if (rows === null) throw new Error("Sonarr injoignable (index des s\xE9ries)");
  const index = /* @__PURE__ */ new Map();
  for (const s of rows) {
    if (s.tmdbId && s.id) index.set(s.tmdbId, s.id);
  }
  return index;
}
async function sonarrSeriesIndex(cfg) {
  return cached(SERIES_INDEX_KEY, SERIES_TTL_MS, () => readSeriesIndex(cfg), { staleMs: SERIES_STALE_MS });
}
async function sonarrSeriesId(cfg, tmdbId) {
  const known = (await sonarrSeriesIndex(cfg)).get(tmdbId);
  if (known || Date.now() - indexRereadAt < INDEX_RETRY_MS) return known ?? null;
  indexRereadAt = Date.now();
  const fresh = await readSeriesIndex(cfg).catch(() => null);
  if (!fresh) return null;
  put(SERIES_INDEX_KEY, fresh, SERIES_TTL_MS, SERIES_STALE_MS);
  return fresh.get(tmdbId) ?? null;
}
async function sonarrCalendarRaw(cfg, from, to) {
  return cached(
    `seer:sonarr:calraw:${from}:${to}`,
    CALENDAR_TTL_MS,
    async () => {
      const server = await sonarr(cfg);
      if (!server) return [];
      const rows = await arrGet(
        server,
        `/api/v3/calendar?start=${from}&end=${to}&includeSeries=false`
      );
      if (rows === null) throw new Error("Sonarr injoignable (calendrier)");
      return rows;
    },
    { staleMs: CALENDAR_STALE_MS }
  );
}
async function sonarrWindowAirTimes(cfg, from, to) {
  const rows = await sonarrCalendarRaw(cfg, from, to);
  const times = /* @__PURE__ */ new Map();
  for (const e of rows) {
    if (!e.airDateUtc || e.seriesId == null || e.seasonNumber == null || e.episodeNumber == null) continue;
    times.set(`${e.seriesId}:${airTimeKey(e.seasonNumber, e.episodeNumber)}`, e.airDateUtc);
  }
  return times;
}
async function sonarrWindowEpisodes(cfg, from, to) {
  const [rows, index] = await Promise.all([
    sonarrCalendarRaw(cfg, from, to),
    sonarrSeriesIndex(cfg)
  ]);
  if (rows.length === 0 || index.size === 0) return [];
  const tmdbBySeriesId = /* @__PURE__ */ new Map();
  for (const [tmdbId, seriesId] of index) tmdbBySeriesId.set(seriesId, tmdbId);
  const out = [];
  for (const e of rows) {
    if (!e.airDateUtc || e.seriesId == null || e.seasonNumber == null || e.episodeNumber == null) continue;
    const tmdbId = tmdbBySeriesId.get(e.seriesId);
    if (!tmdbId) continue;
    out.push({
      tmdbId,
      seasonNumber: e.seasonNumber,
      episodeNumber: e.episodeNumber,
      airDateUtc: e.airDateUtc,
      airDate: e.airDate && /^\d{4}-\d{2}-\d{2}$/.test(e.airDate) ? e.airDate : null
    });
  }
  return out;
}
async function attachAirTimes(cfg, res) {
  const episodes = res.items.filter((i) => i.kind === "episode");
  if (episodes.length === 0) return res;
  try {
    const [index, times] = await Promise.all([
      sonarrSeriesIndex(cfg),
      // Fenêtre élargie d'un jour : un épisode peut basculer d'une journée à
      // l'autre une fois ramené à l'heure locale, dans un sens comme dans l'autre.
      sonarrWindowAirTimes(cfg, shiftDay(res.from, -1), shiftDay(res.to, 1))
    ]);
    if (index.size === 0 || times.size === 0) return res;
    for (const item of episodes) {
      const seriesId = index.get(item.tmdbId);
      if (!seriesId || item.seasonNumber == null || item.episodeNumber == null) continue;
      const at = times.get(`${seriesId}:${airTimeKey(item.seasonNumber, item.episodeNumber)}`);
      if (at) item.airDateUtc = at;
    }
  } catch {
  }
  return res;
}
function shiftDay(day, delta) {
  const [y, m, d] = day.split("-").map(Number);
  const date = new Date(y, m - 1, d + delta);
  const pad2 = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}
async function sonarrSeriesAirTimes(cfg, tmdbId) {
  return cached(
    `seer:sonarr:eps:${tmdbId}`,
    EPISODES_TTL_MS,
    async () => {
      const [server, index] = await Promise.all([sonarr(cfg), sonarrSeriesIndex(cfg)]);
      const seriesId = index.get(tmdbId);
      if (!server || !seriesId) return /* @__PURE__ */ new Map();
      const rows = await arrGet(server, `/api/v3/episode?seriesId=${seriesId}`);
      if (rows === null) throw new Error("Sonarr injoignable (\xE9pisodes)");
      const times = /* @__PURE__ */ new Map();
      for (const e of rows) {
        if (!e.airDateUtc || e.seasonNumber == null || e.episodeNumber == null) continue;
        times.set(airTimeKey(e.seasonNumber, e.episodeNumber), e.airDateUtc);
      }
      return times;
    },
    { staleMs: EPISODES_STALE_MS }
  );
}

// server/sonarr-episodes.ts
var FACTS_TTL_MS = 6e4;
var SERIES_FACTS_TTL_MS = 45e3;
var FACTS_STALE_MS = 10 * 6e4;
var seriesFactsKey = (tmdbId) => `seer:sonarr:facts:series:${tmdbId}`;
function episodeKey(tmdbId, season, episode) {
  return `${tmdbId}:${airTimeKey(season, episode)}`;
}
function factOf(row3) {
  const fact = { hasFile: row3.hasFile === true, monitored: row3.monitored === true };
  if (row3.airDate && /^\d{4}-\d{2}-\d{2}$/.test(row3.airDate)) fact.airDate = row3.airDate;
  return fact;
}
async function sonarrWindowFacts(cfg, from, to) {
  return cached(
    `seer:sonarr:facts:${from}:${to}`,
    FACTS_TTL_MS,
    async () => {
      const facts = { byEpisode: /* @__PURE__ */ new Map(), byDay: /* @__PURE__ */ new Map() };
      const [server, index] = await Promise.all([sonarr(cfg), sonarrSeriesIndex(cfg)]);
      if (!server || index.size === 0) return facts;
      const rows = await arrGet(
        server,
        `/api/v3/calendar?start=${from}&end=${to}&unmonitored=true&includeSeries=false`
      );
      if (rows === null) throw new Error("Sonarr injoignable (\xE9tat des \xE9pisodes)");
      const tmdbBySeries = /* @__PURE__ */ new Map();
      for (const [tmdbId, seriesId] of index) tmdbBySeries.set(seriesId, tmdbId);
      for (const row3 of rows) {
        const tmdbId = row3.seriesId != null ? tmdbBySeries.get(row3.seriesId) : void 0;
        if (!tmdbId || row3.seasonNumber == null || row3.episodeNumber == null) continue;
        const fact = factOf(row3);
        facts.byEpisode.set(episodeKey(tmdbId, row3.seasonNumber, row3.episodeNumber), fact);
        if (row3.airDate) {
          const day = `${tmdbId}:${row3.airDate}`;
          facts.byDay.set(day, [...facts.byDay.get(day) ?? [], fact]);
        }
      }
      return facts;
    },
    { staleMs: FACTS_STALE_MS }
  );
}
async function sonarrSeriesFacts(cfg, tmdbId) {
  return cached(
    seriesFactsKey(tmdbId),
    SERIES_FACTS_TTL_MS,
    async () => {
      const [server, seriesId] = await Promise.all([sonarr(cfg), sonarrSeriesId(cfg, tmdbId)]);
      if (!server || !seriesId) return /* @__PURE__ */ new Map();
      const rows = await arrGet(server, `/api/v3/episode?seriesId=${seriesId}`);
      if (rows === null) throw new Error("Sonarr injoignable (\xE9pisodes de la s\xE9rie)");
      const facts = /* @__PURE__ */ new Map();
      for (const row3 of rows) {
        if (row3.seasonNumber == null || row3.episodeNumber == null) continue;
        facts.set(airTimeKey(row3.seasonNumber, row3.episodeNumber), factOf(row3));
      }
      return facts;
    },
    { staleMs: FACTS_STALE_MS }
  );
}

// server/radarr-movies.ts
var MOVIE_TTL_MS = 3e4;
var movieFactsKey = (tmdbId) => `seer:radarr:movie:${tmdbId}`;
async function radarrHasFile(cfg, tmdbId) {
  const server = await getArrServerConfig(cfg.seerrUrl, cfg.seerrApiKey, "radarr");
  if (!server) return null;
  return cached(movieFactsKey(tmdbId), MOVIE_TTL_MS, async () => {
    const movies = await arrGet(server, `/api/v3/movie?tmdbId=${tmdbId}`);
    if (movies === null) throw new Error("Radarr injoignable (fichier d'un film)");
    return movies.some((m) => m.hasFile === true);
  }).catch(() => null);
}

// server/arr-queue.ts
var MAX_ITEMS = 60;
var QUEUE_TTL_MS = 8e3;
var PAGE_SIZE = 250;
async function fetchQueue(server, path) {
  try {
    const res = await fetch(`${buildArrUrl(server)}${path}`, {
      headers: { "X-Api-Key": server.apiKey },
      signal: AbortSignal.timeout(15e3)
    });
    if (!res.ok) return null;
    const data = await res.json();
    return { records: data.records ?? [], total: data.totalRecords ?? 0 };
  } catch {
    return null;
  }
}
function isValidating2(r) {
  const state2 = r.trackedDownloadState ?? "";
  if (state2 === "importPending" || state2 === "importing") return true;
  if (r.status === "completed") return true;
  return r.sizeleft === 0 && typeof r.size === "number" && r.size > 0;
}
var BLOCKED_STATES = /* @__PURE__ */ new Set(["importBlocked", "importFailed", "failedPending", "failed"]);
function isStalledRecord(r) {
  return isStalledStatus(r.status) || BLOCKED_STATES.has(r.trackedDownloadState ?? "") || r.trackedDownloadStatus === "error";
}
function firstMessage(r) {
  if (r.errorMessage) return r.errorMessage;
  for (const m of r.statusMessages ?? []) {
    const text3 = m.messages?.[0] ?? m.title;
    if (text3) return text3;
  }
  return null;
}
function messagesOf(r) {
  const out = [];
  if (r.errorMessage) out.push(r.errorMessage);
  for (const m of r.statusMessages ?? []) out.push(...(m.messages ?? []).filter((t) => typeof t === "string"));
  return out;
}
function toEntry(r, source2) {
  if (r.id == null) return null;
  const size = typeof r.size === "number" && r.size > 0 ? r.size : null;
  const left = typeof r.sizeleft === "number" ? Math.max(0, r.sizeleft) : null;
  const percent = size != null && left != null ? Math.min(100, Math.max(0, (size - left) / size * 100)) : null;
  const media = source2 === "sonarr" ? r.series : r.movie;
  const stalled = isStalledRecord(r);
  return {
    id: `${source2}-${r.id}`,
    source: source2,
    mediaType: source2 === "sonarr" ? "tv" : "movie",
    title: media?.title ?? r.title ?? "",
    seasonNumber: r.seasonNumber ?? null,
    episodeNumber: r.episode?.episodeNumber ?? null,
    episodeTitle: r.episode?.title ?? null,
    tmdbId: media?.tmdbId ?? null,
    percent,
    size,
    sizeLeft: size != null ? left : null,
    etaSeconds: parseTimeSpan(r.timeleft),
    validating: isValidating2(r) && !stalled,
    paused: r.status === "paused" || r.status === "delay",
    waiting: r.status === "queued" || r.status === "delay",
    stalled,
    cause: stalled ? classifyBlocked({ status: r.status, trackedDownloadState: r.trackedDownloadState, messages: messagesOf(r) }) : null,
    warning: stalled || r.status === "warning" || r.status === "failed" ? firstMessage(r) : null,
    downloadId: typeof r.downloadId === "string" && r.downloadId !== "" ? r.downloadId : null
  };
}
var lastInQueue = /* @__PURE__ */ new Set();
function forgetFilesOfLeavers(items, unreachable) {
  const now = new Set(items.filter((e) => e.tmdbId != null).map((e) => `${e.source}:${e.tmdbId}`));
  for (const key of lastInQueue) {
    const [source2, id] = key.split(":");
    if (now.has(key) || unreachable.includes(source2)) continue;
    invalidate(source2 === "radarr" ? movieFactsKey(Number(id)) : seriesFactsKey(Number(id)));
  }
  const kept = [...lastInQueue].filter((key) => unreachable.includes(key.split(":")[0]));
  lastInQueue = /* @__PURE__ */ new Set([...now, ...kept]);
}
async function readQueues(cfg) {
  const [sonarr2, radarr] = await Promise.all([
    getArrServerConfig(cfg.seerrUrl, cfg.seerrApiKey, "sonarr"),
    getArrServerConfig(cfg.seerrUrl, cfg.seerrApiKey, "radarr")
  ]);
  const [sq, rq] = await Promise.all([
    sonarr2 ? fetchQueue(sonarr2, `/api/v3/queue?pageSize=${PAGE_SIZE}&includeSeries=true&includeEpisode=true`) : Promise.resolve(null),
    radarr ? fetchQueue(radarr, `/api/v3/queue?pageSize=${PAGE_SIZE}&includeMovie=true`) : Promise.resolve(null)
  ]);
  const unreachable = [];
  if (!sq) unreachable.push("sonarr");
  if (!rq) unreachable.push("radarr");
  const items = [
    ...(sq?.records ?? []).map((r) => toEntry(r, "sonarr")),
    ...(rq?.records ?? []).map((r) => toEntry(r, "radarr"))
  ].filter((e) => e !== null);
  items.sort((a, b) => (b.percent ?? -1) - (a.percent ?? -1) || a.title.localeCompare(b.title));
  forgetFilesOfLeavers(items, unreachable);
  return {
    updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
    items,
    total: (sq?.total ?? 0) + (rq?.total ?? 0),
    unreachable
  };
}
function queueSnapshot(cfg) {
  return cached("seer:arr:queue:all", QUEUE_TTL_MS, () => readQueues(cfg));
}
async function fetchServerQueue(cfg) {
  const snapshot = await queueSnapshot(cfg);
  return { ...snapshot, items: snapshot.items.slice(0, MAX_ITEMS) };
}

// server/arrival/stalled-research.ts
var STALLED_RESEARCH_MS = 6 * 60 * 6e4;
function stepStalled(prev, entry, now) {
  if (!entry.stalled || entry.cause !== "noSource") return { track: null, due: false };
  if (!prev) return { track: { since: now, sizeLeft: entry.sizeLeft }, due: false };
  if (prev.sizeLeft != null && entry.sizeLeft != null && entry.sizeLeft < prev.sizeLeft) {
    return { track: { since: now, sizeLeft: entry.sizeLeft }, due: false };
  }
  return { track: prev, due: now - prev.since >= STALLED_RESEARCH_MS };
}
function queueRecordId(entry) {
  const n = Number(/^(?:sonarr|radarr)-(\d+)$/.exec(entry.id)?.[1]);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}
var tracks = /* @__PURE__ */ new Map();
var relaunched = /* @__PURE__ */ new Set();
async function researchStalledEntries(entries, now, research2) {
  const out = [];
  for (const entry of entries) {
    const step = stepStalled(tracks.get(entry.id) ?? null, entry, now);
    if (step.track) tracks.set(entry.id, step.track);
    else tracks.delete(entry.id);
    const download = entry.downloadId ?? entry.id;
    const recordId = queueRecordId(entry);
    if (!step.due || recordId === null || relaunched.has(download)) continue;
    relaunched.add(download);
    if (await research2(entry, recordId).catch(() => false)) out.push(entry);
    else relaunched.delete(download);
  }
  return out;
}
function pruneStalledResearch(alive, aliveDownloads) {
  for (const id of tracks.keys()) if (!alive.has(id)) tracks.delete(id);
  for (const key of relaunched) if (!alive.has(key) && !aliveDownloads.has(key)) relaunched.delete(key);
}

// server/concurrency.ts
var DEFAULT_CONCURRENCY = 6;
async function mapLimit(items, limit, fn) {
  const out = new Array(items.length).fill(null);
  if (items.length === 0) return out;
  const workers = Math.max(1, Math.min(limit, items.length));
  let cursor = 0;
  await Promise.all(
    Array.from({ length: workers }, async () => {
      for (; ; ) {
        const i = cursor++;
        if (i >= items.length) return;
        try {
          out[i] = await fn(items[i], i);
        } catch {
          out[i] = null;
        }
      }
    })
  );
  return out;
}
async function mapLimitStrict(items, limit, fn) {
  const out = new Array(items.length);
  if (items.length === 0) return out;
  const workers = Math.max(1, Math.min(limit, items.length));
  let cursor = 0;
  await Promise.all(
    Array.from({ length: workers }, async () => {
      for (; ; ) {
        const i = cursor++;
        if (i >= items.length) return;
        out[i] = await fn(items[i], i);
      }
    })
  );
  return out;
}
function chunk(items, size) {
  if (size <= 0) return [items.slice()];
  const out = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

// server/live/library-keys.ts
var MOVIE = /^m:t:([1-9]\d{0,9})$/;
var SEASON = /^e:t:([1-9]\d{0,9}):(\d{1,4})(?::(\d{1,5})?)?$/;
function parseContentKey(key) {
  if (typeof key !== "string") return null;
  const m = MOVIE.exec(key);
  if (m) return { kind: "movie", tmdbId: Number(m[1]) };
  const s = SEASON.exec(key);
  if (s) return { kind: "season", tmdbId: Number(s[1]), season: Number(s[2]) };
  return null;
}
function emptySnapshot() {
  return { moviesPresent: /* @__PURE__ */ new Set(), moviesDeparted: /* @__PURE__ */ new Map(), series: /* @__PURE__ */ new Map() };
}
function tally(into, id, row3) {
  const t = into.get(id) ?? { present: false, at: null };
  t.present ||= row3.present;
  if (row3.departedAt !== null) t.at = Math.max(t.at ?? 0, row3.departedAt);
  into.set(id, t);
}
function buildSnapshot(rows) {
  const movies = /* @__PURE__ */ new Map();
  const seasons = /* @__PURE__ */ new Map();
  for (const row3 of rows) {
    const parsed = parseContentKey(row3.key);
    if (!parsed) continue;
    if (parsed.kind === "movie") tally(movies, String(parsed.tmdbId), row3);
    else tally(seasons, `${parsed.tmdbId}:${parsed.season}`, row3);
  }
  const snap = emptySnapshot();
  for (const [id, t] of movies) {
    if (t.present) snap.moviesPresent.add(Number(id));
    else if (t.at !== null) snap.moviesDeparted.set(Number(id), t.at);
  }
  for (const [id, t] of seasons) {
    const [tmdbId, season] = id.split(":").map(Number);
    let facts = snap.series.get(tmdbId);
    if (!facts) {
      facts = { present: /* @__PURE__ */ new Set(), departed: /* @__PURE__ */ new Map() };
      snap.series.set(tmdbId, facts);
    }
    if (t.present) facts.present.add(season);
    else if (t.at !== null) facts.departed.set(season, t.at);
  }
  return snap;
}
var NONE = /* @__PURE__ */ new Set();
function libraryStateOf(snap, mediaType, tmdbId) {
  if (mediaType === "movie") {
    if (snap.moviesPresent.has(tmdbId)) return { state: "present", goneSeasons: NONE, presentSeasons: NONE };
    const since = snap.moviesDeparted.get(tmdbId);
    return since === void 0 ? { state: "unknown" } : { state: "gone", since, goneSeasons: NONE };
  }
  const facts = snap.series.get(tmdbId);
  if (!facts) return { state: "unknown" };
  const gone = new Set(facts.departed.keys());
  if (facts.present.size > 0) return { state: "present", goneSeasons: gone, presentSeasons: facts.present };
  if (facts.departed.size === 0) return { state: "unknown" };
  return { state: "gone", since: Math.max(...facts.departed.values()), goneSeasons: gone };
}
function departuresOf(snap) {
  const out = [];
  for (const [tmdbId, at] of snap.moviesDeparted) out.push({ mediaType: "movie", tmdbId, at, seasons: [], whole: true });
  for (const [tmdbId, facts] of snap.series) {
    if (facts.departed.size === 0) continue;
    out.push({
      mediaType: "tv",
      tmdbId,
      at: Math.max(...facts.departed.values()),
      seasons: [...facts.departed.keys()].sort((a, b) => a - b),
      seasonAt: facts.departed,
      whole: facts.present.size === 0
    });
  }
  return out;
}
function snapshotDigest(snap) {
  const parts = [[...snap.moviesPresent].sort((a, b) => a - b).join(",")];
  for (const [id, at] of [...snap.moviesDeparted].sort((a, b) => a[0] - b[0])) parts.push(`d${id}@${at}`);
  for (const [id, facts] of [...snap.series].sort((a, b) => a[0] - b[0])) {
    const present = [...facts.present].sort((a, b) => a - b).join(".");
    const departed = [...facts.departed].sort((a, b) => a[0] - b[0]).map(([s, at]) => `${s}@${at}`).join(".");
    parts.push(`s${id}:${present}/${departed}`);
  }
  return parts.join("|");
}

// server/live/request-index-model.ts
function sameSignature(a, b) {
  return !!a && !!b && a.total === b.total && a.topId === b.topId && a.topUpdatedAt === b.topUpdatedAt;
}
function num(v) {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
  return Number.isFinite(n) ? n : null;
}
function text(v) {
  return typeof v === "string" && v !== "" ? v : null;
}
function toIndexed(raw) {
  if (!raw || typeof raw !== "object") return null;
  const r = raw;
  const id = num(r.id);
  const status = num(r.status);
  const media = r.media && typeof r.media === "object" ? r.media : {};
  const tmdbId = num(media.tmdbId);
  const type = media.mediaType === "tv" || r.type === "tv" ? "tv" : media.mediaType === "movie" || r.type === "movie" ? "movie" : null;
  if (id === null || status === null || tmdbId === null || tmdbId <= 0 || !type) return null;
  const seasons = Array.isArray(r.seasons) ? r.seasons.map((s) => num(s?.seasonNumber)).filter((n) => n !== null) : [];
  const by = r.requestedBy && typeof r.requestedBy === "object" ? r.requestedBy : {};
  return {
    id,
    status,
    is4k: r.is4k === true,
    mediaType: type,
    tmdbId,
    seasons: [...new Set(seasons)].sort((a, b) => a - b),
    requestedBy: {
      seerrUserId: num(by.id),
      jellyfinUserId: text(by.jellyfinUserId),
      name: text(by.displayName) ?? text(by.jellyfinUsername) ?? text(by.username) ?? text(by.email)
    },
    createdAt: text(r.createdAt),
    updatedAt: text(r.updatedAt),
    mediaStatus: num(media.status)
  };
}
function signatureOf(page) {
  if (!page || typeof page !== "object") return null;
  const total = num(page.pageInfo?.results);
  if (total === null) return null;
  const top = Array.isArray(page.results) && page.results.length > 0 ? toIndexed(page.results[0]) : null;
  return { total, topId: top?.id ?? null, topUpdatedAt: top?.updatedAt ?? null };
}
function applyIncremental(byId, page, pageSize, total, hidden = 0) {
  const changed = [];
  for (const row3 of page) {
    const known = byId.get(row3.id);
    if (!known || known.updatedAt !== row3.updatedAt || known.status !== row3.status || known.mediaStatus !== row3.mediaStatus) {
      changed.push(row3);
    }
  }
  const added = changed.filter((r) => !byId.has(r.id)).length;
  const after2 = byId.size + added + hidden;
  if (total < after2) return { kind: "reload" };
  if (page.length >= pageSize && changed.length === page.length) return { kind: "reload" };
  if (total > after2) return { kind: "reload" };
  for (const row3 of changed) byId.set(row3.id, row3);
  return { kind: "applied", changed };
}
function vanished(before, after2, truncated) {
  const seen = new Set(after2.map((r) => r.id));
  const floor = truncated && after2.length > 0 ? Math.min(...after2.map((r) => r.id)) : -Infinity;
  const out = [];
  for (const id of before.keys()) if (!seen.has(id) && id >= floor) out.push(id);
  return out.sort((a, b) => a - b);
}
function byTitleOf(rows) {
  const out = /* @__PURE__ */ new Map();
  for (const row3 of rows) {
    const key = `${row3.mediaType}:${row3.tmdbId}`;
    const list = out.get(key);
    if (list) list.push(row3);
    else out.set(key, [row3]);
  }
  return out;
}

// server/live/request-index.ts
var PAGE = 100;
var RECENT = 50;
var CONCURRENCY = 4;
var MAX_PAGES = 60;
var FULL_EVERY_MS = 6 * 36e5;
var BACKOFF_MS = 3e4;
async function fetchPage(cfg, take, skip, sort) {
  const res = await fetch(
    `${cfg.seerrUrl}/api/v1/request?take=${take}&skip=${skip}&filter=all&sort=${sort}`,
    { headers: { "X-Api-Key": cfg.seerrApiKey }, signal: AbortSignal.timeout(1e4) }
  );
  if (!res.ok) throw new Error(`Jellyseerr GET /request ${res.status}`);
  return await res.json();
}
var RequestIndexState = class {
  byId = /* @__PURE__ */ new Map();
  titles = /* @__PURE__ */ new Map();
  signature = null;
  hidden = 0;
  lastFull = 0;
  retryAfter = 0;
  running = null;
  /** Vrai dès la première relecture complète réussie. */
  ready = false;
  /** La dernière relecture n'a pas tout lu (trop de demandes). */
  truncated = false;
  /** Change à chaque modification de l'index : les caches qui en dépendent se reconnaissent. */
  generation = 0;
  /** Les demandes d'un titre, telles que Jellyseerr les a — `null` si l'index n'est pas prêt. */
  requestsFor(mediaType, tmdbId) {
    if (!this.ready) return null;
    return this.titles.get(`${mediaType}:${tmdbId}`) ?? [];
  }
  /** La demande existe-t-elle encore ? `null` : on ne peut pas le dire. */
  exists(id) {
    if (!this.ready) return null;
    if (this.byId.has(id)) return true;
    if (this.truncated && this.byId.size > 0 && id < Math.min(...this.byId.keys())) return null;
    return false;
  }
  all() {
    return [...this.byId.values()];
  }
  /**
   * Une passe : l'empreinte, puis ce qu'elle demande. Ne rejette jamais ;
   * rend ce qui a changé, ou `null` quand rien n'a bougé (ou Jellyseerr muet).
   */
  poll(cfg, now = Date.now()) {
    if (this.running) return this.running;
    if (now < this.retryAfter) return Promise.resolve(null);
    this.running = this.pass(cfg, now).catch((err) => {
      this.retryAfter = Date.now() + BACKOFF_MS;
      console.warn(`[VigieLive] Demandes de Jellyseerr illisibles : ${err instanceof Error ? err.message : err}`);
      return null;
    }).finally(() => {
      this.running = null;
    });
    return this.running;
  }
  /** Pour les tests : un index déjà lu. */
  seed(rows) {
    this.byId = new Map(rows.map((r) => [r.id, r]));
    this.hidden = 0;
    this.truncated = false;
    this.ready = true;
    this.lastFull = Date.now();
    this.rebuild();
  }
  /** Oublie tout (changement d'instance Jellyseerr). */
  reset() {
    this.byId.clear();
    this.titles.clear();
    this.signature = null;
    this.hidden = 0;
    this.lastFull = 0;
    this.ready = false;
    this.truncated = false;
    this.generation++;
  }
  async pass(cfg, now) {
    if (!this.ready || now - this.lastFull > FULL_EVERY_MS) return this.full(cfg);
    const sig = signatureOf(await fetchPage(cfg, 1, 0, "modified"));
    if (!sig) throw new Error("empreinte illisible");
    if (sameSignature(sig, this.signature)) return null;
    const recent = await fetchPage(cfg, RECENT, 0, "modified");
    const rows = (recent.results ?? []).map(toIndexed).filter((r) => r !== null);
    const verdict = applyIncremental(this.byId, rows, RECENT, sig.total, this.hidden);
    if (verdict.kind === "reload") return this.full(cfg);
    this.signature = sig;
    if (verdict.changed.length === 0) return null;
    this.rebuild();
    return { changed: verdict.changed, deleted: [] };
  }
  async full(cfg) {
    const first = await fetchPage(cfg, PAGE, 0, "added");
    const total = Number(first.pageInfo?.results ?? first.results?.length ?? 0) || 0;
    const pages = Math.min(Math.ceil(total / PAGE), MAX_PAGES);
    const skips = Array.from({ length: Math.max(0, pages - 1) }, (_, i) => (i + 1) * PAGE);
    const rest = await runLimited(skips, CONCURRENCY, (skip) => fetchPage(cfg, PAGE, skip, "added"));
    const raw = [first, ...rest].flatMap((p) => p.results ?? []);
    const rows = raw.map(toIndexed).filter((r) => r !== null);
    const truncated = Math.ceil(total / PAGE) > MAX_PAGES;
    const sig = signatureOf(await fetchPage(cfg, 1, 0, "modified"));
    const before = this.byId;
    const wasReady = this.ready;
    const deletedIds = wasReady ? vanished(before, rows, truncated) : [];
    const deleted = deletedIds.map((id) => before.get(id)).filter((r) => !!r);
    const changed = wasReady ? rows.filter((r) => {
      const known = before.get(r.id);
      return !known || known.updatedAt !== r.updatedAt || known.status !== r.status;
    }) : [];
    this.byId = new Map(rows.map((r) => [r.id, r]));
    this.hidden = Math.max(0, total - rows.length);
    this.truncated = truncated;
    this.signature = sig;
    this.lastFull = Date.now();
    this.ready = true;
    if (wasReady && changed.length === 0 && deleted.length === 0) return null;
    this.rebuild();
    return { changed, deleted };
  }
  rebuild() {
    this.titles = byTitleOf(this.byId.values());
    this.generation++;
  }
};
async function runLimited(items, limit, fn) {
  const out = new Array(items.length);
  let cursor = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    for (; ; ) {
      const i = cursor++;
      if (i >= items.length) return;
      out[i] = await fn(items[i]);
    }
  }));
  return out;
}
var requestIndex = new RequestIndexState();

// server/search/pending.ts
var REFRESH_MS = 1e4;
var WAITING = ["queued", "processing", "retry_pending", "sent_to_seer", "approved"];
var NOT_SENT = /* @__PURE__ */ new Set(["queued", "processing", "retry_pending"]);
var JUST_SENT_MS = 2 * 6e4;
var keys = /* @__PURE__ */ new Set();
var queued = /* @__PURE__ */ new Map();
var readAt = 0;
var reading = false;
function isLocallyPending(key) {
  return keys.has(key);
}
function locallyQueued(key) {
  return queued.get(key) ?? null;
}
function seasonsOf(raw) {
  if (!raw) return [];
  try {
    const arr = typeof raw === "string" ? JSON.parse(raw) : raw;
    return Array.isArray(arr) ? arr.map(Number).filter((n) => Number.isFinite(n)) : [];
  } catch {
    return [];
  }
}
function refreshLocalPending(db, force = false) {
  if (reading || !force && Date.now() - readAt < REFRESH_MS) return;
  reading = true;
  db.query(
    `SELECT media_type, tmdb_id, status, seasons, sent_at FROM seer_requests
     WHERE status IN (${WAITING.map(() => "?").join(", ")})`,
    ...WAITING
  ).then((rows) => {
    const nextKeys = /* @__PURE__ */ new Set();
    const nextQueued = /* @__PURE__ */ new Map();
    for (const r of rows) {
      const key = `${r.media_type}:${Number(r.tmdb_id)}`;
      nextKeys.add(key);
      const justSent = r.status === "sent_to_seer" && Date.now() - (readStoredDate(r.sent_at)?.getTime() ?? 0) < JUST_SENT_MS;
      if (!NOT_SENT.has(r.status) && !justSent) continue;
      const set = nextQueued.get(key) ?? /* @__PURE__ */ new Set();
      for (const s of seasonsOf(r.seasons)) set.add(s);
      nextQueued.set(key, set);
    }
    keys = nextKeys;
    queued = nextQueued;
  }).catch(() => void 0).finally(() => {
    readAt = Date.now();
    reading = false;
  });
}
function markLocallyPending(mediaType, tmdbId, seasons) {
  const key = `${mediaType}:${tmdbId}`;
  keys.add(key);
  const set = queued.get(key) ?? /* @__PURE__ */ new Set();
  for (const s of seasons ?? []) set.add(s);
  queued.set(key, set);
}

// server/live/title-truth.ts
var STATUS = {
  UNKNOWN: 1,
  PENDING: 2,
  PROCESSING: 3,
  PARTIALLY_AVAILABLE: 4,
  AVAILABLE: 5,
  BLOCKLISTED: 6,
  DELETED: 7
};
var REQUEST = { PENDING: 1, APPROVED: 2, DECLINED: 3, FAILED: 4, COMPLETED: 5 };
var NO_SEASONS = /* @__PURE__ */ new Set();
var UNKNOWN_LIBRARY = { state: "unknown", goneSeasons: NO_SEASONS, presentSeasons: NO_SEASONS };
function isLiveRequest(r) {
  return !r.is4k && (r.status === REQUEST.PENDING || r.status === REQUEST.APPROVED || r.status === REQUEST.COMPLETED);
}
function requestTime(createdAt) {
  if (typeof createdAt === "number") return Number.isFinite(createdAt) ? createdAt : null;
  if (typeof createdAt !== "string" || createdAt === "") return null;
  const ms2 = Date.parse(createdAt);
  return Number.isFinite(ms2) ? ms2 : null;
}
var CLOCK_MARGIN_MS = 6e4;
function madeBefore(createdAt, at) {
  const ms2 = requestTime(createdAt);
  return ms2 === null || ms2 <= at - CLOCK_MARGIN_MS;
}
function seasonDeparture(library, season) {
  const at = library.seasonDepartedAt?.get(season);
  if (at !== void 0) return at;
  if (library.state === "gone" && library.goneSeasons.has(season) && library.departedAt != null) return library.departedAt;
  return null;
}
function spentAt(r, at) {
  return at !== null && requestTime(r.createdAt) !== null && madeBefore(r.createdAt, at);
}
function spentRequest(r, library, wholeSeries = false) {
  if (library.state !== "gone") return false;
  if (r.seasons.length === 0 || wholeSeries) return spentAt(r, library.departedAt ?? null);
  return r.seasons.every((s) => spentAt(r, seasonDeparture(library, s)));
}
function spentSeason(r, library, season, wholeSeries = false) {
  const at = seasonDeparture(library, season) ?? (wholeSeries && library.state === "gone" ? library.departedAt ?? null : null);
  return spentAt(r, at);
}
function requested(facts, seerr) {
  return facts.downloading || seerr === STATUS.PROCESSING ? STATUS.PROCESSING : STATUS.PENDING;
}
function stillRequested(facts) {
  if (facts.queued) return true;
  if (facts.requests === null) return null;
  return facts.requests.some((r) => isLiveRequest(r) && !spentRequest(r, facts.library, facts.wholeSeriesGoes));
}
function seasonStillRequested(facts, season) {
  if (facts.queuedSeasons?.has(season)) return true;
  if (facts.requests === null) return facts.queued ? true : null;
  return facts.requests.some((r) => isLiveRequest(r) && r.seasons.includes(season) && !spentSeason(r, facts.library, season, facts.wholeSeriesGoes)) || facts.queued && !facts.queuedSeasons;
}
function correctMediaStatus(mediaType, seerr, facts) {
  if (seerr === STATUS.BLOCKLISTED) return seerr;
  const { library } = facts;
  if (library.state === "gone") {
    if (facts.downloading) return STATUS.PROCESSING;
    const still2 = stillRequested(facts);
    if (still2 === true) return requested(facts, seerr);
    if (still2 === false) return STATUS.DELETED;
    return seerr === STATUS.PENDING || seerr === STATUS.PROCESSING ? seerr : STATUS.DELETED;
  }
  if (library.state === "present") {
    if (mediaType === "movie") {
      return seerr === STATUS.AVAILABLE || seerr === STATUS.PARTIALLY_AVAILABLE ? seerr : STATUS.AVAILABLE;
    }
    if (seerr === STATUS.AVAILABLE) return library.goneSeasons.size > 0 ? STATUS.PARTIALLY_AVAILABLE : seerr;
    if (seerr === STATUS.PARTIALLY_AVAILABLE) return seerr;
    return STATUS.PARTIALLY_AVAILABLE;
  }
  if (seerr === STATUS.PENDING || seerr === STATUS.PROCESSING) {
    return stillRequested(facts) === false ? STATUS.UNKNOWN : seerr;
  }
  if (seerr === STATUS.DELETED && (facts.queued || facts.requests?.some((r) => isLiveRequest(r) && r.status !== REQUEST.COMPLETED))) {
    return requested(facts, seerr);
  }
  return seerr;
}
function correctSeasonStatus(season, seerr, facts) {
  if (seerr === STATUS.BLOCKLISTED) return seerr;
  const { library } = facts;
  const gone = library.state === "gone" || library.goneSeasons.has(season);
  if (gone && (seerr === void 0 || seerr >= STATUS.PENDING)) {
    const still2 = seasonStillRequested(facts, season);
    if (still2 === true) return seerr === STATUS.PROCESSING || facts.downloading ? STATUS.PROCESSING : STATUS.PENDING;
    if (still2 === false) return STATUS.DELETED;
    return seerr === STATUS.PENDING || seerr === STATUS.PROCESSING ? seerr : STATUS.DELETED;
  }
  if (library.state === "present" && library.presentSeasons.has(season)) {
    return seerr === STATUS.AVAILABLE || seerr === STATUS.PARTIALLY_AVAILABLE ? seerr : STATUS.PARTIALLY_AVAILABLE;
  }
  if (seerr === STATUS.PENDING || seerr === STATUS.PROCESSING) {
    return seasonStillRequested(facts, season) === false ? STATUS.UNKNOWN : seerr;
  }
  return seerr;
}

// server/live/live-state.ts
var SETTLE_MS = 20 * 6e4;
var LiveState = class {
  snapshot = emptySnapshot();
  /** La liste du serveur a pu être lue : les départs sont connus. */
  libraryReadable = false;
  digest = "";
  checks = /* @__PURE__ */ new Map();
  policy = { wholeSeries: false };
  /**
   * Les fenêtres où un départ est SUSPECT (panne des dossiers, vague) tant
   * que Jellyfin n'a pas relu sa bibliothèque (departure-watch.ts) : un titre
   * parti là n'est pas « supprimé » — sa demande d'avant le retient encore.
   */
  suspect = [];
  gen = 0;
  /** Change dès que l'état d'un titre a pu changer (bibliothèque, Jellyfin, demandes). */
  get generation() {
    return this.gen + requestIndex.generation;
  }
  bump() {
    this.gen++;
  }
  /** Le réglage a changé : ce qu'on dit des séries parties aussi. */
  setPolicy(policy) {
    if (policy.wholeSeries === this.policy.wholeSeries) return;
    this.policy = { ...policy };
    this.gen++;
  }
  setSuspect(windows) {
    const same = windows.length === this.suspect.length && windows.every((w, i) => w.start === this.suspect[i].start && w.end === this.suspect[i].end);
    if (same) return;
    this.suspect = windows.map((w) => ({ ...w }));
    this.gen++;
  }
  /** Un départ à cet instant vaut-il suppression (hors de toute fenêtre suspecte) ? */
  trusted(at) {
    return !this.suspect.some((w) => at >= w.start && at <= w.end);
  }
  /** Les départs de saisons qui valent suppression, parmi `seasons` (toutes si absent). */
  trustedSeasons(departed, seasons) {
    if (!departed) return void 0;
    const out = /* @__PURE__ */ new Map();
    for (const [season, at] of departed) if ((!seasons || seasons.has(season)) && this.trusted(at)) out.set(season, at);
    return out;
  }
  /** Pour les tests : rien de connu. */
  reset() {
    this.policy = { wholeSeries: false };
    this.suspect = [];
    this.snapshot = emptySnapshot();
    this.libraryReadable = false;
    this.digest = "";
    this.checks.clear();
    this.gen++;
  }
  /** Nouvelles lignes de la liste du serveur. Vrai si ce qu'elles disent a changé. */
  setLibrary(rows) {
    if (rows === null) {
      const changed = this.libraryReadable;
      this.libraryReadable = false;
      this.snapshot = emptySnapshot();
      this.digest = "";
      if (changed) this.gen++;
      return changed;
    }
    const snap = buildSnapshot(rows);
    const digest = snapshotDigest(snap);
    this.libraryReadable = true;
    this.snapshot = snap;
    if (digest === this.digest) return false;
    this.digest = digest;
    const departed = new Set(departuresOf(snap).map((d) => `${d.mediaType}:${d.tmdbId}`));
    for (const key of this.checks.keys()) if (!departed.has(key)) this.checks.delete(key);
    this.gen++;
    return true;
  }
  /** Une réponse de Jellyfin. Vrai si elle change ce qu'on dit du titre. */
  setCheck(key, check2) {
    const before = this.checks.get(key);
    this.checks.set(key, check2);
    const same = before && before.present === check2.present && sameSet(before.presentSeasons, check2.presentSeasons);
    if (!same) this.gen++;
    return !same;
  }
  departures() {
    return departuresOf(this.snapshot);
  }
  /**
   * Un départ est acquis quand Jellyfin, interrogé APRÈS lui, n'a plus le
   * titre — ou, sans réponse de Jellyfin, quand il est assez ancien.
   */
  settled(key, departedAt, now, absent) {
    const check2 = this.checks.get(key);
    if (check2 && check2.at >= departedAt) return absent(check2);
    return now - departedAt >= SETTLE_MS;
  }
  /** Ce que Jellyfin est pour ce titre, départs confirmés seulement. */
  libraryFact(mediaType, tmdbId, now = Date.now()) {
    if (!this.libraryReadable) return UNKNOWN_LIBRARY;
    const base = libraryStateOf(this.snapshot, mediaType, tmdbId);
    if (base.state === "unknown") return UNKNOWN_LIBRARY;
    const key = `${mediaType}:${tmdbId}`;
    const facts = mediaType === "tv" ? this.snapshot.series.get(tmdbId) : void 0;
    if (base.state === "present") {
      if (base.goneSeasons.size === 0 || !facts) {
        return { state: "present", goneSeasons: NO_SEASONS, presentSeasons: base.presentSeasons };
      }
      const gone = /* @__PURE__ */ new Set();
      for (const season of base.goneSeasons) {
        const at = facts.departed.get(season) ?? 0;
        if (this.settled(key, at, now, (c) => !c.presentSeasons?.has(season))) gone.add(season);
      }
      return { state: "present", goneSeasons: gone, presentSeasons: base.presentSeasons, seasonDepartedAt: this.trustedSeasons(facts.departed, gone) };
    }
    if (this.settled(key, base.since, now, (c) => !c.present)) {
      return {
        state: "gone",
        goneSeasons: base.goneSeasons,
        presentSeasons: NO_SEASONS,
        departedAt: this.trusted(base.since) ? base.since : null,
        seasonDepartedAt: this.trustedSeasons(facts?.departed)
      };
    }
    const check2 = this.checks.get(key);
    if (check2 && check2.at >= base.since && check2.present) {
      const present = check2.presentSeasons ?? NO_SEASONS;
      const gone = new Set([...base.goneSeasons].filter((s) => check2.presentSeasons && !present.has(s)));
      return { state: "present", goneSeasons: gone, presentSeasons: present, seasonDepartedAt: this.trustedSeasons(facts?.departed, gone) };
    }
    return UNKNOWN_LIBRARY;
  }
};
function sameSet(a, b) {
  if (!a || !b) return !a && !b;
  if (a.size !== b.size) return false;
  for (const v of a) if (!b.has(v)) return false;
  return true;
}
var liveState = new LiveState();
function factsFor(mediaType, tmdbId, opts = {}) {
  const queuedSeasons = locallyQueued(`${mediaType}:${tmdbId}`);
  return {
    library: liveState.libraryFact(mediaType, tmdbId, opts.now),
    requests: opts.requests !== void 0 ? opts.requests : requestIndex.requestsFor(mediaType, tmdbId),
    queued: queuedSeasons !== null,
    queuedSeasons: queuedSeasons && queuedSeasons.size > 0 ? queuedSeasons : void 0,
    downloading: opts.downloading,
    wholeSeriesGoes: mediaType === "tv" && liveState.policy.wholeSeries
  };
}
function correctedStatus(mediaType, tmdbId, seerr, opts) {
  return correctMediaStatus(mediaType, seerr, factsFor(mediaType, tmdbId, opts));
}
function factsWithRequest(mediaType, tmdbId, own, downloading = false) {
  const base = factsFor(mediaType, tmdbId, { downloading });
  return { ...base, requests: [...base.requests ?? [], own] };
}
function goneFromJellyfin(mediaType, tmdbId) {
  return liveState.libraryFact(mediaType, tmdbId).state === "gone";
}
function goneSeasonsOf(tmdbId) {
  const fact = liveState.libraryFact("tv", tmdbId);
  return fact.state === "unknown" ? NO_SEASONS : fact.goneSeasons;
}

// server/arr-truth.ts
var IN_FLIGHT = /* @__PURE__ */ new Set([
  "approved",
  "unavailable",
  "downloading",
  "partially_available"
]);
var MAX_DETAIL = 24;
var CONCURRENCY2 = 4;
function matchQueue(req, items) {
  const source2 = req.mediaType === "movie" ? "radarr" : "sonarr";
  return items.filter((e) => e.source === source2 && e.tmdbId === req.tmdbId && (req.mediaType === "movie" || !req.seasons?.length || e.seasonNumber != null && req.seasons.includes(e.seasonNumber)));
}
function entryProgress(e) {
  return {
    percent: e.validating ? 100 : e.percent,
    size: e.size,
    sizeLeft: e.sizeLeft,
    etaSeconds: e.validating ? null : e.etaSeconds,
    estimatedCompletionAt: null,
    status: e.validating ? "completed" : e.paused ? "paused" : e.stalled ? "warning" : e.waiting ? "queued" : "downloading",
    validating: e.validating,
    stalled: e.stalled,
    ...e.stalled && e.cause ? { blockedCause: e.cause } : {},
    title: e.episodeTitle,
    seasonNumber: e.seasonNumber,
    episodeNumber: e.episodeNumber
  };
}
function queueEntryState(e) {
  return entryState({ stalled: e.stalled, validating: e.validating, waiting: e.waiting });
}
var SUMMARY_STATUS = {
  downloading: "downloading",
  importing: "completed",
  pending: "queued",
  blocked: "warning"
};
function summarizeQueue(entries) {
  const tagged = entries.map((entry) => ({ item: arrivalItemKey(entry.seasonNumber, entry.episodeNumber), state: queueEntryState(entry), entry }));
  const arrival = titleArrival(tagged);
  if (!arrival) return null;
  const chosen = bestCopies(tagged).map((t) => t.entry);
  const downloads = /* @__PURE__ */ new Map();
  for (const e of chosen) downloads.set(e.downloadId ?? e.id, e);
  let size = 0;
  let left = 0;
  let sized = 0;
  let eta = null;
  for (const e of downloads.values()) {
    if (e.size != null && e.sizeLeft != null) {
      size += e.size;
      left += e.sizeLeft;
      sized++;
    }
    if (!e.validating && !e.stalled && e.etaSeconds != null && (eta === null || e.etaSeconds > eta)) eta = e.etaSeconds;
  }
  const importing = arrival.state === "importing";
  const pending2 = arrival.state === "pending";
  const single = chosen.length === 1 ? chosen[0] : null;
  const summary = {
    percent: importing ? 100 : sized > 0 && size > 0 ? Math.min(100, Math.max(0, (size - left) / size * 100)) : null,
    size: sized > 0 ? size : null,
    sizeLeft: sized > 0 ? left : null,
    etaSeconds: importing ? null : eta,
    estimatedCompletionAt: null,
    status: pending2 && chosen.some((e) => e.paused) ? "paused" : SUMMARY_STATUS[arrival.state],
    validating: importing,
    stalled: arrival.state === "blocked",
    stalledCount: arrival.blockedItems,
    ...arrival.state === "blocked" ? { blockedCause: leadingCause(chosen.map((e) => e.cause ?? "unknown")) ?? "unknown" } : {},
    title: single?.episodeTitle ?? null,
    seasonNumber: single?.seasonNumber ?? null,
    episodeNumber: single?.episodeNumber ?? null
  };
  const items = chosen.map(entryProgress).sort((a, b) => (b.percent ?? -1) - (a.percent ?? -1)).slice(0, MAX_DETAIL);
  return { summary, items, state: arrival.state };
}
function seriesFiles(seasons, facts) {
  if (!seasons?.length || facts.size === 0) return null;
  let total = 0;
  let here = 0;
  for (const [key, fact] of facts) {
    const season = Number(/^S(\d+)E/.exec(key)?.[1]);
    if (!seasons.includes(season)) continue;
    total++;
    if (fact.hasFile) here++;
  }
  if (total === 0) return null;
  return here === total ? "all" : here > 0 ? "some" : "none";
}
function verdictFor(req, queue, files) {
  const source2 = req.mediaType === "movie" ? "radarr" : "sonarr";
  if (queue.unreachable.includes(source2)) return null;
  const arriving4 = summarizeQueue(matchQueue(req, queue.items));
  if (arriving4) {
    const status = req.status === "partially_available" ? "partially_available" : "downloading";
    return { status, download: arriving4.summary, downloads: arriving4.items.length > 1 ? arriving4.items : void 0 };
  }
  if (files === "all") return { status: "available", download: null };
  if (files === "some" && req.status !== "partially_available") return { status: "partially_available", download: null };
  if (files === "none" && req.status === "downloading") return { status: "unavailable", download: null };
  return null;
}
async function filesOf(cfg, req) {
  if (req.mediaType === "movie") {
    const hasFile = await radarrHasFile(cfg, req.tmdbId);
    return hasFile === null ? null : hasFile ? "all" : "none";
  }
  const facts = await sonarrSeriesFacts(cfg, req.tmdbId).catch(() => null);
  return facts ? seriesFiles(req.seasons, facts) : null;
}
function deletedFromJellyfin(req) {
  if (goneFromJellyfin(req.mediaType, req.tmdbId)) return true;
  if (req.mediaType !== "tv" || !req.seasons?.length) return false;
  const gone = goneSeasonsOf(req.tmdbId);
  return req.seasons.some((s) => gone.has(s));
}
async function arrVerdicts(cfg, requests, isDeleted = deletedFromJellyfin) {
  const out = /* @__PURE__ */ new Map();
  const waiting = requests.filter((r) => IN_FLIGHT.has(r.status) && r.tmdbId > 0);
  if (waiting.length === 0) return out;
  const queue = await queueSnapshot(cfg).catch(() => null);
  if (!queue) return out;
  await mapLimit(waiting, CONCURRENCY2, async (req) => {
    let files = matchQueue(req, queue.items).length > 0 ? null : await filesOf(cfg, req);
    if ((files === "all" || files === "some") && isDeleted(req)) files = null;
    const verdict = verdictFor(req, queue, files);
    if (verdict) out.set(req.id, verdict);
  });
  return out;
}
function withArrStatus(items, verdicts) {
  if (verdicts.size === 0) return items;
  return items.map((i) => {
    const v = verdicts.get(i.id);
    return v && v.status !== i.status ? { ...i, status: v.status } : i;
  });
}
function restat(stats, items, verdicts) {
  if (verdicts.size === 0) return stats;
  const byStatus = { ...stats.byStatus };
  for (const i of items) {
    const v = verdicts.get(i.id);
    if (!v || v.status === i.status) continue;
    byStatus[i.status] = Math.max(0, (byStatus[i.status] ?? 0) - 1);
    byStatus[v.status] = (byStatus[v.status] ?? 0) + 1;
  }
  return { ...stats, byStatus };
}

// server/arrival/blocked-texts.ts
var CAUSE_TEXT = {
  fr: {
    sample: "Le fichier re\xE7u n'est qu'un extrait, pas le titre complet.",
    notUpgrade: "Une version de qualit\xE9 \xE9gale ou meilleure est d\xE9j\xE0 en place : le fichier re\xE7u n'est pas gard\xE9.",
    alreadyHere: "Ce fichier est d\xE9j\xE0 pr\xE9sent dans la biblioth\xE8que.",
    unrecognized: "Le serveur ne reconna\xEEt pas le fichier re\xE7u et ne peut pas le ranger seul.",
    missingEpisodes: "Le fichier re\xE7u ne contient pas tous les \xE9pisodes attendus.",
    notVideo: "Le fichier re\xE7u n'est pas une vid\xE9o lisible.",
    qualityRejected: "Le fichier re\xE7u ne correspond pas \xE0 la qualit\xE9 ou \xE0 la langue voulues.",
    diskSpace: "Le serveur manque d'espace disque pour ranger ce titre.",
    fileAccess: "Le serveur n'a pas les droits pour ranger le fichier re\xE7u.",
    busyFile: "Le fichier re\xE7u est encore en cours de pr\xE9paration.",
    awaitingTitle: "L'\xE9pisode vient de sortir : le serveur attend son titre officiel pour le ranger.",
    importRefused: "Le fichier est arriv\xE9, mais le serveur refuse de le ranger.",
    noSource: "Pas assez de personnes partagent ce fichier pour l'instant : le transfert est \xE0 l'arr\xEAt.",
    transferFailed: "Le transfert a \xE9chou\xE9 ; le serveur cherche une autre source.",
    clientUnreachable: "Le serveur n'arrive plus \xE0 joindre son logiciel de transfert.",
    paused: "Le transfert a \xE9t\xE9 mis en pause sur le serveur.",
    notFound: "Aucune source n'a \xE9t\xE9 trouv\xE9e pour ce titre pour l'instant.",
    unknown: "Quelque chose emp\xEAche ce titre d'arriver."
  },
  en: {
    sample: "The file received is only a sample, not the full title.",
    notUpgrade: "A version of equal or better quality is already in place, so the new file isn't kept.",
    alreadyHere: "This file is already in the library.",
    unrecognized: "The server doesn't recognise the file it received and can't file it on its own.",
    missingEpisodes: "The file received is missing some of the expected episodes.",
    notVideo: "The file received isn't a playable video.",
    qualityRejected: "The file received doesn't match the wanted quality or language.",
    diskSpace: "The server is out of disk space to store this title.",
    fileAccess: "The server doesn't have permission to store the file it received.",
    busyFile: "The file received is still being prepared.",
    awaitingTitle: "The episode just aired: the server is waiting for its official title before filing it.",
    importRefused: "The file arrived, but the server won't add it to the library.",
    noSource: "Not enough people are sharing this file right now, so the transfer has stalled.",
    transferFailed: "The transfer failed; the server is looking for another source.",
    clientUnreachable: "The server can't reach its transfer software.",
    paused: "The transfer was paused on the server.",
    notFound: "No source has been found for this title yet.",
    unknown: "Something is keeping this title from arriving."
  }
};
var RESOLUTION_TEXT = {
  fr: {
    research: "\xC7a se r\xE9glera tout seul : le fichier sera recherch\xE9 \xE0 nouveau automatiquement, rien \xE0 faire de votre part.",
    self: "\xC7a se r\xE9glera tout seul : le serveur r\xE9essaie de lui-m\xEAme, rien \xE0 faire de votre part.",
    admin: "Un administrateur doit intervenir.",
    unsure: "Si rien ne bouge, un administrateur devra intervenir."
  },
  en: {
    research: "This will sort itself out: the file will be searched for again automatically, nothing for you to do.",
    self: "This will sort itself out: the server keeps retrying on its own, nothing for you to do.",
    admin: "An administrator needs to step in.",
    unsure: "If nothing changes, an administrator will need to step in."
  }
};
function noticeLang(raw) {
  return raw?.trim().toLowerCase().startsWith("en") ? "en" : "fr";
}
function blockedSentence(cause, lang) {
  return `${CAUSE_TEXT[lang][cause]} ${RESOLUTION_TEXT[lang][CAUSES[cause].resolution]}`;
}
var BLOCKED_NOTICE_TITLE = {
  fr: "Votre demande est en attente",
  en: "Your request is on hold"
};
function blockedNotice(cause, lang, title) {
  const quoted = lang === "en" ? `"${title}"` : `\xAB ${title} \xBB`;
  return { title: BLOCKED_NOTICE_TITLE[lang], body: `${quoted} \u2014 ${blockedSentence(cause, lang)}` };
}

// server/arrival/account-lang.ts
async function accountLang(db, jellyfinUserId) {
  try {
    const rows = await db.query("SELECT value FROM server_config WHERE key = ?", `user_lang_${jellyfinUserId}`);
    return noticeLang(rows[0]?.value);
  } catch {
    return "fr";
  }
}

// server/arrival/notice-store.ts
async function claimNotice(db, key, requestId, now = /* @__PURE__ */ new Date()) {
  const changed = await db.execute(
    `${db.sql.insertIgnore()} INTO seer_notices (jellyfin_user_id, media_type, tmdb_id, kind, cause, request_id, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    key.jellyfinUserId,
    key.mediaType,
    key.tmdbId,
    key.kind,
    key.cause ?? "",
    requestId,
    now
  );
  return changed > 0;
}
async function releaseNotice(db, key) {
  await db.execute(
    `DELETE FROM seer_notices WHERE jellyfin_user_id = ? AND media_type = ? AND tmdb_id = ? AND kind = ? AND cause = ?`,
    key.jellyfinUserId,
    key.mediaType,
    key.tmdbId,
    key.kind,
    key.cause ?? ""
  );
}
async function forgetTitleNotices(db, jellyfinUserId, mediaType, tmdbId) {
  await db.execute(
    `DELETE FROM seer_notices WHERE jellyfin_user_id = ? AND media_type = ? AND tmdb_id = ?`,
    jellyfinUserId,
    mediaType,
    tmdbId
  );
}

// server/arrival/notice-watch.ts
var DEPARTURE_CONFIRM_MS = 3 * 6e4;
function moved(base, now) {
  const bytes = base.sizeLeft != null && now.sizeLeft != null;
  const share = base.percent != null && now.percent != null;
  if (!bytes && !share) return base.sizeLeft == null && base.percent == null && now.sizeLeft == null && now.percent == null;
  return bytes && now.sizeLeft < base.sizeLeft || share && now.percent > base.percent;
}
function stepDeparture(prev, seen, now) {
  if (seen.state !== "downloading") return { track: null, confirmed: false };
  if (!prev) return { track: { since: now, sizeLeft: seen.sizeLeft, percent: seen.percent }, confirmed: false };
  return { track: prev, confirmed: now - prev.since >= DEPARTURE_CONFIRM_MS && moved(prev, seen) };
}
function stepBlocked(prev, seen, now) {
  if (seen.state !== "blocked") return { track: null, due: null };
  const cause = seen.cause ?? "unknown";
  if (!prev || prev.cause !== cause) return { track: { cause, since: now }, due: null };
  return { track: prev, due: now - prev.since >= CAUSES[cause].confirmMs ? cause : null };
}

// server/arrival/arrival-notices.ts
var postToCore = async (db, req, text3, state2) => {
  await db.core.notification.create({ data: requestNotificationData(req, text3, state2) });
};
function departureBody(title) {
  return `\xAB ${title} \xBB est en route`;
}
var departures = /* @__PURE__ */ new Map();
var blocks = /* @__PURE__ */ new Map();
var settled = /* @__PURE__ */ new Set();
function keep(map, id, value2) {
  if (value2) map.set(id, value2);
  else map.delete(id);
}
function keyOf(req, kind, cause) {
  return { jellyfinUserId: req.jellyfinUserId, mediaType: req.mediaType, tmdbId: req.tmdbId, kind, cause };
}
async function announce(db, req, key, text3, state2, post) {
  if (!await claimNotice(db, key, req.id)) return false;
  try {
    await post(db, req, await text3(), state2);
    return true;
  } catch (err) {
    await releaseNotice(db, key).catch(() => {
    });
    throw err;
  }
}
async function watchArrival(db, req, seen, now, post = postToCore) {
  const out = [];
  const departure = stepDeparture(departures.get(req.id) ?? null, seen, now);
  keep(departures, req.id, departure.track);
  const departureKey = `dep:${req.id}`;
  if (departure.confirmed && !settled.has(departureKey)) {
    const nothingAnnounced = (req.notifiedSeasons ?? []).length === 0;
    if (nothingAnnounced && await announce(
      db,
      req,
      keyOf(req, "departure"),
      async () => ({ title: req.title, body: departureBody(req.title) }),
      "progress",
      post
    )) out.push("departure");
    settled.add(departureKey);
  }
  const blocked = stepBlocked(blocks.get(req.id) ?? null, seen, now);
  keep(blocks, req.id, blocked.track);
  if (!blocked.track) {
    for (const key of settled) if (key.startsWith(`blk:${req.id}:`)) settled.delete(key);
  }
  if (blocked.due) {
    const cause = blocked.due;
    const blockedKey = `blk:${req.id}:${cause}`;
    const alreadySaid = [...settled].some((key) => key.startsWith(`blk:${req.id}:`));
    if (!alreadySaid) {
      const text3 = async () => blockedNotice(cause, await accountLang(db, req.jellyfinUserId), req.title);
      if (await announce(db, req, keyOf(req, "blocked", cause), text3, "blocked", post)) out.push(cause);
      settled.add(blockedKey);
    }
  }
  return out;
}
function observationOf(arriving4) {
  if (!arriving4?.summary || !arriving4.state) return { state: null, sizeLeft: null, percent: null };
  const { summary } = arriving4;
  return { state: arriving4.state, sizeLeft: summary.sizeLeft, percent: summary.percent, cause: summary.blockedCause ?? null };
}
async function arrivalAnnounced(db, req) {
  forgetWatch(req.id);
  await forgetTitleNotices(db, req.jellyfinUserId, req.mediaType, req.tmdbId);
}
function forgetWatch(id) {
  departures.delete(id);
  blocks.delete(id);
  for (const key of settled) if (key.endsWith(`:${id}`) || key.includes(`:${id}:`)) settled.delete(key);
}
function pruneArrivalWatch(alive) {
  const ids2 = /* @__PURE__ */ new Set([...departures.keys(), ...blocks.keys()]);
  for (const key of settled) ids2.add(key.split(":")[1]);
  for (const id of ids2) if (!alive.has(id)) forgetWatch(id);
}

// server/arr-advance-plan.ts
var PROGRESS_RANK = {
  sent_to_seer: 1,
  approved: 1,
  unavailable: 1,
  downloading: 2,
  partially_available: 3,
  available: 4
};
function isDowngrade(from, to) {
  const a = PROGRESS_RANK[from];
  const b = PROGRESS_RANK[to];
  return a !== void 0 && b !== void 0 && b < a;
}
function seasonFacts(facts, requested2) {
  const counts = /* @__PURE__ */ new Map();
  for (const [key, fact] of facts) {
    const season = Number(/^S(\d+)E/.exec(key)?.[1]);
    if (!Number.isInteger(season)) continue;
    const c = counts.get(season) ?? { expected: 0, here: 0 };
    if (fact.monitored || fact.hasFile) c.expected++;
    if (fact.hasFile) c.here++;
    counts.set(season, c);
  }
  const considered = requested2?.length ? [...requested2].sort((a, b) => a - b) : [...counts.keys()].filter((s) => s > 0).sort((a, b) => a - b);
  const complete = [];
  const started = [];
  for (const s of considered) {
    const c = counts.get(s);
    if (!c || c.here === 0) continue;
    started.push(s);
    if (c.here >= c.expected) complete.push(s);
  }
  return { considered, complete, started };
}
var NOTHING = {
  status: null,
  completed: false,
  notifyMovie: false,
  notifySeasons: [],
  notified: null
};
function climb(input, target, decision) {
  if (target === input.status || isDowngrade(input.status, target)) return decision;
  return { ...decision, status: target, completed: target === "available" };
}
function decideAdvance(input) {
  if (input.mediaType === "movie") {
    if (input.movieHasFile === true) {
      const first = (input.notifiedSeasons ?? []).length === 0;
      return climb(input, "available", { ...NOTHING, notifyMovie: first, notified: first ? [0] : null });
    }
    if (input.inQueue) return climb(input, "downloading", NOTHING);
    if (input.movieHasFile === false && input.status === "downloading") return { ...NOTHING, status: "unavailable" };
    return NOTHING;
  }
  const facts = input.seasons;
  if (!facts || facts.considered.length === 0) {
    return input.inQueue ? climb(input, "downloading", NOTHING) : NOTHING;
  }
  const already = new Set(input.notifiedSeasons ?? []);
  const fresh = facts.complete.filter((s) => !already.has(s));
  const base = {
    ...NOTHING,
    notifySeasons: fresh,
    notified: fresh.length > 0 ? [.../* @__PURE__ */ new Set([...already, ...facts.complete])].sort((a, b) => a - b) : null
  };
  if (facts.complete.length === facts.considered.length) return climb(input, "available", base);
  if (facts.started.length > 0) return climb(input, "partially_available", base);
  if (input.inQueue) return climb(input, "downloading", base);
  if (input.status === "downloading") return { ...base, status: "unavailable" };
  return base;
}

// server/arr-advance.ts
var CANDIDATES = ["sent_to_seer", "approved", "unavailable", "downloading", "partially_available"];
var CONCURRENCY3 = 4;
var IDLE_EVERY_PASSES = 5;
var AFTER_QUEUE_PASSES = 3;
var CLAIM_TTL_SECONDS = 1800;
var passCount = 0;
var leftQueue = /* @__PURE__ */ new Map();
var reachable = { radarr: false, sonarr: false };
function arrKnows(mediaType) {
  return mediaType === "movie" ? reachable.radarr : reachable.sonarr;
}
function justLeft(id, inQueue) {
  if (inQueue) {
    leftQueue.set(id, AFTER_QUEUE_PASSES);
    return false;
  }
  const left = leftQueue.get(id);
  if (left === void 0) return false;
  if (left <= 1) leftQueue.delete(id);
  else leftQueue.set(id, left - 1);
  return true;
}
async function advanceFromArr(db, cfg) {
  passCount++;
  const queue = await queueSnapshot(cfg).catch(() => null);
  reachable = {
    radarr: !!queue && !queue.unreachable.includes("radarr"),
    sonarr: !!queue && !queue.unreachable.includes("sonarr")
  };
  if (!queue || !reachable.radarr && !reachable.sonarr) return;
  const rows = await db.query(
    `SELECT * FROM seer_requests
     WHERE status IN (${CANDIDATES.map(() => "?").join(", ")}) AND tmdb_id > 0
     ORDER BY updated_at DESC, id ASC LIMIT 500`,
    ...CANDIDATES
  );
  const requests = rows.map(rowToRequest);
  const alive = new Set(requests.map((r) => r.id));
  for (const id of leftQueue.keys()) if (!alive.has(id)) leftQueue.delete(id);
  pruneArrivalWatch(alive);
  pruneStalledResearch(new Set(queue.items.map((e) => e.id)), new Set(queue.items.flatMap((e) => e.downloadId ? [e.downloadId] : [])));
  const idleTurn = passCount % IDLE_EVERY_PASSES === 1;
  const now = Date.now();
  await mapLimit(requests, CONCURRENCY3, async (req) => {
    if (!arrKnows(req.mediaType)) return;
    const matched = matchQueue(req, queue.items);
    const arriving4 = summarizeQueue(matched);
    await researchStalledEntries(matched, now, (entry, recordId) => research(cfg, entry, recordId)).then((done) => {
      for (const e of done) console.log(`[SeerArr] "${req.title}" : source \xE0 l'arr\xEAt \xE9cart\xE9e, recherche relanc\xE9e (${e.id})`);
    }).catch((err) => console.warn(`[SeerArr] "${req.title}" (relance) :`, err));
    const inQueue = arriving4 !== null;
    await watchArrival(db, req, observationOf(arriving4), now).then((said) => {
      if (said.length > 0) console.log(`[SeerArr] "${req.title}" annonc\xE9 : ${said.join(", ")}`);
    }).catch((err) => console.warn(`[SeerArr] "${req.title}" (annonce) :`, err));
    const recent = justLeft(req.id, inQueue);
    if (!inQueue && !recent && !idleTurn && req.status !== "downloading") return;
    try {
      await apply(db, req, await decide(cfg, req, inQueue));
    } catch (err) {
      console.warn(`[SeerArr] "${req.title}" :`, err);
    }
  });
}
async function research(cfg, entry, recordId) {
  const server = await getArrServerConfig(cfg.seerrUrl, cfg.seerrApiKey, entry.source);
  return server ? blocklistAndResearch(server, recordId) : false;
}
async function decide(cfg, req, inQueue) {
  const base = { status: req.status, notifiedSeasons: req.notifiedSeasons, inQueue };
  const deleted = deletedFromJellyfin(req);
  if (req.mediaType === "movie") {
    const hasFile = deleted ? false : await radarrHasFile(cfg, req.tmdbId);
    return decideAdvance({ ...base, mediaType: "movie", movieHasFile: hasFile });
  }
  const raw = await sonarrSeriesFacts(cfg, req.tmdbId).catch(() => null);
  const facts = raw && deleted ? withoutDeletedSeasons(raw, req.tmdbId) : raw;
  return decideAdvance({
    ...base,
    mediaType: "tv",
    seasons: facts && facts.size > 0 ? seasonFacts(facts, req.seasons) : null
  });
}
function withoutDeletedSeasons(facts, tmdbId) {
  const whole = goneFromJellyfin("tv", tmdbId);
  const gone = goneSeasonsOf(tmdbId);
  const out = /* @__PURE__ */ new Map();
  for (const [key, fact] of facts) {
    const season = Number(/^S(\d+)E/.exec(key)?.[1]);
    out.set(key, fact.hasFile && (whole || gone.has(season)) ? { ...fact, hasFile: false } : fact);
  }
  return out;
}
function arrivalNotifications(req, d) {
  const out = [];
  if (d.notifyMovie) out.push({ title: req.title, body: `\xAB ${req.title} \xBB ${releasedSuffix("m", false)}`, state: "available" });
  if (d.notifySeasons.length > 0) {
    const requested2 = req.seasons ?? [];
    const arrived = (d.notified ?? req.notifiedSeasons ?? []).filter((s) => requested2.includes(s)).length;
    const n = seasonNotification(req, d.notifySeasons, arrived);
    out.push({ title: n.title, body: n.message, state: "available" });
  }
  return out;
}
async function apply(db, req, d) {
  const notifications = arrivalNotifications(req, d);
  if (d.status === null && d.notified === null && notifications.length === 0) return;
  if (d.status) {
    await updateRequestStatus(db, req.id, d.status, d.completed ? { completedAt: /* @__PURE__ */ new Date() } : void 0);
    console.log(`[SeerArr] "${req.title}" status: ${req.status} \u2192 ${d.status}`);
  }
  for (const n of notifications) {
    await db.core.notification.create({ data: requestNotificationData(req, n, n.state) });
  }
  if (d.notified) await setNotifiedSeasons(db, req.id, d.notified);
  if (notifications.length > 0) await arrivalAnnounced(db, req).catch(() => {
  });
  invalidateRequestCaches(req.jellyfinUserId);
  await upsertContentClaim(db, req.tmdbId, req.jellyfinUserId, req.mediaType, req.title, CLAIM_TTL_SECONDS).catch(() => {
  });
}

// server/seerr-status-map.ts
function mapSeerrStatus(requestStatus, mediaStatus, downloadStatus) {
  if (requestStatus === 3) return "failed";
  if (requestStatus === 4) return "failed";
  if (mediaStatus === 5) return "available";
  if (mediaStatus === 4) return "partially_available";
  if (mediaStatus === 7) return "deleted";
  if (mediaStatus === 1) return "unavailable";
  if (mediaStatus === 3) {
    return downloadStatus && downloadStatus.length > 0 ? "downloading" : "unavailable";
  }
  if (requestStatus === 1) return "sent_to_seer";
  return "approved";
}

// server/worker-sync.ts
var CLAIM_TTL_SECONDS2 = 1800;
async function syncStatuses(db, config) {
  const requests = await getRequestsToSync(db);
  await purgeExpiredContentClaims(db).catch(() => {
  });
  if (requests.length === 0) return;
  let availabilitySyncDone = false;
  for (const request of requests) {
    if (!request.seerrRequestId) continue;
    await upsertContentClaim(
      db,
      request.tmdbId,
      request.jellyfinUserId,
      request.mediaType,
      request.title,
      CLAIM_TTL_SECONDS2
    ).catch(() => {
    });
    try {
      const res = await fetch(
        `${config.seerrUrl}/api/v1/request/${request.seerrRequestId}`,
        { headers: { "X-Api-Key": config.seerrApiKey }, signal: AbortSignal.timeout(1e4) }
      );
      if (!res.ok) {
        if (res.status === 404) {
          await updateRequestStatus(db, request.id, "deleted", {
            lastError: "Demande supprim\xE9e c\xF4t\xE9 Jellyseerr"
          });
          invalidateRequestCaches(request.jellyfinUserId);
        }
        continue;
      }
      const data = await res.json();
      const own = {
        status: data.status,
        seasons: (data.seasons ?? []).map((s) => s.seasonNumber),
        createdAt: data.createdAt ?? null
      };
      if (!arrKnows(request.mediaType)) {
        await watchArrival(db, request, observationOf(aggregateDownloads(data.media?.downloadStatus)), Date.now()).catch(() => {
        });
      }
      const facts = factsWithRequest(request.mediaType, request.tmdbId, own, (data.media?.downloadStatus?.length ?? 0) > 0);
      const mediaStatus = correctMediaStatus(request.mediaType, data.media?.status, facts);
      const globalStatus = mapSeerrStatus(data.status, mediaStatus, data.media?.downloadStatus);
      if (globalStatus === "failed" && request.status !== "failed") {
        await handleFailedSync(db, config, request, data);
        invalidateRequestCaches(request.jellyfinUserId);
        continue;
      }
      if (request.mediaType === "tv" && (request.seasons?.length ?? 0) > 0) {
        await syncTvSeasons(db, config, request, globalStatus, mediaStatus, own);
      } else {
        await syncGlobal(db, request, globalStatus, mediaStatus);
      }
      if (!availabilitySyncDone && request.mediaType === "tv" && (globalStatus === "partially_available" || globalStatus === "downloading")) {
        availabilitySyncDone = true;
        await triggerSeerrJob(config.seerrUrl, config.seerrApiKey, "availability-sync");
      }
    } catch (err) {
      console.warn(`[SeerWorker] Failed to sync request #${request.seerrRequestId}:`, err);
    }
  }
}
async function syncGlobal(db, request, newStatus, mediaStatus) {
  if (newStatus === request.status) return;
  if (arrKnows(request.mediaType) && isDowngrade(request.status, newStatus)) return;
  const extra = { seerrMediaStatus: mediaStatus };
  if (newStatus === "available") extra.completedAt = /* @__PURE__ */ new Date();
  await updateRequestStatus(db, request.id, newStatus, extra);
  invalidateRequestCaches(request.jellyfinUserId);
  const notif = statusNotification(request, newStatus);
  if (notif) {
    await db.core.notification.create({
      data: requestNotificationData(request, { title: notif.title, body: notif.message }, notif.state)
    });
  }
  console.log(`[SeerWorker] "${request.title}" status: ${request.status} \u2192 ${newStatus}`);
}
async function syncTvSeasons(db, config, request, fallbackStatus, mediaStatus, own) {
  const detail = await fetchMediaDetail(config.seerrUrl, config.seerrApiKey, "tv", request.tmdbId);
  const facts = factsWithRequest("tv", request.tmdbId, own);
  const mediaSeasons = detail?.mediaInfo?.seasons?.map((s) => ({
    ...s,
    status: correctSeasonStatus(s.seasonNumber, s.status, facts) ?? s.status
  }));
  const kept = await releaseGoneSeasons(db, request, mediaSeasons);
  if (!kept) return;
  request = kept;
  const newStatus = await notifyAvailableSeasons(db, request, mediaSeasons);
  if (newStatus === null) {
    await syncGlobal(db, request, fallbackStatus, mediaStatus);
    return;
  }
  if (newStatus !== request.status && !(arrKnows("tv") && isDowngrade(request.status, newStatus))) {
    const extra = { seerrMediaStatus: mediaStatus };
    if (newStatus === "available") extra.completedAt = /* @__PURE__ */ new Date();
    await updateRequestStatus(db, request.id, newStatus, extra);
    invalidateRequestCaches(request.jellyfinUserId);
    console.log(`[SeerWorker] "${request.title}" status: ${request.status} \u2192 ${newStatus}`);
  }
}
async function handleFailedSync(db, config, request, data) {
  const retryN = request.retryCount + 1;
  if (retryN < request.maxRetries) {
    await fetch(`${config.seerrUrl}/api/v1/request/${request.seerrRequestId}`, {
      method: "DELETE",
      headers: { "X-Api-Key": config.seerrApiKey },
      signal: AbortSignal.timeout(1e4)
    }).catch(() => {
    });
    if (request.seerrMediaId) {
      await fetch(`${config.seerrUrl}/api/v1/media/${request.seerrMediaId}`, {
        method: "DELETE",
        headers: { "X-Api-Key": config.seerrApiKey },
        signal: AbortSignal.timeout(1e4)
      }).catch(() => {
      });
    }
    await db.execute(
      `UPDATE seer_requests SET updated_at = ${db.sql.now()}, status = 'retry_pending', seerr_request_id = NULL, seerr_media_id = NULL, seerr_media_status = NULL, retry_count = ? WHERE id = ?`,
      retryN,
      request.id
    );
    console.log(`[SeerWorker] Auto-retry "${request.title}" (attempt ${retryN}/${request.maxRetries})`);
  } else {
    await updateRequestStatus(db, request.id, "failed", {
      seerrMediaStatus: data.media?.status,
      retryCount: retryN
    });
    await db.core.notification.create({
      data: requestNotificationData(request, {
        title: request.title,
        body: `\xC9chec d\xE9finitif pour \xAB ${request.title} \xBB apr\xE8s ${request.maxRetries} tentatives`
      }, "failed")
    });
    console.log(`[SeerWorker] "${request.title}" PERMANENTLY FAILED after ${request.maxRetries} retries`);
  }
}
async function retryFailedRequests(db) {
  const failed = await db.query(
    // Les lignes héritées de l'ancien classement (404 → « failed ») ne sont
    // plus recréées non plus : une suppression côté Jellyseerr est acquise.
    `SELECT id, title, retry_count, max_retries FROM seer_requests
     WHERE status = 'failed' AND retry_count < max_retries
       AND (last_error IS NULL OR last_error != 'Request no longer exists on Seerr') ORDER BY id ASC LIMIT 3`
  );
  for (const req of failed) {
    const newRetry = req.retry_count + 1;
    await db.execute(
      `UPDATE seer_requests SET updated_at = ${db.sql.now()}, status = 'retry_pending', seerr_request_id = NULL, seerr_media_id = NULL, seerr_media_status = NULL, retry_count = ? WHERE id = ?`,
      newRetry,
      req.id
    );
    console.log(`[SeerWorker] Auto-retry "${req.title}" (attempt ${newRetry}/${req.max_retries})`);
  }
}
function statusNotification(request, newStatus) {
  switch (newStatus) {
    // Le départ (« en route ») n'est plus annoncé au passage du statut : il
    // attend sa confirmation (arrival/arrival-notices.ts, nourri ci-dessus).
    case "available": {
      const suffix = releasedSuffix(request.mediaType === "movie" ? "m" : "f", false);
      return { type: "request_available", title: request.title, message: `\xAB ${request.title} \xBB ${suffix}`, state: "available" };
    }
    case "failed":
      return { type: "request_declined", title: request.title, message: `Votre demande pour \xAB ${request.title} \xBB a \xE9t\xE9 refus\xE9e`, state: "declined" };
    default:
      return null;
  }
}

// server/cleanup-arr.ts
var LIVE_REQUEST = /* @__PURE__ */ new Set([1, 2, 5]);
async function cleanArrForJob(config, job, media) {
  const arrId = media?.externalServiceId;
  if (!media || !arrId) return "no-target";
  const server = await getArrServerConfig(config.seerrUrl, config.seerrApiKey, job.mediaType === "movie" ? "radarr" : "sonarr");
  if (!server) return "no-target";
  return job.mediaType === "movie" ? cleanMovie(server, arrId, job, media) : cleanSeries(server, arrId, job);
}
async function cleanMovie(server, movieId, job, media) {
  const others = media.requests.filter((r) => r.id !== job.seerrRequestId && !r.is4k && LIVE_REQUEST.has(r.status));
  if (others.length > 0) return "kept";
  await cancelRadarrQueue(server, movieId);
  if (isAutoForget(job.action)) {
    const kept = await unmonitorRadarrMovieWithFile(server, movieId);
    if (kept === "failed") throw new Error("Radarr unmonitor failed");
    if (kept === "unmonitored") return "unmonitored";
  }
  if (!await removeRadarrMovie(server, movieId, job.deleteFiles)) throw new Error("Radarr remove failed");
  return "removed";
}
async function unmonitorRadarrMovieWithFile(server, movieId) {
  try {
    const res = await arrFetch(server, `/api/v3/movie/${movieId}`);
    if (res.status === 404) return "no-file";
    if (!res.ok) return "failed";
    const movie = await res.json();
    if (!movie.hasFile) return "no-file";
    if (movie.monitored === false) return "unmonitored";
    const put3 = await arrFetch(server, `/api/v3/movie/${movieId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...movie, monitored: false })
    });
    return put3.ok ? "unmonitored" : "failed";
  } catch (err) {
    console.warn(`[ArrService] unmonitorRadarrMovieWithFile #${movieId} failed:`, err);
    return "failed";
  }
}
async function cleanSeries(server, seriesId, job) {
  await cancelSonarrQueue(server, seriesId, job.seasons);
  if (!await unmonitorSonarrSeasons(server, seriesId, job.seasons)) throw new Error("Sonarr unmonitor failed");
  if (job.deleteFiles && !await deleteSonarrSeasonFiles(server, seriesId, job.seasons)) {
    throw new Error("Sonarr delete season files failed");
  }
  const outcome = await removeSonarrSeriesIfUnmonitored(server, seriesId, job.deleteFiles, isAutoForget(job.action));
  if (outcome === "failed") throw new Error("Sonarr remove failed");
  return outcome === "removed" ? "removed" : "unmonitored";
}
async function removeRadarrMovie(server, movieId, deleteFiles) {
  try {
    const res = await arrFetch(server, `/api/v3/movie/${movieId}?deleteFiles=${deleteFiles}&addImportExclusion=false`, { method: "DELETE" });
    return res.ok || res.status === 404;
  } catch (err) {
    console.warn(`[ArrService] removeRadarrMovie #${movieId} failed:`, err);
    return false;
  }
}
async function removeSonarrSeriesIfUnmonitored(server, seriesId, deleteFiles, onlyIfEmpty = false) {
  try {
    const res = await arrFetch(server, `/api/v3/series/${seriesId}`);
    if (res.status === 404) return "removed";
    if (!res.ok) return "failed";
    const series = await res.json();
    if ((series.seasons ?? []).some((s) => s.monitored)) return "kept";
    const empty2 = series.statistics?.episodeFileCount === 0;
    if (onlyIfEmpty && !empty2) return "kept";
    const del = await arrFetch(
      server,
      `/api/v3/series/${seriesId}?deleteFiles=${deleteFiles && empty2}&addImportListExclusion=false`,
      { method: "DELETE" }
    );
    return del.ok || del.status === 404 ? "removed" : "failed";
  } catch (err) {
    console.warn(`[ArrService] removeSonarrSeriesIfUnmonitored #${seriesId} failed:`, err);
    return "failed";
  }
}

// server/seerr-media.ts
var CLAIMS_SOMETHING = /* @__PURE__ */ new Set([2, 3, 4, 5]);
async function getSeerrMedia(cfg, mediaType, tmdbId) {
  try {
    const res = await fetch(`${cfg.seerrUrl}/api/v1/${mediaType}/${tmdbId}`, {
      headers: { "X-Api-Key": cfg.seerrApiKey },
      signal: AbortSignal.timeout(1e4)
    });
    if (!res.ok) return null;
    const data = await res.json();
    const m = data.mediaInfo;
    if (!m || typeof m.id !== "number") return null;
    return {
      id: m.id,
      status: m.status ?? 1,
      externalServiceId: m.externalServiceId ?? null,
      serviceId: m.serviceId ?? null,
      requests: (m.requests ?? []).filter((r) => typeof r.id === "number").map((r) => ({ id: r.id, status: r.status ?? 0, is4k: r.is4k === true }))
    };
  } catch {
    return null;
  }
}
async function resetGoneMedia(cfg, mediaType, tmdbId, title) {
  if (!goneFromJellyfin(mediaType, tmdbId)) return false;
  const media = await getSeerrMedia(cfg, mediaType, tmdbId);
  if (!media || media.requests.length > 0 || !CLAIMS_SOMETHING.has(media.status)) return false;
  try {
    const res = await fetch(`${cfg.seerrUrl}/api/v1/media/${media.id}`, {
      method: "DELETE",
      headers: { "X-Api-Key": cfg.seerrApiKey },
      signal: AbortSignal.timeout(1e4)
    });
    if (!res.ok && res.status !== 404) return false;
    console.log(`[SeerWorker] \xAB ${title} \xBB n'est plus dans Jellyfin : son m\xE9dia Jellyseerr est remis \xE0 z\xE9ro (statut ${media.status} p\xE9rim\xE9)`);
    return true;
  } catch {
    return false;
  }
}

// server/seerr-reconcile.ts
async function reconcileSeerrSeasons(db, config, tmdbId, removedSeasons, options = {}) {
  if (removedSeasons.length === 0) return;
  const removed = new Set(removedSeasons);
  const headers = { "X-Api-Key": config.seerrApiKey };
  const res = await fetch(`${config.seerrUrl}/api/v1/tv/${tmdbId}`, {
    headers,
    signal: AbortSignal.timeout(1e4)
  });
  if (res.status === 404) return;
  if (!res.ok) {
    throw new Error(`Jellyseerr GET /tv/${tmdbId} returned ${res.status}`);
  }
  const detail = await res.json();
  for (const req of detail.mediaInfo?.requests ?? []) {
    const seasons = (req.seasons ?? []).map((s) => s.seasonNumber).filter((n) => typeof n === "number");
    if (seasons.length === 0) continue;
    const remaining = seasons.filter((n) => !removed.has(n));
    if (remaining.length === seasons.length) continue;
    if (options.spare?.({ createdAt: req.createdAt, seasons })) continue;
    if (remaining.length === 0) {
      await deleteSeerrRequest(db, config, tmdbId, req.id, seasons);
    } else {
      const put3 = await fetch(`${config.seerrUrl}/api/v1/request/${req.id}`, {
        method: "PUT",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ mediaType: "tv", seasons: remaining }),
        signal: AbortSignal.timeout(1e4)
      });
      if (put3.status === 409 && options.lockedGoesWhole) {
        console.log(
          `[SeerReconcile] tv#${tmdbId} : Jellyseerr ne modifie plus la demande #${req.id} (statut ${req.status}) \u2014 supprim\xE9e en entier pour que S${seasons.filter((n) => removed.has(n)).join(", S")} se redemande(nt)`
        );
        await deleteSeerrRequest(db, config, tmdbId, req.id, seasons);
        continue;
      }
      await afterPut(db, tmdbId, req, seasons, remaining, put3);
    }
  }
}
async function deleteSeerrRequest(db, config, tmdbId, requestId, seasons) {
  const del = await fetch(`${config.seerrUrl}/api/v1/request/${requestId}`, {
    method: "DELETE",
    headers: { "X-Api-Key": config.seerrApiKey },
    signal: AbortSignal.timeout(1e4)
  });
  if (!del.ok && del.status !== 404) {
    throw new Error(`Jellyseerr DELETE /request/${requestId} returned ${del.status}`);
  }
  await db.execute(`DELETE FROM seer_requests WHERE seerr_request_id = ?`, requestId);
  console.log(`[SeerReconcile] tv#${tmdbId} : demande Jellyseerr #${requestId} supprim\xE9e (S${seasons.join(", S")} retir\xE9es)`);
}
async function afterPut(db, tmdbId, req, seasons, remaining, put3) {
  if (put3.status === 409) {
    console.log(
      `[SeerReconcile] tv#${tmdbId} : Jellyseerr ne modifie plus la demande #${req.id} (statut ${req.status}) \u2014 S${seasons.join(", S")} y restent list\xE9es`
    );
  } else if (!put3.ok && put3.status !== 404) {
    const text3 = await put3.text().catch(() => "");
    throw new Error(`Jellyseerr PUT /request/${req.id} returned ${put3.status} ${text3.slice(0, 200)}`);
  } else {
    console.log(`[SeerReconcile] tv#${tmdbId} : demande Jellyseerr #${req.id} r\xE9duite aux saisons S${remaining.join(", S")}`);
  }
  await db.execute(
    `UPDATE seer_requests SET updated_at = ${db.sql.now()}, seasons = ? WHERE seerr_request_id = ?`,
    JSON.stringify(remaining),
    req.id
  );
}

// server/live/forget-guard.ts
function forgetGuardReady() {
  return liveState.libraryReadable && requestIndex.ready;
}
function departureOf(mediaType, tmdbId) {
  return liveState.departures().find((d) => d.mediaType === mediaType && d.tmdbId === tmdbId);
}
function after(createdAt, at) {
  return requestTime(createdAt) !== null && !madeBefore(createdAt, at);
}
function isRerequest(r, mediaType, tmdbId) {
  const dep = departureOf(mediaType, tmdbId);
  if (!dep) return false;
  if (mediaType === "movie" || !r.seasons || r.seasons.length === 0) return after(r.createdAt, dep.at);
  return r.seasons.some((s) => dep.seasons.includes(s) && after(r.createdAt, dep.seasonAt?.get(s) ?? dep.at));
}
function sparedSeasons(tmdbId, seasons, exceptSeerrId) {
  const dep = departureOf("tv", tmdbId);
  const spared = /* @__PURE__ */ new Set();
  for (const s of seasons) if (!dep || !dep.seasons.includes(s)) spared.add(s);
  if (!dep) return spared;
  for (const r of requestIndex.requestsFor("tv", tmdbId) ?? []) {
    if (r.id === exceptSeerrId || !isLiveRequest(r)) continue;
    for (const s of seasons) {
      const covers = r.seasons.length === 0 || r.seasons.includes(s);
      if (covers && after(r.createdAt, dep.seasonAt?.get(s) ?? dep.at)) spared.add(s);
    }
  }
  return spared;
}
function wholeSeriesStillGone(tmdbId, exceptSeerrId) {
  const dep = departureOf("tv", tmdbId);
  if (!dep || !dep.whole) return false;
  return !(requestIndex.requestsFor("tv", tmdbId) ?? []).some((r) => r.id !== exceptSeerrId && isLiveRequest(r) && after(r.createdAt, dep.at));
}
function departedSeasonsOf(tmdbId) {
  return departureOf("tv", tmdbId)?.seasons ?? [];
}
function movieBack(tmdbId) {
  return liveState.libraryReadable && !departureOf("movie", tmdbId);
}

// server/worker-cleanup.ts
var CLEANUP_BATCH = 25;
async function processCleanupQueue(db, config) {
  let done = 0;
  for (let pass = 0; pass < 4; pass++) {
    const jobs = await getPendingCleanups(db, CLEANUP_BATCH);
    if (jobs.length === 0) return done;
    for (const job of jobs) {
      await processCleanupJob(db, config, job);
      done++;
    }
    if (jobs.length < CLEANUP_BATCH) return done;
  }
  return done;
}
function invalidateForJob(job) {
  invalidateRequestCaches(job.jellyfinUserId);
}
async function processCleanupJob(db, config, job) {
  const headers = { "X-Api-Key": config.seerrApiKey };
  try {
    if (job.action === "sync") {
      await triggerSeerrJob(config.seerrUrl, config.seerrApiKey, "availability-sync");
      await resetGoneMedia(config, job.mediaType, job.tmdbId, job.title);
      await updateCleanupJob(db, job.id, "completed");
      invalidateForJob(job);
      console.log(`[SeerWorker] availability-sync re-d\xE9clench\xE9e pour "${job.title}"`);
      return;
    }
    const forget = isAutoForget(job.action);
    if (forget && !forgetGuardReady()) return;
    let target = job;
    let spareArr = false;
    if (forget && job.mediaType === "movie") spareArr = movieBack(job.tmdbId);
    else if (job.action === "forget-series" && wholeSeriesStillGone(job.tmdbId, job.seerrRequestId)) {
      target = { ...job, seasons: null };
    } else if (forget) {
      const aimed = job.seasons ?? departedSeasonsOf(job.tmdbId);
      const spared = sparedSeasons(job.tmdbId, aimed, job.seerrRequestId);
      target = { ...job, seasons: aimed.filter((s) => !spared.has(s)) };
      spareArr = target.seasons.length === 0;
    }
    const media = await getSeerrMedia(config, job.mediaType, job.tmdbId);
    const arr = spareArr ? "kept" : await cleanArrForJob(config, target, media);
    console.log(
      `[SeerWorker] *arr pour "${job.title}" : ${arr} (saisons=${job.seasons ? JSON.stringify(job.seasons) : "toutes"}, fichiers supprim\xE9s=${job.deleteFiles})`
    );
    if (job.seerrRequestId) {
      const delRes = await fetch(
        `${config.seerrUrl}/api/v1/request/${job.seerrRequestId}`,
        { method: "DELETE", headers, signal: AbortSignal.timeout(1e4) }
      );
      if (!delRes.ok && delRes.status !== 404) {
        throw new Error(`Jellyseerr request delete returned ${delRes.status}`);
      }
    }
    if (job.mediaType === "tv" && target.seasons && target.seasons.length > 0) {
      await reconcileSeerrSeasons(db, config, job.tmdbId, target.seasons, forget ? { spare: (r) => isRerequest(r, "tv", job.tmdbId), lockedGoesWhole: true } : {});
    }
    await resetGoneMedia(config, job.mediaType, job.tmdbId, job.title);
    await updateCleanupJob(db, job.id, "completed");
    if (job.requestId) {
      await deleteRequestById(db, job.requestId);
      console.log(`[SeerWorker] Deleted local request ${job.requestId}`);
    }
    await clearPendingCleanup(db, job.id);
    if (job.deleteFiles) {
      await triggerSeerrJob(config.seerrUrl, config.seerrApiKey, "availability-sync");
      for (const delay of [120, 600]) {
        await enqueueCleanup(db, {
          action: "sync",
          mediaType: job.mediaType,
          tmdbId: job.tmdbId,
          title: job.title,
          deleteFiles: false,
          seasons: null,
          delaySeconds: delay,
          // Propagation obligatoire : sans elle, ces jobs enfants naîtraient
          // sans propriétaire et retomberaient sur l'invalidation globale.
          jellyfinUserId: job.jellyfinUserId
        });
      }
    }
    invalidateForJob(job);
    console.log(`[SeerWorker] Cleanup completed for "${job.title}"`);
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : "Unknown error";
    const newRetry = job.retryCount + 1;
    if (newRetry >= job.maxRetries) {
      await updateCleanupJob(db, job.id, "failed", { lastError: errMsg, retryCount: newRetry });
      if (job.requestId) {
        await updateRequestStatus(db, job.requestId, "delete_failed", {
          lastError: `\xC9chec suppression: ${errMsg}`
        });
      }
      await clearPendingCleanup(db, job.id);
      console.warn(`[SeerWorker] Cleanup FAILED permanently for "${job.title}" after ${newRetry} retries`);
    } else {
      const delaySec = Math.min(30 * Math.pow(2, newRetry - 1), 1800);
      const nextRetry = new Date(Date.now() + delaySec * 1e3);
      await updateCleanupJob(db, job.id, "pending", {
        lastError: errMsg,
        retryCount: newRetry,
        nextRetryAt: nextRetry
      });
      console.log(`[SeerWorker] Cleanup retry ${newRetry}/${job.maxRetries} for "${job.title}" in ${delaySec}s`);
    }
  }
}

// server/jellyseerr-user.ts
var SeerrAccountError = class extends Error {
  constructor(message, code) {
    super(message);
    this.code = code;
  }
};
var LINK_CHECK_TTL_MS = 10 * 6e4;
var checkedLinks = /* @__PURE__ */ new Map();
function forgetSeerrUserChecks() {
  checkedLinks.clear();
}
async function seerrUserExists(config, id) {
  const until = checkedLinks.get(id);
  if (until && until > Date.now()) return true;
  try {
    const res = await fetch(`${config.seerrUrl}/api/v1/user/${id}`, {
      headers: { "X-Api-Key": config.seerrApiKey },
      signal: AbortSignal.timeout(8e3)
    });
    if (res.status === 404) return false;
    if (!res.ok) return null;
    checkedLinks.set(id, Date.now() + LINK_CHECK_TTL_MS);
    return true;
  } catch {
    return null;
  }
}
async function resolveJellyseerrUserId(config, db, jellyfinUserId, username) {
  const settings = await getOrCreateUserSettings(db, jellyfinUserId, username);
  if (settings.jellyseerrUserId) {
    if (await seerrUserExists(config, settings.jellyseerrUserId) !== false) return settings.jellyseerrUserId;
    await updateUserSettings(db, jellyfinUserId, { jellyseerrUserId: null, jellyseerrLastSync: null });
  }
  const found = await findJellyseerrUserByJellyfinId(config, jellyfinUserId);
  if (found) {
    await updateUserSettings(db, jellyfinUserId, {
      jellyseerrUserId: found.id,
      jellyseerrLastSync: /* @__PURE__ */ new Date()
    });
    return found.id;
  }
  if (username) {
    const placeholder = await findOrphanPlaceholderByUsername(config, username);
    if (placeholder) {
      await relinkJellyseerrUserToJellyfin(config, placeholder.id, jellyfinUserId);
      await updateUserSettings(db, jellyfinUserId, {
        jellyseerrUserId: placeholder.id,
        jellyseerrLastSync: /* @__PURE__ */ new Date()
      });
      return placeholder.id;
    }
  }
  let importError = null;
  try {
    const imported = await importJellyseerrUserFromJellyfin(config, jellyfinUserId);
    if (imported) {
      await updateUserSettings(db, jellyfinUserId, {
        jellyseerrUserId: imported.id,
        jellyseerrLastSync: /* @__PURE__ */ new Date()
      });
      return imported.id;
    }
  } catch (err) {
    importError = err instanceof Error ? err.message : String(err);
  }
  const refreshed = await findJellyseerrUserByJellyfinId(config, jellyfinUserId);
  if (refreshed) {
    await updateUserSettings(db, jellyfinUserId, {
      jellyseerrUserId: refreshed.id,
      jellyseerrLastSync: /* @__PURE__ */ new Date()
    });
    return refreshed.id;
  }
  try {
    const local = await createPlaceholderJellyseerrUser(config, username || jellyfinUserId);
    await updateUserSettings(db, jellyfinUserId, {
      jellyseerrUserId: local.id,
      jellyseerrLastSync: /* @__PURE__ */ new Date()
    });
    console.warn(`[SeerUsers] Import refus\xE9 par Jellyseerr (${importError ?? "sans r\xE9ponse"}) : compte local #${local.id} pour ${username}`);
    return local.id;
  } catch (err) {
    const why = err instanceof Error ? err.message : String(err);
    throw new SeerrAccountError(
      `Jellyseerr refuse d'importer ce compte depuis Jellyfin${importError ? ` (${importError})` : ""}, et n'a pas voulu cr\xE9er de compte local (${why}). V\xE9rifiez la connexion de Jellyseerr \xE0 Jellyfin (Jellyseerr \u2192 Param\xE8tres \u2192 Jellyfin).`,
      /Email notifications must be enabled/i.test(why) ? "local-needs-email" : "import-and-local-refused"
    );
  }
}
async function findOrphanPlaceholderByUsername(config, username) {
  const all = await listAllJellyseerrUsers(config);
  const target = username.trim().toLowerCase();
  return all.find(
    (u) => !u.jellyfinUserId && (u.username && u.username.trim().toLowerCase() === target || u.jellyfinUsername && u.jellyfinUsername.trim().toLowerCase() === target)
  ) ?? null;
}
async function createPlaceholderJellyseerrUser(config, username) {
  const existing = await findOrphanPlaceholderByUsername(config, username);
  if (existing) return existing;
  const email = `${username.toLowerCase().replace(/[^a-z0-9._-]+/g, "")}@tentacle.local`;
  const res = await fetch(`${config.seerrUrl}/api/v1/user`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Api-Key": config.seerrApiKey },
    body: JSON.stringify({ email, username }),
    signal: AbortSignal.timeout(15e3)
  });
  if (!res.ok) {
    const text3 = await res.text().catch(() => "");
    throw new Error(`Jellyseerr POST /user failed (${res.status}): ${text3.slice(0, 200)}`);
  }
  return await res.json();
}
async function invalidateStaleJellyseerrCache(config, db) {
  const seerUsers = await listAllJellyseerrUsers(config);
  const validIds = new Set(seerUsers.map((u) => u.id));
  const rows = await db.query(
    `SELECT jellyfin_user_id, jellyseerr_user_id FROM seer_user_settings WHERE jellyseerr_user_id IS NOT NULL`
  );
  let invalidated = 0;
  for (const row3 of rows) {
    if (!validIds.has(row3.jellyseerr_user_id)) {
      await db.execute(
        `UPDATE seer_user_settings SET updated_at = ${db.sql.now()}, jellyseerr_user_id = NULL, jellyseerr_last_sync = NULL WHERE jellyfin_user_id = ?`,
        row3.jellyfin_user_id
      );
      invalidated++;
    }
  }
  return invalidated;
}
async function relinkJellyseerrUserToJellyfin(config, jellyseerrUserId, jellyfinUserId) {
  const res = await fetch(`${config.seerrUrl}/api/v1/user/${jellyseerrUserId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", "X-Api-Key": config.seerrApiKey },
    body: JSON.stringify({ jellyfinUserId }),
    signal: AbortSignal.timeout(1e4)
  });
  if (!res.ok) {
    const text3 = await res.text().catch(() => "");
    throw new Error(`Jellyseerr PUT /user/${jellyseerrUserId} failed (${res.status}): ${text3.slice(0, 200)}`);
  }
}
async function findJellyseerrUserByJellyfinId(config, jellyfinUserId) {
  const all = await listAllJellyseerrUsers(config);
  const normalized = (id) => (id || "").toLowerCase().replace(/-/g, "");
  const target = normalized(jellyfinUserId);
  return all.find((u) => normalized(u.jellyfinUserId) === target) ?? null;
}
async function listAllJellyseerrUsers(config) {
  const out = [];
  let skip = 0;
  const take = 100;
  for (let i = 0; i < 10; i++) {
    const res = await fetch(`${config.seerrUrl}/api/v1/user?take=${take}&skip=${skip}`, {
      headers: { "X-Api-Key": config.seerrApiKey },
      signal: AbortSignal.timeout(1e4)
    });
    if (!res.ok) {
      throw new Error(`Jellyseerr GET /user failed: ${res.status}`);
    }
    const data = await res.json();
    const page = data.results ?? [];
    out.push(...page);
    if (page.length < take) break;
    skip += take;
  }
  return out;
}
async function deleteJellyseerrUser(config, id) {
  const res = await fetch(`${config.seerrUrl}/api/v1/user/${id}`, {
    method: "DELETE",
    headers: { "X-Api-Key": config.seerrApiKey },
    signal: AbortSignal.timeout(15e3)
  });
  if (!res.ok && res.status !== 404) {
    const text3 = await res.text().catch(() => "");
    throw new Error(`Jellyseerr DELETE /user/${id} a r\xE9pondu ${res.status}: ${text3.slice(0, 200)}`);
  }
  checkedLinks.delete(id);
}
async function importJellyseerrUserFromJellyfin(config, jellyfinUserId) {
  const res = await fetch(`${config.seerrUrl}/api/v1/user/import-from-jellyfin`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Api-Key": config.seerrApiKey },
    body: JSON.stringify({ jellyfinUserIds: [jellyfinUserId] }),
    signal: AbortSignal.timeout(15e3)
  });
  if (!res.ok) {
    const text3 = await res.text().catch(() => "");
    throw new Error(`Jellyseerr import-from-jellyfin failed (${res.status}): ${text3.slice(0, 200)}`);
  }
  const data = await res.json();
  if (Array.isArray(data) && data.length > 0) return data[0];
  if (!Array.isArray(data) && data && typeof data === "object") return data;
  return null;
}

// server/blocklist.ts
var MEDIA_STATUS_BLOCKLISTED = 6;
var KEYWORD_FETCH_CONCURRENCY = 8;
async function getBlocklistedTags(seerrUrl2, apiKey) {
  return ((await getSeerrMainSettings(seerrUrl2, apiKey)).blocklistedTags ?? "").trim();
}
function parseTagSet(csv) {
  const set = /* @__PURE__ */ new Set();
  for (const part of csv.split(",")) {
    const id = Number(part.trim());
    if (Number.isFinite(id) && id > 0) set.add(id);
  }
  return set;
}
async function getItemKeywordIds(seerrUrl2, apiKey, mediaType, id) {
  return cached(`seerr:kw:${mediaType}:${id}`, 7 * 864e5, async () => {
    try {
      const res = await fetch(`${seerrUrl2}/api/v1/${mediaType}/${id}`, {
        headers: { "X-Api-Key": apiKey },
        signal: AbortSignal.timeout(8e3)
      });
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data.keywords) ? data.keywords.map((k) => k?.id).filter((x) => typeof x === "number") : [];
    } catch {
      return [];
    }
  });
}
async function filterResultsByTags(seerrUrl2, apiKey, results, blockedSet) {
  const afterStatus = results.filter((r) => r?.mediaInfo?.status !== MEDIA_STATUS_BLOCKLISTED);
  let blockedCount = results.length - afterStatus.length;
  const blockedFlags = new Array(afterStatus.length).fill(false);
  const checkable = afterStatus.map((item, idx) => ({ item, idx })).filter(({ item }) => (item.mediaType === "movie" || item.mediaType === "tv") && typeof item.id === "number");
  await mapLimit(checkable, KEYWORD_FETCH_CONCURRENCY, async ({ item, idx }) => {
    const kwIds = await getItemKeywordIds(
      seerrUrl2,
      apiKey,
      item.mediaType,
      item.id
    );
    if (kwIds.some((id) => blockedSet.has(id))) blockedFlags[idx] = true;
  });
  const kept = afterStatus.filter((_, idx) => !blockedFlags[idx]);
  blockedCount += afterStatus.length - kept.length;
  return { kept, blockedCount };
}
function isMaskedTitle(detail, blockedTags) {
  if (detail.mediaInfo?.status === MEDIA_STATUS_BLOCKLISTED) return true;
  return (detail.keywords ?? []).some((k) => typeof k?.id === "number" && blockedTags.has(k.id));
}
async function liftBlocklist(seerrUrl2, apiKey, mediaType, tmdbId) {
  for (const route of ["blocklist", "blacklist"]) {
    try {
      const res = await fetch(`${seerrUrl2}/api/v1/${route}/${tmdbId}?mediaType=${mediaType}`, {
        method: "DELETE",
        headers: { "X-Api-Key": apiKey },
        signal: AbortSignal.timeout(1e4)
      });
      if (res.ok) return true;
      if (res.status !== 404) return false;
    } catch {
      return false;
    }
  }
  return false;
}

// server/live/seerr-unblock.ts
var DEFER_MS = 2 * 6e4;
var MAX_WAIT_MS = 30 * 6e4;
var SYNC_EVERY_MS = 15 * 6e4;
var deferred = /* @__PURE__ */ new Map();
var lastSync = 0;
function deferredRequestIds(now = Date.now()) {
  const out = [];
  for (const [id, d] of deferred) {
    if (now - d.since > MAX_WAIT_MS + DEFER_MS) deferred.delete(id);
    else if (d.until > now) out.push(id);
  }
  return out;
}
function staleSeasons(request, detail) {
  if (request.mediaType !== "tv" || !request.seasons?.length) return [];
  const whole = goneFromJellyfin("tv", request.tmdbId);
  const gone = goneSeasonsOf(request.tmdbId);
  const held = new Map((detail?.mediaInfo?.seasons ?? []).map((s) => [s.seasonNumber, s.status]));
  return request.seasons.filter((s) => {
    if (!whole && !gone.has(s)) return false;
    const status = held.get(s);
    return status !== void 0 && status !== STATUS.UNKNOWN && status !== STATUS.DELETED;
  });
}
function syncSoon(cfg, now) {
  if (now - lastSync < SYNC_EVERY_MS) return;
  lastSync = now;
  void triggerSeerrJob(cfg.seerrUrl, cfg.seerrApiKey, "availability-sync");
  console.log("[VigieLive] Jellyseerr croit encore l\xE0 des saisons supprim\xE9es de Jellyfin : v\xE9rification relanc\xE9e (availability-sync)");
}
async function unblockSeasons(cfg, request, detail, now = Date.now()) {
  const mediaId = detail?.mediaInfo?.id;
  const library = liveState.libraryFact("tv", request.tmdbId, now);
  const live = (detail?.mediaInfo?.requests ?? []).some((r) => {
    const fact = { status: r.status, createdAt: r.createdAt, seasons: (r.seasons ?? []).map((s) => s.seasonNumber) };
    return isLiveRequest(fact) && !spentRequest(fact, library, liveState.policy.wholeSeries);
  });
  if (mediaId && goneFromJellyfin("tv", request.tmdbId) && !live) {
    const res = await fetch(`${cfg.seerrUrl}/api/v1/media/${mediaId}`, {
      method: "DELETE",
      headers: { "X-Api-Key": cfg.seerrApiKey },
      signal: AbortSignal.timeout(1e4)
    }).catch(() => null);
    if (res && (res.ok || res.status === 404)) {
      deferred.delete(request.id);
      console.log(`[VigieLive] \xAB ${request.title} \xBB : fiche p\xE9rim\xE9e de Jellyseerr retir\xE9e (s\xE9rie supprim\xE9e de Jellyfin) \u2014 la demande part`);
      return "send";
    }
  }
  const prior = deferred.get(request.id);
  const since = prior?.since ?? now;
  if (now - since >= MAX_WAIT_MS) {
    deferred.delete(request.id);
    return "send";
  }
  syncSoon(cfg, now);
  deferred.set(request.id, { until: now + DEFER_MS, since });
  return "wait";
}
function refusedForStaleSeasons(request, detail) {
  return staleSeasons(request, detail).length > 0;
}

// server/worker-send.ts
async function processNextRequest(db, config, skipIds) {
  const request = await getNextQueued(db, [...skipIds]);
  if (!request || skipIds.has(request.id)) return null;
  const fresh = await getRequestById(db, request.id);
  if (!fresh || fresh.status !== "queued" && fresh.status !== "retry_pending") return request.id;
  await updateRequestStatus(db, request.id, "processing");
  try {
    const seerrBody = {
      mediaType: request.mediaType,
      mediaId: request.tmdbId
    };
    if (request.mediaType === "tv" && request.seasons) {
      seerrBody.seasons = request.seasons.map(Number);
    }
    const detail = await fetchMediaDetail(config.seerrUrl, config.seerrApiKey, request.mediaType, request.tmdbId);
    if (detail?.mediaInfo?.requests) {
      for (const r of detail.mediaInfo.requests) {
        if (r.status === 3 || r.status === 4) {
          await fetch(`${config.seerrUrl}/api/v1/request/${r.id}`, {
            method: "DELETE",
            headers: { "X-Api-Key": config.seerrApiKey },
            signal: AbortSignal.timeout(1e4)
          }).catch(() => {
          });
        }
      }
    }
    if (staleSeasons(request, detail).length > 0) {
      const ready = await unblockSeasons(config, request, detail);
      if (ready === "wait") {
        await updateRequestStatus(db, request.id, fresh.status);
        console.log(`[SeerWorker] "${request.title}" : Jellyseerr ne voit pas encore la suppression des saisons \u2014 la demande repassera`);
        return request.id;
      }
    }
    if (config.allowMaskedRequests && detail?.mediaInfo?.status === MEDIA_STATUS_BLOCKLISTED) {
      const lifted = await liftBlocklist(
        config.seerrUrl,
        config.seerrApiKey,
        request.mediaType === "tv" ? "tv" : "movie",
        request.tmdbId
      );
      console.log(`[SeerWorker] "${request.title}" : blocage Jellyseerr ${lifted ? "lev\xE9" : "impossible \xE0 lever"} avant la demande`);
    }
    if (request.mediaType === "tv" && detail && isAnimeFromKeywords(detail)) {
      const overrides = await fetchAnimeOverrides(config.seerrUrl, config.seerrApiKey);
      if (overrides) {
        Object.assign(seerrBody, {
          profileId: overrides.profileId,
          rootFolder: overrides.rootFolder,
          tags: overrides.tags
        });
        if (overrides.languageProfileId) seerrBody.languageProfileId = overrides.languageProfileId;
        console.log(`[SeerWorker] Anime detected for "${request.title}", applying overrides`);
      }
    }
    if (request.profileId && config.profiles?.length) {
      const profile = config.profiles.find((p) => p.id === request.profileId);
      if (profile) {
        if (request.mediaType === "movie") {
          if (profile.radarrServerId != null) seerrBody.serverId = profile.radarrServerId;
          if (profile.radarrProfileId != null) seerrBody.profileId = profile.radarrProfileId;
          if (profile.radarrRootFolder) seerrBody.rootFolder = profile.radarrRootFolder;
        } else {
          if (profile.sonarrServerId != null) seerrBody.serverId = profile.sonarrServerId;
          if (profile.sonarrProfileId != null) seerrBody.profileId = profile.sonarrProfileId;
          if (profile.sonarrRootFolder) seerrBody.rootFolder = profile.sonarrRootFolder;
          if (profile.sonarrLanguageProfileId != null) seerrBody.languageProfileId = profile.sonarrLanguageProfileId;
        }
        if (profile.tags !== void 0) {
          seerrBody.tags = profile.tags.length > 0 ? profile.tags : [];
        }
        console.log(`[SeerWorker] Applied profile "${profile.name}" for "${request.title}" (tags: ${JSON.stringify(profile.tags ?? "default")})`);
      }
    }
    const seerUserId = await resolveJellyseerrUserId(
      config,
      db,
      request.jellyfinUserId,
      request.username
    );
    seerrBody.userId = seerUserId;
    const res = await fetch(`${config.seerrUrl}/api/v1/request`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Api-Key": config.seerrApiKey },
      body: JSON.stringify(seerrBody),
      signal: AbortSignal.timeout(15e3)
    });
    if (!res.ok || res.status === 202) {
      const text3 = await res.text().catch(() => "");
      if (text3.includes("No seasons available to request") && refusedForStaleSeasons(request, detail)) {
        await triggerSeerrJob(config.seerrUrl, config.seerrApiKey, "availability-sync");
        throw new Error("Jellyseerr croit encore pr\xE9sentes des saisons supprim\xE9es de Jellyfin");
      }
      if (text3.includes("No seasons available to request")) {
        const mediaStatus = detail?.mediaInfo?.status;
        const localStatus = mediaStatus === 5 ? "available" : mediaStatus === 4 ? "partially_available" : "sent_to_seer";
        await updateRequestStatus(db, request.id, localStatus, {
          seerrMediaId: detail?.mediaInfo?.id,
          seerrMediaStatus: mediaStatus,
          sentAt: /* @__PURE__ */ new Date()
        });
        invalidateRequestCaches(request.jellyfinUserId);
        if (request.mediaType === "tv") {
          await notifyAvailableSeasons(db, request, detail?.mediaInfo?.seasons);
        } else if (mediaStatus === 5) {
          await notifyMovieAvailable(db, request);
        }
        console.log(`[SeerWorker] "${request.title}" : saisons d\xE9j\xE0 pr\xE9sentes c\xF4t\xE9 Jellyseerr \u2014 marqu\xE9 ${localStatus}`);
        return request.id;
      }
      throw new Error(`Seerr returned ${res.status}: ${text3.slice(0, 200)}`);
    }
    const data = await res.json();
    if (config.autoApprove && data.status === 1) await approveSeerrRequest(config, data.id, request.title);
    await updateRequestStatus(db, request.id, "sent_to_seer", {
      seerrRequestId: data.id,
      seerrMediaId: data.media?.id,
      seerrMediaStatus: data.media?.status,
      sentAt: /* @__PURE__ */ new Date()
    });
    invalidateRequestCaches(request.jellyfinUserId);
    await upsertContentClaim(
      db,
      request.tmdbId,
      request.jellyfinUserId,
      request.mediaType,
      request.title,
      1800
    ).catch(() => {
    });
    console.log(`[SeerWorker] Sent request for "${request.title}" (seerr #${data.id})`);
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : "Unknown error";
    const newRetryCount = request.retryCount + 1;
    if (newRetryCount >= request.maxRetries) {
      await updateRequestStatus(db, request.id, "failed", {
        lastError: errMsg,
        retryCount: newRetryCount
      });
      await db.core.notification.create({
        data: requestNotificationData(request, {
          title: request.title,
          body: `Votre demande pour \xAB ${request.title} \xBB a \xE9chou\xE9 apr\xE8s ${newRetryCount} tentatives`
        }, "failed")
      });
      console.warn(`[SeerWorker] Request for "${request.title}" FAILED after ${newRetryCount} retries: ${errMsg}`);
    } else {
      await updateRequestStatus(db, request.id, "retry_pending", {
        lastError: errMsg,
        retryCount: newRetryCount
      });
      console.warn(`[SeerWorker] Request for "${request.title}" retry ${newRetryCount}/${request.maxRetries}: ${errMsg}`);
    }
  }
  return request.id;
}
async function approveSeerrRequest(config, seerrRequestId, title) {
  try {
    const res = await fetch(`${config.seerrUrl}/api/v1/request/${seerrRequestId}/approve`, {
      method: "POST",
      headers: { "X-Api-Key": config.seerrApiKey },
      signal: AbortSignal.timeout(1e4)
    });
    if (res.ok) console.log(`[SeerWorker] "${title}" approuv\xE9e d'office`);
    else console.warn(`[SeerWorker] Auto-approbation refus\xE9e par Jellyseerr pour "${title}" (${res.status})`);
  } catch (err) {
    console.warn(`[SeerWorker] Auto-approbation impossible pour "${title}" :`, err);
  }
}

// server/tmdb-cache.ts
function tmdbKey(ref) {
  return `${ref.mediaType}:${ref.tmdbId}`;
}
var DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
function asDate(v) {
  if (typeof v === "string" && DATE_RE.test(v)) return v;
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  return null;
}
function asNum(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}
function asNumOrNull(v) {
  if (v === null || v === void 0 || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}
function asIdList(v) {
  return String(v ?? "").split(",").map((s) => Number(s.trim())).filter((n) => Number.isFinite(n) && n > 0);
}
function rowToMeta(row3) {
  const ids2 = asIdList(row3.provider_ids);
  return {
    mediaType: row3.media_type === "tv" ? "tv" : "movie",
    tmdbId: Number(row3.tmdb_id),
    title: String(row3.title ?? ""),
    posterPath: row3.poster_path ?? null,
    backdropPath: row3.backdrop_path ?? null,
    overview: row3.overview ?? null,
    releaseDate: asDate(row3.release_date),
    tmdbStatus: row3.tmdb_status ?? null,
    digitalDate: asDate(row3.digital_date),
    theatricalDate: asDate(row3.theatrical_date),
    physicalDate: asDate(row3.physical_date),
    releaseRegion: row3.release_region ?? null,
    nextAirDate: asDate(row3.next_air_date),
    nextSeason: asNum(row3.next_season),
    nextEpisode: asNum(row3.next_episode),
    lastAirDate: asDate(row3.last_air_date),
    networks: row3.networks ?? null,
    providerIds: ids2,
    voteAverage: asNumOrNull(row3.vote_average),
    popularity: asNumOrNull(row3.popularity),
    originalLanguage: row3.original_language || null,
    genreIds: asIdList(row3.genre_ids),
    isAnime: row3.is_anime === 1 || row3.is_anime === true,
    // Millisecondes entières, ou `Date` quand Prisma relit la colonne DATETIME.
    expiresAt: readStoredDate(row3.expires_at)?.toISOString() ?? ""
  };
}
async function getTmdbMetaBulk(db, refs, includeExpired = true) {
  const out = /* @__PURE__ */ new Map();
  if (refs.length === 0) return out;
  const byType = { movie: [], tv: [] };
  for (const r of refs) {
    if (Number.isFinite(r.tmdbId) && r.tmdbId > 0) byType[r.mediaType].push(r.tmdbId);
  }
  const freshOnly = includeExpired ? "" : ` AND expires_at > ${db.sql.now()}`;
  for (const type of ["movie", "tv"]) {
    const ids2 = Array.from(new Set(byType[type]));
    for (const slice2 of chunk(ids2, 500)) {
      if (slice2.length === 0) continue;
      const placeholders = slice2.map(() => "?").join(",");
      const rows = await db.query(
        `SELECT * FROM seer_tmdb_cache
         WHERE media_type = ? AND tmdb_id IN (${placeholders})${freshOnly}`,
        type,
        ...slice2
      );
      for (const row3 of rows) {
        const meta = rowToMeta(row3);
        out.set(tmdbKey(meta), meta);
      }
    }
  }
  return out;
}
var UPSERT_COLS = [
  "media_type",
  "tmdb_id",
  "title",
  "poster_path",
  "backdrop_path",
  "overview",
  "release_date",
  "tmdb_status",
  "digital_date",
  "theatrical_date",
  "physical_date",
  "release_region",
  "next_air_date",
  "next_season",
  "next_episode",
  "last_air_date",
  "networks",
  "provider_ids",
  "vote_average",
  "popularity",
  "original_language",
  "genre_ids",
  "is_anime",
  "expires_at"
];
function roundOrNull(n, digits) {
  if (n === null || n === void 0 || !Number.isFinite(n)) return null;
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}
async function upsertTmdbMetaBulk(db, rows) {
  if (rows.length === 0) return;
  const columns = [...UPSERT_COLS, "fetched_at"];
  const update = columns.filter((c) => c !== "media_type" && c !== "tmdb_id");
  const fetchedAt = db.sql.dateParam(/* @__PURE__ */ new Date());
  for (const slice2 of chunk(rows, 100)) {
    const values = [];
    for (const m of slice2) {
      values.push(
        m.mediaType,
        m.tmdbId,
        m.title.slice(0, 500),
        m.posterPath,
        m.backdropPath,
        m.overview,
        m.releaseDate,
        m.tmdbStatus,
        m.digitalDate,
        m.theatricalDate,
        m.physicalDate,
        m.releaseRegion,
        m.nextAirDate,
        m.nextSeason,
        m.nextEpisode,
        m.lastAirDate,
        m.networks,
        m.providerIds.join(","),
        // Les arrondis que faisaient DECIMAL(3,1) et DECIMAL(8,3) sous MariaDB.
        roundOrNull(m.voteAverage, 1),
        roundOrNull(m.popularity, 3),
        m.originalLanguage ?? null,
        (m.genreIds ?? []).join(",") || null,
        m.isAnime ? 1 : 0,
        db.sql.dateParam(new Date(m.expiresAt)),
        fetchedAt
      );
    }
    await db.execute(
      db.sql.upsert({ table: "seer_tmdb_cache", columns, rows: slice2.length, conflict: ["media_type", "tmdb_id"], update }),
      ...values
    );
  }
}
async function seedTmdbCacheFromLocalRequests(db) {
  const affected = await db.execute(`
    ${db.sql.insertIgnore()} INTO seer_tmdb_cache
      (media_type, tmdb_id, title, poster_path, backdrop_path, overview, release_date, fetched_at, expires_at)
    SELECT r.media_type, r.tmdb_id,
           MAX(r.title), MAX(r.poster_path), MAX(r.backdrop_path), MAX(r.overview),
           NULL, ${db.sql.now()}, ${db.sql.now()}
    FROM seer_requests r
    WHERE r.tmdb_id > 0 AND r.title <> ''
    GROUP BY r.media_type, r.tmdb_id
  `);
  return Number(affected) || 0;
}
async function listStaleTmdbRefs(db, limit) {
  const rows = await db.query(
    `SELECT media_type, tmdb_id FROM seer_tmdb_cache
     WHERE expires_at <= ${db.sql.now()} ORDER BY expires_at ASC, media_type ASC, tmdb_id ASC LIMIT ${Math.max(1, Math.floor(limit))}`
  );
  return rows.map((r) => ({
    mediaType: r.media_type === "tv" ? "tv" : "movie",
    tmdbId: Number(r.tmdb_id)
  }));
}
async function pruneTmdbCache(db, olderThanDays) {
  const days = Math.max(1, Math.floor(olderThanDays));
  const n = await db.execute(`DELETE FROM seer_tmdb_cache WHERE fetched_at < ${db.sql.shiftedNow(-days, "day")}`);
  return Number(n) || 0;
}

// server/tmdb-traits.ts
var KEYWORD_ANIME = 210024;
var GENRE_ANIMATION = 16;
var ORIGINES = /* @__PURE__ */ new Set(["JP", "KR"]);
var LANGUES = /* @__PURE__ */ new Set(["ja", "ko"]);
function lireMotsCles(brut) {
  if (Array.isArray(brut)) return brut;
  const enveloppe = brut;
  return Array.isArray(enveloppe?.results) ? enveloppe.results : [];
}
function lireGenres(raw) {
  if (Array.isArray(raw.genreIds)) return raw.genreIds;
  return (raw.genres ?? []).map((g) => g?.id).filter((id) => typeof id === "number");
}
function detectAnime(raw) {
  if (lireMotsCles(raw.keywords).some((k) => k?.id === KEYWORD_ANIME)) return true;
  const asiatique = LANGUES.has(raw.originalLanguage ?? "") || (raw.originCountry ?? []).some((c) => ORIGINES.has((c ?? "").toUpperCase()));
  return asiatique && lireGenres(raw).includes(GENRE_ANIMATION);
}
function detectAnimeLoose(m) {
  if (m.isAnime === true) return true;
  return detectAnime({
    genreIds: m.genreIds,
    originalLanguage: m.originalLanguage ?? void 0,
    originCountry: m.originCountry
  });
}

// server/tmdb-fetch.ts
var RELEASE_TYPE = {
  PREMIERE: 1,
  THEATRICAL_LIMITED: 2,
  THEATRICAL: 3,
  DIGITAL: 4,
  PHYSICAL: 5,
  TV: 6
};
function toDayString(raw) {
  if (!raw || typeof raw !== "string") return null;
  const day = raw.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : null;
}
function todayString(now = /* @__PURE__ */ new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}
function pickReleaseDates(groups, region) {
  const empty2 = { digital: null, theatrical: null, physical: null, region: null };
  if (!Array.isArray(groups) || groups.length === 0) return empty2;
  const wanted = region.toUpperCase();
  const group2 = groups.find((g) => g.iso_3166_1?.toUpperCase() === wanted) ?? groups.find((g) => g.iso_3166_1?.toUpperCase() === "US") ?? groups[0];
  if (!group2?.release_dates?.length) return empty2;
  const earliest = (types) => {
    let best = null;
    for (const r of group2.release_dates ?? []) {
      if (typeof r.type !== "number" || !types.includes(r.type)) continue;
      const day = toDayString(r.release_date);
      if (day && (best === null || day < best)) best = day;
    }
    return best;
  };
  return {
    digital: earliest([RELEASE_TYPE.DIGITAL]),
    // Une sortie salle limitée ou une avant-première comptent comme « au cinéma ».
    theatrical: earliest([
      RELEASE_TYPE.THEATRICAL,
      RELEASE_TYPE.THEATRICAL_LIMITED,
      RELEASE_TYPE.PREMIERE
    ]),
    physical: earliest([RELEASE_TYPE.PHYSICAL, RELEASE_TYPE.TV]),
    region: group2.iso_3166_1?.toUpperCase() ?? null
  };
}
var DAY = 864e5;
function computeTtlMs(meta, now = Date.now()) {
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const today = todayString(new Date(now));
  if (meta.mediaType === "tv") {
    const status = (meta.tmdbStatus ?? "").toLowerCase();
    if (status === "ended" || status === "canceled" || status === "cancelled") return 30 * DAY;
    if (meta.nextAirDate) {
      if (meta.nextAirDate <= today) return 6 * 36e5;
      const diff = (/* @__PURE__ */ new Date(`${meta.nextAirDate}T00:00:00`)).getTime() - now;
      return clamp(diff + DAY, 6 * 36e5, 7 * DAY);
    }
    return 2 * DAY;
  }
  if (meta.digitalDate && meta.digitalDate <= today) return 30 * DAY;
  if (meta.theatricalDate && meta.theatricalDate <= today) return 3 * DAY;
  if (meta.releaseDate && meta.releaseDate < today) return 30 * DAY;
  return 12 * 36e5;
}
function parseDetailToMeta(raw, ref, region) {
  const isTv = ref.mediaType === "tv";
  const rel = isTv ? { digital: null, theatrical: null, physical: null, region: null } : pickReleaseDates(raw.releases?.results, region);
  const providerIds = [];
  for (const wp of raw.watchProviders ?? []) {
    if (wp.iso_3166_1?.toUpperCase() !== region.toUpperCase()) continue;
    for (const p of wp.flatrate ?? []) {
      const id = p.id ?? p.providerId;
      if (typeof id === "number" && id > 0) providerIds.push(id);
    }
  }
  const meta = {
    mediaType: ref.mediaType,
    tmdbId: ref.tmdbId,
    title: raw.title ?? raw.name ?? "",
    posterPath: raw.posterPath ?? null,
    backdropPath: raw.backdropPath ?? null,
    overview: raw.overview ?? null,
    releaseDate: toDayString(raw.releaseDate ?? raw.firstAirDate),
    tmdbStatus: raw.status ?? null,
    digitalDate: rel.digital,
    theatricalDate: rel.theatrical,
    physicalDate: rel.physical,
    releaseRegion: rel.region,
    nextAirDate: toDayString(raw.nextEpisodeToAir?.airDate),
    nextSeason: raw.nextEpisodeToAir?.seasonNumber ?? null,
    nextEpisode: raw.nextEpisodeToAir?.episodeNumber ?? null,
    lastAirDate: toDayString(raw.lastEpisodeToAir?.airDate),
    networks: (raw.networks ?? []).map((n) => n?.name).filter((n) => !!n).slice(0, 3).join(", ") || null,
    providerIds: Array.from(new Set(providerIds)),
    voteAverage: typeof raw.voteAverage === "number" ? raw.voteAverage : null,
    popularity: typeof raw.popularity === "number" ? raw.popularity : null,
    originalLanguage: raw.originalLanguage ?? null,
    genreIds: (raw.genres ?? []).map((g) => g?.id).filter((id) => typeof id === "number"),
    isAnime: detectAnime(raw),
    expiresAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  meta.expiresAt = new Date(Date.now() + computeTtlMs(meta)).toISOString();
  return meta;
}
async function fetchTmdbMeta(cfg, ref, region) {
  try {
    const res = await fetch(`${cfg.seerrUrl}/api/v1/${ref.mediaType}/${ref.tmdbId}`, {
      headers: { "X-Api-Key": cfg.seerrApiKey },
      signal: AbortSignal.timeout(8e3)
    });
    if (!res.ok) return null;
    return parseDetailToMeta(await res.json(), ref, region);
  } catch {
    return null;
  }
}

// server/tmdb-resolver.ts
var DEFAULT_REGION = "FR";
var inflightMeta = /* @__PURE__ */ new Map();
function fetchOnce(cfg, ref, region) {
  const key = tmdbKey(ref);
  const pending2 = inflightMeta.get(key);
  if (pending2) return pending2;
  const p = fetchTmdbMeta(cfg, ref, region).finally(() => {
    inflightMeta.delete(key);
  });
  inflightMeta.set(key, p);
  return p;
}
function dedupeRefs(refs) {
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const r of refs) {
    if (!r || !Number.isFinite(r.tmdbId) || r.tmdbId <= 0) continue;
    const k = tmdbKey(r);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(r);
  }
  return out;
}
async function resolveTmdbMeta(db, cfg, refs, opts = {}) {
  const unique = dedupeRefs(refs);
  if (unique.length === 0) return { meta: /* @__PURE__ */ new Map(), missing: [] };
  const meta = await getTmdbMetaBulk(db, unique, opts.includeExpired ?? true);
  const missing = unique.filter((r) => !meta.has(tmdbKey(r)));
  const budget = opts.maxFetch ?? 0;
  if (budget <= 0 || !cfg || missing.length === 0) return { meta, missing };
  const toFetch = missing.slice(0, budget);
  const region = opts.region ?? DEFAULT_REGION;
  const fetched = await mapLimit(
    toFetch,
    opts.concurrency ?? DEFAULT_CONCURRENCY,
    (ref) => fetchOnce(cfg, ref, region)
  );
  const ok = fetched.filter((m) => m !== null);
  if (ok.length > 0) {
    await upsertTmdbMetaBulk(db, ok).catch(() => {
    });
    for (const m of ok) meta.set(tmdbKey(m), m);
  }
  return { meta, missing: unique.filter((r) => !meta.has(tmdbKey(r))) };
}
var FAILED_FOR_MS = 10 * 6e4;
var failedUntil = /* @__PURE__ */ new Map();
function hasJustFailed(ref, now = Date.now()) {
  const until = failedUntil.get(tmdbKey(ref));
  if (until === void 0) return false;
  if (until > now) return true;
  failedUntil.delete(tmdbKey(ref));
  return false;
}
var backfillQueue = /* @__PURE__ */ new Set();
var backfillRefs = /* @__PURE__ */ new Map();
var backfillRunning = false;
function pendingBackfillCount() {
  return backfillQueue.size;
}
function scheduleTmdbBackfill(db, cfg, refs, region = DEFAULT_REGION) {
  if (!cfg) return;
  for (const ref of dedupeRefs(refs)) {
    const k = tmdbKey(ref);
    if (backfillQueue.has(k) || hasJustFailed(ref)) continue;
    backfillQueue.add(k);
    backfillRefs.set(k, ref);
  }
  if (backfillRunning || backfillQueue.size === 0) return;
  backfillRunning = true;
  void drainBackfill(db, cfg, region).catch(() => {
  }).finally(() => {
    backfillRunning = false;
  });
}
async function drainBackfill(db, cfg, region) {
  while (backfillQueue.size > 0) {
    const batch = Array.from(backfillQueue).slice(0, 40);
    const refs = batch.map((k) => backfillRefs.get(k)).filter((r) => !!r);
    const fetched = await mapLimit(refs, 4, (ref) => fetchOnce(cfg, ref, region));
    const ok = fetched.filter((m) => m !== null);
    if (ok.length > 0) await upsertTmdbMetaBulk(db, ok).catch(() => {
    });
    refs.forEach((ref, i) => {
      if (fetched[i] === null) failedUntil.set(tmdbKey(ref), Date.now() + FAILED_FOR_MS);
    });
    for (const k of batch) {
      backfillQueue.delete(k);
      backfillRefs.delete(k);
    }
  }
}

// server/seerr-requests-fetch.ts
var PAGE_CONCURRENCY = 4;
async function fetchSeerrRequestsPage(cfg, seerUserId, take, skip, filter = "all") {
  const who = seerUserId == null ? "" : `&requestedBy=${seerUserId}`;
  const url = `${cfg.seerrUrl}/api/v1/request?take=${take}&skip=${skip}&filter=${encodeURIComponent(filter)}&sort=added${who}`;
  const res = await fetch(url, {
    headers: { "X-Api-Key": cfg.seerrApiKey },
    signal: AbortSignal.timeout(1e4)
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(
      `Jellyseerr GET /request${who || " (tous)"} failed: ${res.status} ${body.slice(0, 200)}`
    );
  }
  const data = await res.json();
  return {
    rows: data.results ?? [],
    total: data.pageInfo?.results ?? data.results?.length ?? 0
  };
}
async function fetchAllSeerrRequests(cfg, seerUserId, opts = {}) {
  const take = opts.take ?? 100;
  const maxPages = opts.maxPages ?? 25;
  const filter = opts.filter ?? "all";
  const first = await fetchSeerrRequestsPage(cfg, seerUserId, take, 0, filter);
  if (first.rows.length < take || first.total <= take) {
    return { rows: first.rows, total: first.total || first.rows.length, truncated: false };
  }
  const totalPages = Math.ceil(first.total / take);
  const wanted = Math.min(totalPages, maxPages);
  const skips = Array.from({ length: wanted - 1 }, (_, i) => (i + 1) * take);
  const pages = await mapLimit(
    skips,
    PAGE_CONCURRENCY,
    (skip) => fetchSeerrRequestsPage(cfg, seerUserId, take, skip, filter)
  );
  const rows = [...first.rows];
  for (const page of pages) if (page) rows.push(...page.rows);
  return { rows, total: first.total, truncated: totalPages > maxPages };
}

// server/worker-tmdb.ts
var WARM_BUDGET = 40;
var WARM_CONCURRENCY = 4;
var PRUNE_AFTER_DAYS = 180;
var DISCOVER_MAX_PAGES = 10;
var lastPruneDay = "";
var seeded = false;
async function seedTmdbCacheOnce(db) {
  if (seeded) return;
  seeded = true;
  try {
    const n = await seedTmdbCacheFromLocalRequests(db);
    if (n > 0) console.log(`[SeerTmdb] Seeded ${n} fiches depuis les demandes locales`);
  } catch (err) {
    console.warn("[SeerTmdb] Seed \xE9chou\xE9", err);
  }
}
async function discoverSeerrRefs(db, cfg) {
  const { rows } = await fetchAllSeerrRequests(cfg, null, { maxPages: DISCOVER_MAX_PAGES });
  const refs = [];
  for (const r of rows) {
    if (!r.media?.tmdbId) continue;
    refs.push({ mediaType: r.media.mediaType, tmdbId: r.media.tmdbId });
  }
  const unique = dedupeRefs(refs);
  if (unique.length === 0) return 0;
  const known = await getTmdbMetaBulk(db, unique, true);
  const unknown = unique.filter((r) => !known.has(tmdbKey(r)));
  if (unknown.length > 0) scheduleTmdbBackfill(db, cfg, unknown);
  return unknown.length;
}
async function warmTmdbCache(db, cfg, opts = {}) {
  const budget = opts.budget ?? WARM_BUDGET;
  const region = opts.region ?? DEFAULT_REGION;
  const refs = await listStaleTmdbRefs(db, budget);
  if (refs.length === 0) {
    await pruneOncePerDay(db);
    return { fetched: 0, remaining: 0 };
  }
  const fetched = await mapLimit(refs, WARM_CONCURRENCY, (ref) => fetchTmdbMeta(cfg, ref, region));
  const ok = fetched.filter((m) => m !== null);
  if (ok.length > 0) await upsertTmdbMetaBulk(db, ok);
  await pruneOncePerDay(db);
  return { fetched: ok.length, remaining: Math.max(0, refs.length - ok.length) };
}
async function pruneOncePerDay(db) {
  const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  if (lastPruneDay === today) return;
  lastPruneDay = today;
  try {
    const n = await pruneTmdbCache(db, PRUNE_AFTER_DAYS);
    if (n > 0) console.log(`[SeerTmdb] Purge de ${n} fiches inutilis\xE9es`);
  } catch {
  }
}

// server/jellyfin-auth.ts
function cleanToken(token) {
  return token.replace(/[^\x21-\x7E]/g, "").replace(/"/g, "");
}
function jellyfinAuthHeaders(apiKey) {
  return { Authorization: `MediaBrowser Token="${cleanToken(apiKey)}"` };
}

// server/jellyfin-users.ts
var ACCOUNTS_KEY = "seer:jellyfin:accounts";
var ACCOUNTS_TTL_MS = 3e4;
function normalizeJellyfinId(id) {
  return (id ?? "").toLowerCase().replace(/-/g, "");
}
async function jellyfinCredentials(db) {
  try {
    const rows = await db.query(
      `SELECT "key" AS k, "value" AS v FROM server_config WHERE "key" IN ('jellyfin_url', 'jellyfin_api_key')`
    );
    const url2 = rows.find((r) => r.k === "jellyfin_url")?.v ?? "";
    const apiKey2 = rows.find((r) => r.k === "jellyfin_api_key")?.v ?? "";
    if (url2 && apiKey2) return { url: url2.replace(/\/$/, ""), apiKey: apiKey2 };
  } catch {
  }
  const url = (process.env.JELLYFIN_URL || "").replace(/\/$/, "");
  const apiKey = process.env.JELLYFIN_ADMIN_API_KEY || "";
  return url && apiKey ? { url, apiKey } : null;
}
async function fetchJellyfinAccounts(db) {
  return cached(ACCOUNTS_KEY, ACCOUNTS_TTL_MS, async () => {
    const creds = await jellyfinCredentials(db);
    if (!creds) throw new Error("Jellyfin n'est pas configur\xE9 sur le serveur Tentacle");
    const res = await fetch(`${creds.url}/Users`, {
      headers: jellyfinAuthHeaders(creds.apiKey),
      signal: AbortSignal.timeout(15e3)
    });
    if (!res.ok) throw new Error(`Jellyfin GET /Users a r\xE9pondu ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data)) throw new Error("R\xE9ponse inattendue de Jellyfin (GET /Users)");
    return data.map((u) => ({
      id: u.Id,
      name: u.Name,
      isAdmin: u.Policy?.IsAdministrator === true,
      isDisabled: u.Policy?.IsDisabled === true,
      imageTag: u.PrimaryImageTag ?? null,
      lastActivityDate: u.LastActivityDate ?? null
    }));
  });
}
function forgetJellyfinAccounts() {
  invalidate(ACCOUNTS_KEY);
}

// server/user-sync-plan.ts
var PLACEHOLDER_DOMAIN = "@tentacle.local";
var SEERR_OWNER_ID = 1;
function pendingFixes(plan) {
  return plan.createRows.length + plan.renames.length + plan.clearLinks.length + plan.setLinks.length + plan.removeRows.length;
}
function linkStateOf(row3, seerr) {
  if (!row3?.jellyseerrUserId) return "unlinked";
  if (!seerr) return "linked";
  return seerr.some((s) => s.id === row3.jellyseerrUserId) ? "linked" : "stale";
}
function nameKey(value2) {
  return (value2 ?? "").normalize("NFD").replace(new RegExp("\\p{Diacritic}", "gu"), "").toLowerCase().trim();
}
function namesOf(s) {
  const local = (s.email ?? "").split("@")[0];
  return new Set([s.name, local, ...s.aliases ?? []].map(nameKey).filter(Boolean));
}
function planUserSync(input) {
  const plan = {
    createRows: [],
    renames: [],
    clearLinks: [],
    setLinks: [],
    removeRows: [],
    gone: [],
    missingSeerr: [],
    orphanSeerr: [],
    disabled: []
  };
  const accounts = new Map(input.accounts.map((a) => [normalizeJellyfinId(a.id), a]));
  const rows = new Map(input.rows.map((r) => [normalizeJellyfinId(r.jellyfinUserId), r]));
  const seerrById = new Map((input.seerr ?? []).map((s) => [s.id, s]));
  const seerrByJellyfin = /* @__PURE__ */ new Map();
  for (const s of [...input.seerr ?? []].sort((a, b) => a.id - b.id)) {
    const key = normalizeJellyfinId(s.jellyfinUserId);
    if (key && !seerrByJellyfin.has(key)) seerrByJellyfin.set(key, s);
  }
  const needing = [];
  for (const [key, account] of accounts) {
    const row3 = rows.get(key);
    const ref = { id: row3?.jellyfinUserId ?? account.id, username: account.name };
    if (!row3) plan.createRows.push({ id: account.id, name: account.name });
    else if (account.name && row3.username !== account.name) {
      plan.renames.push({ id: row3.jellyfinUserId, from: row3.username, to: account.name });
    }
    if (account.isDisabled) plan.disabled.push(ref);
    if (!input.seerr) continue;
    const outcome = linkOutcome(row3, account, seerrById.get(row3?.jellyseerrUserId ?? -1), seerrByJellyfin.get(key), accounts);
    const previous = row3?.jellyseerrUserId ?? null;
    if (outcome.clear !== void 0) plan.clearLinks.push({ ...ref, seerrId: outcome.clear });
    if (outcome.set) plan.setLinks.push({ ...ref, seerrId: outcome.set.id, previous, reason: "id" });
    else if (outcome.need) needing.push({ ref, account, previous });
  }
  const adopted = input.seerr ? adoptByName(plan, needing, input.seerr, accounts, rows) : /* @__PURE__ */ new Set();
  if (accounts.size > 0) planDepartures(plan, input, accounts, rows);
  if (input.seerr) plan.orphanSeerr = orphansOf(input.seerr, accounts, rows, plan, adopted);
  return plan;
}
function linkOutcome(row3, account, linked, match, accounts) {
  const linkedId = row3?.jellyseerrUserId ?? null;
  let clear;
  if (linkedId !== null && !linked) {
    clear = linkedId;
  } else if (linked) {
    const owner = normalizeJellyfinId(linked.jellyfinUserId);
    if (!owner || owner === normalizeJellyfinId(account.id) || !accounts.has(owner)) return { need: false };
    clear = linked.id;
  }
  if (match) return { clear, set: match, need: false };
  return { clear, need: !account.isDisabled };
}
function adoptByName(plan, needing, seerr, accounts, rows) {
  const taken = new Set(plan.setLinks.map((l) => l.seerrId));
  for (const [key, row3] of rows) if (row3.jellyseerrUserId && accounts.has(key)) taken.add(row3.jellyseerrUserId);
  const free = seerr.filter((s) => {
    if (s.id === SEERR_OWNER_ID || taken.has(s.id)) return false;
    const owner = normalizeJellyfinId(s.jellyfinUserId);
    return !owner || !accounts.has(owner);
  });
  const byName = /* @__PURE__ */ new Map();
  for (const s of free) for (const n of namesOf(s)) byName.set(n, [...byName.get(n) ?? [], s]);
  const wanted = /* @__PURE__ */ new Map();
  for (const n of needing) wanted.set(nameKey(n.account.name), (wanted.get(nameKey(n.account.name)) ?? 0) + 1);
  const adopted = /* @__PURE__ */ new Set();
  for (const n of needing) {
    const key = nameKey(n.account.name);
    const candidates = (byName.get(key) ?? []).filter((s) => !adopted.has(s.id));
    if (key && candidates.length === 1 && wanted.get(key) === 1) {
      adopted.add(candidates[0].id);
      plan.setLinks.push({ ...n.ref, seerrId: candidates[0].id, previous: n.previous, reason: "name" });
    } else {
      plan.missingSeerr.push(n.ref);
    }
  }
  return adopted;
}
function planDepartures(plan, input, accounts, rows) {
  const seen = /* @__PURE__ */ new Set();
  for (const [key, row3] of rows) {
    seen.add(key);
    if (accounts.has(key)) continue;
    const active = input.activeRequests.get(key) ?? 0;
    const ref = { id: row3.jellyfinUserId, username: row3.username };
    if (active === 0) plan.removeRows.push(ref);
    else plan.gone.push({ ...ref, activeRequests: active, seerrId: row3.jellyseerrUserId });
  }
  for (const [key, active] of input.activeRequests) {
    if (seen.has(key) || accounts.has(key) || active === 0) continue;
    plan.gone.push({ id: key, username: key, activeRequests: active, seerrId: null });
  }
}
function orphansOf(seerr, accounts, rows, plan, adopted) {
  const shown = new Set(plan.gone.map((g) => g.seerrId).filter((id) => id !== null));
  const inUse = new Set(adopted);
  for (const [key, row3] of rows) if (row3.jellyseerrUserId && accounts.has(key)) inUse.add(row3.jellyseerrUserId);
  return seerr.filter((s) => {
    if (s.id === SEERR_OWNER_ID || shown.has(s.id) || inUse.has(s.id)) return false;
    const owner = normalizeJellyfinId(s.jellyfinUserId);
    if (owner) return !accounts.has(owner);
    return (s.email ?? "").toLowerCase().endsWith(PLACEHOLDER_DOMAIN);
  });
}

// server/user-sync.ts
var AUTO_SYNC_EVERY_MINUTES = 30;
var lastReport = null;
var inflight2 = null;
function getLastUserSync() {
  return lastReport;
}
function isUserSyncRunning() {
  return inflight2 !== null;
}
var errorText = (err) => err instanceof Error ? err.message : String(err);
function toSeerrAccount(u) {
  return {
    id: u.id,
    name: u.displayName || u.jellyfinUsername || u.username || u.email || `#${u.id}`,
    email: u.email ?? null,
    jellyfinUserId: u.jellyfinUserId || null,
    requestCount: typeof u.requestCount === "number" ? u.requestCount : null,
    aliases: [u.displayName, u.jellyfinUsername, u.username].filter((n) => !!n)
  };
}
async function collectUserSync(db, cfg) {
  const [accountsResult, seerrResult, rows, activeRequests] = await Promise.all([
    fetchJellyfinAccounts(db).then(
      (accounts) => ({ accounts, error: null }),
      (err) => ({ accounts: null, error: errorText(err) })
    ),
    cfg ? listAllJellyseerrUsers(cfg).then(
      (users) => ({ seerr: users.map(toSeerrAccount), error: null }),
      (err) => ({ seerr: null, error: errorText(err) })
    ) : Promise.resolve({ seerr: null, error: "Jellyseerr n'est pas configur\xE9" }),
    loadLocalRows(db),
    loadActiveRequests(db)
  ]);
  const plan = accountsResult.accounts ? planUserSync({ accounts: accountsResult.accounts, seerr: seerrResult.seerr, rows, activeRequests }) : null;
  return {
    accounts: accountsResult.accounts,
    seerr: seerrResult.seerr,
    rows,
    activeRequests,
    plan,
    jellyfinError: accountsResult.error,
    seerrError: seerrResult.error
  };
}
async function loadLocalRows(db) {
  const rows = await db.query(`SELECT jellyfin_user_id, username, jellyseerr_user_id FROM seer_user_settings`);
  return rows.map((r) => ({
    jellyfinUserId: r.jellyfin_user_id,
    username: r.username,
    jellyseerrUserId: r.jellyseerr_user_id === null ? null : Number(r.jellyseerr_user_id)
  }));
}
async function loadActiveRequests(db) {
  const rows = await db.query(
    `SELECT jellyfin_user_id, COUNT(*) AS cnt FROM seer_requests
     WHERE status NOT IN ('available', 'failed', 'deleted', 'deleting', 'delete_failed')
     GROUP BY jellyfin_user_id`
  );
  const out = /* @__PURE__ */ new Map();
  for (const r of rows) {
    const key = normalizeJellyfinId(r.jellyfin_user_id);
    out.set(key, (out.get(key) ?? 0) + Number(r.cnt));
  }
  return out;
}
function runUserSync(db, cfg, opts) {
  if (inflight2) return inflight2;
  inflight2 = (async () => {
    try {
      const report = await syncOnce(db, cfg, opts);
      lastReport = report;
      return report;
    } finally {
      inflight2 = null;
    }
  })();
  return inflight2;
}
async function syncOnce(db, cfg, opts) {
  const started = Date.now();
  if (opts.trigger === "manual") {
    forgetJellyfinAccounts();
    forgetSeerrUserChecks();
  }
  const snap = await collectUserSync(db, cfg);
  const report = {
    at: (/* @__PURE__ */ new Date()).toISOString(),
    trigger: opts.trigger,
    durationMs: 0,
    jellyfinError: snap.jellyfinError,
    seerrError: snap.seerrError,
    created: [],
    renamed: [],
    linked: [],
    adopted: [],
    unlinked: [],
    removed: [],
    imported: [],
    failures: []
  };
  if (snap.plan) await applyPlan(db, snap.plan, report);
  if (cfg && snap.plan && opts.importMissing) await importMissing(db, cfg, snap.plan, opts.importMissing, report);
  if (pendingFixes(snap.plan ?? emptyPlan()) > 0 || report.imported.length > 0) invalidateRequestCaches();
  report.durationMs = Date.now() - started;
  const touched = report.created.length + report.renamed.length + report.linked.length + report.adopted.length + report.unlinked.length + report.removed.length + report.imported.length;
  if (touched > 0 || report.failures.length > 0) {
    console.log(`[SeerUsers] Synchro ${opts.trigger} : ${touched} correction(s), ${report.failures.length} \xE9chec(s)`);
  }
  return report;
}
function emptyPlan() {
  return {
    createRows: [],
    renames: [],
    clearLinks: [],
    setLinks: [],
    removeRows: [],
    gone: [],
    missingSeerr: [],
    orphanSeerr: [],
    disabled: []
  };
}
async function applyPlan(db, plan, report) {
  const attempt = async (username, action2, onDone) => {
    try {
      await action2();
      onDone();
    } catch (err) {
      report.failures.push({ username, reason: errorText(err) });
    }
  };
  for (const c of plan.createRows) {
    await attempt(c.name, () => getOrCreateUserSettings(db, c.id, c.name).then(() => void 0), () => report.created.push(c.name));
  }
  for (const r of plan.renames) {
    await attempt(r.to, () => updateUserSettings(db, r.id, { username: r.to }), () => report.renamed.push({ from: r.from, to: r.to }));
  }
  for (const l of plan.clearLinks) {
    await attempt(
      l.username,
      () => updateUserSettings(db, l.id, { jellyseerrUserId: null, jellyseerrLastSync: null }),
      () => report.unlinked.push(l.username)
    );
  }
  for (const l of plan.setLinks) {
    await attempt(
      l.username,
      () => updateUserSettings(db, l.id, { jellyseerrUserId: l.seerrId, jellyseerrLastSync: /* @__PURE__ */ new Date() }),
      () => (l.reason === "name" ? report.adopted : report.linked).push(l.username)
    );
  }
  for (const r of plan.removeRows) {
    await attempt(r.username, async () => {
      await db.execute(
        `DELETE FROM seer_user_settings WHERE jellyfin_user_id = ?
           AND NOT EXISTS (
             SELECT 1 FROM seer_requests WHERE seer_requests.jellyfin_user_id = seer_user_settings.jellyfin_user_id
               AND status NOT IN ('available', 'failed', 'deleted', 'deleting', 'delete_failed'))`,
        r.id
      );
    }, () => report.removed.push(r.username));
  }
}
async function importMissing(db, cfg, plan, which, report) {
  const wanted = which === true ? null : new Set(which.map(normalizeJellyfinId));
  const targets = plan.missingSeerr.filter((m) => !wanted || wanted.has(normalizeJellyfinId(m.id)));
  for (const t of targets) {
    try {
      await resolveJellyseerrUserId(cfg, db, t.id, t.username);
      report.imported.push(t.username);
    } catch (err) {
      report.failures.push({ username: t.username, reason: errorText(err) });
    }
  }
}

// server/worker.ts
var timer = null;
var cycleCount = 0;
var dbRef = null;
var getConfigRef = null;
var requestQueueBusy = false;
var requestQueueAgain = false;
var cleanupQueueBusy = false;
async function runRequestQueue(db, config) {
  if (requestQueueBusy) {
    requestQueueAgain = true;
    return;
  }
  requestQueueBusy = true;
  try {
    do {
      requestQueueAgain = false;
      await sendQueued(db, config);
    } while (requestQueueAgain);
  } finally {
    requestQueueBusy = false;
  }
}
async function sendQueued(db, config) {
  const seen = new Set(deferredRequestIds());
  for (let i = 0; i < 10; i++) {
    const processedId = await processNextRequest(db, config, seen);
    if (!processedId) return;
    seen.add(processedId);
  }
}
async function runCleanupQueue(db, config) {
  if (cleanupQueueBusy) return;
  cleanupQueueBusy = true;
  let done = 0;
  try {
    done = await processCleanupQueue(db, config);
  } finally {
    cleanupQueueBusy = false;
  }
  if (done > 0) await runRequestQueue(db, config);
}
function startWorker(db, getConfig) {
  if (timer) return;
  dbRef = db;
  getConfigRef = getConfig;
  async function tick2() {
    const config = await getConfig();
    if (!config || !config.seerrUrl || !config.seerrApiKey) return;
    cycleCount++;
    try {
      await runRequestQueue(db, config);
    } catch (err) {
      console.error("[SeerWorker] Error processing request:", err);
    }
    try {
      await advanceFromArr(db, config);
    } catch (err) {
      console.error("[SeerWorker] Error reading Sonarr/Radarr:", err);
    }
    if (cycleCount % config.syncEvery === 0) {
      try {
        await syncStatuses(db, config);
      } catch (err) {
        console.error("[SeerWorker] Error syncing statuses:", err);
      }
    }
    try {
      await retryFailedRequests(db);
    } catch (err) {
      console.error("[SeerWorker] Error retrying failed requests:", err);
    }
    try {
      await runCleanupQueue(db, config);
    } catch (err) {
      console.error("[SeerWorker] Error processing cleanup queue:", err);
    }
    if (cycleCount === 2 || cycleCount % AUTO_SYNC_EVERY_MINUTES === 0) {
      try {
        await runUserSync(db, config, { trigger: "auto" });
      } catch (err) {
        console.error("[SeerWorker] Error syncing users:", err);
      }
    }
    if (cycleCount % 5 === 0) {
      try {
        await warmTmdbCache(db, config);
      } catch (err) {
        console.error("[SeerWorker] Error warming TMDB cache:", err);
      }
    }
    if (cycleCount % 30 === 0) {
      try {
        const n = await discoverSeerrRefs(db, config);
        if (n > 0) console.log(`[SeerWorker] ${n} fiches d\xE9couvertes hors du plugin`);
      } catch (err) {
        console.error("[SeerWorker] Error discovering Seerr refs:", err);
      }
    }
  }
  setTimeout(() => {
    void seedTmdbCacheOnce(db);
    tick2();
  }, 5e3);
  timer = setInterval(() => {
    tick2();
  }, 6e4);
  console.log("[SeerWorker] Started");
}
function kickWorkerNow() {
  const db = dbRef;
  const getConfig = getConfigRef;
  if (!db || !getConfig) return;
  setTimeout(async () => {
    try {
      const config = await getConfig();
      if (!config || !config.seerrUrl || !config.seerrApiKey) return;
      await Promise.all([
        runRequestQueue(db, config).catch((err) => console.error("[SeerWorker] Kick request queue failed:", err)),
        runCleanupQueue(db, config).catch((err) => console.error("[SeerWorker] Kick cleanup queue failed:", err))
      ]);
    } catch (err) {
      console.error("[SeerWorker] Kick failed:", err);
    }
  }, 50);
}
function stopWorker() {
  if (timer) {
    clearInterval(timer);
    timer = null;
    console.log("[SeerWorker] Stopped");
  }
}
function isWorkerRunning() {
  return timer !== null;
}

// server/request-status.ts
var AVAILABLE2 = 5;
var COMPLETED = 5;
var PARTIAL = 4;
function requestedSeasonsHere(row3, seasonStates) {
  const requested2 = (row3.seasons ?? []).filter((s) => typeof s.seasonNumber === "number");
  if (requested2.length === 0) return "unknown";
  const states = new Map(seasonStates ?? []);
  for (const s of row3.media?.seasons ?? []) {
    if (typeof s.status === "number") states.set(s.seasonNumber, s.status);
  }
  let here = 0;
  let some = 0;
  let known = 0;
  for (const s of requested2) {
    const state2 = states.get(s.seasonNumber);
    if (state2 === AVAILABLE2 || s.status === COMPLETED) here++;
    else if (state2 === PARTIAL) some++;
    if (state2 !== void 0 || s.status === COMPLETED) known++;
  }
  if (here === requested2.length) return "all";
  if (here + some > 0) return "some";
  return known === requested2.length ? "none" : "unknown";
}
function resolveRequestStatus(row3, local, seasonStates, library = "unknown") {
  let status = mapSeerrStatus(row3.status, row3.media?.status, row3.media?.downloadStatus);
  if (status === "partially_available") {
    const here = requestedSeasonsHere(row3, seasonStates);
    if (here === "all") status = "available";
    else if (here === "none") {
      const downloads = row3.media?.downloadStatus;
      status = mapSeerrStatus(row3.status, downloads && downloads.length > 0 ? 3 : 2, downloads);
    }
  }
  if (library === "unknown" && local?.status === "available" && (status === "approved" || status === "unavailable" || status === "deleted")) {
    status = "available";
  }
  return status;
}

// server/live/request-row.ts
function factsOfRow(row3) {
  const type = row3.media?.mediaType === "tv" ? "tv" : row3.media?.mediaType === "movie" ? "movie" : null;
  const tmdbId = Number(row3.media?.tmdbId);
  if (!type || !Number.isSafeInteger(tmdbId) || tmdbId <= 0) return null;
  const downloading = (row3.media?.downloadStatus?.length ?? 0) > 0;
  const own = {
    status: row3.status,
    is4k: row3.is4k === true,
    seasons: (row3.seasons ?? []).map((s) => s.seasonNumber).filter((n) => typeof n === "number"),
    createdAt: row3.createdAt ?? null
  };
  const base = factsFor(type, tmdbId, { downloading });
  return { type, facts: { ...base, requests: [...base.requests ?? [], own] } };
}
function correctRequestRow(row3, seasonStates) {
  const read2 = factsOfRow(row3);
  if (!read2) return { row: row3, seasonStates, library: "unknown" };
  const { facts, type } = read2;
  const library = facts.library.state;
  const mediaStatus = correctMediaStatus(type, row3.media?.status, facts);
  let mediaSeasons = row3.media?.seasons;
  let states = seasonStates;
  let requestSeasons2 = row3.seasons;
  if (type === "tv") {
    const gone = (s) => library === "gone" || facts.library.goneSeasons.has(s);
    mediaSeasons = mediaSeasons?.map((s) => ({ ...s, status: correctSeasonStatus(s.seasonNumber, s.status, facts) }));
    if (states) {
      const next = /* @__PURE__ */ new Map();
      for (const [season, status] of states) next.set(season, correctSeasonStatus(season, status, facts) ?? status);
      states = next;
    }
    requestSeasons2 = requestSeasons2?.map((s) => gone(s.seasonNumber) && s.status === REQUEST.COMPLETED ? { ...s, status: REQUEST.APPROVED } : s);
  }
  if (mediaStatus === row3.media?.status && mediaSeasons === row3.media?.seasons && requestSeasons2 === row3.seasons && states === seasonStates) {
    return { row: row3, seasonStates, library };
  }
  return {
    row: {
      ...row3,
      seasons: requestSeasons2,
      media: row3.media ? { ...row3.media, status: mediaStatus, seasons: mediaSeasons } : row3.media
    },
    seasonStates: states,
    library
  };
}
function resolveLiveStatus(row3, local, seasonStates) {
  const fixed = correctRequestRow(row3, seasonStates);
  return resolveRequestStatus(fixed.row, local, fixed.seasonStates, fixed.library);
}

// server/seerr-unified.ts
function getUser(request) {
  return request.user;
}
function seerrRequestToUnified(sr, detail, localById, fallbackUser, seasonStates) {
  const local = localById.get(sr.id);
  const status = resolveLiveStatus(sr, local, seasonStates);
  const seasons = sr.seasons?.map((s) => s.seasonNumber).filter((n) => typeof n === "number") ?? null;
  const mediaType = sr.media?.mediaType ?? "movie";
  const title = detail?.title ?? detail?.name ?? local?.title ?? `#${sr.id}`;
  const year2 = (detail?.releaseDate ?? detail?.firstAirDate ?? "").slice(0, 4) || null;
  const { summary, items } = aggregateDownloads(sr.media?.downloadStatus);
  return {
    download: summary,
    downloads: items.length > 1 ? items : void 0,
    id: local?.id ?? `seerr-${sr.id}`,
    source: "seerr",
    jellyfinUserId: sr.requestedBy?.jellyfinUserId ?? fallbackUser.jellyfinUserId,
    username: sr.requestedBy?.jellyfinUsername ?? fallbackUser.username,
    mediaType,
    tmdbId: sr.media?.tmdbId ?? 0,
    title,
    posterPath: detail?.posterPath ?? local?.posterPath ?? null,
    backdropPath: detail?.backdropPath ?? local?.backdropPath ?? null,
    overview: detail?.overview ?? local?.overview ?? null,
    year: year2 || local?.year || null,
    seasons: seasons && seasons.length > 0 ? seasons : local?.seasons ?? null,
    status,
    seerrRequestId: sr.id,
    seerrMediaId: sr.media?.id ?? null,
    seerrMediaStatus: sr.media?.status ?? null,
    retryCount: local?.retryCount ?? 0,
    maxRetries: local?.maxRetries ?? 10,
    lastError: local?.lastError ?? null,
    priority: local?.priority ?? 0,
    createdAt: sr.createdAt ?? local?.createdAt ?? (/* @__PURE__ */ new Date()).toISOString(),
    updatedAt: sr.updatedAt ?? local?.updatedAt ?? (/* @__PURE__ */ new Date()).toISOString(),
    sentAt: local?.sentAt ?? null,
    completedAt: local?.completedAt ?? null,
    profileId: local?.profileId ?? null,
    isAnime: local?.isAnime ?? false,
    origin: local?.origin ?? null
  };
}
function localToUnified(r) {
  return {
    id: r.id,
    source: "local",
    jellyfinUserId: r.jellyfinUserId,
    username: r.username,
    mediaType: r.mediaType,
    tmdbId: r.tmdbId,
    title: r.title,
    posterPath: r.posterPath,
    backdropPath: r.backdropPath,
    overview: r.overview,
    year: r.year,
    seasons: r.seasons,
    status: r.status,
    seerrRequestId: r.seerrRequestId,
    seerrMediaId: r.seerrMediaId,
    seerrMediaStatus: r.seerrMediaStatus,
    retryCount: r.retryCount,
    maxRetries: r.maxRetries,
    lastError: r.lastError,
    priority: r.priority,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    sentAt: r.sentAt,
    completedAt: r.completedAt,
    profileId: r.profileId,
    isAnime: r.isAnime,
    origin: r.origin
  };
}
async function fetchSeerrTmdbDetail(config, mediaType, tmdbId) {
  try {
    const res = await fetch(`${config.seerrUrl}/api/v1/${mediaType}/${tmdbId}`, {
      headers: { "X-Api-Key": config.seerrApiKey },
      signal: AbortSignal.timeout(8e3)
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
async function fetchSeerrRequestById(config, seerrId) {
  try {
    const res = await fetch(`${config.seerrUrl}/api/v1/request/${seerrId}`, {
      headers: { "X-Api-Key": config.seerrApiKey },
      signal: AbortSignal.timeout(1e4)
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
function parseRequestId(id) {
  if (id.startsWith("seerr-")) {
    const n = Number(id.slice(6));
    if (Number.isFinite(n)) return { kind: "seerr", seerrId: n };
  }
  return { kind: "local", id };
}

// server/request-delete-seerr.ts
async function deleteSeerrOnlyRequest(db, config, user, seerrId, opts) {
  const seerrReq = await fetchSeerrRequestById(config, seerrId);
  if (!seerrReq) return { ok: false, code: 404, message: "Seerr request not found" };
  if (!user.isAdmin) {
    const settingsRows = await db.query(
      `SELECT jellyseerr_user_id FROM seer_user_settings WHERE jellyfin_user_id = ? LIMIT 1`,
      user.userId
    );
    const myId = settingsRows[0]?.jellyseerr_user_id ?? null;
    if (!myId || seerrReq.requestedBy?.id !== myId) {
      return { ok: false, code: 403, message: "Not your request" };
    }
  }
  const seerrMediaType = seerrReq.media?.mediaType ?? "movie";
  const seerrSeasons = (seerrReq.seasons ?? []).map((s) => s.seasonNumber).filter((n) => typeof n === "number");
  const isSeasonSpecific = seerrMediaType === "tv" && !!opts.seasons && opts.seasons.length > 0;
  const removing = isSeasonSpecific ? opts.seasons : seerrMediaType === "tv" && seerrSeasons.length > 0 ? seerrSeasons : null;
  const remaining = isSeasonSpecific ? seerrSeasons.filter((s) => !removing.includes(s)) : [];
  const partial = isSeasonSpecific && remaining.length > 0;
  await enqueueCleanup(db, {
    action: "delete",
    mediaType: seerrMediaType,
    tmdbId: seerrReq.media?.tmdbId ?? 0,
    title: `#${seerrReq.id}`,
    seerrRequestId: partial ? null : seerrReq.id,
    seerrMediaId: seerrReq.media?.id ?? null,
    deleteFiles: opts.deleteFiles,
    seasons: removing,
    requestId: null,
    jellyfinUserId: user.userId
  });
  return { ok: true, status: partial ? "updated" : "deleting" };
}

// server/series-gaps.ts
var AVAILABLE3 = 5;
var PARTIAL2 = 4;
var PAGE2 = 100;
var MAX_PAGES2 = 10;
async function loadIndex(cfg) {
  const out = /* @__PURE__ */ new Map();
  for (let page = 0; page < MAX_PAGES2; page++) {
    const url = `${cfg.seerrUrl}/api/v1/media?filter=partial&take=${PAGE2}&skip=${page * PAGE2}&sort=mediaAdded`;
    const res = await fetch(url, { headers: { "X-Api-Key": cfg.seerrApiKey }, signal: AbortSignal.timeout(1e4) });
    if (!res.ok) throw new Error(`Jellyseerr GET /media?filter=partial : ${res.status}`);
    const body = await res.json();
    for (const media of body.results ?? []) {
      if (media.mediaType !== "tv" || typeof media.tmdbId !== "number") continue;
      const seasons = /* @__PURE__ */ new Map();
      for (const s of media.seasons ?? []) {
        if (typeof s.seasonNumber === "number" && s.seasonNumber > 0 && typeof s.status === "number") {
          seasons.set(s.seasonNumber, s.status);
        }
      }
      out.set(media.tmdbId, seasons);
    }
    if ((body.pageInfo?.pages ?? 1) <= page + 1) break;
  }
  return out;
}
async function partialSeriesSeasons(cfg) {
  if (!cfg) return /* @__PURE__ */ new Map();
  try {
    return await cached(`series-gaps:${cfg.seerrUrl}`, 6e4, () => loadIndex(cfg), { staleMs: 10 * 6e4 });
  } catch {
    return /* @__PURE__ */ new Map();
  }
}
function gapsOf(seasons) {
  if (!seasons || seasons.size === 0) return null;
  const missing = [];
  const partial = [];
  for (const [season, status] of seasons) {
    if (status === PARTIAL2) partial.push(season);
    else if (status !== AVAILABLE3) missing.push(season);
  }
  if (missing.length === 0 && partial.length === 0) return null;
  return { missing: missing.sort((a, b) => a - b), partial: partial.sort((a, b) => a - b) };
}

// server/requests-list.ts
var LOCAL_PENDING_STATUSES = [
  "queued",
  "processing",
  "retry_pending",
  "failed",
  "deleting",
  "delete_failed"
];
async function buildMergedRows(db, cfg, user, log) {
  const localPendingRows = await db.query(
    `SELECT * FROM seer_requests
     WHERE jellyfin_user_id = ?
       AND status IN (${LOCAL_PENDING_STATUSES.map(() => "?").join(",")})
     ORDER BY created_at DESC, id ASC`,
    user.userId,
    ...LOCAL_PENDING_STATUSES
  );
  const localPending = localPendingRows.map(rowToRequest);
  const localBySeerrId = /* @__PURE__ */ new Map();
  const allLocalRows = await db.query(
    `SELECT * FROM seer_requests WHERE jellyfin_user_id = ? AND seerr_request_id IS NOT NULL`,
    user.userId
  );
  for (const row3 of allLocalRows) {
    const r = rowToRequest(row3);
    if (r.seerrRequestId) localBySeerrId.set(r.seerrRequestId, r);
  }
  let seerrRows = [];
  let seerrUnreachable = false;
  const seasonStatesP = partialSeriesSeasons(cfg);
  try {
    const seerUserId = await resolveJellyseerrUserId(cfg, db, user.userId, user.username);
    const all = await fetchAllSeerrRequests(cfg, seerUserId);
    seerrRows = all.rows;
  } catch (err) {
    seerrUnreachable = true;
    log?.(err, "Seerr fetch failed, falling back to local only");
  }
  return assembleRows(db, { seerrRows, localPending, localBySeerrId, seerrUnreachable }, seasonStatesP);
}
async function assembleRows(db, parts, seasonStatesP) {
  const { seerrRows, localPending, localBySeerrId, seerrUnreachable } = parts;
  const seerrSeenIds = new Set(seerrRows.map((r) => r.id));
  const localOnly = localPending.filter(
    (l) => !l.seerrRequestId || !seerrSeenIds.has(l.seerrRequestId)
  );
  const deletingIds = /* @__PURE__ */ new Set();
  try {
    const pending2 = await db.query(
      `SELECT seerr_request_id FROM seer_cleanup_queue
       WHERE status = 'pending' AND action IN ('delete', 'forget', 'forget-series') AND seerr_request_id IS NOT NULL`
    );
    for (const r of pending2) deletingIds.add(Number(r.seerr_request_id));
  } catch {
  }
  const seasonStates = await seasonStatesP;
  return {
    seerrRows,
    localBySeerrId,
    localOnly,
    deletingIds,
    stats: computeStats(seerrRows, localOnly, localBySeerrId, deletingIds, seasonStates),
    fetchedAt: (/* @__PURE__ */ new Date()).toISOString(),
    seasonStates,
    seerrUnreachable
  };
}
function computeStats(seerrRows, localOnly, localBySeerrId, deletingIds, seasonStates) {
  const byStatus = {};
  const byType = { movie: 0, tv: 0 };
  let total = 0;
  const bump = (status, mediaType) => {
    total++;
    byStatus[status] = (byStatus[status] ?? 0) + 1;
    if (mediaType === "movie") byType.movie++;
    else if (mediaType === "tv") byType.tv++;
  };
  for (const sr of seerrRows) {
    bump(effectiveStatus(sr, localBySeerrId, deletingIds, seasonStates), sr.media?.mediaType);
  }
  for (const l of localOnly) bump(l.status, l.mediaType);
  return { total, byStatus, byType };
}
function effectiveStatus(sr, localBySeerrId, deletingIds, seasonStates) {
  if (deletingIds.has(sr.id)) return "deleting";
  return resolveLiveStatus(sr, localBySeerrId.get(sr.id), seasonStates.get(sr.media?.tmdbId ?? 0));
}
function collectTmdbRefs(rows) {
  const out = [];
  for (const sr of rows.seerrRows) {
    if (sr.media?.tmdbId) out.push({ mediaType: sr.media.mediaType, tmdbId: sr.media.tmdbId });
  }
  for (const l of rows.localOnly) {
    if (l.tmdbId) out.push({ mediaType: l.mediaType, tmdbId: l.tmdbId });
  }
  return out;
}
function metaToDetail(meta) {
  if (!meta) return null;
  return {
    id: meta.tmdbId,
    title: meta.mediaType === "movie" ? meta.title : void 0,
    name: meta.mediaType === "tv" ? meta.title : void 0,
    posterPath: meta.posterPath ?? void 0,
    backdropPath: meta.backdropPath ?? void 0,
    overview: meta.overview ?? void 0,
    releaseDate: meta.mediaType === "movie" ? meta.releaseDate ?? void 0 : void 0,
    firstAirDate: meta.mediaType === "tv" ? meta.releaseDate ?? void 0 : void 0
  };
}
function hydrateRows(rows, meta, user, requesterOf) {
  const out = rows.localOnly.map(localToUnified);
  const viewer = { jellyfinUserId: user.userId, username: user.username };
  for (const sr of rows.seerrRows) {
    if (!sr.media) continue;
    const detail = metaToDetail(meta.get(tmdbKey({ mediaType: sr.media.mediaType, tmdbId: sr.media.tmdbId })));
    const unified = seerrRequestToUnified(
      sr,
      detail,
      rows.localBySeerrId,
      requesterOf ? requesterOf(sr) : viewer,
      rows.seasonStates?.get(sr.media.tmdbId)
    );
    if (rows.deletingIds.has(sr.id)) unified.status = "deleting";
    out.push(unified);
  }
  out.sort((a, b) => b.createdAt > a.createdAt ? 1 : -1);
  return out;
}
function filterAndPaginate(items, query) {
  let filtered = items;
  if (query.type) filtered = filtered.filter((r) => r.mediaType === query.type);
  if (query.status) {
    const wanted = new Set(query.status.split(",").map((s) => s.trim()));
    filtered = filtered.filter((r) => wanted.has(r.status));
  }
  if (query.q) {
    const q = query.q.trim().toLowerCase();
    const matches2 = (r) => (r.title ?? "").toLowerCase().includes(q) || query.byRequester === true && (r.username ?? "").toLowerCase().includes(q);
    if (q) filtered = filtered.filter(matches2);
  }
  const total = filtered.length;
  const offset = (query.page - 1) * query.limit;
  return {
    results: filtered.slice(offset, offset + query.limit),
    total,
    page: query.page,
    pages: Math.max(1, Math.ceil(total / query.limit))
  };
}

// server/requests-page.ts
var PAGE_META_BUDGET = 20;
async function requestsPage(db, config, rows, viewer, query, requesterOf, keep2) {
  const refs = collectTmdbRefs(rows);
  const { meta, missing } = await resolveTmdbMeta(db, config, refs, { maxFetch: 0 });
  const hydrated = hydrateRows(rows, meta, viewer, requesterOf);
  const verdicts = await arrVerdicts(config, hydrated).catch(() => /* @__PURE__ */ new Map());
  let items = withArrStatus(hydrated, verdicts);
  if (keep2) items = await keep2(items);
  let result2 = filterAndPaginate(items, query);
  if (missing.length > 0) {
    const visible2 = new Set(result2.results.map((r) => tmdbKey({ mediaType: r.mediaType, tmdbId: r.tmdbId })));
    const onPage = missing.filter((r) => visible2.has(tmdbKey(r)));
    if (onPage.length > 0) {
      const filled = await resolveTmdbMeta(db, config, onPage, { maxFetch: PAGE_META_BUDGET });
      for (const [k, v] of filled.meta) meta.set(k, v);
      items = withArrStatus(hydrateRows(rows, meta, viewer, requesterOf), verdicts);
      if (keep2) items = await keep2(items);
      result2 = filterAndPaginate(items, query);
    }
    scheduleTmdbBackfill(db, config, missing);
  }
  return {
    ...result2,
    stats: restat(rows.stats, hydrated, verdicts),
    // > 0 : des titres manquent encore, le front repasse plus vite.
    metaPending: pendingBackfillCount()
  };
}

// server/titles/local-seasons.ts
async function localRequestedSeasons(db, userId, tmdbId) {
  const rows = await db.query(
    `SELECT seasons FROM seer_requests
     WHERE jellyfin_user_id = ? AND tmdb_id = ? AND media_type = 'tv'
       AND status NOT IN ('deleted', 'failed', 'available', 'deleting', 'delete_failed')`,
    userId,
    tmdbId
  );
  const seasons = /* @__PURE__ */ new Set();
  for (const r of rows) {
    if (!r.seasons) continue;
    try {
      const arr = typeof r.seasons === "string" ? JSON.parse(r.seasons) : r.seasons;
      if (Array.isArray(arr)) {
        for (const s of arr) {
          const n = Number(s);
          if (Number.isFinite(n)) seasons.add(n);
        }
      }
    } catch {
    }
  }
  return [...seasons].sort((a, b) => a - b);
}

// server/routes-requests-read.ts
var ROWS_TTL_MS = 6e4;
var ROWS_STALE_MS = 6e5;
var rowsCacheKey = (userId) => `seer-cache:${userId}:rows`;
function loadMergedRows(db, cfg, user, log) {
  return cached(rowsCacheKey(user.userId), ROWS_TTL_MS, () => buildMergedRows(db, cfg, user, log), { staleMs: ROWS_STALE_MS });
}
function registerRequestReadRoutes(app, db, getWorkerConfig2) {
  const loadRows = (cfg, user) => loadMergedRows(db, cfg, user, (err, msg) => app.log?.warn?.({ err }, msg));
  app.get("/requests", async (request) => {
    const user = getUser(request);
    const query = request.query;
    const page = Number(query.page) || 1;
    const limit = Math.min(Number(query.limit) || 20, 100);
    const config = await getWorkerConfig2();
    if (!config) {
      const local = await getUserRequests(db, user.userId, { page, limit, mediaType: query.type });
      return { ...local, results: await filterTitles(user.userId, local.results.map(localToUnified), (r) => r) };
    }
    const rows = await loadRows(config, user);
    const keep2 = (items) => filterTitles(user.userId, items, (r) => r);
    return requestsPage(db, config, rows, user, { page, limit, status: query.status, type: query.type, q: query.q }, void 0, keep2);
  });
  app.get("/requests/stats", async (request) => {
    const user = getUser(request);
    const config = await getWorkerConfig2();
    const empty2 = { total: 0, byStatus: {}, byType: { movie: 0, tv: 0 } };
    if (!config) return empty2;
    const hit = peek(rowsCacheKey(user.userId), true);
    if (hit) return hit.stats;
    const rows = await loadRows(config, user);
    return rows.stats;
  });
  app.get("/requests/lookup", async (request) => {
    const user = getUser(request);
    const q = request.query;
    const tmdbId = Number(q.tmdbId);
    if (q.mediaType !== "tv" || !Number.isFinite(tmdbId) || tmdbId <= 0) return { seasons: [] };
    return { seasons: await localRequestedSeasons(db, user.userId, tmdbId) };
  });
}

// server/titles/request-origin.ts
var ORIGIN = /^[a-z][a-z0-9-]{0,15}$/;
var PLATFORM = /^[a-z][a-z0-9-]{0,23}$/;
function readRequestOrigin(body) {
  const raw = body && typeof body === "object" ? body : null;
  const origin = typeof raw?.origin === "string" && ORIGIN.test(raw.origin) ? raw.origin : null;
  if (!origin) return null;
  const platform = typeof raw?.platform === "string" && PLATFORM.test(raw.platform) ? raw.platform : null;
  return { origin, platform };
}
function readOriginFilter(raw) {
  if (raw === void 0) return void 0;
  return typeof raw === "string" && ORIGIN.test(raw) ? raw : "";
}
function ofOrigin(requests, filter) {
  return filter === void 0 ? requests : requests.filter((r) => r.origin === filter);
}
function originOf(request) {
  return request.origin ? { origin: request.origin, platform: request.platform } : null;
}

// server/policy/refusal.ts
var RESTRICTED_TITLE_CODE = "restricted_title";
var RESTRICTED_REFUSAL = {
  code: RESTRICTED_TITLE_CODE,
  errorKey: "seer:errRestrictedTitle",
  message: "This title isn't available for this profile"
};
async function refusedTitle(reply, userId, title) {
  if (await allowsRawTitle(userId, title)) return false;
  reply.status(403).send(RESTRICTED_REFUSAL);
  return true;
}

// server/routes-requests-actions.ts
function registerRequestActionRoutes(app, db, getWorkerConfig2) {
  app.post("/requests/:id/retry", async (request, reply) => {
    const { id } = request.params;
    const user = getUser(request);
    const body = request.body ?? {};
    const forceRedownload = body.forceRedownload === true;
    const parsed = parseRequestId(id);
    const config = await getWorkerConfig2();
    if (parsed.kind === "local") {
      const req = await getRequestById(db, parsed.id);
      if (!req) return reply.status(404).send({ message: "Request not found" });
      if (req.jellyfinUserId !== user.userId && !user.isAdmin) {
        return reply.status(403).send({ message: "Not your request" });
      }
      if (await refusedTitle(reply, user.userId, req)) return reply;
      const newProfileId = body.profileId !== void 0 ? body.profileId : req.profileId;
      if (config) {
        if (req.seerrRequestId) {
          await fetch(`${config.seerrUrl}/api/v1/request/${req.seerrRequestId}`, {
            method: "DELETE",
            headers: { "X-Api-Key": config.seerrApiKey },
            signal: AbortSignal.timeout(1e4)
          }).catch(() => {
          });
        }
        if (forceRedownload && req.seerrMediaId) {
          await fetch(`${config.seerrUrl}/api/v1/media/${req.seerrMediaId}`, {
            method: "DELETE",
            headers: { "X-Api-Key": config.seerrApiKey },
            signal: AbortSignal.timeout(1e4)
          }).catch(() => {
          });
        }
      }
      await deleteRequestById(db, parsed.id);
      const retrySeasons2 = body.seasons && body.seasons.length > 0 ? body.seasons : req.seasons;
      const newReq2 = await createRequest(db, {
        jellyfinUserId: req.jellyfinUserId,
        username: req.username,
        mediaType: req.mediaType,
        tmdbId: req.tmdbId,
        title: req.title,
        posterPath: req.posterPath,
        backdropPath: req.backdropPath,
        overview: req.overview,
        year: req.year,
        seasons: retrySeasons2,
        priority: 1,
        profileId: newProfileId,
        isAnime: req.isAnime,
        origin: originOf(req)
      });
      invalidateRequestCaches(user.userId);
      kickWorkerNow();
      return reply.status(201).send(newReq2);
    }
    if (!config) return reply.status(503).send({ message: "Seerr not configured" });
    const seerrReq = await fetchSeerrRequestById(config, parsed.seerrId);
    if (!seerrReq) {
      invalidateRequestCaches(user.userId);
      return reply.status(404).send({ errorKey: "seer:errRequestGone", message: "Request no longer exists in Jellyseerr" });
    }
    if (!user.isAdmin) {
      const settingsRows = await db.query(
        `SELECT jellyseerr_user_id FROM seer_user_settings WHERE jellyfin_user_id = ? LIMIT 1`,
        user.userId
      );
      const myId = settingsRows[0]?.jellyseerr_user_id ?? null;
      if (!myId || seerrReq.requestedBy?.id !== myId) {
        return reply.status(403).send({ message: "Not your request" });
      }
    }
    const mediaType = seerrReq.media?.mediaType ?? "movie";
    const tmdbId = seerrReq.media?.tmdbId ?? 0;
    if (!tmdbId) return reply.status(400).send({ message: "Cannot retry: missing TMDB id" });
    if (await refusedTitle(reply, user.userId, { mediaType, tmdbId })) return reply;
    const detail = await fetchSeerrTmdbDetail(config, mediaType, tmdbId);
    const title = detail?.title ?? detail?.name ?? `#${seerrReq.id}`;
    await fetch(`${config.seerrUrl}/api/v1/request/${seerrReq.id}`, {
      method: "DELETE",
      headers: { "X-Api-Key": config.seerrApiKey },
      signal: AbortSignal.timeout(1e4)
    }).catch(() => {
    });
    if (forceRedownload && seerrReq.media?.id) {
      await fetch(`${config.seerrUrl}/api/v1/media/${seerrReq.media.id}`, {
        method: "DELETE",
        headers: { "X-Api-Key": config.seerrApiKey },
        signal: AbortSignal.timeout(1e4)
      }).catch(() => {
      });
    }
    const retrySeasons = body.seasons && body.seasons.length > 0 ? body.seasons : seerrReq.seasons?.map((s) => s.seasonNumber) ?? null;
    const newReq = await createRequest(db, {
      jellyfinUserId: user.userId,
      username: user.username,
      mediaType,
      tmdbId,
      title,
      posterPath: detail?.posterPath ?? null,
      backdropPath: detail?.backdropPath ?? null,
      overview: detail?.overview ?? null,
      year: (detail?.releaseDate ?? detail?.firstAirDate ?? "").slice(0, 4) || null,
      seasons: retrySeasons,
      priority: 1,
      profileId: body.profileId ?? null,
      isAnime: false
    });
    invalidateRequestCaches(user.userId);
    kickWorkerNow();
    return reply.status(201).send(newReq);
  });
  app.post("/requests/:id/mark", async (request, reply) => {
    const { id } = request.params;
    const user = getUser(request);
    const body = request.body ?? {};
    const target = body.status;
    if (!target || !["available", "partial", "processing", "unknown"].includes(target)) {
      return reply.status(400).send({ message: "status must be 'available', 'partial', 'processing' or 'unknown'" });
    }
    const config = await getWorkerConfig2();
    if (!config) return reply.status(503).send({ message: "Seerr not configured" });
    const parsed = parseRequestId(id);
    let seerrMediaId = null;
    let ownerJellyfinUserId = null;
    let ownerUsername = null;
    let seerrReq = null;
    if (parsed.kind === "local") {
      const req = await getRequestById(db, parsed.id);
      if (!req) return reply.status(404).send({ message: "Request not found" });
      seerrMediaId = req.seerrMediaId;
      ownerJellyfinUserId = req.jellyfinUserId;
    } else {
      seerrReq = await fetchSeerrRequestById(config, parsed.seerrId);
      if (!seerrReq) {
        invalidateRequestCaches(user.userId);
        return reply.status(404).send({ errorKey: "seer:errRequestGone", message: "Request no longer exists in Jellyseerr" });
      }
      seerrMediaId = seerrReq.media?.id ?? null;
      if (seerrReq.requestedBy?.id) {
        const rows = await db.query(
          `SELECT jellyfin_user_id, username FROM seer_user_settings WHERE jellyseerr_user_id = ? ORDER BY jellyfin_user_id ASC LIMIT 1`,
          seerrReq.requestedBy.id
        );
        ownerJellyfinUserId = rows[0]?.jellyfin_user_id ?? null;
        ownerUsername = rows[0]?.username ?? null;
      }
    }
    if (!seerrMediaId) return reply.status(400).send({ message: "No Jellyseerr media linked" });
    if (!user.isAdmin && ownerJellyfinUserId && ownerJellyfinUserId !== user.userId) {
      return reply.status(403).send({ message: "Not your request" });
    }
    const res = await fetch(`${config.seerrUrl}/api/v1/media/${seerrMediaId}/${target}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Api-Key": config.seerrApiKey },
      body: JSON.stringify({ is4k: false }),
      signal: AbortSignal.timeout(15e3)
    });
    if (!res.ok) {
      const text3 = await res.text().catch(() => "");
      return reply.status(502).send({
        message: `Jellyseerr mark ${target} failed: ${res.status} ${text3.slice(0, 200)}`
      });
    }
    const localStatus = target === "available" ? "available" : target === "partial" ? "partially_available" : "unavailable";
    const extra = target === "available" ? { completedAt: /* @__PURE__ */ new Date() } : void 0;
    if (parsed.kind === "local") {
      await updateRequestStatus(db, parsed.id, localStatus, extra);
    } else if (seerrReq?.media && ownerJellyfinUserId) {
      const existing = await db.query(
        `SELECT id FROM seer_requests WHERE seerr_request_id = ? ORDER BY id ASC LIMIT 1`,
        seerrReq.id
      );
      if (existing.length > 0) {
        await updateRequestStatus(db, existing[0].id, localStatus, extra);
      } else if (target === "available") {
        await insertAvailablePin(db, config, seerrReq, {
          jellyfinUserId: ownerJellyfinUserId,
          username: ownerUsername ?? user.username
        });
      }
    }
    invalidateRequestCaches(user.userId);
    return { success: true, target };
  });
  app.post("/requests/:id/retry-delete", async (request, reply) => {
    const { id } = request.params;
    const user = getUser(request);
    const req = await getRequestById(db, id);
    if (!req) return reply.status(404).send({ message: "Request not found" });
    if (req.jellyfinUserId !== user.userId && !user.isAdmin) {
      return reply.status(403).send({ message: "Not your request" });
    }
    if (req.status !== "delete_failed" && req.status !== "deleting") {
      return reply.status(400).send({ message: "Request is not in a deletable state" });
    }
    await updateRequestStatus(db, id, "deleting", { lastError: "" });
    await enqueueCleanup(db, {
      action: "delete",
      mediaType: req.mediaType,
      tmdbId: req.tmdbId,
      title: req.title,
      seerrRequestId: req.seerrRequestId,
      seerrMediaId: req.seerrMediaId,
      deleteFiles: true,
      requestId: id,
      jellyfinUserId: req.jellyfinUserId
    });
    kickWorkerNow();
    return { success: true };
  });
}
async function insertAvailablePin(db, config, seerrReq, owner) {
  const media = seerrReq.media;
  if (!media) return;
  const detail = await fetchSeerrTmdbDetail(config, media.mediaType, media.tmdbId);
  const seasons = seerrReq.seasons?.map((s) => s.seasonNumber).filter((n) => typeof n === "number") ?? [];
  await db.execute(
    `INSERT INTO seer_requests
      (id, jellyfin_user_id, username, media_type, tmdb_id, title, poster_path,
       backdrop_path, overview, year, seasons, status, seerr_request_id,
       seerr_media_id, seerr_media_status, sent_at, completed_at, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'available', ?, ?, ?,
             ${db.sql.now()}, ${db.sql.now()}, ${db.sql.now()}, ${db.sql.now()})`,
    uuid(),
    owner.jellyfinUserId,
    owner.username,
    media.mediaType,
    media.tmdbId,
    detail?.title ?? detail?.name ?? `#${seerrReq.id}`,
    detail?.posterPath ?? null,
    detail?.backdropPath ?? null,
    detail?.overview ?? null,
    (detail?.releaseDate ?? detail?.firstAirDate ?? "").slice(0, 4) || null,
    seasons.length > 0 ? JSON.stringify(seasons) : null,
    seerrReq.id,
    media.id,
    media.status ?? null
  );
}

// server/routes-requests-forget.ts
var FORGETTABLE = /* @__PURE__ */ new Set(["failed", "delete_failed"]);
async function deleteSeerrRequest2(config, seerrRequestId) {
  await fetch(`${config.seerrUrl}/api/v1/request/${seerrRequestId}`, {
    method: "DELETE",
    headers: { "X-Api-Key": config.seerrApiKey },
    signal: AbortSignal.timeout(1e4)
  }).catch(() => {
  });
}
function registerRequestForgetRoute(app, db, getWorkerConfig2) {
  app.post("/requests/:id/forget", async (request, reply) => {
    const { id } = request.params;
    const user = getUser(request);
    const parsed = parseRequestId(id);
    const config = await getWorkerConfig2();
    if (parsed.kind === "local") {
      const req = await getRequestById(db, parsed.id);
      if (!req) return reply.status(404).send({ message: "Request not found" });
      if (req.jellyfinUserId !== user.userId && !user.isAdmin) {
        return reply.status(403).send({ message: "Not your request" });
      }
      if (!FORGETTABLE.has(req.status)) {
        return reply.status(409).send({ errorKey: "seer:errNotForgettable", message: "Only requests to check can be removed alone" });
      }
      if (config && req.seerrRequestId) await deleteSeerrRequest2(config, req.seerrRequestId);
      await cancelCleanupsForRequest(db, parsed.id);
      await deleteRequestById(db, parsed.id);
      invalidateRequestCaches(req.jellyfinUserId);
      if (req.jellyfinUserId !== user.userId) invalidateRequestCaches(user.userId);
      return { success: true };
    }
    if (!config) return reply.status(503).send({ message: "Seerr not configured" });
    const seerrReq = await fetchSeerrRequestById(config, parsed.seerrId);
    if (!seerrReq) {
      invalidateRequestCaches(user.userId);
      return { success: true };
    }
    if (!user.isAdmin) {
      const rows = await db.query(
        `SELECT jellyseerr_user_id FROM seer_user_settings WHERE jellyfin_user_id = ? LIMIT 1`,
        user.userId
      );
      const myId = rows[0]?.jellyseerr_user_id ?? null;
      if (!myId || seerrReq.requestedBy?.id !== myId) {
        return reply.status(403).send({ message: "Not your request" });
      }
    }
    await deleteSeerrRequest2(config, seerrReq.id);
    invalidateRequestCaches(user.userId);
    return { success: true };
  });
}

// server/titles/request-listener.ts
var listener = null;
function onTitleRequested(fn) {
  listener = fn;
}
function announceTitleRequested(userId, title) {
  const fn = listener;
  if (!fn) return;
  void Promise.resolve().then(() => fn(userId, title)).catch(() => {
  });
}

// server/live/jellyfin-check.ts
var isReal = (it) => it.LocationType !== "Virtual";
var LIMIT = 50;
function tmdbOf(ids2) {
  if (!ids2) return null;
  for (const [key, value2] of Object.entries(ids2)) if (key.toLowerCase() === "tmdb" && value2) return value2;
  return null;
}
var typeOf = (t) => t.mediaType === "movie" ? "Movie" : "Series";
async function jellyfinSession(db) {
  const creds = await jellyfinCredentials(db);
  if (!creds) return null;
  const accounts = await fetchJellyfinAccounts(db);
  const admin = accounts.find((a) => a.isAdmin && !a.isDisabled);
  if (!admin) return null;
  return { base: creds.url, headers: jellyfinAuthHeaders(creds.apiKey), userId: admin.id };
}
async function getItems(s, query, timeoutMs) {
  const res = await fetch(`${s.base}/Users/${encodeURIComponent(s.userId)}/Items?${query}`, {
    headers: s.headers,
    signal: AbortSignal.timeout(timeoutMs)
  });
  if (!res.ok) throw new Error(`Jellyfin GET /Items ${res.status}`);
  const data = await res.json();
  const items = Array.isArray(data.Items) ? data.Items : [];
  return { items, total: typeof data.TotalRecordCount === "number" ? data.TotalRecordCount : items.length };
}
async function findByTmdb(s, t) {
  const params = new URLSearchParams({
    Recursive: "true",
    IncludeItemTypes: typeOf(t),
    AnyProviderIdEquals: `Tmdb.${t.tmdbId}`,
    Fields: "ProviderIds",
    EnableImages: "false",
    EnableUserData: "false",
    Limit: String(LIMIT)
  });
  const { items, total } = await getItems(s, params.toString(), 8e3);
  const match = items.find((it) => tmdbOf(it.ProviderIds) === String(t.tmdbId));
  if (match) return match;
  const filtered = items.every((it) => tmdbOf(it.ProviderIds) === String(t.tmdbId));
  return filtered && total <= LIMIT ? null : void 0;
}
async function wholeIndex(s) {
  const params = new URLSearchParams({
    Recursive: "true",
    IncludeItemTypes: "Movie,Series",
    HasTmdbId: "true",
    Fields: "ProviderIds",
    EnableImages: "false",
    EnableUserData: "false"
  });
  const { items } = await getItems(s, params.toString(), 3e4);
  const out = /* @__PURE__ */ new Map();
  for (const it of items) {
    const tmdb = tmdbOf(it.ProviderIds);
    const type = it.Type === "Movie" ? "movie" : it.Type === "Series" ? "tv" : null;
    if (tmdb && type && !out.has(`${type}:${tmdb}`)) out.set(`${type}:${tmdb}`, it);
  }
  return out;
}
async function seasonsOf2(s, seriesId) {
  const params = new URLSearchParams({
    userId: s.userId,
    IsMissing: "false",
    Fields: "",
    EnableImages: "false",
    EnableUserData: "false"
  });
  const res = await fetch(`${s.base}/Shows/${encodeURIComponent(seriesId)}/Episodes?${params}`, {
    headers: s.headers,
    signal: AbortSignal.timeout(1e4)
  });
  if (!res.ok) throw new Error(`Jellyfin GET /Shows/{id}/Episodes ${res.status}`);
  const data = await res.json();
  const out = /* @__PURE__ */ new Set();
  for (const ep of data.Items ?? []) {
    if (isReal(ep) && typeof ep.ParentIndexNumber === "number") out.add(ep.ParentIndexNumber);
  }
  return out;
}
async function checkInJellyfin(db, targets) {
  const out = /* @__PURE__ */ new Map();
  const keyOf2 = (t) => `${t.mediaType}:${t.tmdbId}`;
  let s = null;
  try {
    s = await jellyfinSession(db);
  } catch {
    s = null;
  }
  if (!s) {
    for (const t of targets) out.set(keyOf2(t), null);
    return out;
  }
  let index = null;
  for (const t of targets) {
    try {
      let item = await findByTmdb(s, t);
      if (item === void 0) {
        index ??= await wholeIndex(s);
        item = index.get(keyOf2(t)) ?? null;
      }
      if (!item?.Id || !isReal(item)) {
        out.set(keyOf2(t), { present: false, presentSeasons: t.mediaType === "tv" ? /* @__PURE__ */ new Set() : void 0 });
        continue;
      }
      if (t.mediaType === "tv") {
        const presentSeasons = await seasonsOf2(s, item.Id);
        out.set(keyOf2(t), { present: presentSeasons.size > 0, presentSeasons });
      } else {
        out.set(keyOf2(t), { present: true });
      }
    } catch {
      out.set(keyOf2(t), null);
    }
  }
  return out;
}

// server/live/local-requests.ts
var CLOSED2 = ["deleted", "deleting", "delete_failed"];
async function forgetLocalRequests(db, seerrRequestIds, reason) {
  const ids2 = [...new Set(seerrRequestIds.filter((n) => Number.isSafeInteger(n) && n > 0))];
  if (ids2.length === 0) return 0;
  let closed = 0;
  for (let i = 0; i < ids2.length; i += 200) {
    const chunk2 = ids2.slice(i, i + 200);
    closed += await db.execute(
      `UPDATE seer_requests SET updated_at = ${db.sql.now()}, status = 'deleted', last_error = ?
       WHERE seerr_request_id IN (${chunk2.map(() => "?").join(", ")})
         AND status NOT IN (${CLOSED2.map(() => "?").join(", ")})`,
      reason,
      ...chunk2,
      ...CLOSED2
    );
  }
  return closed;
}
async function openLocalRequestsFor(db, mediaType, tmdbId) {
  const rows = await db.query(
    `SELECT * FROM seer_requests WHERE media_type = ? AND tmdb_id = ?
       AND status NOT IN (${CLOSED2.map(() => "?").join(", ")})
     ORDER BY created_at ASC, id ASC`,
    mediaType,
    tmdbId,
    ...CLOSED2
  );
  return rows.map(rowToRequest);
}

// server/live/auto-forget-plan.ts
var FORGET_GRACE_MS = 10 * 6e4;
var MASS_WINDOW_MS = 60 * 6e4;
var MASS_TITLES = 20;
function wavesOf(departures2) {
  const sorted = [...departures2].sort((a, b) => a.at - b.at);
  const waves = [];
  let start = 0;
  for (let end = 0; end < sorted.length; end++) {
    while (sorted[end].at - sorted[start].at > MASS_WINDOW_MS) start++;
    if (end - start + 1 <= MASS_TITLES) continue;
    const last = waves[waves.length - 1];
    if (last && sorted[start].at <= last.end) last.end = sorted[end].at;
    else waves.push({ start: sorted[start].at, end: sorted[end].at });
  }
  return waves;
}
function mergeWaves(waves) {
  const out = [];
  for (const w of [...waves].sort((a, b) => a.start - b.start)) {
    const last = out[out.length - 1];
    if (last && w.start <= last.end) last.end = Math.max(last.end, w.end);
    else out.push({ ...w });
  }
  return out;
}
var inWave = (at, waves) => waves.some((w) => at >= w.start && at <= w.end);
function unconfirmedWindows(waves, outages, lastScanEnd) {
  const windows = mergeWaves([...waves, ...outages.map((o) => ({ start: o.start - MASS_WINDOW_MS, end: o.end }))]);
  return windows.filter((w) => lastScanEnd === null || lastScanEnd <= w.end);
}
function forgetCandidates({
  departures: departures2,
  candidates = departures2,
  now,
  graceMs = FORGET_GRACE_MS,
  knownWaves = [],
  outages = [],
  storage = "ok",
  lastScanEnd = null
}) {
  const waves = mergeWaves([...knownWaves, ...wavesOf(departures2)]);
  const unconfirmed = unconfirmedWindows(waves, outages, lastScanEnd);
  const graced = candidates.filter((d) => now - d.at >= graceMs);
  if (storage !== "ok") return { ready: [], held: graced.length, waves, unconfirmed, scanNeeded: false };
  const ready = graced.filter((d) => !inWave(d.at, unconfirmed));
  const scanNeeded = graced.length > ready.length && unconfirmed.some((w) => now - w.end >= graceMs);
  return { ready, held: graced.length - ready.length, waves, unconfirmed, scanNeeded };
}
function seasonDeparture2(dep, season) {
  return dep.seasonAt?.get(season) ?? dep.at;
}
function spentSeasonsOf(r, dep) {
  return r.seasons.filter((s) => dep.seasons.includes(s) && madeBefore(r.createdAt, seasonDeparture2(dep, s)));
}
function goesWhole(dep, wholeSeries) {
  return wholeSeries && dep.mediaType === "tv" && dep.whole;
}
function spentBy(r, dep, wholeSeries = false) {
  if (!isLiveRequest(r)) return false;
  if (goesWhole(dep, wholeSeries)) return madeBefore(r.createdAt, dep.at);
  if (dep.mediaType === "movie" || r.seasons.length === 0) {
    return (dep.mediaType === "movie" || dep.whole) && madeBefore(r.createdAt, dep.at);
  }
  return spentSeasonsOf(r, dep).length > 0;
}
function planJobs(dep, requests, wholeSeries = false) {
  const jobs = [];
  for (const r of requests) {
    if (!spentBy(r, dep, wholeSeries)) continue;
    const base = { localId: r.localId, jellyfinUserId: r.jellyfinUserId };
    if (goesWhole(dep, wholeSeries)) {
      jobs.push({ ...base, seerrRequestId: r.seerrRequestId, seasons: null, whole: true, wholeSeries: true });
      continue;
    }
    if (dep.mediaType === "movie" || r.seasons.length === 0) {
      jobs.push({ ...base, seerrRequestId: r.seerrRequestId, seasons: null, whole: true });
      continue;
    }
    const gone = spentSeasonsOf(r, dep);
    const whole = gone.length === r.seasons.length || r.status === REQUEST.COMPLETED;
    jobs.push({ ...base, seerrRequestId: whole ? r.seerrRequestId : null, seasons: gone, whole });
  }
  return jobs;
}

// server/search/title-store.ts
var FLUSH_EVERY_MS = 3e4;
var FLUSH_AT = 400;
var BATCH = 200;
var pending = [];
var flushTimer = null;
function num2(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}
function rowToRecord(row3) {
  return {
    mediaType: row3.media_type === "tv" ? "tv" : "movie",
    tmdbId: num2(row3.tmdb_id),
    lang: String(row3.lang ?? "en"),
    title: String(row3.title ?? ""),
    originalTitle: row3.original_title ?? null,
    releaseDate: row3.release_date ?? null,
    popularity: num2(row3.popularity),
    voteCount: num2(row3.vote_count),
    voteAverage: num2(row3.vote_average),
    posterPath: row3.poster_path ?? null,
    backdropPath: row3.backdrop_path ?? null,
    originalLanguage: row3.original_language ?? null,
    genreIds: String(row3.genre_ids ?? "").split(",").map(Number).filter((n) => Number.isFinite(n) && n > 0)
  };
}
async function loadTitles(db, index) {
  const rows = await db.query(`SELECT * FROM seer_search_titles`);
  for (const row3 of rows) index.upsert(rowToRecord(row3));
  return rows.length;
}
var TITLE_KEY = ["media_type", "tmdb_id", "lang"];
var TITLE_COLUMNS = [
  ...TITLE_KEY,
  "title",
  "original_title",
  "release_date",
  "popularity",
  "vote_count",
  "vote_average",
  "poster_path",
  "backdrop_path",
  "original_language",
  "genre_ids",
  "updated_at"
];
var TITLE_UPDATE = TITLE_COLUMNS.filter((c) => !TITLE_KEY.includes(c));
function round(n, digits) {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}
async function writeBatch(db, records) {
  for (const part of chunk(records, BATCH)) {
    const now = db.sql.dateParam(/* @__PURE__ */ new Date());
    const values = part.flatMap((r) => [
      r.mediaType,
      r.tmdbId,
      r.lang.slice(0, 8),
      r.title.slice(0, 500),
      r.originalTitle?.slice(0, 500) ?? null,
      r.releaseDate && /^\d{4}-\d{2}-\d{2}$/.test(r.releaseDate) ? r.releaseDate : null,
      // Les arrondis que faisaient les colonnes DECIMAL(10,3) et DECIMAL(3,1) de MariaDB.
      round(Math.min(r.popularity, 9999999), 3),
      r.voteCount,
      round(Math.min(r.voteAverage, 10), 1),
      r.posterPath,
      r.backdropPath,
      r.originalLanguage?.slice(0, 10) ?? null,
      r.genreIds.join(",").slice(0, 120) || null,
      now
    ]);
    await db.execute(db.sql.upsert({ table: "seer_search_titles", columns: TITLE_COLUMNS, rows: part.length, conflict: TITLE_KEY, update: TITLE_UPDATE }), ...values);
  }
}
async function flushTitles(db) {
  if (flushTimer) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }
  if (pending.length === 0) return;
  const batch = pending;
  pending = [];
  try {
    await writeBatch(db, batch);
  } catch (err) {
    console.warn(`[Vigie] Index de recherche non enregistr\xE9 : ${err instanceof Error ? err.message : err}`);
  }
}
function queueTitles(db, records) {
  pending.push(...records);
  if (pending.length >= FLUSH_AT) {
    void flushTitles(db);
    return;
  }
  if (!flushTimer) flushTimer = setTimeout(() => {
    void flushTitles(db);
  }, FLUSH_EVERY_MS);
}
async function readMeta(db, key) {
  const rows = await db.query(
    `SELECT meta_value FROM seer_search_meta WHERE meta_key = ?`,
    key
  );
  return rows[0]?.meta_value ?? null;
}
async function writeMeta(db, key, value2) {
  await db.execute(
    db.sql.upsert({
      table: "seer_search_meta",
      columns: ["meta_key", "meta_value", "updated_at"],
      conflict: ["meta_key"],
      update: ["meta_value", "updated_at"]
    }),
    key,
    value2.slice(0, 500),
    db.sql.dateParam(/* @__PURE__ */ new Date())
  );
}
async function clearTitles(db) {
  pending = [];
  await db.execute(`DELETE FROM seer_search_titles`);
}

// server/live/outages.ts
var META_KEY = "live:storage-outages";
var KEEP_MS = 31 * 864e5;
var MAX_KEPT = 8;
function nextOutages(outages, state2, now) {
  const open = outages.find((o) => o.end === null);
  if (state2 === "down" && !open) {
    return [...outages, { start: now, end: null }].filter((o) => o.end === null || now - o.end < KEEP_MS).slice(-MAX_KEPT);
  }
  if (state2 === "ok" && open) return outages.map((o) => o === open ? { ...o, end: now } : o);
  return null;
}
function outageWindows(outages, now) {
  return outages.map((o) => ({ start: o.start, end: o.end ?? now }));
}
function parse(raw) {
  try {
    const list = JSON.parse(raw ?? "[]");
    if (!Array.isArray(list)) return [];
    return list.flatMap((o) => Array.isArray(o) && Number.isFinite(o[0]) && (o[1] === null || Number.isFinite(o[1])) ? [{ start: Number(o[0]), end: o[1] === null ? null : Number(o[1]) }] : []);
  } catch {
    return [];
  }
}
function createOutageLog(db) {
  let outages = null;
  return {
    async observe(state2, now) {
      if (outages === null) outages = parse(await readMeta(db, META_KEY).catch(() => null));
      const next = nextOutages(outages, state2, now);
      if (next) {
        outages = next;
        await writeMeta(db, META_KEY, JSON.stringify(next.map((o) => [o.start, o.end]))).catch(() => void 0);
      }
      return outages;
    }
  };
}

// server/live/storage-health.ts
import { createHash } from "node:crypto";
var CHECK_TTL_MS = 6e4;
var SEEN_KEY = "live:storage-seen";
var MAX_SEEN = 40;
var fingerprint = (path) => createHash("sha1").update(path).digest("hex").slice(0, 8);
var LIBRARY_SCAN_KEY = "RefreshLibrary";
async function getJson(s, path, timeoutMs = 15e3) {
  const res = await fetch(`${s.base}${path}`, { headers: s.headers, signal: AbortSignal.timeout(timeoutMs) });
  const data = res.ok ? await res.json().catch(() => null) : null;
  return { status: res.status, data };
}
async function libraryLocations(s) {
  const { status, data } = await getJson(s, "/Library/VirtualFolders");
  if (status !== 200 || !Array.isArray(data)) return null;
  const out = /* @__PURE__ */ new Set();
  for (const lib of data) {
    for (const loc of Array.isArray(lib?.Locations) ? lib.Locations : []) if (typeof loc === "string" && loc) out.add(loc);
  }
  return [...out];
}
async function locationState(s, path) {
  const query = new URLSearchParams({ path, includeDirectories: "true", includeFiles: "true" });
  try {
    const { status, data } = await getJson(s, `/Environment/DirectoryContents?${query}`, 2e4);
    if (status === 401 || status === 403) return "unknown";
    if (status >= 400 && status < 500) return "unreachable";
    if (status !== 200 || !Array.isArray(data)) return "unknown";
    return data.length > 0 ? "filled" : "empty";
  } catch {
    return "unknown";
  }
}
function createStorageWatch(db) {
  let seen = null;
  let last = null;
  return async function storage(now = Date.now()) {
    if (last && now - last.at < CHECK_TTL_MS) return last.report;
    if (seen === null) seen = parseSeen(await readMeta(db, SEEN_KEY).catch(() => null));
    const before = seen.length;
    const report = await readStorage(db, seen).catch(() => ({ state: "unknown", down: [] }));
    if (seen.length !== before) {
      seen = seen.slice(-MAX_SEEN);
      await writeMeta(db, SEEN_KEY, JSON.stringify(seen)).catch(() => void 0);
    }
    last = { at: now, report };
    return report;
  };
}
function parseSeen(raw) {
  try {
    const list = JSON.parse(raw ?? "[]");
    return Array.isArray(list) ? list.filter((v) => typeof v === "string") : [];
  } catch {
    return [];
  }
}
async function readStorage(db, seen) {
  const s = await jellyfinSession(db);
  if (!s) return { state: "unknown", down: [] };
  const locations = await libraryLocations(s);
  if (locations === null) return { state: "unknown", down: [] };
  const down = [];
  let unknown = false;
  for (const path of locations) {
    const state2 = await locationState(s, path);
    const id = fingerprint(path);
    if (state2 === "filled") {
      if (!seen.includes(id)) seen.push(id);
    } else if ((state2 === "unreachable" || state2 === "empty") && seen.includes(id)) down.push(path);
    else if (state2 === "unknown") unknown = true;
  }
  if (down.length > 0) return { state: "down", down };
  return { state: unknown ? "unknown" : "ok", down };
}
async function libraryScanState(db) {
  const s = await jellyfinSession(db).catch(() => null);
  if (!s) return null;
  const { status, data } = await getJson(s, "/ScheduledTasks?isHidden=false").catch(() => ({ status: 0, data: null }));
  if (status !== 200 || !Array.isArray(data)) return null;
  const task = data.find((t) => t?.Key === LIBRARY_SCAN_KEY);
  if (!task || typeof task.Id !== "string") return null;
  const result2 = task.LastExecutionResult;
  const end = result2?.Status === "Completed" && result2.EndTimeUtc ? Date.parse(result2.EndTimeUtc) : NaN;
  return { taskId: task.Id, running: task.State === "Running", lastEnd: Number.isFinite(end) ? end : null };
}
async function startLibraryScan(db, taskId) {
  const s = await jellyfinSession(db).catch(() => null);
  if (!s) return false;
  const res = await fetch(`${s.base}/ScheduledTasks/Running/${encodeURIComponent(taskId)}`, {
    method: "POST",
    headers: s.headers,
    signal: AbortSignal.timeout(1e4)
  }).catch(() => null);
  return !!res && res.ok;
}

// server/live/departure-watch.ts
var WAVE_MEMORY_MS = 31 * 864e5;
var SCAN_RETRY_MS = 30 * 6e4;
var WARN_EVERY_MS = 6 * 60 * 6e4;
function jellyfinWatchDeps(db) {
  const storage = createStorageWatch(db);
  return {
    storage,
    scanState: () => libraryScanState(db),
    startScan: (taskId) => startLibraryScan(db, taskId)
  };
}
function createDepartureWatch(db, deps2) {
  const outages = createOutageLog(db);
  let waves = [];
  let lastScanRequest = 0;
  let lastWarn = 0;
  let lastWarnKey = "";
  const warn2 = (key, now, message) => {
    if (key === lastWarnKey && now - lastWarn < WARN_EVERY_MS) return;
    lastWarnKey = key;
    lastWarn = now;
    console.warn(`[VigieLive] ${message}`);
  };
  return async function decide2(open, now) {
    const departures2 = liveState.departures();
    if (open.length === 0) {
      liveState.setSuspect([]);
      return null;
    }
    const storage = await deps2.storage(now);
    const windows = outageWindows(await outages.observe(storage.state, now), now);
    const allWaves = mergeWaves([...waves, ...wavesOf(departures2)]);
    const suspect = open.some((d) => inWave(d.at, unconfirmedWindows(allWaves, windows, null)));
    const scan = suspect ? await deps2.scanState().catch(() => null) : null;
    const plan = forgetCandidates({
      departures: departures2,
      candidates: open,
      now,
      knownWaves: waves,
      outages: windows,
      storage: storage.state,
      lastScanEnd: scan?.lastEnd ?? null
    });
    waves = plan.waves.filter((w) => now - w.end < WAVE_MEMORY_MS);
    liveState.setSuspect(plan.unconfirmed);
    if (storage.state === "down") {
      warn2(
        `down:${storage.down.join("|")}`,
        now,
        `Dossier(s) de Jellyfin injoignable(s) : ${storage.down.join(", ")} \u2014 une panne, pas une suppression. Aucune demande n'est retir\xE9e tant qu'ils ne r\xE9pondent pas.`
      );
    } else if (plan.held > 0) {
      warn2(
        `held:${plan.held}`,
        now,
        `${plan.held} titre(s) partis autour d'une panne ou d'une vague : leurs demandes attendent que Jellyfin ait relu sa biblioth\xE8que.`
      );
    }
    if (plan.scanNeeded && scan && !scan.running && now - lastScanRequest >= SCAN_RETRY_MS) {
      lastScanRequest = now;
      if (await deps2.startScan(scan.taskId).catch(() => false)) {
        console.log("[VigieLive] Analyse de la m\xE9diath\xE8que demand\xE9e \xE0 Jellyfin : ce qui n'en revient pas a bien \xE9t\xE9 supprim\xE9");
      }
    }
    return plan;
  };
}

// server/live/auto-forget.ts
var COOLDOWN_MS = 15 * 6e4;
var TITLES_PER_PASS = 10;
async function titleOf(db, dep, fallback) {
  if (fallback) return fallback;
  const meta = await getTmdbMetaBulk(db, [{ mediaType: dep.mediaType, tmdbId: dep.tmdbId }]).catch(() => null);
  return meta?.get(`${dep.mediaType}:${dep.tmdbId}`)?.title || `${dep.mediaType === "movie" ? "Film" : "S\xE9rie"} #${dep.tmdbId}`;
}
async function pendingCleanupOf(db, seerrRequestId) {
  const rows = await db.query(
    "SELECT id FROM seer_cleanup_queue WHERE status = 'pending' AND seerr_request_id = ? ORDER BY created_at DESC LIMIT 1",
    seerrRequestId
  );
  return rows[0]?.id ?? null;
}
function hasSpentRequest(dep) {
  return (requestIndex.requestsFor(dep.mediaType, dep.tmdbId) ?? []).some((r) => spentBy(r, dep, liveState.policy.wholeSeries));
}
function forgetPolicyOf(config) {
  return { wholeSeries: config.deleteWholeSeries === true };
}
function arriving(queue, dep) {
  if (!queue) return false;
  return queue.items.some((e) => e.mediaType === dep.mediaType && e.tmdbId === dep.tmdbId && (dep.mediaType === "movie" || e.seasonNumber === null || dep.seasons.includes(e.seasonNumber)));
}
function createAutoForget(db, readConfig, deps2 = jellyfinWatchDeps(db)) {
  const handled = /* @__PURE__ */ new Map();
  const decide2 = createDepartureWatch(db, deps2);
  return async function autoForget(cfg, now) {
    liveState.setPolicy(forgetPolicyOf(readConfig()));
    if (!requestIndex.ready || !liveState.libraryReadable) return;
    for (const [key, at] of handled) if (now - at > COOLDOWN_MS) handled.delete(key);
    const open = liveState.departures().filter((d) => !handled.has(`${d.mediaType}:${d.tmdbId}`)).filter(hasSpentRequest);
    const plan = await decide2(open, now);
    const pending2 = plan?.ready ?? [];
    if (pending2.length === 0) return;
    const queue = await queueSnapshot(cfg).catch(() => null);
    const targets = pending2.filter((d) => !arriving(queue, d)).slice(0, TITLES_PER_PASS);
    if (targets.length === 0) return;
    const checks = await checkInJellyfin(db, targets.map((d) => ({ mediaType: d.mediaType, tmdbId: d.tmdbId, seasons: d.seasons })));
    let enqueued = 0;
    for (const dep of targets) {
      const key = `${dep.mediaType}:${dep.tmdbId}`;
      const check2 = checks.get(key);
      if (!check2) continue;
      handled.set(key, now);
      let effective = dep;
      if (dep.mediaType === "movie" || dep.whole) {
        if (check2.present) continue;
      } else {
        const gone = dep.seasons.filter((s) => !check2.presentSeasons?.has(s));
        if (gone.length === 0) continue;
        effective = { ...dep, seasons: gone };
      }
      enqueued += (await forgetTitle(db, effective, "le titre a quitt\xE9 Jellyfin")).length;
    }
    if (enqueued > 0) {
      invalidateRequestCaches();
      kickWorkerNow();
    }
  };
}
async function forgetSpentNow(db, mediaType, tmdbId, seasons) {
  if (!requestIndex.ready || !liveState.libraryReadable) return [];
  const dep = liveState.departures().find((d) => d.mediaType === mediaType && d.tmdbId === tmdbId);
  if (!dep) return [];
  const fact = liveState.libraryFact(mediaType, tmdbId);
  let effective;
  if (fact.state === "gone") effective = dep;
  else if (fact.state === "present" && mediaType === "tv") effective = { ...dep, seasons: dep.seasons.filter((s) => fact.goneSeasons.has(s)), whole: false };
  else return [];
  if (mediaType === "tv" && seasons && seasons.length > 0 && !(effective.whole && liveState.policy.wholeSeries)) {
    effective = { ...effective, seasons: effective.seasons.filter((s) => seasons.includes(s)), whole: false };
  }
  if (mediaType === "tv" && effective.seasons.length === 0) return [];
  if (!hasSpentRequest(effective)) return [];
  const jobs = await forgetTitle(db, effective, "redemand\xE9");
  if (jobs.length > 0) invalidateRequestCaches();
  return jobs;
}
async function forgetTitle(db, dep, why) {
  const indexed = requestIndex.requestsFor(dep.mediaType, dep.tmdbId) ?? [];
  const locals = await openLocalRequestsFor(db, dep.mediaType, dep.tmdbId);
  const localBySeerr = new Map(locals.filter((l) => l.seerrRequestId).map((l) => [l.seerrRequestId, l]));
  const requests = indexed.map((r) => {
    const local = localBySeerr.get(r.id) ?? null;
    return {
      seerrRequestId: r.id,
      status: r.status,
      seasons: r.seasons,
      is4k: r.is4k,
      localId: local?.id ?? null,
      jellyfinUserId: local?.jellyfinUserId ?? r.requestedBy.jellyfinUserId,
      createdAt: requestTime(r.createdAt)
    };
  });
  const jobs = planJobs(dep, requests, liveState.policy.wholeSeries);
  if (jobs.length === 0) return [];
  const title = await titleOf(db, dep, locals[0]?.title ?? null);
  const enqueued = [];
  for (const job of jobs) {
    const already = job.seerrRequestId !== null ? await pendingCleanupOf(db, job.seerrRequestId) : null;
    if (already) {
      enqueued.push(already);
      continue;
    }
    const cleanupId = await enqueueCleanup(db, {
      action: job.wholeSeries ? "forget-series" : "forget",
      mediaType: dep.mediaType,
      tmdbId: dep.tmdbId,
      title,
      seerrRequestId: job.seerrRequestId,
      deleteFiles: false,
      seasons: job.seasons,
      requestId: job.whole ? job.localId : null,
      jellyfinUserId: job.jellyfinUserId
    });
    if (job.localId) {
      if (job.whole) await updateRequestStatus(db, job.localId, "deleting");
      else {
        const local = locals.find((l) => l.id === job.localId);
        const remaining = (local?.seasons ?? []).filter((s) => !(job.seasons ?? []).includes(s));
        if (remaining.length > 0) await addSeasonsToRequest(db, job.localId, remaining);
      }
    }
    enqueued.push(cleanupId);
  }
  const what = dep.mediaType === "movie" || dep.whole ? "supprim\xE9" : `saison(s) ${dep.seasons.join(", ")} supprim\xE9e(s)`;
  console.log(`[VigieLive] \xAB ${title} \xBB ${what} de Jellyfin \u2014 ${enqueued.length} demande(s) retir\xE9e(s) de Jellyseerr et de Vigie (${why})`);
  return enqueued;
}

// server/request-submit.ts
async function submitRequest(db, getWorkerConfig2, user, body, origin = null) {
  if (!body.mediaType || !body.tmdbId || !body.title) {
    return { status: 400, body: { message: "mediaType, tmdbId, and title are required" } };
  }
  const settings = await getOrCreateUserSettings(db, user.userId, user.username);
  if (settings.blocked) {
    return { status: 403, body: { errorKey: "seer:errUserBlocked", message: "User is blocked" } };
  }
  if (!await allowsRawTitle(user.userId, body)) {
    return { status: 403, body: { ...RESTRICTED_REFUSAL } };
  }
  let isAnime = false;
  const config = await getWorkerConfig2();
  const needDetail = !!config && (body.mediaType === "tv" || !config.allowMaskedRequests);
  const detail = needDetail && config ? await fetchMediaDetail(config.seerrUrl, config.seerrApiKey, body.mediaType, body.tmdbId) : null;
  if (body.mediaType === "tv" && detail && isAnimeFromKeywords(detail)) isAnime = true;
  if (config && detail && !config.allowMaskedRequests) {
    const tags = parseTagSet(await getBlocklistedTags(config.seerrUrl, config.seerrApiKey));
    if (isMaskedTitle(detail, tags)) {
      return { status: 403, body: { errorKey: "seer:errMaskedDenied", message: "Masked title" } };
    }
  }
  if (body.mediaType === "movie" && !settings.allowMovies) {
    return { status: 403, body: { errorKey: "seer:errMoviesDenied", message: "Movies denied" } };
  }
  if (body.mediaType === "tv" && isAnime && !settings.allowAnime) {
    return { status: 403, body: { errorKey: "seer:errAnimeDenied", message: "Anime denied" } };
  }
  if (body.mediaType === "tv" && !isAnime && !settings.allowTv) {
    return { status: 403, body: { errorKey: "seer:errTvDenied", message: "TV denied" } };
  }
  const limit = effectiveDailyLimit(settings.dailyLimit, config?.defaultDailyLimit ?? null);
  if (limit !== null) {
    const todayCount = await countRequestsToday(db, user.userId);
    if (todayCount >= limit) {
      return {
        status: 429,
        body: { errorKey: "seer:errQuotaReached", limit, message: `Daily quota reached (${limit})` }
      };
    }
  }
  const replaced = await forgetSpentNow(db, body.mediaType, body.tmdbId, body.seasons);
  const pendingCleanupId = replaced[replaced.length - 1] ?? null;
  if (body.mediaType === "tv" && body.seasons?.length) {
    const existing = await findExistingTvRequest(db, user.userId, body.tmdbId);
    if (existing) {
      const existingSeasons = new Set(existing.seasons ?? []);
      const newSeasons = body.seasons.filter((s) => !existingSeasons.has(s));
      if (newSeasons.length === 0) {
        return { status: 409, body: { message: "All seasons already requested", existing } };
      }
      const merged = [...existing.seasons ?? [], ...newSeasons].sort((a, b) => a - b);
      await addSeasonsToRequest(db, existing.id, merged);
      await createRequest(db, {
        jellyfinUserId: user.userId,
        username: user.username,
        mediaType: body.mediaType,
        tmdbId: body.tmdbId,
        title: body.title,
        posterPath: body.posterPath,
        backdropPath: body.backdropPath,
        overview: body.overview,
        year: body.year,
        seasons: newSeasons,
        profileId: body.profileId ?? existing.profileId,
        isAnime,
        origin,
        pendingCleanupId
      });
      const updated = await getRequestById(db, existing.id);
      invalidateRequestCaches(user.userId);
      markLocallyPending(body.mediaType, body.tmdbId);
      kickWorkerNow();
      announceTitleRequested(user.userId, { mediaType: body.mediaType, tmdbId: body.tmdbId });
      return { status: 201, body: updated };
    }
  }
  const dup = await findDuplicate(db, user.userId, body.tmdbId, body.mediaType, body.seasons);
  if (dup) {
    return { status: 409, body: { message: "A request for this media is already active", existing: dup } };
  }
  const req = await createRequest(db, {
    jellyfinUserId: user.userId,
    username: user.username,
    mediaType: body.mediaType,
    tmdbId: body.tmdbId,
    title: body.title,
    posterPath: body.posterPath,
    backdropPath: body.backdropPath,
    overview: body.overview,
    year: body.year,
    seasons: body.seasons,
    profileId: body.profileId,
    isAnime,
    origin,
    pendingCleanupId
  });
  invalidateRequestCaches(user.userId);
  markLocallyPending(body.mediaType, body.tmdbId);
  kickWorkerNow();
  announceTitleRequested(user.userId, { mediaType: body.mediaType, tmdbId: body.tmdbId });
  return { status: 201, body: req };
}

// server/routes-requests.ts
function registerRequestRoutes(app, db, getWorkerConfig2) {
  registerRequestReadRoutes(app, db, getWorkerConfig2);
  registerRequestActionRoutes(app, db, getWorkerConfig2);
  registerRequestForgetRoute(app, db, getWorkerConfig2);
  app.post("/requests", async (request, reply) => {
    const result2 = await submitRequest(db, getWorkerConfig2, getUser(request), request.body);
    return reply.status(result2.status).send(result2.body);
  });
  app.delete("/requests/:id", async (request, reply) => {
    const { id } = request.params;
    const user = getUser(request);
    const body = request.body ?? {};
    const deleteFiles = body.deleteFiles === true;
    const parsed = parseRequestId(id);
    if (parsed.kind === "local") {
      const req = await getRequestById(db, parsed.id);
      if (!req) return reply.status(404).send({ message: "Request not found" });
      if (req.jellyfinUserId !== user.userId && !user.isAdmin) {
        return reply.status(403).send({ message: "Not your request" });
      }
      const reqSeasons = req.seasons ?? [];
      const isSeasonSpecific = req.mediaType === "tv" && !!body.seasons && body.seasons.length > 0;
      const removing = isSeasonSpecific ? body.seasons : req.mediaType === "tv" && reqSeasons.length > 0 ? reqSeasons : null;
      const remaining = isSeasonSpecific ? reqSeasons.filter((s) => !removing.includes(s)) : [];
      const partial = isSeasonSpecific && remaining.length > 0;
      await enqueueCleanup(db, {
        action: "delete",
        mediaType: req.mediaType,
        tmdbId: req.tmdbId,
        title: req.title,
        // En partiel on préserve la demande Jellyseerr et la ligne locale
        // (les saisons conservées restent suivies) ; on agit uniquement sur *arr.
        seerrRequestId: partial ? null : req.seerrRequestId,
        seerrMediaId: req.seerrMediaId,
        deleteFiles,
        seasons: removing,
        requestId: partial ? null : parsed.id,
        // Propriétaire réel : un admin peut supprimer la demande d'un tiers,
        // et c'est SON cache à lui qu'il faut invalider, pas celui de tout le monde.
        jellyfinUserId: req.jellyfinUserId
      });
      if (partial) {
        await addSeasonsToRequest(db, parsed.id, remaining);
      } else {
        await updateRequestStatus(db, parsed.id, "deleting");
      }
      invalidateRequestCaches(user.userId);
      kickWorkerNow();
      return { success: true, status: partial ? "updated" : "deleting" };
    }
    const config = await getWorkerConfig2();
    if (!config) return reply.status(503).send({ message: "Seerr not configured" });
    const done = await deleteSeerrOnlyRequest(db, config, user, parsed.seerrId, { seasons: body.seasons, deleteFiles });
    if (!done.ok) return reply.status(done.code).send({ message: done.message });
    invalidateRequestCaches(user.userId);
    kickWorkerNow();
    return { success: true, status: done.status };
  });
}

// server/routes-bulk.ts
function getUser2(request) {
  return request.user;
}
function registerBulkRoutes(app, db, getWorkerConfig2) {
  app.post("/requests/bulk-delete", async (request, reply) => {
    const user = getUser2(request);
    const body = request.body;
    if (!body.ids || !Array.isArray(body.ids) || body.ids.length === 0) {
      return reply.status(400).send({ message: "ids array required" });
    }
    let deleted = 0;
    let errors = 0;
    for (const id of body.ids.slice(0, 50)) {
      try {
        const parsed = parseRequestId(id);
        if (parsed.kind === "seerr") {
          const config = await getWorkerConfig2();
          const done = config ? await deleteSeerrOnlyRequest(db, config, user, parsed.seerrId, { deleteFiles: false }) : null;
          if (done?.ok) deleted++;
          else errors++;
          continue;
        }
        const req = await getRequestById(db, id);
        if (!req) {
          errors++;
          continue;
        }
        if (req.jellyfinUserId !== user.userId && !user.isAdmin) {
          errors++;
          continue;
        }
        if (req.status === "deleting" || req.status === "processing") {
          errors++;
          continue;
        }
        await updateRequestStatus(db, id, "deleting");
        await enqueueCleanup(db, {
          action: "delete",
          mediaType: req.mediaType,
          tmdbId: req.tmdbId,
          title: req.title,
          seerrRequestId: req.seerrRequestId,
          seerrMediaId: req.seerrMediaId,
          // Cohérent avec la suppression unitaire : on arrête le suivi sans
          // supprimer les fichiers (lib partagée). Scopé aux saisons de la demande
          // pour ne jamais toucher d'autres saisons de la série.
          deleteFiles: false,
          seasons: req.mediaType === "tv" && req.seasons && req.seasons.length > 0 ? req.seasons : null,
          requestId: id,
          jellyfinUserId: req.jellyfinUserId
        });
        deleted++;
      } catch {
        errors++;
      }
    }
    if (deleted > 0) kickWorkerNow();
    return { success: true, deleted, errors };
  });
  app.post("/requests/bulk-retry", async (request, reply) => {
    const user = getUser2(request);
    const body = request.body;
    if (!body.ids || !Array.isArray(body.ids) || body.ids.length === 0) {
      return reply.status(400).send({ message: "ids array required" });
    }
    const newProfileId = body.profileId;
    const config = await getWorkerConfig2();
    let retried = 0;
    let errors = 0;
    for (const id of body.ids.slice(0, 50)) {
      try {
        const req = await getRequestById(db, id);
        if (!req) {
          errors++;
          continue;
        }
        if (req.jellyfinUserId !== user.userId && !user.isAdmin) {
          errors++;
          continue;
        }
        if (["deleting", "processing", "available"].includes(req.status)) {
          errors++;
          continue;
        }
        if (!await allowsRawTitle(user.userId, req)) {
          errors++;
          continue;
        }
        if (config) {
          if (req.seerrRequestId) {
            await fetch(`${config.seerrUrl}/api/v1/request/${req.seerrRequestId}`, {
              method: "DELETE",
              headers: { "X-Api-Key": config.seerrApiKey },
              signal: AbortSignal.timeout(1e4)
            }).catch(() => {
            });
          }
          if (req.seerrMediaId) {
            await fetch(`${config.seerrUrl}/api/v1/media/${req.seerrMediaId}`, {
              method: "DELETE",
              headers: { "X-Api-Key": config.seerrApiKey },
              signal: AbortSignal.timeout(1e4)
            }).catch(() => {
            });
          }
        }
        await deleteRequestById(db, id);
        const newReq = await createRequest(db, {
          jellyfinUserId: req.jellyfinUserId,
          username: req.username,
          mediaType: req.mediaType,
          tmdbId: req.tmdbId,
          title: req.title,
          posterPath: req.posterPath,
          backdropPath: req.backdropPath,
          overview: req.overview,
          year: req.year,
          seasons: req.seasons,
          priority: 1,
          profileId: newProfileId !== void 0 ? newProfileId : req.profileId,
          origin: originOf(req)
        });
        retried++;
      } catch {
        errors++;
      }
    }
    if (retried > 0) kickWorkerNow();
    return { success: true, retried, errors };
  });
}

// server/routes-profiles.ts
var TIMEOUT = 3e4;
function registerProfileRoutes(app, getPluginConfig2, getSeerrConfig) {
  app.get("/profiles", async () => {
    const config = getPluginConfig2();
    const profiles = config.profiles ?? [];
    return { profiles };
  });
  app.get("/profiles/options", async (_request, reply) => {
    const seerr = getSeerrConfig();
    if (!seerr) return reply.status(503).send({ message: "Seerr not configured" });
    try {
      const [radarr, sonarr2] = await Promise.all([
        fetchArrOptions(seerr, "radarr"),
        fetchArrOptions(seerr, "sonarr")
      ]);
      console.log(`[SeerProfiles] Found ${radarr.length} Radarr, ${sonarr2.length} Sonarr`);
      return { radarr, sonarr: sonarr2 };
    } catch (err) {
      console.error("[SeerProfiles] Failed to fetch options:", err);
      return reply.status(502).send({
        message: err instanceof Error ? err.message : "Failed to fetch quality options"
      });
    }
  });
}
async function fetchArrOptions(seerr, type) {
  const headers = { "X-Api-Key": seerr.seerrApiKey };
  let servers = [];
  try {
    const serviceRes = await fetch(`${seerr.seerrUrl}/api/v1/service/${type}`, {
      headers,
      signal: AbortSignal.timeout(TIMEOUT)
    });
    if (serviceRes.ok) {
      servers = await serviceRes.json();
    } else {
      const settingsRes = await fetch(`${seerr.seerrUrl}/api/v1/settings/${type}`, {
        headers,
        signal: AbortSignal.timeout(TIMEOUT)
      });
      if (settingsRes.ok) {
        const settings = await settingsRes.json();
        servers = settings.map((s, i) => ({
          id: s.id ?? i,
          name: s.name ?? `${type} ${i}`,
          isDefault: s.isDefault ?? i === 0,
          is4k: s.is4k ?? false
        }));
      }
    }
  } catch (err) {
    console.warn(`[SeerProfiles] Failed to list ${type} servers:`, err instanceof Error ? err.message : err);
    return [];
  }
  const nonFourK = servers.filter((s) => !s.is4k);
  const results = await Promise.allSettled(
    nonFourK.map(async (s) => {
      const detailRes = await fetch(`${seerr.seerrUrl}/api/v1/service/${type}/${s.id}`, {
        headers,
        signal: AbortSignal.timeout(TIMEOUT)
      });
      if (!detailRes.ok) return { ...s, profiles: [], rootFolders: [], tags: [] };
      const detail = await detailRes.json();
      const profiles = detail.profiles ?? [];
      const rootFolders = detail.rootFolders ?? [];
      const tags = detail.tags ?? [];
      console.log(`[SeerProfiles] ${type}/${s.id} "${s.name}": ${profiles.length} profiles, ${tags.length} tags`);
      return {
        id: s.id,
        name: s.name,
        isDefault: s.isDefault,
        profiles,
        tags,
        rootFolders: rootFolders.map((f) => ({ id: f.id, path: f.path }))
      };
    })
  );
  return results.filter((r) => r.status === "fulfilled").map((r) => r.value);
}

// server/users-overview.ts
async function loadSettings(db) {
  const rows = await db.query(`SELECT * FROM seer_user_settings`);
  return new Map(rows.map((r) => {
    const s = rowToUserSettings(r);
    return [normalizeJellyfinId(s.jellyfinUserId), s];
  }));
}
async function loadStats(db) {
  const rows = await db.query(
    `SELECT jellyfin_user_id,
       SUM(CASE WHEN created_at >= ${db.sql.startOfToday()} AND status NOT IN ('failed','deleted') THEN 1 ELSE 0 END) AS today,
       SUM(CASE WHEN status != 'deleted' THEN 1 ELSE 0 END) AS total
     FROM seer_requests GROUP BY jellyfin_user_id`
  );
  const out = /* @__PURE__ */ new Map();
  for (const r of rows) {
    const key = normalizeJellyfinId(r.jellyfin_user_id);
    const prev = out.get(key) ?? { today: 0, total: 0 };
    out.set(key, { today: prev.today + Number(r.today ?? 0), total: prev.total + Number(r.total ?? 0) });
  }
  return out;
}
async function lastKnownName(db, jellyfinUserId) {
  const rows = await db.query(
    `SELECT username FROM seer_requests WHERE jellyfin_user_id = ? ORDER BY created_at DESC, id ASC LIMIT 1`,
    jellyfinUserId
  ).catch(() => []);
  return rows[0]?.username || jellyfinUserId;
}
function defaultSettings(id, name) {
  return {
    jellyfinUserId: id,
    username: name,
    blocked: false,
    dailyLimit: null,
    allowMovies: true,
    allowTv: true,
    allowAnime: true,
    jellyseerrUserId: null,
    jellyseerrLastSync: null,
    createdAt: null,
    updatedAt: null
  };
}
var seerrRef = (s) => s ? { id: s.id, name: s.name, requestCount: s.requestCount } : null;
async function buildUsersOverview(db, cfg, defaults) {
  const [snap, settings, stats] = await Promise.all([
    collectUserSync(db, cfg),
    loadSettings(db),
    loadStats(db)
  ]);
  const seerrById = new Map((snap.seerr ?? []).map((s) => [s.id, s]));
  const toDto = (s, account) => {
    const key = normalizeJellyfinId(s.jellyfinUserId);
    const st = stats.get(key) ?? { today: 0, total: 0 };
    return {
      ...s,
      username: account?.name || s.username,
      requestsToday: st.today,
      requestsTotal: st.total,
      activeRequests: snap.activeRequests.get(key) ?? 0,
      jellyfin: account ? { isAdmin: account.isAdmin, isDisabled: account.isDisabled, imageTag: account.imageTag, lastActivityDate: account.lastActivityDate } : null,
      link: linkStateOf(s, snap.seerr),
      seerr: seerrRef(s.jellyseerrUserId ? seerrById.get(s.jellyseerrUserId) : void 0)
    };
  };
  const users = snap.accounts ? snap.accounts.map((a) => toDto(settings.get(normalizeJellyfinId(a.id)) ?? defaultSettings(a.id, a.name), a)) : [...settings.values()].map((s) => toDto(s, null));
  users.sort((a, b) => a.username.localeCompare(b.username, void 0, { sensitivity: "base" }));
  const plan = snap.plan;
  const gone = await Promise.all((plan?.gone ?? []).map(async (g) => ({
    jellyfinUserId: g.id,
    username: g.username === g.id ? await lastKnownName(db, g.id) : g.username,
    activeRequests: g.activeRequests,
    seerr: seerrRef(g.seerrId ? seerrById.get(g.seerrId) : void 0)
  })));
  return {
    users,
    sync: {
      last: getLastUserSync(),
      running: isUserSyncRunning(),
      autoEveryMinutes: AUTO_SYNC_EVERY_MINUTES,
      pending: plan ? pendingFixes(plan) : 0,
      jellyfinError: snap.jellyfinError,
      seerrError: snap.seerrError
    },
    attention: {
      gone,
      orphanSeerr: (plan?.orphanSeerr ?? []).map((o) => ({
        ...seerrRef(o),
        email: o.email,
        placeholder: (o.email ?? "").toLowerCase().endsWith(PLACEHOLDER_DOMAIN)
      })),
      missingSeerr: (plan?.missingSeerr ?? []).map((m) => ({ jellyfinUserId: m.id, username: m.username }))
    },
    defaults
  };
}

// server/routes-users.ts
function normalizeDailyLimit(raw) {
  if (raw === void 0) return void 0;
  if (raw === null || raw === "") return null;
  const n = Math.floor(Number(raw));
  if (!Number.isFinite(n) || n === 0) return null;
  return n < 0 ? -1 : n;
}
function registerUsersRoutes(app, db, getWorkerConfig2, requireAdmin, getDefaultDailyLimit) {
  app.get("/admin/users", { preHandler: requireAdmin }, async () => {
    const cfg = await getWorkerConfig2();
    return buildUsersOverview(
      db,
      cfg ? { seerrUrl: cfg.seerrUrl, seerrApiKey: cfg.seerrApiKey } : null,
      { dailyLimit: getDefaultDailyLimit() }
    );
  });
  app.put("/admin/users/:jellyfinUserId", { preHandler: requireAdmin }, async (request) => {
    const { jellyfinUserId } = request.params;
    const body = request.body ?? {};
    const current = await getUserSettings(db, jellyfinUserId);
    if (!current) {
      const name = typeof body.username === "string" && body.username.trim() || jellyfinUserId;
      await getOrCreateUserSettings(db, jellyfinUserId, name);
    }
    await updateUserSettings(db, jellyfinUserId, {
      blocked: body.blocked,
      dailyLimit: normalizeDailyLimit(body.dailyLimit),
      allowMovies: body.allowMovies,
      allowTv: body.allowTv,
      allowAnime: body.allowAnime
    });
    return getUserSettings(db, jellyfinUserId);
  });
}

// server/routes-user-sync.ts
var SEERR_OWNER_ID2 = 1;
var errorText2 = (err) => err instanceof Error ? err.message : String(err);
function registerUserSyncRoutes(app, db, getWorkerConfig2, requireAdmin) {
  const seerCfg = async () => {
    const cfg = await getWorkerConfig2();
    return cfg ? { seerrUrl: cfg.seerrUrl, seerrApiKey: cfg.seerrApiKey } : null;
  };
  app.post("/admin/users/sync", { preHandler: requireAdmin }, async (request) => {
    const body = request.body ?? {};
    const importMissing2 = Array.isArray(body.importMissing) ? body.importMissing.filter((id) => typeof id === "string") : body.importMissing === true;
    return runUserSync(db, await seerCfg(), { trigger: "manual", importMissing: importMissing2 });
  });
  app.post("/admin/users/:jellyfinUserId/link", { preHandler: requireAdmin }, async (request, reply) => {
    const cfg = await seerCfg();
    if (!cfg) return reply.status(503).send({ message: "Jellyseerr n'est pas configur\xE9" });
    const { jellyfinUserId } = request.params;
    const settings = await getUserSettings(db, jellyfinUserId);
    const account = (await fetchJellyfinAccounts(db).catch(() => [])).find((a) => normalizeJellyfinId(a.id) === normalizeJellyfinId(jellyfinUserId));
    try {
      const seerrId = await resolveJellyseerrUserId(
        cfg,
        db,
        jellyfinUserId,
        account?.name || settings?.username || jellyfinUserId
      );
      invalidateRequestCaches(jellyfinUserId);
      return { seerrId };
    } catch (err) {
      const errorKey = err instanceof SeerrAccountError ? `seer:admErr_${err.code.replace(/-/g, "_")}` : void 0;
      return reply.status(502).send({ message: errorText2(err), errorKey });
    }
  });
  app.delete("/admin/users/:jellyfinUserId", { preHandler: requireAdmin }, async (request, reply) => {
    const { jellyfinUserId } = request.params;
    let accounts;
    try {
      accounts = await fetchJellyfinAccounts(db);
    } catch (err) {
      return reply.status(503).send({ message: `Jellyfin injoignable : ${errorText2(err)}` });
    }
    if (accounts.some((a) => normalizeJellyfinId(a.id) === normalizeJellyfinId(jellyfinUserId))) {
      return reply.status(409).send({ message: "Ce compte existe encore dans Jellyfin" });
    }
    await db.execute(`DELETE FROM seer_user_settings WHERE jellyfin_user_id = ?`, jellyfinUserId);
    invalidateRequestCaches(jellyfinUserId);
    return { ok: true };
  });
  app.delete("/admin/seerr-users/:seerrId", { preHandler: requireAdmin }, async (request, reply) => {
    const cfg = await seerCfg();
    if (!cfg) return reply.status(503).send({ message: "Jellyseerr n'est pas configur\xE9" });
    const seerrId = Number(request.params.seerrId);
    if (!Number.isInteger(seerrId) || seerrId <= 0) return reply.status(400).send({ message: "Identifiant invalide" });
    if (seerrId === SEERR_OWNER_ID2) return reply.status(403).send({ message: "Le propri\xE9taire de Jellyseerr ne se supprime pas" });
    const linked = await db.query(
      `SELECT jellyfin_user_id FROM seer_user_settings WHERE jellyseerr_user_id = ?`,
      seerrId
    );
    if (linked.length > 0) {
      const alive = new Set((await fetchJellyfinAccounts(db).catch(() => [])).map((a) => normalizeJellyfinId(a.id)));
      if (linked.some((l) => alive.has(normalizeJellyfinId(l.jellyfin_user_id)))) {
        return reply.status(409).send({ message: "Ce compte Jellyseerr sert encore un compte Jellyfin" });
      }
    }
    try {
      await deleteJellyseerrUser(cfg, seerrId);
    } catch (err) {
      return reply.status(502).send({ message: errorText2(err) });
    }
    await db.execute(
      `UPDATE seer_user_settings SET updated_at = ${db.sql.now()}, jellyseerr_user_id = NULL, jellyseerr_last_sync = NULL WHERE jellyseerr_user_id = ?`,
      seerrId
    );
    invalidateRequestCaches();
    return { ok: true };
  });
}

// server/seerr-ownership.ts
async function pickBestUsernameFor(db, jellyfinUserId, fallback) {
  const isUuid = /^[0-9a-f]{8,}(-[0-9a-f]+)*$/i;
  const rows = await db.query(
    `SELECT username FROM seer_requests
     WHERE jellyfin_user_id = ? AND username IS NOT NULL AND username <> ''
     ORDER BY created_at DESC, id ASC LIMIT 50`,
    jellyfinUserId
  );
  for (const r of rows) {
    if (r.username && !isUuid.test(r.username) && r.username !== jellyfinUserId) {
      return r.username;
    }
  }
  const settings = await db.query(
    `SELECT username FROM seer_user_settings WHERE jellyfin_user_id = ? LIMIT 1`,
    jellyfinUserId
  );
  if (settings[0]?.username && !isUuid.test(settings[0].username) && settings[0].username !== jellyfinUserId) {
    return settings[0].username;
  }
  return rows[0]?.username || fallback;
}
async function reassignSeerrRequestOwnership(config, seerrRequestId, targetUserId, localMedia) {
  const headers = { "Content-Type": "application/json", "X-Api-Key": config.seerrApiKey };
  const cur = await fetch(`${config.seerrUrl}/api/v1/request/${seerrRequestId}`, {
    headers: { "X-Api-Key": config.seerrApiKey },
    signal: AbortSignal.timeout(1e4)
  });
  if (cur.status === 404) {
    if (!localMedia.tmdbId) throw new Error("missing local tmdbId for re-creation");
    const createBody2 = {
      mediaType: localMedia.mediaType,
      mediaId: localMedia.tmdbId,
      userId: targetUserId
    };
    if (localMedia.seasons?.length) createBody2.seasons = localMedia.seasons;
    const postRes2 = await fetch(`${config.seerrUrl}/api/v1/request`, {
      method: "POST",
      headers,
      body: JSON.stringify(createBody2),
      signal: AbortSignal.timeout(15e3)
    });
    if (!postRes2.ok || postRes2.status === 202) {
      const text3 = await postRes2.text().catch(() => "");
      throw new Error(`re-create missing failed (${postRes2.status}): ${text3.slice(0, 200)}`);
    }
    const created2 = await postRes2.json();
    return { method: "create-missing", newRequestId: created2.id };
  }
  if (!cur.ok) {
    throw new Error(`GET request ${seerrRequestId} failed: ${cur.status}`);
  }
  const req = await cur.json();
  if (req.requestedBy?.id === targetUserId) return { method: "skip" };
  const putBody = {
    mediaType: req.media?.mediaType,
    userId: targetUserId
  };
  if (req.serverId != null) putBody.serverId = req.serverId;
  if (req.profileId != null) putBody.profileId = req.profileId;
  if (req.rootFolder) putBody.rootFolder = req.rootFolder;
  if (req.languageProfileId != null) putBody.languageProfileId = req.languageProfileId;
  if (req.tags?.length) putBody.tags = req.tags;
  const putRes = await fetch(`${config.seerrUrl}/api/v1/request/${seerrRequestId}`, {
    method: "PUT",
    headers,
    body: JSON.stringify(putBody),
    signal: AbortSignal.timeout(15e3)
  });
  if (putRes.ok) {
    const updated = await putRes.json().catch(() => null);
    if (updated?.requestedBy?.id === targetUserId) {
      return { method: "put" };
    }
  }
  if (putRes.status === 409) {
    throw new Error("Jellyseerr ne change plus l'auteur d'une demande d\xE9j\xE0 valid\xE9e \u2014 seulement celles en attente");
  }
  if (!req.media?.tmdbId || !req.media?.mediaType) {
    throw new Error("missing media info for recreate");
  }
  await fetch(`${config.seerrUrl}/api/v1/request/${seerrRequestId}`, {
    method: "DELETE",
    headers: { "X-Api-Key": config.seerrApiKey },
    signal: AbortSignal.timeout(1e4)
  }).catch(() => {
  });
  const createBody = {
    mediaType: req.media.mediaType,
    mediaId: req.media.tmdbId,
    userId: targetUserId
  };
  if (req.seasons?.length) createBody.seasons = req.seasons.map((s) => s.seasonNumber);
  if (req.serverId != null) createBody.serverId = req.serverId;
  if (req.profileId != null) createBody.profileId = req.profileId;
  if (req.rootFolder) createBody.rootFolder = req.rootFolder;
  if (req.languageProfileId != null) createBody.languageProfileId = req.languageProfileId;
  if (req.tags?.length) createBody.tags = req.tags;
  const postRes = await fetch(`${config.seerrUrl}/api/v1/request`, {
    method: "POST",
    headers,
    body: JSON.stringify(createBody),
    signal: AbortSignal.timeout(15e3)
  });
  if (!postRes.ok || postRes.status === 202) {
    const text3 = await postRes.text().catch(() => "");
    throw new Error(`recreate failed (${postRes.status}): ${text3.slice(0, 200)}`);
  }
  const created = await postRes.json();
  return { method: "recreate", newRequestId: created.id };
}

// server/routes-ownership.ts
function registerOwnershipRoutes(app, db, getWorkerConfig2, requireAdmin) {
  app.post(
    "/admin/sync-requests-ownership",
    { preHandler: requireAdmin },
    async (_request, reply) => {
      const config = await getWorkerConfig2();
      if (!config) return reply.status(503).send({ message: "Seerr not configured" });
      try {
        await invalidateStaleJellyseerrCache(config, db);
      } catch {
      }
      let alreadyOk = 0;
      let reassigned = 0;
      let recreated = 0;
      let orphansCreated = 0;
      let failed = 0;
      const usersTouched = /* @__PURE__ */ new Set();
      const errors = [];
      const rows = await db.query(
        `SELECT id, jellyfin_user_id, username, seerr_request_id, seerr_media_id, media_type, tmdb_id, seasons
         FROM seer_requests
         WHERE seerr_request_id IS NOT NULL
           AND status NOT IN ('deleted','deleting','delete_failed')`
      );
      const distinctUsers = /* @__PURE__ */ new Map();
      for (const r of rows) {
        if (distinctUsers.has(r.jellyfin_user_id)) continue;
        const best = await pickBestUsernameFor(db, r.jellyfin_user_id, r.username);
        distinctUsers.set(r.jellyfin_user_id, best);
      }
      const targetByJellyfin = /* @__PURE__ */ new Map();
      for (const [jfUserId, jfUsername] of distinctUsers) {
        try {
          const seerUserId = await resolveJellyseerrUserId(config, db, jfUserId, jfUsername);
          targetByJellyfin.set(jfUserId, seerUserId);
        } catch {
          try {
            const placeholder = await createPlaceholderJellyseerrUser(config, jfUsername);
            await updateUserSettings(db, jfUserId, {
              jellyseerrUserId: placeholder.id,
              jellyseerrLastSync: /* @__PURE__ */ new Date(),
              username: jfUsername
            });
            targetByJellyfin.set(jfUserId, placeholder.id);
            orphansCreated++;
          } catch (err) {
            errors.push({
              requestId: jfUserId,
              reason: err instanceof Error ? err.message : "placeholder creation failed"
            });
          }
        }
      }
      for (const r of rows) {
        if (!r.seerr_request_id) continue;
        const target = targetByJellyfin.get(r.jellyfin_user_id);
        if (!target) {
          failed++;
          continue;
        }
        let parsedSeasons = null;
        if (r.seasons) {
          try {
            parsedSeasons = typeof r.seasons === "string" ? JSON.parse(r.seasons) : r.seasons;
          } catch {
            parsedSeasons = null;
          }
        }
        try {
          const result2 = await reassignSeerrRequestOwnership(
            config,
            r.seerr_request_id,
            target,
            {
              mediaType: r.media_type,
              tmdbId: r.tmdb_id,
              seasons: parsedSeasons
            }
          );
          if (result2.method === "skip") {
            alreadyOk++;
          } else if (result2.method === "create-missing") {
            recreated++;
            usersTouched.add(r.jellyfin_user_id);
            if (result2.newRequestId) {
              await db.execute(
                `UPDATE seer_requests SET updated_at = ${db.sql.now()}, seerr_request_id = ? WHERE id = ?`,
                result2.newRequestId,
                r.id
              );
            }
          } else {
            reassigned++;
            usersTouched.add(r.jellyfin_user_id);
            if (result2.method === "recreate" && result2.newRequestId) {
              await db.execute(
                `UPDATE seer_requests SET updated_at = ${db.sql.now()}, seerr_request_id = ? WHERE id = ?`,
                result2.newRequestId,
                r.id
              );
            }
          }
        } catch (err) {
          failed++;
          errors.push({
            requestId: r.id,
            reason: err instanceof Error ? err.message : "reassign failed"
          });
        }
      }
      for (const uid of usersTouched) invalidateRequestCaches(uid);
      return {
        total: rows.length,
        reassigned,
        recreated,
        alreadyOk,
        orphansCreated,
        failed,
        errors: errors.slice(0, 20)
        // limiter le payload
      };
    }
  );
}

// server/routes-connection.ts
var TIMEOUT_MS = 8e3;
function cleanUrl(raw) {
  if (typeof raw !== "string") return null;
  try {
    const url = new URL(raw.trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString().replace(/\/$/, "");
  } catch {
    return null;
  }
}
async function probeArr(seerrUrl2, apiKey, type) {
  try {
    const res = await fetch(`${seerrUrl2}/api/v1/settings/${type}`, {
      headers: { "X-Api-Key": apiKey },
      signal: AbortSignal.timeout(TIMEOUT_MS)
    });
    if (!res.ok) return "unreachable";
    const servers = await res.json();
    const main = servers.find((s) => s.isDefault) ?? servers[0];
    if (!main) return "missing";
    const server = {
      hostname: String(main.hostname ?? ""),
      port: Number(main.port),
      apiKey: String(main.apiKey ?? ""),
      useSsl: !!main.useSsl,
      baseUrl: String(main.baseUrl ?? "")
    };
    const ping = await fetch(`${buildArrUrl(server)}/api/v3/system/status`, {
      headers: { "X-Api-Key": server.apiKey },
      signal: AbortSignal.timeout(TIMEOUT_MS)
    });
    return ping.ok ? "ok" : "unreachable";
  } catch {
    return "unreachable";
  }
}
async function probeJellyfin(seerrUrl2, apiKey) {
  try {
    const res = await fetch(`${seerrUrl2}/api/v1/settings/jellyfin/users`, {
      headers: { "X-Api-Key": apiKey },
      signal: AbortSignal.timeout(TIMEOUT_MS)
    });
    return res.ok ? "ok" : "unreachable";
  } catch {
    return "unreachable";
  }
}
async function testSeerrConnection(rawUrl, rawKey) {
  const url = cleanUrl(rawUrl);
  const apiKey = typeof rawKey === "string" ? rawKey.trim() : "";
  if (!url) return { ok: false, error: "bad-url", version: null, arr: null, jellyfin: null };
  let version = null;
  try {
    const res = await fetch(`${url}/api/v1/status`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!res.ok) return { ok: false, error: "unreachable", version: null, arr: null, jellyfin: null };
    version = (await res.json()).version ?? null;
  } catch {
    return { ok: false, error: "unreachable", version: null, arr: null, jellyfin: null };
  }
  try {
    const res = await fetch(`${url}/api/v1/settings/main`, {
      headers: { "X-Api-Key": apiKey },
      signal: AbortSignal.timeout(TIMEOUT_MS)
    });
    if (res.status === 401 || res.status === 403) return { ok: false, error: "invalid-key", version, arr: null, jellyfin: null };
    if (!res.ok) return { ok: false, error: "unreachable", version, arr: null, jellyfin: null };
  } catch {
    return { ok: false, error: "unreachable", version, arr: null, jellyfin: null };
  }
  const [sonarr2, radarr, jellyfin] = await Promise.all([
    probeArr(url, apiKey, "sonarr"),
    probeArr(url, apiKey, "radarr"),
    probeJellyfin(url, apiKey)
  ]);
  return { ok: true, error: null, version, arr: { sonarr: sonarr2, radarr }, jellyfin };
}
function registerConnectionRoutes(app, requireAdmin) {
  app.post("/admin/test-connection", { preHandler: requireAdmin }, async (request) => {
    const body = request.body ?? {};
    return testSeerrConnection(body.url, body.apiKey);
  });
}

// server/availability.ts
var THEATRICAL_WINDOW_DAYS = 180;
var RECENT_WINDOW_DAYS = 120;
function daysBetween(from, to) {
  const [ay, am, ad] = from.split("-").map(Number);
  const [by, bm, bd] = to.split("-").map(Number);
  const a = new Date(ay, am - 1, ad).getTime();
  const b = new Date(by, bm - 1, bd).getTime();
  return Math.round((b - a) / 864e5);
}
var RANK = { physical: 0, digital: 1, streaming: 2, theatrical: 3 };
function buildChannels(meta, today) {
  const raw = [
    ["physical", meta.physicalDate],
    ["digital", meta.digitalDate],
    ["theatrical", meta.theatricalDate]
  ];
  const channels = [];
  for (const [id, date] of raw) {
    if (!date) continue;
    const released = date <= today;
    if (released) {
      const window = id === "theatrical" ? THEATRICAL_WINDOW_DAYS : RECENT_WINDOW_DAYS;
      if (daysBetween(date, today) > window) continue;
    }
    channels.push({ id, date, released });
  }
  const hasDigital = channels.some((c) => c.id === "digital" && c.released);
  if (!hasDigital && (meta.providerIds?.length ?? 0) > 0) {
    channels.push({ id: "streaming", date: null, released: true });
  }
  return channels.sort((a, b) => {
    if (a.released !== b.released) return a.released ? -1 : 1;
    if (a.released) return RANK[a.id] - RANK[b.id];
    return (a.date ?? "").localeCompare(b.date ?? "");
  });
}
function kindOf(channels, meta, today) {
  const first = channels[0];
  if (!first) {
    return meta.releaseDate && meta.releaseDate > today ? "upcoming" : "released";
  }
  if (first.released) return first.id === "theatrical" ? "theatrical" : "released";
  return first.id === "digital" ? "digital_soon" : "upcoming";
}
function outlookOf(meta, today, channels) {
  const outOfTheaters = meta.digitalDate != null && meta.digitalDate <= today || meta.physicalDate != null && meta.physicalDate <= today || (meta.providerIds?.length ?? 0) > 0;
  if (outOfTheaters) return "likely";
  if (channels.some((c) => c.released)) return "unlikely";
  return channels.length === 0 ? "likely" : "not_yet";
}
function classifyAvailability(meta, today = todayString()) {
  const base = {
    mediaType: meta.mediaType,
    tmdbId: meta.tmdbId,
    theatricalDate: meta.theatricalDate,
    digitalDate: meta.digitalDate,
    physicalDate: meta.physicalDate,
    providerIds: meta.providerIds ?? []
  };
  if (meta.mediaType === "tv") {
    const notAired = meta.releaseDate && meta.releaseDate > today || !meta.releaseDate && isPlanned(meta.tmdbStatus);
    return {
      ...base,
      // Rien qui ne soit pas encore diffusé ne peut être « en streaming ».
      channels: notAired ? [] : buildChannels(meta, today),
      outlook: notAired ? "not_yet" : "likely",
      kind: notAired ? "not_aired" : "released",
      date: notAired ? meta.releaseDate : null,
      obtainable: !notAired
    };
  }
  const channels = buildChannels(meta, today);
  const kind = kindOf(channels, meta, today);
  const outlook = outlookOf(meta, today, channels);
  const date = channels[0]?.date ?? (meta.releaseDate && meta.releaseDate > today ? meta.releaseDate : null);
  return {
    ...base,
    channels,
    outlook,
    kind,
    date: kind === "released" && channels.length === 0 ? null : date,
    obtainable: outlook === "likely"
  };
}
function isPlanned(tmdbStatus) {
  const status = (tmdbStatus ?? "").toLowerCase();
  return status === "planned" || status === "in production" || status === "rumored";
}

// server/routes-availability.ts
var MAX_ITEMS2 = 120;
var FETCH_BUDGET = 12;
function registerAvailabilityRoutes(app, db, getWorkerConfig2) {
  app.post("/availability", async (request) => {
    const body = request.body ?? {};
    const asked = Array.isArray(body.items) ? body.items : [];
    const raw = asked.slice(0, MAX_ITEMS2);
    if (asked.length > MAX_ITEMS2) {
      console.warn(`[Seer] /availability : ${asked.length} titres demand\xE9s, ${MAX_ITEMS2} trait\xE9s`);
    }
    const refs = [];
    for (const it of raw) {
      const tmdbId = Number(it?.tmdbId);
      if (!Number.isFinite(tmdbId) || tmdbId <= 0) continue;
      if (it?.mediaType !== "movie" && it?.mediaType !== "tv") continue;
      refs.push({ mediaType: it.mediaType, tmdbId });
    }
    if (refs.length === 0) return { results: [] };
    const config = await getWorkerConfig2();
    const region = typeof body.region === "string" && /^[a-z]{2}$/i.test(body.region) ? body.region.toUpperCase() : DEFAULT_REGION;
    const { meta, missing } = await resolveTmdbMeta(db, config, refs, {
      maxFetch: body.wait === false ? 0 : FETCH_BUDGET,
      region
    });
    if (missing.length > 0) scheduleTmdbBackfill(db, config, missing, region);
    const results = [];
    for (const ref of refs) {
      const m = meta.get(tmdbKey(ref));
      if (m) results.push(classifyAvailability(m));
    }
    return { results, pending: missing.filter((ref) => !hasJustFailed(ref)).length };
  });
  app.get("/series/gaps", async () => {
    const seasons = await partialSeriesSeasons(await getWorkerConfig2());
    const items = {};
    for (const [tmdbId, states] of seasons) {
      const gaps = gapsOf(states);
      if (gaps) items[tmdbId] = gaps;
    }
    return { items };
  });
}

// server/routes-progress.ts
var PROGRESS_TTL_MS = 1e4;
function registerProgressRoutes(app, db, getWorkerConfig2, requireAdmin) {
  app.get("/downloads", { preHandler: requireAdmin }, async () => {
    const config = await getWorkerConfig2();
    const empty2 = {
      updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
      items: [],
      total: 0,
      unreachable: []
    };
    if (!config) return empty2;
    return fetchServerQueue(config);
  });
  app.get("/requests/progress", async (request) => {
    const user = getUser(request);
    const config = await getWorkerConfig2();
    if (!config) return { updatedAt: (/* @__PURE__ */ new Date()).toISOString(), items: [] };
    const progress2 = await cached(`seer-cache:${user.userId}:progress`, PROGRESS_TTL_MS, async () => {
      const rows = await loadMergedRows(db, config, user, (err, msg) => app.log?.warn?.({ err }, msg));
      return progressOf(config, hydrateRows(rows, /* @__PURE__ */ new Map(), user));
    });
    return { ...progress2, items: await filterTitles(user.userId, progress2.items, (i) => i) };
  });
}
async function progressOf(config, list) {
  const requests = list.filter((r) => IN_FLIGHT.has(r.status));
  const verdicts = await arrVerdicts(config, requests);
  const items = [];
  for (const r of requests) {
    const verdict = verdicts.get(r.id);
    if (!verdict || !verdict.download && verdict.status === r.status) continue;
    items.push({
      id: r.id,
      tmdbId: r.tmdbId,
      mediaType: r.mediaType,
      status: verdict.status,
      download: verdict.download ?? void 0,
      downloads: verdict.downloads
    });
  }
  return { updatedAt: (/* @__PURE__ */ new Date()).toISOString(), items };
}

// server/calendar-everyone.ts
var LOCAL_PENDING_STATUSES2 = [
  "queued",
  "processing",
  "retry_pending",
  "failed",
  "deleting",
  "delete_failed"
];
var EVERYONE_ROWS_KEY = "seer:rows:everyone";
async function buildEveryoneRows(db, cfg, log) {
  const localPendingRows = await db.query(
    `SELECT * FROM seer_requests
     WHERE status IN (${LOCAL_PENDING_STATUSES2.map(() => "?").join(",")})
     ORDER BY created_at DESC, id ASC`,
    ...LOCAL_PENDING_STATUSES2
  );
  const localPending = localPendingRows.map(rowToRequest);
  const localBySeerrId = /* @__PURE__ */ new Map();
  const allLocalRows = await db.query(
    `SELECT * FROM seer_requests WHERE seerr_request_id IS NOT NULL`
  );
  for (const row3 of allLocalRows) {
    const r = rowToRequest(row3);
    if (r.seerrRequestId) localBySeerrId.set(r.seerrRequestId, r);
  }
  let seerrRows = [];
  let seerrUnreachable = false;
  const seasonStatesP = partialSeriesSeasons(cfg);
  try {
    const all = await fetchAllSeerrRequests(cfg, null);
    seerrRows = all.rows;
  } catch (err) {
    seerrUnreachable = true;
    log?.(err, "Seerr fetch (tous) failed, falling back to local only");
  }
  return assembleRows(db, { seerrRows, localPending, localBySeerrId, seerrUnreachable }, seasonStatesP);
}
function loadEveryoneRows(db, cfg, log) {
  return cached(EVERYONE_ROWS_KEY, 6e4, () => buildEveryoneRows(db, cfg, log), { staleMs: 6e5 });
}

// server/routes-requests-all.ts
var PROGRESS_TTL_MS2 = 1e4;
async function requesterResolver(db) {
  const rows = await db.query(
    `SELECT jellyfin_user_id, username, jellyseerr_user_id FROM seer_user_settings WHERE jellyseerr_user_id IS NOT NULL`
  ).catch(() => []);
  const byId = new Map(rows.map((r) => [Number(r.jellyseerr_user_id), r]));
  return (sr) => {
    const by = sr.requestedBy;
    const known = by ? byId.get(by.id) : void 0;
    return {
      jellyfinUserId: known?.jellyfin_user_id ?? by?.jellyfinUserId ?? "",
      username: known?.username || by?.jellyfinUsername || by?.displayName || by?.username || (by ? `#${by.id}` : "?")
    };
  };
}
function registerAllRequestsRoutes(app, db, getWorkerConfig2, requireAdmin) {
  const warn2 = (err, msg) => app.log?.warn?.({ err }, msg);
  app.get("/admin/requests", { preHandler: requireAdmin }, async (request) => {
    const user = getUser(request);
    const query = request.query;
    const page = Number(query.page) || 1;
    const limit = Math.min(Number(query.limit) || 20, 100);
    const config = await getWorkerConfig2();
    if (!config) {
      const local = await getAllRequests(db, { page, limit, mediaType: query.type });
      return { ...local, results: local.results.map(localToUnified) };
    }
    const rows = await loadEveryoneRows(db, config, warn2);
    return requestsPage(
      db,
      config,
      rows,
      user,
      { page, limit, status: query.status, type: query.type, q: query.q, byRequester: true },
      await requesterResolver(db)
    );
  });
  app.get("/admin/requests/progress", { preHandler: requireAdmin }, async (request) => {
    const user = getUser(request);
    const config = await getWorkerConfig2();
    if (!config) return { updatedAt: (/* @__PURE__ */ new Date()).toISOString(), items: [] };
    return cached("seer:progress:everyone", PROGRESS_TTL_MS2, async () => {
      const rows = await loadEveryoneRows(db, config, warn2);
      return progressOf(config, hydrateRows(rows, /* @__PURE__ */ new Map(), user, await requesterResolver(db)));
    });
  });
}

// server/calendar-types.ts
var DATE_RE2 = /^\d{4}-\d{2}-\d{2}$/;
function isDayString(v) {
  return typeof v === "string" && DATE_RE2.test(v);
}
function addDays(day, delta) {
  const [y, m, d] = day.split("-").map(Number);
  const dt = new Date(y, m - 1, d + delta);
  const p = (n) => String(n).padStart(2, "0");
  return `${dt.getFullYear()}-${p(dt.getMonth() + 1)}-${p(dt.getDate())}`;
}
function makeItemId(mediaType, tmdbId, kind, date) {
  return `${mediaType}:${tmdbId}:${kind}:${date}`;
}
function sortCalendarItems(items) {
  return items.sort((a, b) => a.date === b.date ? a.title.localeCompare(b.title) : a.date < b.date ? -1 : 1);
}
function capPerSeries(items, max) {
  const seen = /* @__PURE__ */ new Map();
  const out = [];
  for (const item of items) {
    if (item.mediaType !== "tv") {
      out.push(item);
      continue;
    }
    const n = (seen.get(item.tmdbId) ?? 0) + 1;
    seen.set(item.tmdbId, n);
    if (n <= max) out.push(item);
  }
  return out;
}
function capPerSeriesFuture(items, max, today) {
  const seen = /* @__PURE__ */ new Map();
  const out = [];
  for (const item of items) {
    if (item.mediaType !== "tv" || item.date < today) {
      out.push(item);
      continue;
    }
    const n = (seen.get(item.tmdbId) ?? 0) + 1;
    seen.set(item.tmdbId, n);
    if (n <= max) out.push(item);
  }
  return out;
}

// server/calendar-freshness.ts
function isDateless(m) {
  return !m.releaseDate && !m.digitalDate && !m.theatricalDate && !m.physicalDate && !m.nextAirDate;
}
function needsDateRefresh(m, now = Date.now()) {
  if (!isDateless(m)) return false;
  const expires = Date.parse(m.expiresAt);
  return !Number.isFinite(expires) || expires <= now;
}
function needsTraitsRefresh(m) {
  return !m.originalLanguage;
}

// server/calendar-personal.ts
var FETCH_BUDGET2 = 25;
var MAX_PER_SERIES = 3;
var SETTLED_MEDIA_STATUS = /* @__PURE__ */ new Set([5]);
function collectRequestRefs(rows, includeSettled) {
  const refs = /* @__PURE__ */ new Map();
  const statusByKey = /* @__PURE__ */ new Map();
  for (const sr of rows.seerrRows) {
    if (!sr.media?.tmdbId) continue;
    const ref = { mediaType: sr.media.mediaType, tmdbId: sr.media.tmdbId };
    const key = tmdbKey(ref);
    if (!includeSettled && sr.media.mediaType === "movie" && SETTLED_MEDIA_STATUS.has(sr.media.status ?? 0)) continue;
    refs.set(key, ref);
    if (!statusByKey.has(key)) {
      const local = rows.localBySeerrId.get(sr.id);
      statusByKey.set(key, {
        status: resolveLiveStatus(sr, local, rows.seasonStates?.get(sr.media.tmdbId)),
        requestId: local?.id ?? `seerr-${sr.id}`
      });
    }
  }
  for (const l of rows.localOnly) {
    if (!l.tmdbId) continue;
    const key = tmdbKey({ mediaType: l.mediaType, tmdbId: l.tmdbId });
    refs.set(key, { mediaType: l.mediaType, tmdbId: l.tmdbId });
    if (!statusByKey.has(key)) statusByKey.set(key, { status: l.status, requestId: l.id });
  }
  return { refs, statusByKey };
}
async function buildPersonalCalendar(db, cfg, rows, opts) {
  const region = opts.region ?? DEFAULT_REGION;
  const { refs, statusByKey } = collectRequestRefs(rows, opts.includeSettled ?? false);
  const list = Array.from(refs.values());
  const { meta, missing } = await resolveTmdbMeta(db, cfg, list, {
    maxFetch: opts.maxFetch ?? FETCH_BUDGET2,
    region
  });
  const undated = list.filter((ref) => {
    const m = meta.get(tmdbKey(ref));
    return !!m && needsDateRefresh(m);
  });
  const toFill = [...missing, ...undated];
  const untyped = list.filter((ref) => {
    const m = meta.get(tmdbKey(ref));
    return !!m && !needsDateRefresh(m) && needsTraitsRefresh(m);
  });
  if (toFill.length > 0 || untyped.length > 0) {
    scheduleTmdbBackfill(db, cfg, [...toFill, ...untyped], region);
  }
  const items = [];
  for (const ref of list) {
    const m = meta.get(tmdbKey(ref));
    if (!m) continue;
    const ctx = statusByKey.get(tmdbKey(ref));
    for (const item of metaToCalendarItems(m, opts.from, opts.to)) {
      items.push({
        ...item,
        requestId: ctx?.requestId ?? null,
        requestStatus: ctx?.status ?? null
      });
    }
  }
  return {
    from: opts.from,
    to: opts.to,
    items: capPerSeries(sortCalendarItems(items), MAX_PER_SERIES),
    /* Des lignes de repli (Jellyseerr muet) rendent le résultat incomplet au
     * même titre que des fiches manquantes : TTL court + sondage du client,
     * jusqu'à ce que la vraie liste revienne. */
    partial: toFill.length > 0 || rows.seerrUnreachable === true
  };
}
function metaToCalendarItems(m, from, to) {
  const out = [];
  const push = (date, kind, season, episode) => {
    if (!date || date < from || date > to) return;
    out.push({
      id: makeItemId(m.mediaType, m.tmdbId, kind, date),
      date,
      mediaType: m.mediaType,
      tmdbId: m.tmdbId,
      title: m.title,
      posterPath: m.posterPath,
      backdropPath: m.backdropPath,
      overview: m.overview,
      kind,
      seasonNumber: season ?? null,
      episodeNumber: episode ?? null,
      networks: m.networks,
      providerIds: m.providerIds,
      voteAverage: m.voteAverage ?? null,
      popularity: m.popularity ?? null,
      originalLanguage: m.originalLanguage ?? null,
      isAnime: m.isAnime ?? false
    });
  };
  if (m.mediaType === "movie") {
    push(m.digitalDate, "digital");
    push(m.theatricalDate, "theatrical");
    push(m.physicalDate, "physical");
    if (out.length === 0) push(m.releaseDate, "premiere");
  } else {
    push(m.nextAirDate, "episode", m.nextSeason, m.nextEpisode);
    if (m.releaseDate && (!m.nextAirDate || m.releaseDate !== m.nextAirDate)) {
      push(m.releaseDate, "premiere");
    }
  }
  return out;
}

// server/calendar-providers.ts
var EPISODE_FETCH_BUDGET = 30;
var MEDIA_STATUS_BLOCKLISTED2 = 6;
async function buildProviderEpisodes(db, cfg, rows, opts) {
  const refs = [];
  const posters = /* @__PURE__ */ new Map();
  for (const r of rows) {
    if (!r.id || r.mediaInfo?.status === MEDIA_STATUS_BLOCKLISTED2) continue;
    refs.push({ mediaType: "tv", tmdbId: r.id });
    posters.set(r.id, r);
  }
  if (refs.length === 0) return { items: [], partial: false };
  const { meta, missing } = await resolveTmdbMeta(db, cfg, refs, {
    maxFetch: EPISODE_FETCH_BUDGET,
    region: opts.region
  });
  if (missing.length > 0) scheduleTmdbBackfill(db, cfg, missing, opts.region);
  const items = [];
  for (const ref of refs) {
    const m = meta.get(tmdbKey(ref));
    const date = m?.nextAirDate;
    if (!m || !date || date < opts.from || date > opts.to) continue;
    const src = posters.get(ref.tmdbId);
    items.push({
      id: makeItemId("tv", ref.tmdbId, "episode", date),
      date,
      mediaType: "tv",
      tmdbId: ref.tmdbId,
      title: m.title || src?.name || "",
      posterPath: m.posterPath ?? src?.posterPath ?? null,
      backdropPath: m.backdropPath ?? src?.backdropPath ?? null,
      overview: m.overview ?? src?.overview ?? null,
      kind: "episode",
      seasonNumber: m.nextSeason,
      episodeNumber: m.nextEpisode,
      networks: m.networks,
      voteAverage: m.voteAverage ?? null,
      popularity: m.popularity ?? null,
      originalLanguage: m.originalLanguage ?? null,
      isAnime: m.isAnime ?? false,
      // Les vraies plateformes de la série, pas celles qu'on a demandées.
      providerIds: m.providerIds ?? [],
      requestId: null,
      requestStatus: null
    });
  }
  return { items, partial: missing.length > 0 };
}

// server/calendar-store-sources.ts
var MEDIA_STATUS_BLOCKLISTED3 = 6;
var PAGES = 3;
var SRC_TTL_MS = 36e5;
var SRC_STALE_MS = 6 * 36e5;
var TMDB_STATUS_RETURNING = "0";
var UNION_CHUNK = 8;
var UNION_PROVIDERS_MAX = 16;
var PRIORITY_PROVIDER_IDS = [8, 119, 337, 283, 350, 381, 415, 1899];
async function discover(cfg, path, params, page) {
  const qs = new URLSearchParams({ ...params, page: String(page) });
  const res = await fetch(`${cfg.seerrUrl}/api/v1/discover/${path}?${qs}`, {
    headers: { "X-Api-Key": cfg.seerrApiKey },
    signal: AbortSignal.timeout(1e4)
  });
  if (!res.ok) throw new Error(`discover/${path} \u2192 ${res.status}`);
  const data = await res.json();
  return data.results ?? [];
}
async function discoverPages(cfg, path, params) {
  const pages = await mapLimitStrict(
    Array.from({ length: PAGES }, (_, i) => i + 1),
    3,
    (page) => discover(cfg, path, params, page)
  );
  return pages.flat();
}
async function discoverUpcomingMovies(cfg) {
  return cached(
    "seer:src:mov-up",
    SRC_TTL_MS,
    () => discoverPages(cfg, "movies/upcoming", {}),
    { staleMs: SRC_STALE_MS }
  );
}
async function discoverRecentMovies(cfg, from, to) {
  return cached(
    `seer:src:mov-recent:${from}:${to}`,
    SRC_TTL_MS,
    () => discoverPages(cfg, "movies", {
      sortBy: "primary_release_date.desc",
      primaryReleaseDateGte: from,
      primaryReleaseDateLte: to
    }),
    { staleMs: SRC_STALE_MS }
  );
}
async function discoverTvFirsts(cfg, from) {
  return cached(
    `seer:src:tv-first:${from}`,
    SRC_TTL_MS,
    () => discoverPages(cfg, "tv", {
      sortBy: "first_air_date.asc",
      firstAirDateGte: from
    }),
    { staleMs: SRC_STALE_MS }
  );
}
async function discoverTvReturning(cfg) {
  return cached(
    "seer:src:tv-ret",
    SRC_TTL_MS,
    () => discoverPages(cfg, "tv", {
      sortBy: "popularity.desc",
      status: TMDB_STATUS_RETURNING
    }),
    { staleMs: SRC_STALE_MS }
  );
}
async function discoverTvReturningByProviders(cfg, ids2, region) {
  if (ids2.length === 0) return [];
  const key = [...ids2].sort((a, b) => a - b).join("-");
  return cached(
    `seer:src:tv-prov:${key}:${region}`,
    SRC_TTL_MS,
    () => discoverPages(cfg, "tv", {
      watchProviders: ids2.join("|"),
      watchRegion: region,
      sortBy: "first_air_date.desc",
      status: TMDB_STATUS_RETURNING
    }),
    { staleMs: SRC_STALE_MS }
  );
}
async function discoverTvTopProviders(cfg, region) {
  const ids2 = await topRegionProviderIds(cfg, region);
  const chunks = [];
  for (let i = 0; i < ids2.length; i += UNION_CHUNK) chunks.push(ids2.slice(i, i + UNION_CHUNK));
  const buckets = await mapLimitStrict(chunks, 2, (c) => discoverTvReturningByProviders(cfg, c, region));
  return buckets.flat();
}
function discoverRowsToItems(rows, type, from, to) {
  const out = [];
  for (const r of rows) {
    if (!r.id) continue;
    if (r.mediaInfo?.status === MEDIA_STATUS_BLOCKLISTED3) continue;
    const date = toDayString(r.releaseDate ?? r.firstAirDate);
    if (!date || date < from || date > to) continue;
    const mediaType = r.mediaType === "tv" || r.mediaType === "movie" ? r.mediaType : type;
    const kind = mediaType === "movie" ? "theatrical" : "premiere";
    out.push({
      id: makeItemId(mediaType, r.id, kind, date),
      date,
      mediaType,
      tmdbId: r.id,
      title: r.title ?? r.name ?? "",
      posterPath: r.posterPath ?? null,
      backdropPath: r.backdropPath ?? null,
      overview: r.overview ?? null,
      kind,
      seasonNumber: null,
      episodeNumber: null,
      networks: null,
      voteAverage: typeof r.voteAverage === "number" ? r.voteAverage : null,
      popularity: typeof r.popularity === "number" ? r.popularity : null,
      originalLanguage: r.originalLanguage ?? null,
      isAnime: detectAnime(r),
      // Complété par l'enrichissement final du build : recopier la plateforme
      // demandée jurerait qu'un film est sur toutes les plateformes cochées.
      providerIds: [],
      requestId: null,
      requestStatus: null
    });
  }
  return out;
}
async function topRegionProviderIds(cfg, region) {
  return cached(
    `seer:src:top-prov:${region}`,
    24 * 36e5,
    async () => {
      const catalog = [];
      let pannes = 0;
      for (const path of ["tv", "movies"]) {
        try {
          const res = await fetch(
            `${cfg.seerrUrl}/api/v1/watchproviders/${path}?watchRegion=${region}`,
            { headers: { "X-Api-Key": cfg.seerrApiKey }, signal: AbortSignal.timeout(1e4) }
          );
          if (!res.ok) throw new Error(`watchproviders/${path} \u2192 ${res.status}`);
          const data = await res.json();
          for (const p of Array.isArray(data) ? data : []) {
            if (typeof p.id === "number" && !catalog.includes(p.id)) catalog.push(p.id);
          }
        } catch {
          pannes++;
        }
      }
      if (pannes === 2) throw new Error("watchproviders : aucun catalogue ne r\xE9pond");
      const out = [];
      for (const id of PRIORITY_PROVIDER_IDS) {
        if (catalog.includes(id) && !out.includes(id)) out.push(id);
      }
      for (const id of catalog) {
        if (out.length >= UNION_PROVIDERS_MAX) break;
        if (!out.includes(id)) out.push(id);
      }
      return out.slice(0, UNION_PROVIDERS_MAX);
    }
  );
}

// server/calendar-store-build.ts
var REQUESTS_FETCH_BUDGET = 60;
var MAX_STORE_ITEMS = 4e3;
async function buildCalendarStore(db, cfg, region, from, to, warn2) {
  const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  let degraded = false;
  const fail = (name) => (err) => {
    degraded = true;
    warn2?.(err, `[seer] source \xAB ${name} \xBB en \xE9chec \u2014 calendrier ma\xEEtre incomplet`);
  };
  const [movUp, movRecent, tvFirsts, tvReturning, tvProviders, sonarrEps, rows] = await Promise.all([
    sourceOrFallback(discoverUpcomingMovies(cfg), [], fail("films \xE0 venir")),
    sourceOrFallback(discoverRecentMovies(cfg, from, today), [], fail("films r\xE9cents")),
    sourceOrFallback(discoverTvFirsts(cfg, from), [], fail("d\xE9buts de s\xE9ries")),
    sourceOrFallback(discoverTvReturning(cfg), [], fail("s\xE9ries en cours")),
    sourceOrFallback(discoverTvTopProviders(cfg, region), [], fail("plateformes")),
    sourceOrFallback(sonarrWindowEpisodes(cfg, from, to), [], fail("calendrier Sonarr")),
    // Ne lève jamais : repli local interne + drapeau seerrUnreachable.
    loadEveryoneRows(db, cfg, warn2)
  ]);
  if (rows.seerrUnreachable === true) degraded = true;
  const requests = await buildPersonalCalendar(db, cfg, rows, {
    from,
    to,
    includeSettled: true,
    maxFetch: REQUESTS_FETCH_BUDGET,
    region
  });
  const requestItems = requests.items.map((it) => ({
    ...it,
    requestId: null,
    requestStatus: null
  }));
  const { items: sonarrItems, missing: sonarrMissing } = await sonarrEpisodesToItems(db, sonarrEps, from, to);
  if (sonarrMissing.length > 0) scheduleTmdbBackfill(db, cfg, sonarrMissing, region);
  const seriesRows = dedupeRows([...tvReturning, ...tvProviders]);
  const episodes = await buildProviderEpisodes(db, cfg, seriesRows, { region, from, to });
  const discoverItems = [
    ...discoverRowsToItems(movUp, "movie", from, to),
    ...discoverRowsToItems(movRecent, "movie", from, to),
    ...discoverRowsToItems(tvFirsts, "tv", from, to)
  ];
  const merged = dedupeStoreItems([
    ...requestItems,
    ...sonarrItems,
    ...episodes.items,
    ...discoverItems
  ]);
  await enrichFromMeta(db, cfg, merged, region);
  let items = sortCalendarItems(merged);
  if (items.length > MAX_STORE_ITEMS) {
    warn2?.(null, `[seer] store ${region} tronqu\xE9 : ${items.length} \u2192 ${MAX_STORE_ITEMS} entr\xE9es`);
    items = items.slice(0, MAX_STORE_ITEMS);
  }
  const res = await attachAirTimes(cfg, { from, to, items, partial: false });
  return {
    region,
    from,
    to,
    items: res.items,
    partial: requests.partial || episodes.partial || sonarrMissing.length > 0 || degraded,
    builtAt: (/* @__PURE__ */ new Date()).toISOString()
  };
}
async function sourceOrFallback(p, fallback, onFail) {
  try {
    return await p;
  } catch (err) {
    onFail(err);
    return fallback;
  }
}
function dedupeRows(rows) {
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const r of rows) {
    if (!r.id || seen.has(r.id)) continue;
    seen.add(r.id);
    out.push(r);
  }
  return out;
}
function dedupeStoreItems(items) {
  const byKey = /* @__PURE__ */ new Map();
  const identifiedDays = /* @__PURE__ */ new Set();
  const anonymous = [];
  for (const it of items) {
    if (it.kind === "episode" && (it.seasonNumber == null || it.episodeNumber == null)) {
      anonymous.push(it);
      continue;
    }
    const key = it.kind === "episode" ? `${it.mediaType}:${it.tmdbId}:S${it.seasonNumber}E${it.episodeNumber}` : `${it.mediaType}:${it.tmdbId}:${it.kind}`;
    const prev = byKey.get(key);
    if (!prev) byKey.set(key, it);
    else if (!prev.airDateUtc && it.airDateUtc) byKey.set(key, it);
  }
  for (const it of byKey.values()) {
    if (it.kind === "episode") identifiedDays.add(`${it.tmdbId}:${it.date}`);
  }
  for (const it of anonymous) {
    const key = `${it.mediaType}:${it.tmdbId}:episode:${it.date}`;
    if (identifiedDays.has(`${it.tmdbId}:${it.date}`) || byKey.has(key)) continue;
    byKey.set(key, it);
  }
  return Array.from(byKey.values());
}
async function sonarrEpisodesToItems(db, eps, from, to) {
  if (eps.length === 0) return { items: [], missing: [] };
  const refs = Array.from(new Set(eps.map((e) => e.tmdbId))).map((tmdbId) => ({ mediaType: "tv", tmdbId }));
  const { meta, missing } = await resolveTmdbMeta(db, null, refs, { maxFetch: 0 });
  const items = [];
  for (const e of eps) {
    const m = meta.get(tmdbKey({ mediaType: "tv", tmdbId: e.tmdbId }));
    if (!m || !m.title) continue;
    const date = e.airDate ?? e.airDateUtc.slice(0, 10);
    if (date < from || date > to) continue;
    items.push({
      id: makeItemId("tv", e.tmdbId, "episode", date),
      date,
      mediaType: "tv",
      tmdbId: e.tmdbId,
      title: m.title,
      posterPath: m.posterPath,
      backdropPath: m.backdropPath,
      overview: m.overview,
      kind: "episode",
      seasonNumber: e.seasonNumber,
      episodeNumber: e.episodeNumber,
      airDateUtc: e.airDateUtc,
      networks: m.networks,
      providerIds: m.providerIds ?? [],
      voteAverage: m.voteAverage ?? null,
      popularity: m.popularity ?? null,
      originalLanguage: m.originalLanguage ?? null,
      isAnime: detectAnimeLoose(m),
      requestId: null,
      requestStatus: null
    });
  }
  return { items, missing };
}
async function enrichFromMeta(db, cfg, items, region) {
  const refs = items.map((i) => ({ mediaType: i.mediaType, tmdbId: i.tmdbId }));
  const { meta } = await resolveTmdbMeta(db, cfg, refs, { maxFetch: 0, region });
  for (const it of items) {
    const m = meta.get(tmdbKey({ mediaType: it.mediaType, tmdbId: it.tmdbId }));
    if (!m) continue;
    if (it.providerIds.length === 0 && m.providerIds?.length) it.providerIds = m.providerIds;
    if (it.voteAverage == null && m.voteAverage != null) it.voteAverage = m.voteAverage;
    if (it.popularity == null && m.popularity != null) it.popularity = m.popularity;
    if (!it.originalLanguage && m.originalLanguage) it.originalLanguage = m.originalLanguage;
    if (it.isAnime !== true && detectAnimeLoose(m)) it.isAnime = true;
  }
}

// server/calendar-store.ts
var STORE_TTL_MS = 6 * 36e5;
var STORE_STALE_MS = 24 * 36e5;
var STORE_PARTIAL_TTL_MS = 6e4;
var PAST_GRID_MARGIN_DAYS = 7;
var FUTURE_DAYS = 180;
var seenRegions = /* @__PURE__ */ new Set([DEFAULT_REGION]);
function calendarStoreHorizon(today) {
  const [y, m] = today.split("-").map(Number);
  const prevFirst = m === 1 ? `${y - 1}-12-01` : `${y}-${String(m - 1).padStart(2, "0")}-01`;
  return { from: addDays(prevFirst, -PAST_GRID_MARGIN_DAYS), to: addDays(today, FUTURE_DAYS) };
}
async function getCalendarStore(db, cfg, region, warn2) {
  const reg = /^[A-Z]{2}$/.test(region) ? region : DEFAULT_REGION;
  seenRegions.add(reg);
  const { from, to } = calendarStoreHorizon(todayString());
  return cached(
    `seer:store:${reg}:${from}`,
    STORE_TTL_MS,
    () => buildCalendarStore(db, cfg, reg, from, to, warn2),
    {
      staleMs: STORE_STALE_MS,
      ttlFor: (s) => s.partial ? STORE_PARTIAL_TTL_MS : STORE_TTL_MS
    }
  );
}
function initCalendarStoreMaintenance(db, getCfg, warn2) {
  let stopped = false;
  const warm = async () => {
    if (stopped) return;
    const cfg = await getCfg();
    if (!cfg) return;
    for (const region of seenRegions) {
      if (stopped) return;
      await getCalendarStore(db, cfg, region, warn2).catch((err) => {
        warn2?.(err, `[seer] \xE9chec du pr\xE9chauffage du calendrier (${region})`);
      });
    }
  };
  const boot2 = setTimeout(() => {
    void warm();
  }, 15e3);
  const tick2 = setInterval(() => {
    void warm();
  }, 30 * 6e4);
  boot2.unref?.();
  tick2.unref?.();
  return () => {
    stopped = true;
    clearTimeout(boot2);
    clearInterval(tick2);
  };
}

// server/calendar-requested.ts
async function requestedIds(db) {
  return cached(
    "seer:requested:index",
    6e4,
    async () => {
      const rows = await db.query(
        `SELECT DISTINCT media_type, tmdb_id FROM seer_requests WHERE tmdb_id > 0`
      );
      return new Set(rows.map((r) => `${r.media_type}:${Number(r.tmdb_id)}`));
    },
    { staleMs: 6e5 }
  );
}
async function markRequested(db, items) {
  if (items.length === 0) return;
  try {
    const demandes = await requestedIds(db);
    if (demandes.size === 0) return;
    for (const item of items) {
      if (demandes.has(`${item.mediaType}:${item.tmdbId}`)) {
        item.requestStatus = item.requestStatus ?? "processing";
      }
    }
  } catch {
  }
}

// server/calendar-service.ts
var GLOBAL_MAX_PER_SERIES = 2;
function sliceStore(store2, from, to) {
  const out = [];
  for (const it of store2.items) {
    if (it.date < from || it.date > to) continue;
    out.push({ ...it });
  }
  return out;
}
async function buildGlobalFromStore(db, cfg, opts, warn2) {
  const store2 = await getCalendarStore(db, cfg, opts.region, warn2);
  const from = opts.from < store2.from ? store2.from : opts.from;
  const to = opts.to > store2.to ? store2.to : opts.to;
  let items = from <= to ? sliceStore(store2, from, to) : [];
  if (opts.mediaType !== "both") {
    items = items.filter((i) => i.mediaType === opts.mediaType);
  }
  if (opts.providerIds.length > 0) {
    items = items.filter((i) => i.providerIds.some((id) => opts.providerIds.includes(id)));
  }
  items = capPerSeriesFuture(sortCalendarItems(items), GLOBAL_MAX_PER_SERIES, todayString());
  await markRequested(db, items);
  return { from: opts.from, to: opts.to, items, partial: store2.partial };
}

// server/calendar-personal-store.ts
var PERSONAL_MAX_PER_SERIES = 3;
async function buildPersonalFromStore(db, cfg, rows, opts, warn2) {
  const region = opts.region ?? DEFAULT_REGION;
  const store2 = await getCalendarStore(db, cfg, region, warn2);
  if (opts.from < store2.from || opts.to > store2.to) {
    const res = await buildPersonalCalendar(db, cfg, rows, opts);
    return attachAirTimes(cfg, res);
  }
  const { refs, statusByKey } = collectRequestRefs(rows, opts.includeSettled ?? false);
  const slice2 = sliceStore(store2, opts.from, opts.to).filter(
    (it) => refs.has(`${it.mediaType}:${it.tmdbId}`)
  );
  for (const it of slice2) {
    const ctx = statusByKey.get(`${it.mediaType}:${it.tmdbId}`);
    if (ctx) {
      it.requestId = ctx.requestId;
      it.requestStatus = ctx.status;
    }
  }
  const covered2 = new Set(slice2.map((it) => `${it.mediaType}:${it.tmdbId}`));
  const residual = new Set([...refs.keys()].filter((k) => !covered2.has(k)));
  let residualItems = [];
  let residualPartial = false;
  if (residual.size > 0) {
    const res = await buildPersonalCalendar(db, cfg, rowsSubset(rows, residual), opts);
    const timed = await attachAirTimes(cfg, res);
    residualItems = timed.items;
    residualPartial = timed.partial;
  }
  const items = capPerSeriesFuture(
    sortCalendarItems([...slice2, ...residualItems]),
    PERSONAL_MAX_PER_SERIES,
    todayString()
  );
  return {
    from: opts.from,
    to: opts.to,
    items,
    partial: store2.partial || residualPartial
  };
}
function rowsSubset(rows, keep2) {
  return {
    ...rows,
    seerrRows: rows.seerrRows.filter(
      (sr) => sr.media?.tmdbId && keep2.has(`${sr.media.mediaType}:${sr.media.tmdbId}`)
    ),
    localOnly: rows.localOnly.filter(
      (l) => l.tmdbId && keep2.has(`${l.mediaType}:${l.tmdbId}`)
    )
  };
}

// server/search/status-map.ts
var MEDIA_STATUS = {
  UNKNOWN: 1,
  PENDING: 2,
  PROCESSING: 3,
  PARTIALLY_AVAILABLE: 4,
  AVAILABLE: 5,
  BLOCKLISTED: 6,
  DELETED: 7
};
var PAGE_SIZE2 = 100;
var INCREMENTAL_EVERY_MS = 6e4;
var FULL_EVERY_MS2 = 6 * 36e5;
var FULL_CONCURRENCY = 3;
var statuses = /* @__PURE__ */ new Map();
var lastFull = 0;
var lastIncremental = 0;
var newestSeen = "";
var running = null;
var retryAfter = 0;
var RETRY_MS = 6e4;
function statusOf(mediaType, tmdbId) {
  return statuses.get(`${mediaType}:${tmdbId}`);
}
function noteStatus(mediaType, tmdbId, status) {
  if (typeof status === "number" && status > 0) statuses.set(`${mediaType}:${tmdbId}`, status);
}
function statusMapReady() {
  return lastFull > 0;
}
function statusMapStale() {
  lastIncremental = 0;
}
async function fetchPage2(cfg, skip, take = PAGE_SIZE2) {
  const res = await fetch(
    `${cfg.seerrUrl}/api/v1/media?take=${take}&skip=${skip}&filter=all&sort=modified`,
    { headers: { "X-Api-Key": cfg.seerrApiKey }, signal: AbortSignal.timeout(1e4) }
  );
  if (!res.ok) throw new Error(`GET /media ${res.status}`);
  return await res.json();
}
function absorb(rows, into) {
  for (const row3 of rows ?? []) {
    if (typeof row3.tmdbId !== "number" || row3.mediaType !== "movie" && row3.mediaType !== "tv") continue;
    if (typeof row3.status === "number") into.set(`${row3.mediaType}:${row3.tmdbId}`, row3.status);
    if (row3.updatedAt && row3.updatedAt > newestSeen) newestSeen = row3.updatedAt;
  }
}
async function fullReload(cfg) {
  const first = await fetchPage2(cfg, 0);
  const fresh = /* @__PURE__ */ new Map();
  absorb(first.results, fresh);
  const total = first.pageInfo?.results ?? 0;
  const skips = [];
  for (let skip = PAGE_SIZE2; skip < total; skip += PAGE_SIZE2) skips.push(skip);
  const pages = await mapLimit(skips, FULL_CONCURRENCY, (skip) => fetchPage2(cfg, skip));
  for (const page of pages) absorb(page?.results, fresh);
  statuses.clear();
  for (const [k, v] of fresh) statuses.set(k, v);
  lastFull = Date.now();
  lastIncremental = lastFull;
}
async function incremental(cfg) {
  const since = newestSeen;
  const page = await fetchPage2(cfg, 0, 50);
  absorb(page.results, statuses);
  lastIncremental = Date.now();
  const rows = page.results ?? [];
  if (rows.length === 50 && rows.every((r) => (r.updatedAt ?? "") > since)) lastFull = 0;
}
function refreshStatusMap(cfg) {
  if (running) return;
  const now = Date.now();
  if (now < retryAfter) return;
  const needFull = now - lastFull > FULL_EVERY_MS2;
  if (!needFull && now - lastIncremental < INCREMENTAL_EVERY_MS) return;
  running = (needFull ? fullReload(cfg) : incremental(cfg)).catch((err) => {
    console.warn(`[Vigie] Statuts des m\xE9dias indisponibles : ${err instanceof Error ? err.message : err}`);
    retryAfter = Date.now() + RETRY_MS;
  }).finally(() => {
    running = null;
  });
}

// server/item-states.ts
function mediaStatusOf(mediaType, tmdbId) {
  return correctedStatus(mediaType, tmdbId, statusOf(mediaType, tmdbId));
}
function withoutDeletedFile(fact, tmdbId, season) {
  if (!fact?.hasFile || season == null) return fact;
  return goneFromJellyfin("tv", tmdbId) || goneSeasonsOf(tmdbId).has(season) ? { ...fact, hasFile: false } : fact;
}
var NO_FACTS = { byEpisode: /* @__PURE__ */ new Map(), byDay: /* @__PURE__ */ new Map() };
var NO_QUEUE = { episodes: /* @__PURE__ */ new Map(), movies: /* @__PURE__ */ new Map() };
function merge(prev, next) {
  const candidate = { stalled: next.stalled, percent: next.percent, validating: next.validating };
  if (!prev) return candidate;
  const a = entryState(candidate);
  const b = entryState(prev);
  if (moreAdvanced(a, b)) return candidate;
  if (moreAdvanced(b, a)) return prev;
  return (candidate.percent ?? -1) > (prev.percent ?? -1) ? candidate : prev;
}
function indexQueue(entries) {
  const index = { episodes: /* @__PURE__ */ new Map(), movies: /* @__PURE__ */ new Map() };
  for (const e of entries) {
    if (e.tmdbId == null) continue;
    if (e.source === "radarr") {
      index.movies.set(e.tmdbId, merge(index.movies.get(e.tmdbId), e));
    } else if (e.seasonNumber != null && e.episodeNumber != null) {
      const key = episodeKey(e.tmdbId, e.seasonNumber, e.episodeNumber);
      index.episodes.set(key, merge(index.episodes.get(key), e));
    }
  }
  return index;
}
var WAITING2 = /* @__PURE__ */ new Set([
  "queued",
  "processing",
  "sent_to_seer",
  "approved",
  "unavailable",
  "retry_pending",
  "downloading",
  "partially_available"
]);
function fromQueue(q) {
  if (!q) return null;
  return q.stalled ? "stalled" : q.validating ? "importing" : "downloading";
}
function fromRequest(status, seriesLevel = false) {
  if (!status || !WAITING2.has(status)) return null;
  return seriesLevel && status === "partially_available" ? "partial" : "requested";
}
function episodeState(fact, queued2, fallback) {
  if (fact?.hasFile) return "available";
  const inQueue = fromQueue(queued2);
  if (inQueue) return inQueue;
  if (fact) return fact.monitored ? "requested" : null;
  return fallback;
}
function movieState(mediaStatus, queued2, fallback) {
  if (mediaStatus === 5) return "available";
  const inQueue = fromQueue(queued2);
  if (inQueue) return inQueue;
  if (mediaStatus === 2 || mediaStatus === 3) return "requested";
  return fallback;
}
function stateOfItem(item, facts, queue, today) {
  const request = fromRequest(item.requestStatus);
  if (item.mediaType === "movie") {
    const queued3 = queue.movies.get(item.tmdbId);
    const state3 = movieState(mediaStatusOf("movie", item.tmdbId), queued3, request);
    return { state: state3, percent: state3 === "downloading" ? queued3?.percent ?? null : null };
  }
  const media = mediaStatusOf("tv", item.tmdbId);
  const fallback = media === 5 ? item.date <= today ? "available" : null : media === 2 || media === 3 ? "requested" : request;
  if (item.kind !== "episode" || item.seasonNumber == null || item.episodeNumber == null) {
    const series = media === 4 ? "partial" : fallback === "requested" ? fromRequest(item.requestStatus, true) ?? fallback : fallback;
    return { state: series, percent: null };
  }
  const key = episodeKey(item.tmdbId, item.seasonNumber, item.episodeNumber);
  let fact = facts.byEpisode.get(key);
  if (!fact) {
    const sameDay = facts.byDay.get(`${item.tmdbId}:${item.date}`);
    if (sameDay?.length === 1) fact = sameDay[0];
  }
  fact = withoutDeletedFile(fact, item.tmdbId, item.seasonNumber);
  const queued2 = queue.episodes.get(key);
  const state2 = episodeState(fact, queued2, fallback);
  return { state: state2, percent: state2 === "downloading" ? queued2?.percent ?? null : null };
}
async function attachItemStates(cfg, res, today) {
  if (res.items.length === 0) return res;
  const hasEpisodes = res.items.some((i) => i.kind === "episode");
  const [facts, queue] = await Promise.all([
    hasEpisodes ? sonarrWindowFacts(cfg, addDays(res.from, -1), addDays(res.to, 1)).catch(() => NO_FACTS) : Promise.resolve(NO_FACTS),
    queueSnapshot(cfg).then((s) => indexQueue(s.items)).catch(() => NO_QUEUE)
  ]);
  return {
    ...res,
    items: res.items.map((item) => ({ ...item, ...stateOfItem(item, facts, queue, today) }))
  };
}
async function seriesEpisodeStates(cfg, tmdbId) {
  const [facts, queue] = await Promise.all([
    sonarrSeriesFacts(cfg, tmdbId),
    queueSnapshot(cfg).then((s) => indexQueue(s.items)).catch(() => NO_QUEUE)
  ]);
  const states = {};
  const percents = {};
  const byDay = /* @__PURE__ */ new Map();
  const seasons = /* @__PURE__ */ new Set();
  for (const [key, raw] of facts) {
    const season = Number(/^S(\d+)E/.exec(key)?.[1]);
    const fact = withoutDeletedFile(raw, tmdbId, season) ?? raw;
    const queued2 = queue.episodes.get(`${tmdbId}:${key}`);
    const state2 = episodeState(fact, queued2, null);
    if (state2) states[key] = state2;
    if (state2 === "downloading" && queued2?.percent != null) percents[key] = Math.round(queued2.percent);
    if (fact.airDate) byDay.set(fact.airDate, [...byDay.get(fact.airDate) ?? [], key]);
    if (season > 0) seasons.add(season);
  }
  const dates = {};
  for (const [day, keys2] of byDay) if (keys2.length === 1) dates[day] = keys2[0];
  return { tracked: facts.size > 0, states, percents, dates, seasons: [...seasons].sort((a, b) => a - b) };
}

// server/routes-calendar.ts
var PERSONAL_TTL_MS = 15 * 6e4;
var PERSONAL_STALE_MS = 6 * 36e5;
var PARTIAL_TTL_MS = 1e4;
var EVERYONE_FETCH_BUDGET = 60;
var MAX_PROVIDERS = 8;
var DEFAULT_WINDOW_DAYS = 90;
var MAX_WINDOW_DAYS = 370;
function readWindow(q) {
  const today = todayString();
  const from = isDayString(q.from) ? q.from : today;
  const fallback = addDays(from, DEFAULT_WINDOW_DAYS);
  const to = isDayString(q.to) ? q.to : fallback;
  const hardMax = addDays(from, MAX_WINDOW_DAYS);
  return { from, to: to > hardMax ? hardMax : to < from ? from : to };
}
function readRegion(q) {
  return typeof q.region === "string" && /^[a-z]{2}$/i.test(q.region) ? q.region.toUpperCase() : DEFAULT_REGION;
}
var EMPTY = (from, to) => ({ from, to, items: [], partial: false });
function registerCalendarRoutes(app, db, getWorkerConfig2) {
  const warn2 = (err, msg) => app.log?.warn?.({ err }, msg);
  const stopMaintenance = initCalendarStoreMaintenance(db, getWorkerConfig2, warn2);
  app.addHook("onClose", async () => stopMaintenance());
  app.get("/calendar/personal", async (request) => {
    const user = getUser(request);
    const q = request.query;
    const { from, to } = readWindow(q);
    const includeSettled = q.all === "1";
    const everyone = q.everyone === "1";
    const region = readRegion(q);
    const config = await getWorkerConfig2();
    if (!config) return EMPTY(from, to);
    const key = everyone ? `seer:cal:everyone:${region}:${from}:${to}:${includeSettled ? "all" : "up"}` : `seer-cache:${user.userId}:cal:${region}:${from}:${to}:${includeSettled ? "all" : "up"}`;
    const res = await cached(
      key,
      PERSONAL_TTL_MS,
      async () => {
        const rows = everyone ? await loadEveryoneRows(db, config, warn2) : await cached(
          rowsCacheKey(user.userId),
          6e4,
          () => buildMergedRows(db, config, user, warn2),
          { staleMs: 6e5 }
        );
        return buildPersonalFromStore(db, config, rows, {
          from,
          to,
          includeSettled,
          region,
          maxFetch: everyone ? EVERYONE_FETCH_BUDGET : void 0
        }, warn2);
      },
      {
        staleMs: PERSONAL_STALE_MS,
        ttlFor: (value2) => value2.partial ? PARTIAL_TTL_MS : PERSONAL_TTL_MS
      }
    );
    const shown = { ...res, items: await filterTitles(user.userId, res.items, (i) => i) };
    return attachItemStates(config, shown, todayString());
  });
  app.get("/calendar/global", async (request) => {
    const q = request.query;
    const { from, to } = readWindow(q);
    const config = await getWorkerConfig2();
    if (!config) return EMPTY(from, to);
    const providerIds = String(q.providerIds ?? "").split(",").map(Number).filter((n) => Number.isFinite(n) && n > 0).slice(0, MAX_PROVIDERS);
    const mediaType = q.mediaType === "movie" || q.mediaType === "tv" ? q.mediaType : "both";
    const res = await buildGlobalFromStore(db, config, {
      providerIds,
      mediaType,
      region: readRegion(q),
      from,
      to
    }, warn2);
    const shown = { ...res, items: await filterTitles(getUser(request).userId, res.items, (i) => i) };
    return attachItemStates(config, shown, todayString());
  });
  app.get("/calendar/airtimes", async (request) => {
    const q = request.query;
    const tmdbId = Number(q.tmdbId);
    if (!Number.isFinite(tmdbId) || tmdbId <= 0) return { times: {} };
    if (!await allowsTitle(getUser(request).userId, { mediaType: "tv", tmdbId })) return { times: {} };
    const config = await getWorkerConfig2();
    if (!config) return { times: {} };
    try {
      const times = await sonarrSeriesAirTimes(config, tmdbId);
      return { times: Object.fromEntries(times) };
    } catch {
      return { times: {} };
    }
  });
  app.get("/episodes/states", async (request) => {
    const tmdbId = Number(request.query.tmdbId);
    const empty2 = { tracked: false, states: {}, percents: {}, dates: {}, seasons: [] };
    if (!Number.isFinite(tmdbId) || tmdbId <= 0) return empty2;
    if (!await allowsTitle(getUser(request).userId, { mediaType: "tv", tmdbId })) return empty2;
    const config = await getWorkerConfig2();
    if (!config) return empty2;
    try {
      return await seriesEpisodeStates(config, tmdbId);
    } catch {
      return empty2;
    }
  });
  app.get("/calendar/providers", async (request) => {
    const q = request.query;
    const config = await getWorkerConfig2();
    if (!config) return { results: [] };
    const region = readRegion(q);
    try {
      return await cached(`seer:providers:all:${region}`, 24 * 36e5, async () => {
        const merged = /* @__PURE__ */ new Map();
        let pannes = 0;
        const read2 = async (path) => {
          const res = await fetch(
            `${config.seerrUrl}/api/v1/watchproviders/${path}?watchRegion=${region}`,
            { headers: { "X-Api-Key": config.seerrApiKey }, signal: AbortSignal.timeout(1e4) }
          );
          if (!res.ok) throw new Error(`watchproviders/${path} \u2192 ${res.status}`);
          return await res.json();
        };
        for (const catalogue of await Promise.allSettled([read2("tv"), read2("movies")])) {
          if (catalogue.status === "rejected") {
            pannes++;
            continue;
          }
          for (const p of Array.isArray(catalogue.value) ? catalogue.value : []) {
            if (typeof p.id !== "number" || !p.name || merged.has(p.id)) continue;
            merged.set(p.id, { id: p.id, name: p.name, logoPath: p.logoPath ?? null });
          }
        }
        if (pannes === 2) throw new Error("watchproviders : aucun catalogue ne r\xE9pond");
        return { results: Array.from(merged.values()) };
      }, { staleMs: 7 * 24 * 36e5 });
    } catch {
      return { results: [] };
    }
  });
}

// server/user-marks.ts
var MARK_LIBRARY = 1;
var MARK_WATCHED = 2;
var MARK_WATCHLIST = 4;
var MARK_LIKED = 8;
var MARK_PENDING = 16;
function vigieType(type) {
  if (type === "Movie" || type === "movie") return "movie";
  if (type === "Series" || type === "series" || type === "tv") return "tv";
  return null;
}
function tmdbOf2(ids2) {
  if (!ids2) return null;
  for (const [key, value2] of Object.entries(ids2)) {
    if (key.toLowerCase() !== "tmdb" || !value2) continue;
    const id = Number(value2);
    if (Number.isInteger(id) && id > 0) return id;
  }
  return null;
}
function buildMarks(library, likes, ratings, pending2 = []) {
  const byKey = /* @__PURE__ */ new Map();
  const entry = (type, id) => {
    const key = `${type}:${id}`;
    let found = byKey.get(key);
    if (!found) {
      found = [type, id, 0, 0];
      byKey.set(key, found);
    }
    return found;
  };
  for (const item of library) {
    const type = vigieType(item.Type);
    const id = tmdbOf2(item.ProviderIds);
    if (!type || id === null) continue;
    const e = entry(type, id);
    let bits = MARK_LIBRARY;
    if (item.UserData?.Played) bits |= MARK_WATCHED;
    if (item.UserData?.Likes === true) bits |= MARK_WATCHLIST;
    if (item.UserData?.IsFavorite) bits |= MARK_LIKED;
    e[2] |= bits;
  }
  for (const like of likes) {
    const type = vigieType(like.mediaType);
    if (type && like.tmdbId > 0) entry(type, like.tmdbId)[2] |= MARK_LIKED;
  }
  for (const aside of pending2) {
    const type = vigieType(aside.mediaType);
    if (type && aside.tmdbId > 0) entry(type, aside.tmdbId)[2] |= MARK_PENDING;
  }
  for (const rating of ratings) {
    const type = vigieType(rating.mediaType);
    const score2 = Math.round(rating.score);
    if (type && rating.tmdbId > 0 && score2 >= 1 && score2 <= 10) entry(type, rating.tmdbId)[3] = score2;
  }
  return [...byKey.values()].filter((e) => e[2] !== 0 || e[3] !== 0);
}
var TTL_MS = 6e4;
async function fetchLibrary(db, userId) {
  const creds = await jellyfinCredentials(db);
  if (!creds) throw new Error("Jellyfin n'est pas r\xE9gl\xE9");
  const params = new URLSearchParams({
    Recursive: "true",
    IncludeItemTypes: "Movie,Series",
    Fields: "ProviderIds",
    HasTmdbId: "true",
    EnableImages: "false",
    EnableUserData: "true"
  });
  const res = await fetch(`${creds.url}/Users/${encodeURIComponent(userId)}/Items?${params}`, {
    headers: jellyfinAuthHeaders(creds.apiKey),
    signal: AbortSignal.timeout(15e3)
  });
  if (!res.ok) throw new Error(`Jellyfin GET /Users/{id}/Items a r\xE9pondu ${res.status}`);
  const data = await res.json();
  return Array.isArray(data.Items) ? data.Items : [];
}
async function readRows(db, sql, userId) {
  try {
    return await db.query(sql, userId);
  } catch {
    return [];
  }
}
async function userMarks(db, userId) {
  const [library, likes, ratings, pending2] = await Promise.all([
    // Un échec ne se garde pas : il se serait lu « rien d'aimé, rien dans la liste » pendant une minute.
    cached(`vigie:marks:${userId}`, TTL_MS, () => fetchLibrary(db, userId)).catch(() => null),
    readRows(
      db,
      "SELECT mediaType, tmdbId FROM user_likes WHERE jellyfinUserId = ?",
      userId
    ),
    // La note d'un TITRE, pas d'un épisode ; une note en cours de retrait n'en est plus une.
    readRows(
      db,
      "SELECT mediaType, tmdbId, score FROM user_ratings WHERE jellyfinUserId = ? AND deletedAt IS NULL AND seasonNumber = 0 AND episodeNumber = 0",
      userId
    ),
    // « Ma liste à l'arrivée » ; le cœur en attente, lui, est déjà dans `user_likes`.
    readRows(
      db,
      "SELECT mediaType, tmdbId FROM watchlist_pending WHERE jellyfinUserId = ? AND flag = 'watchlist'",
      userId
    )
  ]);
  const num5 = (v) => Number(v);
  return {
    ...library === null ? { partial: true } : {},
    items: buildMarks(
      library ?? [],
      likes.map((l) => ({ mediaType: l.mediaType, tmdbId: num5(l.tmdbId) })),
      ratings.map((r) => ({ mediaType: r.mediaType, tmdbId: num5(r.tmdbId), score: num5(r.score) })),
      pending2.map((p) => ({ mediaType: p.mediaType, tmdbId: num5(p.tmdbId) }))
    )
  };
}

// server/routes-misc.ts
function registerMiscRoutes(app, db, getWorkerConfig2, requireAdmin) {
  app.get("/marks", async (request) => {
    const userId = getUser(request).userId;
    if (request.query.fresh === "1") invalidate(`vigie:marks:${userId}`);
    return userMarks(db, userId);
  });
  const providerCache = /* @__PURE__ */ new Map();
  app.post("/check-providers", async (request, reply) => {
    const body = request.body;
    if (!body.items || !Array.isArray(body.items)) return reply.status(400).send({ message: "items array required" });
    const config = await getWorkerConfig2();
    if (!config) return reply.status(503).send({ message: "Seerr not configured" });
    const seerrUrl2 = config.seerrUrl;
    const apiKey = config.seerrApiKey;
    const result2 = {};
    const toFetch = [];
    for (const item of body.items.slice(0, 200)) {
      const key = `${item.mediaType}-${item.tmdbId}`;
      const cached3 = providerCache.get(key);
      if (cached3 && Date.now() < cached3.expires) {
        result2[item.tmdbId] = cached3.providers;
      } else {
        toFetch.push(item);
      }
    }
    const BATCH2 = 5;
    for (let i = 0; i < toFetch.length; i += BATCH2) {
      const batch = toFetch.slice(i, i + BATCH2);
      const responses = await Promise.allSettled(
        batch.map(async (item) => {
          const res = await fetch(`${seerrUrl2}/api/v1/${item.mediaType}/${item.tmdbId}`, {
            headers: { "X-Api-Key": apiKey },
            signal: AbortSignal.timeout(8e3)
          });
          if (!res.ok) return { tmdbId: item.tmdbId, mediaType: item.mediaType, providers: [] };
          const data = await res.json();
          const region = data.watchProviders?.find((w) => w.iso_3166_1 === "FR") ?? data.watchProviders?.find((w) => w.iso_3166_1 === "US");
          const ids2 = region?.flatrate?.map((p) => p.id ?? p.providerId ?? 0).filter(Boolean) ?? [];
          return { tmdbId: item.tmdbId, mediaType: item.mediaType, providers: ids2 };
        })
      );
      for (const r of responses) {
        if (r.status === "fulfilled" && r.value) {
          const { tmdbId, mediaType, providers } = r.value;
          result2[tmdbId] = providers;
          providerCache.set(`${mediaType}-${tmdbId}`, { providers, expires: Date.now() + 7 * 864e5 });
        }
      }
    }
    return result2;
  });
  app.get("/queue/status", async (request) => {
    const user = request.user;
    const status = await getQueueStatus(db, user.isAdmin ? void 0 : user.userId);
    return { ...status, workerRunning: isWorkerRunning() };
  });
  app.get("/stats", async (request) => {
    const user = request.user;
    if (user.isAdmin) {
      const [personal, global] = await Promise.all([getUserStats(db, user.userId), getGlobalStats(db)]);
      return { personal, global };
    }
    return { personal: await getUserStats(db, user.userId) };
  });
  app.post("/worker/trigger", { preHandler: requireAdmin }, async () => {
    const config = await getWorkerConfig2();
    if (!config) return { message: "Seerr not configured" };
    const next = await getQueueStatus(db);
    return { workerRunning: isWorkerRunning(), processing: next.processing, queued: next.queued, triggered: true };
  });
}

// server/routes-vendor.ts
import { readFile } from "node:fs/promises";
import { join } from "node:path";
function registerVendorRoutes(app, pluginDir) {
  let hls = null;
  app.get("/vendor/hls.js", async (_request, reply) => {
    hls ??= readFile(join(pluginDir, "dist", "vendor", "hls.min.js"), "utf8").catch(() => null);
    const code = await hls;
    if (code === null) {
      hls = null;
      return reply.status(404).send({ message: "hls.js absent" });
    }
    return reply.header("Content-Type", "application/javascript; charset=utf-8").header("Cache-Control", "private, max-age=31536000, immutable").send(code);
  });
}

// server/routes-proxy.ts
import { Readable } from "stream";

// server/proxy-upstream.ts
var PROXY_TTL_MS = 5 * 6e4;
function surfaceOf(wildcard, query) {
  const isDiscover = /^api\/v1\/discover\/(movies|tv)(\/|$)/.test(wildcard);
  const isSearchLike = /^api\/v1\/discover\/trending/.test(wildcard) || /^api\/v1\/search/.test(wildcard);
  return {
    isDiscover,
    isSearchLike,
    isFilterable: isDiscover || isSearchLike,
    showBlocked: query._showBlocked === "1" || query._showBlocked === "true"
  };
}
async function blockedTagsFor(seerrUrl2, apiKey, method, surface) {
  return surface.isFilterable && method === "GET" ? getBlocklistedTags(seerrUrl2, apiKey) : "";
}
function upstreamOf(seerrUrl2, apiKey, wildcard, query, method, surface, blocklistedTags) {
  const blockedActive = parseTagSet(blocklistedTags).size > 0;
  const qsParts = [];
  let hasExcludeKeywords = false;
  for (const [k, v] of Object.entries(query)) {
    if (k === "_lang" || k === "_showBlocked") continue;
    if (k === "excludeKeywords") hasExcludeKeywords = true;
    qsParts.push(`${encodeURIComponent(k)}=${encodeURIComponent(v)}`);
  }
  if (surface.isDiscover && blockedActive && !surface.showBlocked && !hasExcludeKeywords) {
    qsParts.push(`excludeKeywords=${encodeURIComponent(blocklistedTags)}`);
  }
  const qs = qsParts.join("&");
  const targetUrl = `${seerrUrl2}/${wildcard}${qs ? `?${qs}` : ""}`;
  const headers = { "X-Api-Key": apiKey };
  if (query._lang) headers["Accept-Language"] = query._lang;
  const cacheKey = method === "GET" && surface.isFilterable ? `seer:proxy:${targetUrl}:${headers["Accept-Language"] ?? ""}` : null;
  return { targetUrl, headers, cacheKey };
}
async function applyTagBlocking(seerrUrl2, apiKey, data, surface, blockedSet) {
  if (!Array.isArray(data.results)) return;
  if (surface.showBlocked) {
    const { blockedCount } = await filterResultsByTags(
      seerrUrl2,
      apiKey,
      surface.isDiscover ? [] : data.results,
      // discover déjà non-filtré ici → compteur via search-like
      blockedSet
    );
    data.blockedCount = surface.isDiscover ? 0 : blockedCount;
  } else if (surface.isSearchLike) {
    const { kept, blockedCount } = await filterResultsByTags(seerrUrl2, apiKey, data.results, blockedSet);
    data.results = kept;
    data.blockedCount = blockedCount;
  } else {
    const before = data.results.length;
    data.results = data.results.filter((item) => item?.mediaInfo?.status !== MEDIA_STATUS_BLOCKLISTED);
    data.blockedCount = before - data.results.length;
  }
  data.blockedActive = true;
}
async function readCatalogJson(seerrUrl2, apiKey, wildcard, query) {
  const surface = surfaceOf(wildcard, query);
  const tags = await blockedTagsFor(seerrUrl2, apiKey, "GET", surface);
  const blockedSet = parseTagSet(tags);
  const up = upstreamOf(seerrUrl2, apiKey, wildcard, query, "GET", surface, tags);
  if (up.cacheKey) {
    const hit = peek(up.cacheKey);
    if (hit) return { status: 200, data: hit };
  }
  const response = await fetch(up.targetUrl, { method: "GET", headers: up.headers, signal: AbortSignal.timeout(15e3) });
  const json = (response.headers.get("content-type") ?? "").includes("application/json");
  if (!response.ok || !json) return { status: response.status, data: null };
  const data = await response.json().catch(() => null);
  if (!data) return { status: response.status, data: null };
  if (surface.isFilterable && blockedSet.size > 0) await applyTagBlocking(seerrUrl2, apiKey, data, surface, blockedSet);
  if (up.cacheKey) put(up.cacheKey, data, PROXY_TTL_MS);
  return { status: response.status, data };
}

// server/catalog-kept.ts
var MINUTE = 6e4;
var HOUR = 60 * MINUTE;
var DETAIL = /^api\/v1\/(movie|tv)\/\d+$/;
var MAX_PAGES3 = 400;
var PREFIX = "seer:kept";
function lifeOf(path, query) {
  if (DETAIL.test(path)) return { freshMs: MINUTE, staleMs: 30 * MINUTE };
  if (/\/season\/\d+$/.test(path)) return { freshMs: 30 * MINUTE, staleMs: 12 * HOUR };
  if (/^api\/v1\/(collection\/|person\/|(movie|tv)\/\d+\/similar$)/.test(path)) return { freshMs: 10 * MINUTE, staleMs: 6 * HOUR };
  if (path.startsWith("api/v1/discover/") && (query.page ?? "1") === "1") return { freshMs: PROXY_TTL_MS, staleMs: 12 * HOUR };
  return { freshMs: PROXY_TTL_MS, staleMs: 10 * MINUTE };
}
function upstreamQuery(query) {
  const { _keep, _fresh, ...rest } = query;
  return rest;
}
function keptKey(path, query) {
  const params = Object.entries(upstreamQuery(query)).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
  return `${PREFIX}:${path}?${params.map(([k, v]) => `${k}=${v}`).join("&")}`;
}
var NotAPage = class extends Error {
  constructor(status) {
    super(`catalogue : ${status}`);
    this.status = status;
  }
};
async function keptPage(seerrUrl2, apiKey, path, query) {
  const [key, life] = [keptKey(path, query), lifeOf(path, query)];
  const load = async () => {
    const { status, data: data2 } = await readCatalogJson(seerrUrl2, apiKey, path, upstreamQuery(query));
    if (!data2) throw new NotAPage(status);
    return data2;
  };
  if (query._fresh === "1" && DETAIL.test(path)) {
    const data2 = await load();
    put(key, data2, life.freshMs, life.staleMs);
    return { data: data2, stale: false };
  }
  const stale = isStale(key);
  const data = await cached(key, life.freshMs, load, { staleMs: life.staleMs });
  bound(PREFIX, MAX_PAGES3);
  return { data, stale };
}

// server/proxy-allowlist.ts
var READABLE = [
  /^api\/v1\/discover\/(movies|tv)(\/[\w-]+)*$/,
  /^api\/v1\/discover\/trending$/,
  /^api\/v1\/search$/,
  /^api\/v1\/(movie|tv)\/\d+(\/similar)?$/,
  /^api\/v1\/tv\/\d+\/season\/\d+$/,
  /^api\/v1\/person\/\d+(\/combined_credits)?$/,
  /^api\/v1\/collection\/\d+$/
];
function isReadableSeerrPath(method, path) {
  return (method === "GET" || method === "HEAD") && READABLE.some((re) => re.test(path));
}

// server/live/media-info.ts
function requestFacts(info) {
  if (!info || !Array.isArray(info.requests)) return void 0;
  return info.requests.filter((r) => typeof r?.status === "number").map((r) => ({
    status: r.status,
    is4k: r.is4k === true,
    seasons: (r.seasons ?? []).map((s) => s?.seasonNumber).filter((n) => typeof n === "number"),
    createdAt: typeof r.createdAt === "string" ? r.createdAt : null
  }));
}
function correctMediaInfo(mediaType, tmdbId, info) {
  const source2 = info ?? void 0;
  const facts = factsFor(mediaType, tmdbId, {
    requests: requestFacts(source2),
    downloading: Array.isArray(source2?.downloadStatus) && source2.downloadStatus.length > 0
  });
  const status = correctMediaStatus(mediaType, source2?.status, facts);
  let seasons = source2?.seasons;
  if (mediaType === "tv" && Array.isArray(seasons)) {
    let touched = false;
    const next = seasons.map((s) => {
      if (typeof s?.seasonNumber !== "number") return s;
      const corrected = correctSeasonStatus(s.seasonNumber, s.status, facts);
      if (corrected === s.status) return s;
      touched = true;
      return { ...s, status: corrected };
    });
    if (touched) seasons = next;
  }
  const gone = facts.library.state === "gone";
  const dropItem = gone && source2?.jellyfinMediaId != null;
  if (status === source2?.status && seasons === source2?.seasons && !dropItem) return source2;
  if (!source2) return status === void 0 ? void 0 : { status };
  return {
    ...source2,
    status,
    ...seasons !== source2.seasons ? { seasons } : {},
    ...dropItem ? { jellyfinMediaId: null } : {}
  };
}
function withCorrectedInfo(mediaType, tmdbId, detail) {
  const info = correctMediaInfo(mediaType, tmdbId, detail.mediaInfo ?? void 0);
  return info === detail.mediaInfo ? detail : { ...detail, mediaInfo: info };
}
function correctListItem(item, fallbackType) {
  const type = item?.mediaType === "movie" || item?.mediaType === "tv" ? item.mediaType : fallbackType;
  const id = Number(item?.id);
  if (!type || !Number.isSafeInteger(id) || id <= 0) return item;
  const info = correctMediaInfo(type, id, item.mediaInfo);
  return info === item.mediaInfo ? item : { ...item, mediaInfo: info };
}

// server/live/catalog-correct.ts
var DETAIL2 = /^api\/v1\/(movie|tv)\/(\d+)$/;
var SIMILAR = /^api\/v1\/(movie|tv)\/\d+\/similar$/;
var DISCOVER = /^api\/v1\/discover\/(movies|tv)(\/|$)/;
function carriesTitles(path) {
  return DETAIL2.test(path) || SIMILAR.test(path) || DISCOVER.test(path) || /^api\/v1\/discover\/trending$/.test(path) || /^api\/v1\/search$/.test(path) || /^api\/v1\/collection\/\d+$/.test(path) || /^api\/v1\/person\/\d+\/combined_credits$/.test(path);
}
function mapList(list, fallback) {
  if (!Array.isArray(list)) return { list, changed: false };
  let changed = false;
  const next = list.map((item) => {
    if (!item || typeof item !== "object") return item;
    const fixed = correctListItem(item, fallback);
    if (fixed !== item) changed = true;
    return fixed;
  });
  return { list: changed ? next : list, changed };
}
function correctCatalog(path, data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) return data;
  const page = data;
  const detail = DETAIL2.exec(path);
  if (detail) {
    const type = detail[1];
    const info = correctMediaInfo(type, Number(detail[2]), page.mediaInfo);
    return info === page.mediaInfo ? data : { ...page, mediaInfo: info };
  }
  const similar = SIMILAR.exec(path);
  const discover2 = DISCOVER.exec(path);
  const fallback = similar ? similar[1] : discover2 ? discover2[1] === "movies" ? "movie" : "tv" : void 0;
  const out = { ...page };
  let changed = false;
  for (const [field5, type] of [["results", fallback], ["parts", "movie"], ["cast", void 0], ["crew", void 0]]) {
    const r = mapList(page[field5], type);
    if (r.changed) {
      out[field5] = r.list;
      changed = true;
    }
  }
  return changed ? out : data;
}

// server/stale-header.ts
var STALE_HEADER = "x-vigie-stale";

// server/policy/dense-pages.ts
var DENSE_PAGE_SIZE = 20;
var SCAN_BUDGET = 8;
var MAX_UPSTREAM_PAGES = 500;
var MAX_KEPT2 = 1e3;
var MAX_AGE_MS = 2 * 6e4;
var MAX_STREAMS = 64;
var streams = /* @__PURE__ */ new Map();
function streamFor(key, now) {
  for (const [k, s2] of streams) if (now - s2.createdAt > MAX_AGE_MS) streams.delete(k);
  let s = streams.get(key);
  if (!s) {
    while (streams.size >= MAX_STREAMS) streams.delete(streams.keys().next().value);
    s = { kept: [], next: 1, done: false, head: null, createdAt: now, lock: Promise.resolve() };
    streams.set(key, s);
  }
  return s;
}
async function fill(s, need, load, keep2) {
  let scanned = 0;
  while (!s.done && s.kept.length < need && scanned < SCAN_BUDGET) {
    const up = await load(s.next);
    if (!up || !Array.isArray(up.results)) return false;
    scanned++;
    if (!s.head) {
      const { results: _results, page: _page, totalPages: _tp, totalResults: _tr, ...head } = up;
      s.head = head;
    }
    s.kept.push(...await keep2(up.results));
    const last = Math.min(Number(up.totalPages) || 1, MAX_UPSTREAM_PAGES);
    s.next++;
    if (s.next > last || up.results.length === 0 || s.kept.length >= MAX_KEPT2) s.done = true;
  }
  return true;
}
async function densePage(key, page, load, keep2) {
  const s = streamFor(key, Date.now());
  const run = s.lock.then(async () => {
    const from = (page - 1) * DENSE_PAGE_SIZE;
    const need = from + DENSE_PAGE_SIZE;
    const alive = await fill(s, need, load, keep2);
    const results = s.kept.slice(from, need);
    if (!alive && results.length < DENSE_PAGE_SIZE) return { ok: false };
    let totalResults;
    if (s.done) totalResults = s.kept.length;
    else if (s.kept.length >= need) totalResults = s.kept.length + DENSE_PAGE_SIZE;
    else totalResults = from + results.length;
    const totalPages = Math.max(1, Math.ceil(totalResults / DENSE_PAGE_SIZE));
    return { ok: true, data: { ...s.head ?? {}, page, totalPages, totalResults, results, vigieDense: true } };
  });
  s.lock = run.catch(() => void 0);
  return run;
}

// server/policy/proxy-policy.ts
var DETAIL3 = /^api\/v1\/(movie|tv)\/(\d+)$/;
var SEASON2 = /^api\/v1\/tv\/(\d+)\/season\/\d+$/;
var DISCOVER2 = /^api\/v1\/discover\/(movies|tv)(\/|$)/;
var SIMILAR2 = /^api\/v1\/(movie|tv)\/\d+\/similar$/;
var SEARCH_LIKE = /^api\/v1\/(discover\/trending|search)$/;
var COLLECTION = /^api\/v1\/collection\/\d+$/;
var CREDITS = /^api\/v1\/person\/\d+\/combined_credits$/;
var PERSON = /* @__PURE__ */ Symbol("person");
function itemTitle(item, fallback) {
  if (!item || typeof item !== "object") return null;
  const { id, mediaType } = item;
  if (mediaType === "person") return PERSON;
  return asTitle(mediaType ?? fallback, id);
}
async function keepList(r, list, fallback) {
  const readable = list.filter((i) => itemTitle(i, fallback) !== null);
  return r.filter(readable, (i) => {
    const t = itemTitle(i, fallback);
    return t === PERSON ? null : t;
  });
}
function fallbackOf(wildcard) {
  const d = DISCOVER2.exec(wildcard);
  if (d) return d[1] === "movies" ? "movie" : "tv";
  const s = SIMILAR2.exec(wildcard);
  return s ? s[1] : void 0;
}
function sendJson(reply, status, wildcard, data) {
  reply.status(status);
  reply.header("content-type", "application/json");
  reply.send(correctCatalog(wildcard, data));
}
function failure(reply, err) {
  if (err instanceof DOMException && err.name === "TimeoutError") reply.status(504).send({ message: "Seerr timeout" });
  else reply.status(502).send({ message: "Proxy failed" });
}
async function servePaged(reply, r, userId, t) {
  const page = Math.min(Math.max(1, Number(t.query.page) || 1), 500);
  const { page: _page, ...rest } = t.query;
  const parcours = Object.entries(rest).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}=${v}`).join("&");
  const fallback = fallbackOf(t.wildcard);
  let upstreamStatus = 502;
  const outcome = await densePage(
    `${userId}|${t.wildcard}|${parcours}`,
    page,
    async (n) => {
      const res = await readCatalogJson(t.seerrUrl, t.apiKey, t.wildcard, { ...rest, page: String(n) });
      upstreamStatus = res.status;
      return res.data;
    },
    (results) => keepList(r, results, fallback)
  );
  if (!outcome.ok) {
    reply.status(upstreamStatus >= 400 ? upstreamStatus : 502).send({ message: "Seerr page unavailable" });
    return;
  }
  sendJson(reply, 200, t.wildcard, outcome.data);
}
async function servePolicied(reply, r, userId, t) {
  const detail = DETAIL3.exec(t.wildcard);
  const season = SEASON2.exec(t.wildcard);
  if (detail || season) {
    const title = detail ? { mediaType: detail[1], tmdbId: Number(detail[2]) } : { mediaType: "tv", tmdbId: Number(season[1]) };
    if (await r.allows(title)) return false;
    reply.status(403).send(RESTRICTED_REFUSAL);
    return true;
  }
  try {
    if (DISCOVER2.test(t.wildcard) || SIMILAR2.test(t.wildcard) || SEARCH_LIKE.test(t.wildcard)) {
      await servePaged(reply, r, userId, t);
      return true;
    }
    const fields = COLLECTION.test(t.wildcard) ? ["parts"] : CREDITS.test(t.wildcard) ? ["cast", "crew"] : null;
    if (!fields) return false;
    const { status, data } = await readCatalogJson(t.seerrUrl, t.apiKey, t.wildcard, t.query);
    if (!data) {
      reply.status(status >= 400 ? status : 502).send({ message: "Seerr page unavailable" });
      return true;
    }
    const out = { ...data };
    for (const field5 of fields) {
      const list = data[field5];
      if (Array.isArray(list)) out[field5] = await keepList(r, list, field5 === "parts" ? "movie" : void 0);
    }
    sendJson(reply, status, t.wildcard, out);
    return true;
  } catch (err) {
    failure(reply, err);
    return true;
  }
}

// server/routes-proxy.ts
function registerProxyRoutes(app, getConfig) {
  app.get("/seerr/*", async (request, reply) => {
    const wildcard = request.params["*"];
    if (!wildcard || !isReadableSeerrPath(request.method, wildcard)) {
      return reply.status(403).send({ message: "Only catalogue reads are proxied" });
    }
    const config = getConfig();
    const seerrUrl2 = config.url?.replace(/\/$/, "");
    const apiKey = config.apiKey;
    if (!seerrUrl2 || !apiKey) return reply.status(503).send({ message: "Seerr not configured" });
    const query = request.query;
    const restriction = await restrictionFor(getUser(request)?.userId);
    if (restriction) {
      const served = await servePolicied(reply, restriction, getUser(request)?.userId ?? "", { seerrUrl: seerrUrl2, apiKey, wildcard, query });
      if (served) return reply;
    }
    if (query._keep === "1") {
      try {
        const { data, stale } = await keptPage(seerrUrl2, apiKey, wildcard, query);
        if (stale) reply.header(STALE_HEADER, "1");
        return reply.header("content-type", "application/json").send(correctCatalog(wildcard, data));
      } catch (err) {
        const timedOut = err instanceof DOMException && err.name === "TimeoutError";
        return reply.status(err instanceof NotAPage ? err.status : timedOut ? 504 : 502).send({ message: "Catalogue unavailable" });
      }
    }
    const surface = surfaceOf(wildcard, query);
    const blocklistedTags = await blockedTagsFor(seerrUrl2, apiKey, request.method, surface);
    const blockedSet = parseTagSet(blocklistedTags);
    const blockedActive = blockedSet.size > 0;
    const { targetUrl, headers, cacheKey } = upstreamOf(seerrUrl2, apiKey, wildcard, query, request.method, surface, blocklistedTags);
    if (cacheKey) {
      const hit = peek(cacheKey);
      if (hit) {
        reply.header("content-type", "application/json");
        return reply.send(correctCatalog(wildcard, hit));
      }
    }
    try {
      const response = await fetch(targetUrl, {
        method: request.method,
        headers,
        signal: AbortSignal.timeout(15e3)
      });
      const ct = response.headers.get("content-type");
      const shouldHandleJson = surface.isFilterable && blockedActive && response.ok && (ct ?? "").includes("application/json");
      if (shouldHandleJson) {
        const data = await response.json().catch(() => null);
        if (data) await applyTagBlocking(seerrUrl2, apiKey, data, surface, blockedSet);
        if (cacheKey && response.ok && data) put(cacheKey, data, PROXY_TTL_MS);
        reply.status(response.status);
        reply.header("content-type", "application/json");
        return reply.send(data ? correctCatalog(wildcard, data) : {});
      }
      const json = (ct ?? "").includes("application/json");
      if (response.ok && json && (cacheKey || carriesTitles(wildcard))) {
        const data = await response.json().catch(() => null);
        if (data && cacheKey) put(cacheKey, data, PROXY_TTL_MS);
        reply.status(response.status);
        reply.header("content-type", "application/json");
        return reply.send(data ? correctCatalog(wildcard, data) : {});
      }
      reply.status(response.status);
      if (ct) reply.header("content-type", ct);
      if (!response.body) return reply.send();
      return reply.send(Readable.fromWeb(response.body));
    } catch (err) {
      if (err instanceof DOMException && err.name === "TimeoutError") {
        return reply.status(504).send({ message: "Seerr timeout" });
      }
      return reply.status(502).send({ message: err instanceof Error ? err.message : "Proxy failed" });
    }
  });
}

// server/search/fold.ts
var LIGATURES = {
  "\u0153": "oe",
  "\xE6": "ae",
  "\xDF": "ss",
  "\xF8": "o",
  "\u0142": "l",
  "\u0111": "d"
};
function foldText(input) {
  return input.toLowerCase().replace(/[œæßøłđ]/g, (c) => LIGATURES[c] ?? c).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}
function tokenize(input) {
  const folded = foldText(input);
  return folded === "" ? [] : folded.split(" ");
}
var STOPWORDS = /* @__PURE__ */ new Set([
  "le",
  "la",
  "les",
  "l",
  "un",
  "une",
  "des",
  "du",
  "de",
  "d",
  "au",
  "aux",
  "et",
  "the",
  "a",
  "an",
  "of",
  "and",
  "in",
  "on"
]);
function significantTokens(tokens) {
  const kept = tokens.filter((t) => !STOPWORDS.has(t));
  return kept.length > 0 ? kept : [...tokens];
}
var ELIDED = /* @__PURE__ */ new Set(["d", "l", "j", "m", "n", "s", "t", "c", "qu"]);
function nameForms(folded) {
  const space = folded.indexOf(" ");
  if (space < 0 || !ELIDED.has(folded.slice(0, space))) return [folded];
  return [folded, folded.slice(0, space) + folded.slice(space + 1)];
}
function onlyThroughElision(names, tokens) {
  return names.some((name) => {
    const words2 = name.split(" ");
    for (let i = 1; i < words2.length - 1; i++) {
      if (ELIDED.has(words2[i]) && tokens.includes(words2[i] + words2[i + 1])) return true;
    }
    return false;
  });
}
function editDistance(a, b, max) {
  if (a === b) return 0;
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > max) return max + 1;
  if (la === 0 || lb === 0) return Math.max(la, lb) > max ? max + 1 : Math.max(la, lb);
  let before = new Array(lb + 1).fill(0);
  let previous = Array.from({ length: lb + 1 }, (_, j) => j);
  let current = new Array(lb + 1).fill(0);
  for (let i = 1; i <= la; i++) {
    current[0] = i;
    let rowMin = i;
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let value2 = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        value2 = Math.min(value2, before[j - 2] + 1);
      }
      current[j] = value2;
      if (value2 < rowMin) rowMin = value2;
    }
    if (rowMin > max) return max + 1;
    [before, previous, current] = [previous, current, before];
  }
  return previous[lb] > max ? max + 1 : previous[lb];
}

// server/search/query.ts
var MOVIE_HINTS = /* @__PURE__ */ new Set(["film", "films", "movie", "movies"]);
var TV_HINTS = /* @__PURE__ */ new Set(["serie", "series", "show", "shows", "tv", "feuilleton"]);
var ANIME_HINTS = /* @__PURE__ */ new Set(["anime", "animes", "manga", "mangas"]);
var SEASON_WORDS = /* @__PURE__ */ new Set(["saison", "season", "staffel", "temporada"]);
var SEASON_CODE = /^s\d{1,2}(e\d{1,3})?$/;
function yearOf(word, maxYear) {
  const m = /^\(?((?:19|20)\d\d)\)?$/.exec(word);
  if (!m) return null;
  const year2 = Number(m[1]);
  return year2 <= maxYear ? year2 : null;
}
function parseQuery(input, now = /* @__PURE__ */ new Date()) {
  const raw = input.replace(/\s+/g, " ").trim();
  const words2 = raw === "" ? [] : raw.split(" ");
  const maxYear = now.getFullYear() + 3;
  let year2 = null;
  let type = null;
  let anime = false;
  const inParens = words2.findIndex((w) => /^\(\d{4}\)$/.test(w) && yearOf(w, maxYear) !== null);
  if (inParens >= 0 && words2.length > 1) {
    year2 = yearOf(words2[inParens], maxYear);
    words2.splice(inParens, 1);
  }
  for (let changed = true; changed && words2.length > 1; ) {
    changed = false;
    const first = foldText(words2[0]);
    const last = foldText(words2[words2.length - 1]);
    const beforeLast = words2.length > 2 ? foldText(words2[words2.length - 2]) : "";
    if (type === null && (MOVIE_HINTS.has(last) || TV_HINTS.has(last))) {
      type = MOVIE_HINTS.has(last) ? "movie" : "tv";
      words2.pop();
    } else if (type === null && (MOVIE_HINTS.has(first) || TV_HINTS.has(first))) {
      type = MOVIE_HINTS.has(first) ? "movie" : "tv";
      words2.shift();
    } else if (!anime && (ANIME_HINTS.has(last) || ANIME_HINTS.has(first))) {
      anime = true;
      if (ANIME_HINTS.has(last)) words2.pop();
      else words2.shift();
    } else if (year2 === null && yearOf(words2[words2.length - 1], maxYear) !== null) {
      year2 = yearOf(words2.pop(), maxYear);
    } else if (SEASON_CODE.test(last)) {
      type = type ?? "tv";
      words2.pop();
    } else if (words2.length > 2 && SEASON_WORDS.has(beforeLast) && /^\d{1,2}$/.test(last)) {
      type = type ?? "tv";
      words2.splice(words2.length - 2, 2);
    } else {
      break;
    }
    changed = true;
  }
  const text3 = words2.join(" ");
  return { raw, text: text3, tokens: tokenize(text3), year: year2, type, anime };
}

// server/search/title-index.ts
var MAX_ENTRIES = 6e4;
var MAX_PREFIX_TOKENS = 300;
var MIN_PREFIX = 2;
var DOMINANCE = 6;
function entryWeight(e) {
  return Math.log10(1 + e.voteCount) * 3 + Math.log10(1 + e.popularity);
}
function isAnimeOf(genreIds, originalLanguage) {
  return genreIds.includes(16) && (originalLanguage === "ja" || originalLanguage === "ko" || originalLanguage === "zh");
}
var TitleIndex = class {
  list = [];
  byKey = /* @__PURE__ */ new Map();
  postings = /* @__PURE__ */ new Map();
  vocabWeight = /* @__PURE__ */ new Map();
  sorted = [];
  byInitial = /* @__PURE__ */ new Map();
  dirty = false;
  size() {
    return this.list.length;
  }
  get(key) {
    const i = this.byKey.get(key);
    return i === void 0 ? void 0 : this.list[i];
  }
  /** Ajoute ou complète un titre. Les noms déjà connus restent : un titre ne s'oublie pas. */
  upsert(r) {
    if (!r.title && !r.originalTitle) return;
    const key = `${r.mediaType}:${r.tmdbId}`;
    let index = this.byKey.get(key);
    let entry;
    if (index === void 0) {
      if (this.list.length >= MAX_ENTRIES) return;
      entry = {
        key,
        mediaType: r.mediaType,
        tmdbId: r.tmdbId,
        titles: /* @__PURE__ */ new Map(),
        originalTitle: null,
        releaseDate: null,
        year: null,
        popularity: 0,
        voteCount: 0,
        voteAverage: 0,
        posterPath: null,
        backdropPath: null,
        originalLanguage: null,
        genreIds: [],
        isAnime: false,
        names: [],
        tokens: /* @__PURE__ */ new Set()
      };
      index = this.list.length;
      this.list.push(entry);
      this.byKey.set(key, index);
    } else {
      entry = this.list[index];
    }
    if (r.title) entry.titles.set(r.lang, r.title);
    entry.originalTitle = r.originalTitle ?? entry.originalTitle;
    entry.releaseDate = r.releaseDate ?? entry.releaseDate;
    entry.year = entry.releaseDate ? Number(entry.releaseDate.slice(0, 4)) || null : entry.year;
    entry.popularity = r.popularity || entry.popularity;
    entry.voteCount = r.voteCount || entry.voteCount;
    entry.voteAverage = r.voteAverage || entry.voteAverage;
    entry.posterPath = r.posterPath ?? entry.posterPath;
    entry.backdropPath = r.backdropPath ?? entry.backdropPath;
    entry.originalLanguage = r.originalLanguage ?? entry.originalLanguage;
    if (r.genreIds.length > 0) entry.genreIds = r.genreIds;
    entry.isAnime = isAnimeOf(entry.genreIds, entry.originalLanguage);
    const weight = entryWeight(entry);
    const forms = [r.title, r.originalTitle].flatMap((name) => name ? nameForms(foldText(name)) : []);
    for (const folded of forms) {
      if (folded === "" || entry.names.includes(folded)) continue;
      entry.names.push(folded);
      for (const token of folded.split(" ")) {
        if ((this.vocabWeight.get(token) ?? -1) < weight) this.vocabWeight.set(token, weight);
        if (entry.tokens.has(token)) continue;
        entry.tokens.add(token);
        const list = this.postings.get(token);
        if (list === void 0) {
          this.postings.set(token, [index]);
          this.dirty = true;
        } else {
          list.push(index);
        }
      }
    }
  }
  rebuild() {
    if (!this.dirty) return;
    this.sorted = [...this.postings.keys()].sort();
    this.byInitial = /* @__PURE__ */ new Map();
    for (const token of this.sorted) {
      const initial = token[0];
      const bucket = this.byInitial.get(initial);
      if (bucket) bucket.push(token);
      else this.byInitial.set(initial, [token]);
    }
    this.dirty = false;
  }
  /** Les mots du vocabulaire qui commencent par `prefix`, les plus porteurs d'abord. */
  complete(prefix) {
    this.rebuild();
    if (prefix.length < MIN_PREFIX) return this.postings.has(prefix) ? [prefix] : [];
    let lo = 0;
    let hi = this.sorted.length;
    while (lo < hi) {
      const mid = lo + hi >> 1;
      if (this.sorted[mid] < prefix) lo = mid + 1;
      else hi = mid;
    }
    const out = [];
    for (let i = lo; i < this.sorted.length && this.sorted[i].startsWith(prefix); i++) out.push(this.sorted[i]);
    if (out.length <= MAX_PREFIX_TOKENS) return out;
    return out.sort((a, b) => (this.vocabWeight.get(b) ?? 0) - (this.vocabWeight.get(a) ?? 0)).slice(0, MAX_PREFIX_TOKENS);
  }
  /**
   * Le mot connu le plus proche d'un mot inconnu — mêmes garde-fous que le
   * moteur de la bibliothèque, calibrés sur du bruit réel : cinq lettres au
   * moins, première lettre juste, une faute jusqu'à sept lettres, deux au-delà.
   * Un mot collé (« spiderman ») se décolle s'il se coupe en deux mots connus.
   */
  correctToken(token) {
    this.rebuild();
    if (this.postings.has(token) || token.length < 5 || /\d/.test(token)) return null;
    const max = token.length >= 8 ? 2 : 1;
    let best = null;
    let bestDistance = max + 1;
    let bestWeight = -1;
    for (const candidate of this.byInitial.get(token[0]) ?? []) {
      if (Math.abs(candidate.length - token.length) > max) continue;
      const d = editDistance(token, candidate, max);
      const w = this.vocabWeight.get(candidate) ?? 0;
      if (d < bestDistance || d === bestDistance && d <= max && w > bestWeight) {
        best = candidate;
        bestDistance = d;
        bestWeight = w;
      }
    }
    if (best !== null && bestDistance <= max) return best;
    for (let cut = 3; cut <= token.length - 3; cut++) {
      const left = token.slice(0, cut);
      const right = token.slice(cut);
      if (this.postings.has(left) && this.postings.has(right)) return `${left} ${right}`;
    }
    return null;
  }
  /**
   * Un mot CONNU, mais seulement par des titres obscurs, à une lettre d'un mot
   * cent fois plus porteur : c'est presque toujours une faute. « interstelar »
   * est le titre d'un film de 2014 à deux votes — celui qui le tape cherche
   * « Interstellar ». Sans ce garde-fou, il suffisait qu'une recherche fasse
   * entrer ce titre obscur dans l'index pour que la faute cesse d'être corrigée.
   * Le titre tapé reste trouvable : la recherche complète interroge aussi la
   * requête telle quelle, et « Rechercher quand même » la rétablit.
   */
  dominantNeighbor(token) {
    this.rebuild();
    if (token.length < 5 || /\d/.test(token)) return null;
    let best = null;
    let bestWeight = (this.vocabWeight.get(token) ?? 0) + DOMINANCE;
    for (const candidate of this.byInitial.get(token[0]) ?? []) {
      if (candidate === token || Math.abs(candidate.length - token.length) > 1) continue;
      const weight = this.vocabWeight.get(candidate) ?? 0;
      if (weight < bestWeight || editDistance(token, candidate, 1) > 1) continue;
      best = candidate;
      bestWeight = weight;
    }
    return best;
  }
  postingsOf(token, isLast) {
    const out = new Set(this.postings.get(token) ?? []);
    if (isLast) {
      for (const word of this.complete(token)) {
        for (const i of this.postings.get(word) ?? []) out.add(i);
      }
    }
    return out;
  }
  /**
   * Les titres dont les noms contiennent les mots de la requête — le dernier
   * pouvant être un début de mot. `allowFix` à faux : pas de correction.
   */
  lookup(tokens, limit = 200, allowFix = true) {
    const words2 = significantTokens(tokens);
    if (words2.length === 0) return { hits: [], corrected: null, replacements: [] };
    const direct = this.match(words2, limit);
    if (!allowFix) return { hits: direct, corrected: null, replacements: [] };
    const whole = direct.length > 0 && direct[0].matched === words2.length;
    const replacements = [];
    const fixed = words2.flatMap((word, i) => {
      let fix = null;
      if (this.postings.has(word)) fix = this.dominantNeighbor(word);
      else if (!whole && !(i === words2.length - 1 && this.complete(word).length > 0)) fix = this.correctToken(word);
      if (fix === null) return [word];
      replacements.push([word, fix]);
      return fix.split(" ");
    });
    if (replacements.length === 0) return { hits: direct, corrected: null, replacements: [] };
    const corrected = this.match(fixed, limit);
    if (corrected.length === 0 || corrected[0].matched < (direct[0]?.matched ?? 0)) {
      return { hits: direct, corrected: null, replacements: [] };
    }
    return { hits: corrected, corrected: fixed, replacements };
  }
  match(words2, limit) {
    const sets = words2.map((w, i) => this.postingsOf(w, i === words2.length - 1));
    const counts = /* @__PURE__ */ new Map();
    for (const set of sets) for (const i of set) counts.set(i, (counts.get(i) ?? 0) + 1);
    const hits = [];
    const need = words2.length === 1 ? 1 : Math.max(1, words2.length - 1);
    for (const [i, matched] of counts) if (matched >= need) hits.push({ entry: this.list[i], matched });
    hits.sort((a, b) => b.matched - a.matched || entryWeight(b.entry) - entryWeight(a.entry));
    return hits.slice(0, limit);
  }
  /** Tout l'index — pour la persistance. */
  entries() {
    return this.list;
  }
  /** Repartir de zéro (la liste de blocage a changé). */
  clear() {
    this.list = [];
    this.byKey = /* @__PURE__ */ new Map();
    this.postings = /* @__PURE__ */ new Map();
    this.vocabWeight = /* @__PURE__ */ new Map();
    this.sorted = [];
    this.byInitial = /* @__PURE__ */ new Map();
    this.dirty = false;
  }
};

// server/search/remote.ts
var TTL_MS2 = 10 * 6e4;
var STALE_MS = 60 * 6e4;
var str = (v) => typeof v === "string" && v !== "" ? v : null;
var num3 = (v) => typeof v === "number" && Number.isFinite(v) ? v : 0;
function toRemoteMedia(r, rank2 = 0) {
  const mediaType = r.mediaType === "movie" || r.mediaType === "tv" ? r.mediaType : null;
  const id = num3(r.id);
  if (!mediaType || id <= 0) return null;
  const info = r.mediaInfo;
  return {
    mediaType,
    id,
    title: str(r.title) ?? str(r.name) ?? "",
    originalTitle: str(r.originalTitle) ?? str(r.originalName),
    releaseDate: str(r.releaseDate) ?? str(r.firstAirDate),
    posterPath: str(r.posterPath),
    backdropPath: str(r.backdropPath),
    overview: str(r.overview),
    voteAverage: num3(r.voteAverage),
    voteCount: num3(r.voteCount),
    popularity: num3(r.popularity),
    genreIds: Array.isArray(r.genreIds) ? r.genreIds.filter((g) => typeof g === "number") : [],
    originalLanguage: str(r.originalLanguage),
    status: typeof info?.status === "number" ? info.status : void 0,
    rank: rank2
  };
}
function toRemotePerson(r, rank2) {
  const id = num3(r.id);
  const name = str(r.name);
  if (id <= 0 || !name) return null;
  const knownFor = Array.isArray(r.knownFor) ? r.knownFor.map((m) => toRemoteMedia(m)).filter((m) => m !== null) : [];
  return {
    id,
    name,
    profilePath: str(r.profilePath),
    popularity: num3(r.popularity),
    department: str(r.knownForDepartment),
    knownFor,
    rank: rank2
  };
}
async function fetchSearchPage(cfg, text3, page, lang) {
  const url = `${cfg.seerrUrl}/api/v1/search?query=${encodeURIComponent(text3)}&page=${page}&language=${encodeURIComponent(lang)}`;
  const res = await fetch(url, {
    headers: { "X-Api-Key": cfg.seerrApiKey, "Accept-Language": lang },
    signal: AbortSignal.timeout(8e3)
  });
  if (!res.ok) throw new Error(`Jellyseerr /search ${res.status}`);
  return await res.json();
}
async function remoteSearch(cfg, text3, page, lang, showBlocked, knownSafe = () => false) {
  const key = `vigie:remote:${lang}:${showBlocked ? 1 : 0}:${page}:${foldText(text3)}`;
  const result2 = await cached(key, TTL_MS2, async () => {
    const raw = await fetchSearchPage(cfg, text3, page, lang);
    const results = (Array.isArray(raw.results) ? raw.results : []).map((r, rank2) => ({ r, rank: rank2 }));
    const tags = await getBlocklistedTags(cfg.seerrUrl, cfg.seerrApiKey);
    const blocked = parseTagSet(tags);
    let kept = results;
    let blockedCount = 0;
    let masked = /* @__PURE__ */ new Set();
    if (blocked.size > 0) {
      const isSafe = ({ r }) => (r.mediaType === "movie" || r.mediaType === "tv") && typeof r.id === "number" && knownSafe(r.mediaType, r.id) && r.mediaInfo?.status !== 6;
      const unknown = results.filter((x) => !isSafe(x));
      const filtered = await filterResultsByTags(cfg.seerrUrl, cfg.seerrApiKey, unknown.map((x) => x.r), blocked);
      const survivors = new Set(filtered.kept);
      masked = new Set(unknown.filter((x) => !survivors.has(x.r)).map((x) => x.r));
      if (!showBlocked) kept = results.filter((x) => !masked.has(x.r));
      blockedCount = filtered.blockedCount;
    }
    const media = [];
    const people = [];
    for (const { r, rank: rank2 } of kept) {
      if (r.mediaType === "person") {
        const person = toRemotePerson(r, rank2);
        if (person) people.push(person);
      } else {
        const m = toRemoteMedia(r, rank2);
        if (m) media.push(masked.has(r) ? { ...m, masked: true } : m);
      }
    }
    for (const m of media) noteStatus(m.mediaType, m.id, m.status);
    return { media, people, totalPages: num3(raw.totalPages), blockedCount, blockedActive: blocked.size > 0 };
  }, { staleMs: STALE_MS });
  return result2;
}

// server/search/title-crawl.ts
var ANIME_KEYWORD = "210024";
function sources(today) {
  return [
    { endpoint: "movies", query: "sortBy=popularity.desc", pages: 60, light: 10 },
    { endpoint: "movies", query: "sortBy=vote_count.desc", pages: 100 },
    { endpoint: "tv", query: "sortBy=popularity.desc", pages: 40, light: 10 },
    { endpoint: "tv", query: "sortBy=vote_count.desc", pages: 60 },
    { endpoint: "tv", query: `keywords=${ANIME_KEYWORD}&sortBy=vote_count.desc`, pages: 20, light: 3 },
    { endpoint: "movies", query: `keywords=${ANIME_KEYWORD}&sortBy=vote_count.desc`, pages: 8 },
    { endpoint: "movies", query: `primaryReleaseDateGte=${today}&sortBy=popularity.desc`, pages: 10, light: 10 },
    { endpoint: "tv", query: `firstAirDateGte=${today}&sortBy=popularity.desc`, pages: 5, light: 5 }
  ];
}
var CRAWL_LANGS = ["fr", "en"];
var FULL_EVERY_MS3 = 3 * 864e5;
var LIGHT_EVERY_MS = 864e5;
var CHECK_EVERY_MS = 36e5;
var CONCURRENCY4 = 2;
var MIN_BUILT = 1e3;
var state = "idle";
var crawling = false;
var nextCheck = 0;
var fullAt = 0;
var lightAt = 0;
var crawlTags = null;
function todayIso() {
  const d = /* @__PURE__ */ new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function toRecord(raw, lang, fallbackType) {
  const media = toRemoteMedia({ ...raw, mediaType: raw.mediaType ?? fallbackType });
  if (!media || !media.title) return null;
  return {
    mediaType: media.mediaType,
    tmdbId: media.id,
    lang,
    title: media.title,
    originalTitle: media.originalTitle,
    releaseDate: media.releaseDate,
    popularity: media.popularity,
    voteCount: media.voteCount,
    voteAverage: media.voteAverage,
    posterPath: media.posterPath,
    backdropPath: media.backdropPath,
    originalLanguage: media.originalLanguage,
    genreIds: media.genreIds
  };
}
async function fetchDiscover(cfg, source2, page, lang, tags) {
  const exclude = tags ? `&excludeKeywords=${encodeURIComponent(tags)}` : "";
  const res = await fetch(
    `${cfg.seerrUrl}/api/v1/discover/${source2.endpoint}?page=${page}&${source2.query}${exclude}`,
    { headers: { "X-Api-Key": cfg.seerrApiKey, "Accept-Language": lang }, signal: AbortSignal.timeout(1e4) }
  );
  if (!res.ok) return [];
  const data = await res.json();
  const type = source2.endpoint === "movies" ? "movie" : "tv";
  return (data.results ?? []).map((r) => toRecord(r, lang, type)).filter((r) => r !== null);
}
async function crawl(db, cfg, index, mode, tags) {
  const jobs = [];
  for (const lang of CRAWL_LANGS) {
    for (const source2 of sources(todayIso())) {
      const pages = mode === "full" ? source2.pages : source2.light ?? 0;
      for (let page = 1; page <= pages; page++) jobs.push({ source: source2, page, lang });
    }
  }
  const started = Date.now();
  let learned = 0;
  await mapLimit(jobs, CONCURRENCY4, async ({ source: source2, page, lang }) => {
    const records = await fetchDiscover(cfg, source2, page, lang, tags);
    for (const r of records) index.upsert(r);
    queueTitles(db, records);
    learned += records.length;
  });
  await flushTitles(db);
  const now = Date.now();
  if (mode === "full") {
    fullAt = now;
    await writeMeta(db, "crawl_full_at", String(now));
  }
  lightAt = now;
  await writeMeta(db, "crawl_light_at", String(now));
  await writeMeta(db, "crawl_tags", tags);
  crawlTags = tags;
  console.log(`[Vigie] Index de recherche : ${learned} fiches lues (${mode}) en ${Math.round((now - started) / 1e3)} s \u2014 ${index.size()} titres`);
}
function launch(db, cfg, index, mode, tags) {
  if (crawling) return;
  crawling = true;
  void crawl(db, cfg, index, mode, tags).catch((err) => console.warn(`[Vigie] Construction de l'index interrompue : ${err instanceof Error ? err.message : err}`)).finally(() => {
    crawling = false;
  });
}
async function boot(db, cfg, index) {
  const [count, full, light, tags] = await Promise.all([
    loadTitles(db, index),
    readMeta(db, "crawl_full_at"),
    readMeta(db, "crawl_light_at"),
    readMeta(db, "crawl_tags")
  ]);
  fullAt = Number(full) || 0;
  lightAt = Number(light) || 0;
  crawlTags = tags;
  if (count < MIN_BUILT) fullAt = 0;
}
async function check(db, cfg, index) {
  const tags = await getBlocklistedTags(cfg.seerrUrl, cfg.seerrApiKey);
  if (crawlTags !== null && tags !== crawlTags) {
    index.clear();
    await clearTitles(db);
    fullAt = 0;
  }
  const now = Date.now();
  if (now - fullAt > FULL_EVERY_MS3) launch(db, cfg, index, "full", tags);
  else if (now - lightAt > LIGHT_EVERY_MS) launch(db, cfg, index, "light", tags);
}
function ensureTitleIndex(db, cfg, index) {
  if (state === "booting") return;
  if (state === "idle") {
    state = "booting";
    void boot(db, cfg, index).catch((err) => console.warn(`[Vigie] Index de recherche illisible : ${err instanceof Error ? err.message : err}`)).finally(() => {
      state = "ready";
      nextCheck = 0;
      ensureTitleIndex(db, cfg, index);
    });
    return;
  }
  const now = Date.now();
  if (crawling || now < nextCheck) return;
  nextCheck = now + CHECK_EVERY_MS;
  void check(db, cfg, index).catch(() => {
    nextCheck = now + 6e4;
  });
}
function titleIndexBuilding() {
  return state !== "ready" || crawling;
}

// server/search/rank.ts
var TEXT_ALL_WORDS = 650;
var TEXT_KEY_WORDS = 560;
var FIX_PENALTY = 80;
var TEXT_EXACT_TITLE = 1e3 - FIX_PENALTY;
function covered(words2, wanted, lastIsPrefix) {
  let found = 0;
  for (let i = 0; i < wanted.length; i++) {
    const w = wanted[i];
    const prefix = lastIsPrefix && i === wanted.length - 1;
    if (words2.some((x) => x === w || prefix && x.startsWith(w))) found++;
  }
  return found;
}
function textScore(names, tokens) {
  if (tokens.length === 0) return 0;
  const phrase = tokens.join(" ");
  const key = significantTokens(tokens);
  const lastIsKey = key[key.length - 1] === tokens[tokens.length - 1];
  let best = 0;
  for (const name of names) {
    if (name === phrase) return 1e3;
    if (name.startsWith(phrase)) {
      best = Math.max(best, 880 - Math.min(80, name.length - phrase.length));
      continue;
    }
    const words2 = name.split(" ");
    const density = (n, span) => Math.round(span * n / Math.max(words2.length, 1));
    if (covered(words2, tokens, true) === tokens.length) {
      best = Math.max(best, TEXT_ALL_WORDS + density(tokens.length, 150));
      continue;
    }
    const found = covered(words2, key, lastIsKey);
    if (found === key.length) best = Math.max(best, TEXT_KEY_WORDS + density(key.length, 80));
    else if (found > 0) best = Math.max(best, Math.round(399 * found / key.length));
  }
  return best;
}
function popularityScore(voteCount, popularity) {
  return Math.round(70 * Math.log10(1 + voteCount) + 25 * Math.log10(1 + popularity));
}
function remoteRankScore(rank2) {
  return rank2 === null || rank2 === void 0 ? 0 : Math.max(0, 80 - 4 * rank2);
}
function scoreMediaWithText(item, text3, query) {
  let score2 = text3 === 0 && item.remoteRank !== null && item.remoteRank !== void 0 ? 150 : text3;
  score2 += popularityScore(item.voteCount, item.popularity) + remoteRankScore(item.remoteRank);
  if (query.year !== null && item.year !== null) {
    const gap = Math.abs(query.year - item.year);
    score2 += gap === 0 ? 500 : gap === 1 ? 150 : -250;
  }
  if (query.type !== null) score2 += query.type === item.mediaType ? 300 : -400;
  if (query.anime && item.isAnime) score2 += 300;
  if (item.voteCount < 5 && text3 < 1e3) score2 -= 100;
  return score2;
}
function scorePerson(name, popularity, tokens, remoteRank) {
  const text3 = textScore([name], tokens);
  const normalized = text3 >= TEXT_KEY_WORDS ? 800 : text3;
  return normalized + Math.round(150 * Math.log10(1 + popularity * 10)) + remoteRankScore(remoteRank) * 2;
}

// server/search/service.ts
var titleIndex = new TitleIndex();
var FULL_TTL_MS = 6e4;
var PARTIAL_TTL_MS2 = 5e3;
var LOCAL_LIMIT = 80;
function fromEntry(e, lang) {
  const title = e.titles.get(lang) ?? e.titles.get("en") ?? e.originalTitle ?? [...e.titles.values()][0] ?? "";
  return {
    key: e.key,
    mediaType: e.mediaType,
    tmdbId: e.tmdbId,
    title,
    originalTitle: e.originalTitle,
    names: e.names,
    releaseDate: e.releaseDate,
    year: e.year,
    posterPath: e.posterPath,
    backdropPath: e.backdropPath,
    overview: null,
    voteAverage: e.voteAverage,
    voteCount: e.voteCount,
    popularity: e.popularity,
    genreIds: e.genreIds,
    originalLanguage: e.originalLanguage,
    isAnime: e.isAnime,
    remoteStatus: void 0,
    remoteRank: null,
    text: 0,
    score: 0
  };
}
function fromRemote(m) {
  const names = [m.title, m.originalTitle].filter((n) => !!n).map(foldText).filter((n) => n !== "").flatMap(nameForms);
  const year2 = m.releaseDate ? Number(m.releaseDate.slice(0, 4)) || null : null;
  const isAnime = m.genreIds.includes(16) && ["ja", "ko", "zh"].includes(m.originalLanguage ?? "");
  return {
    key: `${m.mediaType}:${m.id}`,
    mediaType: m.mediaType,
    tmdbId: m.id,
    title: m.title,
    originalTitle: m.originalTitle,
    names: [...new Set(names)],
    releaseDate: m.releaseDate,
    year: year2,
    posterPath: m.posterPath,
    backdropPath: m.backdropPath,
    overview: m.overview,
    voteAverage: m.voteAverage,
    voteCount: m.voteCount,
    popularity: m.popularity,
    genreIds: m.genreIds,
    originalLanguage: m.originalLanguage,
    isAnime,
    remoteStatus: m.status,
    remoteRank: m.rank,
    text: 0,
    score: 0,
    ...m.masked ? { masked: true } : {}
  };
}
function merge2(into, c) {
  const known = into.get(c.key);
  if (!known) {
    into.set(c.key, c);
    return;
  }
  const ranks = [known.remoteRank, c.remoteRank].filter((r) => r !== null);
  into.set(c.key, {
    ...known,
    ...c,
    names: [.../* @__PURE__ */ new Set([...known.names, ...c.names])],
    remoteRank: ranks.length > 0 ? Math.min(...ranks) : null,
    // Masqué pour l'une des deux sources (tapée ou corrigée) : masqué.
    ...known.masked || c.masked ? { masked: true } : {}
  });
}
function recordOf(m, lang) {
  return {
    mediaType: m.mediaType,
    tmdbId: m.id,
    lang,
    title: m.title,
    originalTitle: m.originalTitle,
    releaseDate: m.releaseDate,
    popularity: m.popularity,
    voteCount: m.voteCount,
    voteAverage: m.voteAverage,
    posterPath: m.posterPath,
    backdropPath: m.backdropPath,
    originalLanguage: m.originalLanguage,
    genreIds: m.genreIds
  };
}
function rewrite(parsed, replacements) {
  const map = new Map(replacements);
  return parsed.tokens.map((t) => map.get(t) ?? t).join(" ");
}
function score(candidates, parsed, fixed) {
  let fixWon = false;
  const scored = [...candidates].map((c) => {
    const typed = textScore(c.names, parsed.tokens);
    const viaFix = fixed ? textScore(c.names, fixed) - FIX_PENALTY : -1;
    const text3 = Math.max(typed, viaFix);
    return { c: { ...c, text: text3, score: scoreMediaWithText(c, text3, parsed) }, viaFix: viaFix > typed };
  });
  scored.sort((a, b) => b.c.score - a.c.score);
  if (scored.length > 0) fixWon = scored[0].viaFix;
  const anyFull = scored.some((s) => s.c.text >= TEXT_KEY_WORDS);
  const media = scored.map((s) => s.c).filter((c) => !(anyFull && c.text < TEXT_KEY_WORDS && c.remoteRank === null)).filter((c) => !(c.text === 0 && onlyThroughElision(c.names, parsed.tokens)));
  return { media, fixWon };
}
function warmSearch(ctx) {
  ensureTitleIndex(ctx.db, ctx.cfg, titleIndex);
  refreshStatusMap(ctx.cfg);
  refreshLocalPending(ctx.db);
}
var EMPTY2 = (parsed) => ({
  parsed,
  searched: parsed.text,
  correction: null,
  media: [],
  people: [],
  hasMore: false,
  blockedCount: 0,
  blockedActive: false,
  complete: true
});
function instantSearch(ctx, q, opts) {
  warmSearch(ctx);
  const parsed = parseQuery(q);
  if (parsed.tokens.length === 0) return EMPTY2(parsed);
  const lookup = titleIndex.lookup(parsed.tokens, LOCAL_LIMIT, !opts.exact);
  const fixedText = lookup.replacements.length > 0 ? rewrite(parsed, lookup.replacements) : null;
  const { media, fixWon } = score(lookup.hits.map((h) => fromEntry(h.entry, opts.lang)), parsed, fixedText ? tokenize(fixedText) : null);
  const correction = fixWon ? fixedText : null;
  return { ...EMPTY2(parsed), searched: correction ?? parsed.text, correction, media, complete: false };
}
async function tryRemote(ctx, text3, opts) {
  if (text3.trim() === "") return null;
  try {
    return await remoteSearch(
      ctx.cfg,
      text3,
      opts.page,
      opts.lang,
      opts.showBlocked,
      (mediaType, id) => titleIndex.get(`${mediaType}:${id}`) !== void 0
    );
  } catch {
    return null;
  }
}
async function computeFull(ctx, q, opts) {
  const parsed = parseQuery(q);
  if (parsed.tokens.length === 0) return EMPTY2(parsed);
  const lookup = titleIndex.lookup(parsed.tokens, LOCAL_LIMIT, !opts.exact);
  const fixedText = lookup.replacements.length > 0 ? rewrite(parsed, lookup.replacements) : null;
  const [typed, fixed] = await Promise.all([
    tryRemote(ctx, parsed.text, opts),
    fixedText ? tryRemote(ctx, fixedText, opts) : Promise.resolve(null)
  ]);
  const pages = [typed, fixed].filter((p) => p !== null);
  const all = /* @__PURE__ */ new Map();
  if (opts.page === 1) for (const h of lookup.hits) merge2(all, fromEntry(h.entry, opts.lang));
  for (const page of pages) for (const m of page.media) merge2(all, fromRemote(m));
  if (parsed.year !== null && parsed.text !== parsed.raw && opts.page === 1) {
    const found = [...all.values()].some((c) => c.year === parsed.year && textScore(c.names, parsed.tokens) >= TEXT_KEY_WORDS);
    if (!found) {
      const raw = await tryRemote(ctx, parsed.raw, opts);
      if (raw) {
        pages.push(raw);
        for (const m of raw.media) merge2(all, fromRemote(m));
      }
    }
  }
  {
    const learned = pages.flatMap((p) => p.media).filter((m) => m.title && !m.masked).map((m) => recordOf(m, opts.lang));
    for (const r of learned) titleIndex.upsert(r);
    if (learned.length > 0) queueTitles(ctx.db, learned);
  }
  const fixedTokens = fixedText ? tokenize(fixedText) : null;
  const { media, fixWon } = score(all.values(), parsed, fixedTokens);
  const correction = fixWon ? fixedText : null;
  const tokens = correction ? fixedTokens : parsed.tokens;
  const people = /* @__PURE__ */ new Map();
  for (const page of pages) {
    for (const p of page.people) {
      if (people.has(p.id)) continue;
      people.set(p.id, {
        id: p.id,
        name: p.name,
        profilePath: p.profilePath,
        popularity: p.popularity,
        department: p.department,
        knownFor: p.knownFor.map(fromRemote),
        score: scorePerson(foldText(p.name), p.popularity, tokens, p.rank)
      });
    }
  }
  const main = (correction ? fixed : typed) ?? typed ?? fixed;
  return {
    parsed,
    searched: correction ?? parsed.text,
    correction,
    media,
    people: [...people.values()].sort((a, b) => b.score - a.score),
    hasMore: (main?.totalPages ?? 0) > opts.page,
    blockedCount: pages.reduce((n, p) => n + p.blockedCount, 0),
    blockedActive: pages.some((p) => p.blockedActive),
    complete: true
  };
}
function fullKey(q, opts) {
  return `vigie:full:${opts.lang}:${opts.showBlocked ? 1 : 0}:${opts.exact ? 1 : 0}:${opts.page}:${foldText(q)}`;
}
function fullSearch(ctx, q, opts) {
  warmSearch(ctx);
  const ttl = titleIndexBuilding() && titleIndex.size() === 0 ? PARTIAL_TTL_MS2 : FULL_TTL_MS;
  return cached(fullKey(q, opts), ttl, () => computeFull(ctx, q, opts));
}
function fullIfReady(ctx, q, opts) {
  const hit = peek(fullKey(q, opts));
  if (hit) return hit;
  void fullSearch(ctx, q, opts).catch(() => void 0);
  return void 0;
}
var SWIFT_MS = 450;
var SWIFT_LEAST = 3;
async function swiftSearch(ctx, q, opts) {
  const full = fullSearch(ctx, q, opts);
  let timer3;
  const late = new Promise((ok) => {
    timer3 = setTimeout(() => ok(null), SWIFT_MS);
  });
  const first = await Promise.race([full, late]).finally(() => clearTimeout(timer3));
  if (first) return first;
  const instant = instantSearch(ctx, q, opts);
  if (instant.media.length < SWIFT_LEAST) return full;
  full.catch(() => void 0);
  return instant;
}

// server/titles/title-state.ts
var MAX_TITLE_KEYS = 60;
var KEY = /^(movie|tv):([1-9]\d{0,9})$/;
var LABELS = {
  fr: {
    requested: "Demand\xE9",
    partial: "En partie",
    available: "Disponible",
    masked: "Masqu\xE9",
    request: "Demander",
    seasons: "Choisir les saisons",
    moreSeasons: "Voir les saisons",
    page: "Voir dans le catalogue"
  },
  en: {
    requested: "Requested",
    partial: "Partly here",
    available: "Available",
    masked: "Hidden",
    request: "Request",
    seasons: "Choose seasons",
    moreSeasons: "See the seasons",
    page: "View in catalog"
  }
};
function labelsFor(lang) {
  return lang === "fr" ? LABELS.fr : LABELS.en;
}
function parseTitleKeys(raw) {
  if (typeof raw !== "string") return [];
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const part of raw.split(",")) {
    const m = KEY.exec(part.trim());
    if (!m || seen.has(m[0])) continue;
    const tmdbId = Number(m[2]);
    if (!Number.isSafeInteger(tmdbId)) continue;
    seen.add(m[0]);
    out.push({ key: m[0], mediaType: m[1], tmdbId });
    if (out.length >= MAX_TITLE_KEYS) break;
  }
  return out;
}
function seasonsHref(tmdbId) {
  return `/discover?request=tv:${tmdbId}`;
}
function mediaHref(mediaType, tmdbId) {
  return `/discover?media=${mediaType}:${tmdbId}`;
}
function titlePage(mediaType, tmdbId, rights, lang) {
  if (!rights.movies && !rights.tv) return void 0;
  return { label: labelsFor(lang).page, href: mediaHref(mediaType, tmdbId) };
}
function titleBadge(status, lang) {
  const l = labelsFor(lang);
  if (status === MEDIA_STATUS.PENDING || status === MEDIA_STATUS.PROCESSING) return { label: l.requested, tone: "info" };
  if (status === MEDIA_STATUS.PARTIALLY_AVAILABLE) return { label: l.partial, tone: "success" };
  if (status === MEDIA_STATUS.AVAILABLE) return { label: l.available, tone: "success" };
  if (status === MEDIA_STATUS.BLOCKLISTED) return { label: l.masked, tone: "neutral" };
  return null;
}
function titleStateFor(mediaType, tmdbId, status, rights, lang) {
  const l = labelsFor(lang);
  const badge2 = titleBadge(status, lang);
  let request = null;
  const masked = status === MEDIA_STATUS.BLOCKLISTED;
  if (masked && !rights.masked) return { badge: badge2, request };
  if (mediaType === "movie") {
    if (rights.movies && (badge2 === null || masked)) request = { mode: "direct", label: l.request };
  } else if (rights.tv && status !== MEDIA_STATUS.AVAILABLE) {
    request = { mode: "open", label: badge2 === null || masked ? l.seasons : l.moreSeasons, href: seasonsHref(tmdbId) };
  }
  return { badge: badge2, request };
}

// server/search/present.ts
function toSearchItem(c, status) {
  const movie = c.mediaType === "movie";
  const opt2 = (v) => v === null ? void 0 : v;
  return {
    id: c.tmdbId,
    mediaType: c.mediaType,
    ...movie ? { title: c.title, originalTitle: opt2(c.originalTitle), releaseDate: opt2(c.releaseDate) } : { name: c.title, originalName: opt2(c.originalTitle), firstAirDate: opt2(c.releaseDate) },
    posterPath: opt2(c.posterPath),
    backdropPath: opt2(c.backdropPath),
    overview: opt2(c.overview),
    voteAverage: c.voteAverage || void 0,
    voteCount: c.voteCount || void 0,
    popularity: c.popularity || void 0,
    genreIds: c.genreIds,
    originalLanguage: opt2(c.originalLanguage),
    ...status !== void 0 ? { mediaInfo: { status } } : {},
    ...c.masked ? { masked: true } : {}
  };
}
var LABELS2 = {
  fr: { movie: "Film", series: "S\xE9rie", release: "sortie le" },
  en: { movie: "Movie", series: "Series", release: "out" }
};
function inLibrary(status) {
  return status === MEDIA_STATUS.PARTIALLY_AVAILABLE || status === MEDIA_STATUS.AVAILABLE;
}
function inLibraryOrBlocked(status) {
  return status === MEDIA_STATUS.PARTIALLY_AVAILABLE || status === MEDIA_STATUS.AVAILABLE || status === MEDIA_STATUS.BLOCKLISTED;
}
function shortDate(iso, lang) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat(lang, { day: "numeric", month: "short", year: "numeric" }).format(new Date(y, m - 1, d));
}
function toProviderItem(c, status, lang, today) {
  const l = lang === "fr" ? LABELS2.fr : LABELS2.en;
  const kind = c.mediaType === "movie" ? "movie" : "series";
  const upcoming = c.releaseDate !== null && c.releaseDate > today;
  const kindLabel = kind === "movie" ? l.movie : l.series;
  const subtitle2 = upcoming && c.releaseDate ? `${kindLabel} \xB7 ${l.release} ${shortDate(c.releaseDate, lang)}` : c.year !== null ? `${kindLabel} \xB7 ${c.year}` : kindLabel;
  const badge2 = titleBadge(status, lang);
  return {
    id: c.key,
    kind,
    tmdbId: c.tmdbId,
    title: c.title,
    year: c.year,
    subtitle: subtitle2,
    imageUrl: c.posterPath ? `https://image.tmdb.org/t/p/w185${c.posterPath}` : null,
    href: `/discover?media=${c.mediaType}:${c.tmdbId}`,
    badge: badge2
  };
}

// server/search/respond.ts
var TOP_SINGLE_WORD = 800;
var GROUP_LIMIT = 40;
var TMDB_FIRST_CHOICES = 5;
var PEOPLE_LIMIT = 10;
var NOTABLE_VOTES = 30;
var NOTABLE_POPULARITY = 3;
function statusFor(c) {
  const known = correctedStatus(c.mediaType, c.tmdbId, statusOf(c.mediaType, c.tmdbId) ?? c.remoteStatus);
  const settled2 = known !== void 0 && known !== MEDIA_STATUS.UNKNOWN && known !== MEDIA_STATUS.DELETED;
  if (!settled2 && isLocallyPending(c.key) && !goneFromJellyfin(c.mediaType, c.tmdbId)) return MEDIA_STATUS.PENDING;
  return known;
}
function visible(media, showMasked) {
  if (!showMasked) return media.filter((c) => !c.masked && statusFor(c) !== MEDIA_STATUS.BLOCKLISTED);
  return media.map((c) => statusFor(c) === MEDIA_STATUS.BLOCKLISTED && !c.masked ? { ...c, masked: true } : c);
}
function toPerson(p) {
  return {
    id: p.id,
    mediaType: "person",
    name: p.name,
    profilePath: p.profilePath ?? void 0,
    knownForDepartment: p.department ?? void 0,
    popularity: p.popularity,
    knownFor: [...p.knownFor].sort((a, b) => b.voteCount - a.voteCount).filter((c) => statusFor(c) !== MEDIA_STATUS.BLOCKLISTED).map((c) => toSearchItem(c, statusFor(c)))
  };
}
function facetNamed(facets, query) {
  const q = foldText(query);
  return facets.some((f) => foldText(f.label) === q);
}
function presentHub(ranked, page, facets, indexing, startedAt, showMasked = false) {
  const media = visible(ranked.media, showMasked);
  const tokens = tokenize(ranked.searched);
  const facetQuery = facetNamed(facets, ranked.parsed.raw);
  const bestMedia = media[0];
  const bestPerson = ranked.people[0];
  const personText = bestPerson ? textScore([foldText(bestPerson.name)], tokens) : 0;
  const needed = significantTokens(tokens).length <= 1 ? TOP_SINGLE_WORD : TEXT_ALL_WORDS;
  let top = null;
  if (page !== 1 || facetQuery) {
    top = null;
  } else if (bestPerson && personText >= TEXT_KEY_WORDS && (!bestMedia || bestPerson.score > bestMedia.score)) {
    top = { kind: "person", person: toPerson(bestPerson) };
  } else if (bestMedia && bestMedia.text >= needed) {
    top = { kind: "media", item: toSearchItem(bestMedia, statusFor(bestMedia)) };
  } else if (!media.some((c) => c.text >= TEXT_KEY_WORDS)) {
    const first = media.filter((c) => c.remoteRank !== null && c.remoteRank < TMDB_FIRST_CHOICES).sort((a, b) => b.voteCount - a.voteCount)[0];
    if (first) top = { kind: "media", item: toSearchItem(first, statusFor(first)) };
  }
  const topKey = top?.kind === "media" ? `${top.item.mediaType}:${top.item.id}` : null;
  const rest = media.filter((c) => c.key !== topKey);
  return {
    query: ranked.parsed.raw,
    searched: ranked.searched,
    correction: ranked.correction,
    year: ranked.parsed.year,
    type: ranked.parsed.type,
    complete: ranked.complete,
    top,
    movies: rest.filter((c) => c.mediaType === "movie").slice(0, GROUP_LIMIT).map((c) => toSearchItem(c, statusFor(c))),
    series: rest.filter((c) => c.mediaType === "tv").slice(0, GROUP_LIMIT).map((c) => toSearchItem(c, statusFor(c))),
    people: ranked.people.filter((p) => top?.kind !== "person" || p.id !== top.person.id).slice(0, PEOPLE_LIMIT).map(toPerson),
    facets,
    page,
    hasMore: ranked.hasMore,
    blockedCount: ranked.blockedCount,
    blockedActive: ranked.blockedActive,
    indexing,
    tookMs: Date.now() - startedAt
  };
}
function presentProvider(ranked, type, limit, lang, today) {
  const media = visible(ranked.media, false);
  const best = media.reduce((m, c) => Math.max(m, c.text), 0);
  const threshold = best >= 1e3 ? TOP_SINGLE_WORD : TEXT_ALL_WORDS;
  const libraryHasIt = media.some((c) => c.text >= TEXT_EXACT_TITLE && inLibrary(statusFor(c)));
  const statusesKnown = statusMapReady();
  const items = media.filter((c) => statusesKnown || c.remoteRank !== null).filter((c) => c.text >= threshold).filter((c) => !libraryHasIt || c.voteCount >= NOTABLE_VOTES || c.popularity >= NOTABLE_POPULARITY).filter((c) => type === null || type === "movie" === (c.mediaType === "movie")).filter((c) => !inLibraryOrBlocked(statusFor(c))).filter((c) => !c.masked).slice(0, limit).map((c) => toProviderItem(c, statusFor(c), lang, today));
  const q = ranked.parsed.raw;
  return {
    query: q,
    correction: ranked.correction,
    complete: ranked.complete && statusesKnown,
    items,
    moreHref: q ? `/discover?q=${encodeURIComponent(q)}` : null
  };
}

// server/search/facets.ts
var GENRES = [
  { id: 28, movie: true, tv: false, fr: "Action", en: "Action" },
  { id: 12, movie: true, tv: false, fr: "Aventure", en: "Adventure" },
  { id: 10759, movie: false, tv: true, fr: "Action & Aventure", en: "Action & Adventure" },
  { id: 16, movie: true, tv: true, fr: "Animation", en: "Animation", also: ["dessin anime", "dessins animes", "cartoon"] },
  { id: 35, movie: true, tv: true, fr: "Com\xE9die", en: "Comedy", also: ["humour"] },
  { id: 80, movie: true, tv: true, fr: "Crime", en: "Crime", also: ["policier", "polar"] },
  { id: 99, movie: true, tv: true, fr: "Documentaire", en: "Documentary", also: ["docu"] },
  { id: 18, movie: true, tv: true, fr: "Drame", en: "Drama" },
  { id: 10751, movie: true, tv: true, fr: "Familial", en: "Family", also: ["famille"] },
  { id: 14, movie: true, tv: false, fr: "Fantastique", en: "Fantasy", also: ["fantasy"] },
  { id: 36, movie: true, tv: false, fr: "Histoire", en: "History", also: ["historique"] },
  { id: 27, movie: true, tv: false, fr: "Horreur", en: "Horror", also: ["epouvante"] },
  { id: 10762, movie: false, tv: true, fr: "Enfants", en: "Kids", also: ["jeunesse"] },
  { id: 10402, movie: true, tv: false, fr: "Musique", en: "Music", also: ["musical"] },
  { id: 9648, movie: true, tv: true, fr: "Myst\xE8re", en: "Mystery", also: ["enquete"] },
  { id: 10749, movie: true, tv: false, fr: "Romance", en: "Romance", also: ["romantique"] },
  { id: 878, movie: true, tv: false, fr: "Science-Fiction", en: "Science Fiction", also: ["sf", "scifi", "sci fi"] },
  { id: 10765, movie: false, tv: true, fr: "Science-Fiction & Fantastique", en: "Sci-Fi & Fantasy" },
  { id: 53, movie: true, tv: false, fr: "Thriller", en: "Thriller", also: ["suspense"] },
  { id: 10752, movie: true, tv: false, fr: "Guerre", en: "War" },
  { id: 10768, movie: false, tv: true, fr: "Guerre & Politique", en: "War & Politics" },
  { id: 37, movie: true, tv: true, fr: "Western", en: "Western" },
  { id: 10764, movie: false, tv: true, fr: "T\xE9l\xE9r\xE9alit\xE9", en: "Reality", also: ["tele realite", "realite"] },
  { id: 10767, movie: false, tv: true, fr: "Talk-show", en: "Talk" }
];
var MIN_PREFIX2 = 3;
var MAX_FACETS = 6;
function matches(name, query) {
  const folded = foldText(name);
  return folded === query || query.length >= MIN_PREFIX2 && folded.startsWith(query);
}
function genreFacets(query, lang) {
  const q = foldText(query);
  if (q.length < 2) return [];
  const out = [];
  for (const g of GENRES) {
    const names = [g.fr, g.en, ...g.also ?? []];
    if (!names.some((n) => matches(n, q))) continue;
    const label = lang === "fr" ? g.fr : g.en;
    if (g.movie) out.push({ kind: "genre", id: g.id, mediaType: "movie", label });
    if (g.tv) out.push({ kind: "genre", id: g.id, mediaType: "tv", label });
  }
  return out.slice(0, MAX_FACETS);
}
function regionOf(lang) {
  const map = { fr: "FR", en: "US", de: "DE", es: "ES", it: "IT", pt: "BR", ja: "JP" };
  return map[lang] ?? "US";
}
var providersKey = (region) => `vigie:providers:${region}`;
async function providerList(cfg, region) {
  return cached(providersKey(region), 864e5, async () => {
    const all = /* @__PURE__ */ new Map();
    for (const kind of ["movies", "tv"]) {
      const res = await fetch(`${cfg.seerrUrl}/api/v1/watchproviders/${kind}?watchRegion=${region}`, {
        headers: { "X-Api-Key": cfg.seerrApiKey },
        signal: AbortSignal.timeout(8e3)
      });
      if (!res.ok) continue;
      for (const p of await res.json()) {
        if (typeof p.id === "number" && p.name && !all.has(p.id)) all.set(p.id, p);
      }
    }
    return [...all.values()].sort((a, b) => (a.displayPriority ?? 999) - (b.displayPriority ?? 999));
  }, { staleMs: 7 * 864e5 });
}
async function providerFacets(cfg, query, lang, wait) {
  const q = foldText(query);
  if (q.length < MIN_PREFIX2) return [];
  try {
    const region = regionOf(lang);
    let list = peek(providersKey(region), true);
    if (list === void 0) {
      const loading = providerList(cfg, region);
      if (!wait) {
        void loading.catch(() => void 0);
        return [];
      }
      list = await loading;
    }
    return list.filter((p) => matches(p.name ?? "", q) || foldText(p.name ?? "").split(" ").some((w) => w.length >= 3 && w === q)).slice(0, 3).map((p) => ({ kind: "provider", id: p.id, label: p.name, logoPath: p.logoPath ?? null }));
  } catch {
    return [];
  }
}

// server/search/person-credits.ts
var CREDITS_TTL_MS = 30 * 6e4;
var CREDITS_STALE_MS = 6 * 36e5;
var SELF = /^(himself|herself|themselves|self|lui-même|elle-même|eux-mêmes)\b/i;
var CREW_JOBS = /* @__PURE__ */ new Set(["Director", "Screenplay", "Writer", "Creator", "Novel", "Story"]);
var ROLE_JOBS = {
  Director: /* @__PURE__ */ new Set(["Director"]),
  Writer: /* @__PURE__ */ new Set(["Screenplay", "Writer", "Novel", "Story", "Teleplay", "Author"]),
  Creator: /* @__PURE__ */ new Set(["Creator"]),
  Producer: /* @__PURE__ */ new Set(["Producer", "Executive Producer"]),
  Composer: /* @__PURE__ */ new Set(["Original Music Composer", "Music", "Composer"])
};
var KNOWN_JOBS = /* @__PURE__ */ new Set([...CREW_JOBS, ...Object.values(ROLE_JOBS).flatMap((jobs) => [...jobs])]);
function readRole(raw) {
  if (raw === "Actor" || raw === "GuestStar") return "Actor";
  return typeof raw === "string" && Object.prototype.hasOwnProperty.call(ROLE_JOBS, raw) ? raw : null;
}
var TALK_OR_NEWS = /* @__PURE__ */ new Set([10767, 10763]);
var str2 = (v) => typeof v === "string" && v.trim() !== "" ? v : null;
var num4 = (v) => typeof v === "number" && Number.isFinite(v) ? v : 0;
function toCredit(r, crew) {
  const mediaType = r.mediaType === "movie" || r.mediaType === "tv" ? r.mediaType : null;
  const id = num4(r.id);
  if (!mediaType || id <= 0) return null;
  const role = crew ? str2(r.job) : str2(r.character);
  if (!crew && role && SELF.test(role)) return null;
  if (crew && !KNOWN_JOBS.has(String(r.job ?? ""))) return null;
  const genres = Array.isArray(r.genreIds) ? r.genreIds : [];
  if (genres.some((g) => typeof g === "number" && TALK_OR_NEWS.has(g))) return null;
  const info = r.mediaInfo;
  return {
    mediaType,
    id,
    title: str2(r.title) ?? str2(r.name) ?? "",
    releaseDate: str2(r.releaseDate) ?? str2(r.firstAirDate),
    posterPath: str2(r.posterPath),
    voteCount: num4(r.voteCount),
    popularity: num4(r.popularity),
    role,
    crew,
    status: typeof info?.status === "number" ? info.status : void 0
  };
}
function matchesRole(credit, role) {
  if (role === null) return false;
  if (role === "Actor") return !credit.crew;
  return credit.crew && (ROLE_JOBS[role]?.has(credit.role ?? "") ?? false);
}
function pickCredits(credits, role) {
  const byKey = /* @__PURE__ */ new Map();
  for (const credit of credits) {
    const matches2 = matchesRole(credit, role);
    if (!matches2 && credit.crew && !CREW_JOBS.has(credit.role ?? "")) continue;
    const key = `${credit.mediaType}:${credit.id}`;
    const known = byKey.get(key);
    if (!known || matches2 && !known.matches) byKey.set(key, { credit, matches: matches2 });
  }
  return [...byKey.values()];
}
async function seerrGet(cfg, path, lang) {
  const res = await fetch(`${cfg.seerrUrl}${path}`, {
    headers: { "X-Api-Key": cfg.seerrApiKey, "Accept-Language": lang },
    signal: AbortSignal.timeout(1e4)
  });
  if (!res.ok) throw new Error(`Jellyseerr ${path.split("?")[0]} ${res.status}`);
  return await res.json();
}
async function personCredits(cfg, personId, lang) {
  return cached(`vigie:person:v2:${personId}:${lang}`, CREDITS_TTL_MS, async () => {
    const raw = await seerrGet(cfg, `/api/v1/person/${personId}/combined_credits?language=${lang}`, lang);
    const all = [
      ...Array.isArray(raw.cast) ? raw.cast.map((r) => toCredit(r, false)) : [],
      ...Array.isArray(raw.crew) ? raw.crew.map((r) => toCredit(r, true)) : []
    ];
    const credits = all.filter((c) => c !== null && c.title !== "");
    for (const c of credits) noteStatus(c.mediaType, c.id, c.status);
    return credits;
  }, { staleMs: CREDITS_STALE_MS });
}
async function resolvePerson(cfg, name, tmdbId, lang) {
  if (tmdbId !== null) return tmdbId;
  const folded = foldText(name);
  if (!folded) return null;
  const page = await remoteSearch(cfg, name, 1, lang, true);
  const exact = page.people.filter((p) => foldText(p.name) === folded);
  const best = (exact.length > 0 ? exact : page.people.slice(0, 1)).sort((a, b) => b.popularity - a.popularity)[0];
  return best?.id ?? null;
}
var LABELS3 = {
  fr: { movie: "Film", series: "S\xE9rie" },
  en: { movie: "Movie", series: "Series" }
};
var JOB_LABELS = {
  fr: {
    Director: "R\xE9alisation",
    Screenplay: "Sc\xE9nario",
    Writer: "Sc\xE9nario",
    Teleplay: "Sc\xE9nario",
    Novel: "Roman",
    Story: "Histoire",
    Author: "Auteur",
    Creator: "Cr\xE9ation",
    Producer: "Production",
    "Executive Producer": "Production ex\xE9cutive",
    "Original Music Composer": "Musique",
    Music: "Musique",
    Composer: "Musique"
  },
  en: {
    Director: "Director",
    Screenplay: "Screenplay",
    Writer: "Writer",
    Teleplay: "Teleplay",
    Novel: "Novel",
    Story: "Story",
    Author: "Author",
    Creator: "Creator",
    Producer: "Producer",
    "Executive Producer": "Executive Producer",
    "Original Music Composer": "Music",
    Music: "Music",
    Composer: "Music"
  }
};
function creditLabel(c, lang) {
  if (!c.role) return null;
  if (!c.crew) return c.role;
  return JOB_LABELS[lang === "fr" ? "fr" : "en"][c.role] ?? c.role;
}
function toItem(c, status, lang) {
  const l = lang === "fr" ? LABELS3.fr : LABELS3.en;
  const kind = c.mediaType === "movie" ? "movie" : "series";
  const year2 = c.releaseDate ? Number(c.releaseDate.slice(0, 4)) || null : null;
  const subtitle2 = [kind === "movie" ? l.movie : l.series, year2, creditLabel(c, lang)].filter(Boolean).join(" \xB7 ");
  return {
    id: `${c.mediaType}:${c.id}`,
    kind,
    tmdbId: c.id,
    title: c.title,
    year: year2,
    subtitle: subtitle2.slice(0, 120),
    imageUrl: c.posterPath ? `https://image.tmdb.org/t/p/w185${c.posterPath}` : null,
    href: `/discover?media=${c.mediaType}:${c.id}`,
    // Les mots de l'affiche du hub, les mêmes que sur toutes les cartes de Tentacle.
    badge: titleBadge(status, lang)
  };
}
async function personProvider(cfg, q) {
  const empty2 = { query: q.name, correction: null, complete: true, items: [], moreHref: null };
  const personId = await resolvePerson(cfg, q.name, q.tmdbId, q.lang);
  if (personId === null) return empty2;
  const credits = await personCredits(cfg, personId, q.lang);
  const items = pickCredits(credits, q.role).filter(({ credit: c }) => q.type === null || q.type === "movie" === (c.mediaType === "movie")).map(({ credit: c, matches: matches2 }) => ({ c, matches: matches2, status: correctedStatus(c.mediaType, c.id, statusOf(c.mediaType, c.id) ?? c.status) })).filter(({ status }) => !inLibraryOrBlocked(status)).sort((a, b) => Number(b.matches) - Number(a.matches) || b.c.voteCount - a.c.voteCount || b.c.popularity - a.c.popularity).slice(0, q.limit).map(({ c, status }) => toItem(c, status, q.lang));
  return { ...empty2, items, moreHref: `/discover?person=${personId}` };
}

// server/search/collection-parts.ts
var PARTS_TTL_MS = 30 * 6e4;
var PARTS_STALE_MS = 6 * 36e5;
var str3 = (v) => typeof v === "string" && v.trim() !== "" ? v.trim() : null;
function toPart(r) {
  const id = typeof r.id === "number" && Number.isInteger(r.id) && r.id > 0 ? r.id : 0;
  const title = str3(r.title) ?? str3(r.name);
  if (id === 0 || title === null) return null;
  const date = str3(r.releaseDate);
  const info = r.mediaInfo;
  return {
    id,
    title,
    releaseDate: date !== null && /^\d{4}-\d{2}-\d{2}/.test(date) ? date.slice(0, 10) : null,
    posterPath: str3(r.posterPath),
    status: typeof info?.status === "number" ? info.status : void 0
  };
}
var LABELS4 = {
  fr: { requested: "Demand\xE9", processing: "En cours", upcoming: "\xC0 venir", missing: "Pas sur le serveur", release: "Sortie le" },
  en: { requested: "Requested", processing: "In progress", upcoming: "Upcoming", missing: "Not on the server", release: "Out" }
};
function shortDate2(iso, lang) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat(lang, { day: "numeric", month: "short", year: "numeric" }).format(new Date(y, m - 1, d));
}
function toCollectionItem(p, status, lang, today) {
  const l = lang === "fr" ? LABELS4.fr : LABELS4.en;
  const upcoming = p.releaseDate === null || p.releaseDate > today;
  const year2 = p.releaseDate ? Number(p.releaseDate.slice(0, 4)) || null : null;
  const subtitle2 = upcoming ? p.releaseDate ? `${l.release} ${shortDate2(p.releaseDate, lang)}` : null : year2 !== null ? String(year2) : null;
  const badge2 = status === MEDIA_STATUS.PENDING ? { label: l.requested, tone: "info" } : status === MEDIA_STATUS.PROCESSING ? { label: l.processing, tone: "warning" } : { label: upcoming ? l.upcoming : l.missing, tone: "neutral" };
  return {
    id: `movie:${p.id}`,
    kind: "movie",
    title: p.title,
    year: year2,
    subtitle: subtitle2,
    imageUrl: p.posterPath ? `https://image.tmdb.org/t/p/w185${p.posterPath}` : null,
    href: `/discover?media=movie:${p.id}`,
    badge: badge2,
    tmdbId: p.id
  };
}
function missingParts(parts, statusFor2) {
  return parts.map((part) => ({ part, status: statusFor2(part) })).filter(({ status }) => !inLibraryOrBlocked(status)).sort((a, b) => {
    const left = a.part.releaseDate ?? "9999";
    const right = b.part.releaseDate ?? "9999";
    return left < right ? -1 : left > right ? 1 : 0;
  });
}
async function collectionParts(cfg, collectionId, lang) {
  return cached(`vigie:collection:${collectionId}:${lang}`, PARTS_TTL_MS, async () => {
    const res = await fetch(`${cfg.seerrUrl}/api/v1/collection/${collectionId}?language=${lang}`, {
      headers: { "X-Api-Key": cfg.seerrApiKey, "Accept-Language": lang },
      signal: AbortSignal.timeout(1e4)
    });
    if (!res.ok) throw new Error(`Jellyseerr collection ${res.status}`);
    const raw = await res.json();
    const parts = (Array.isArray(raw.parts) ? raw.parts : []).map(toPart).filter((p) => p !== null);
    for (const p of parts) noteStatus("movie", p.id, p.status);
    return parts;
  }, { staleMs: PARTS_STALE_MS });
}
async function collectionProvider(cfg, q) {
  const parts = await collectionParts(cfg, q.collectionId, q.lang);
  const items = missingParts(parts, (p) => correctedStatus("movie", p.id, statusOf("movie", p.id) ?? p.status)).slice(0, q.limit).map(({ part, status }) => toCollectionItem(part, status, q.lang, q.today));
  return { query: String(q.collectionId), correction: null, complete: true, items, moreHref: null };
}

// server/policy/search-filter.ts
function itemTitle2(i) {
  return { mediaType: i.mediaType, tmdbId: i.id };
}
function providerTitle(i) {
  return { mediaType: i.kind === "movie" ? "movie" : "tv", tmdbId: i.tmdbId };
}
async function allowedKeys(r, titles2) {
  const kept = await r.filter(titles2, (t) => t);
  return new Set(kept.map(titleKey));
}
async function filterHubSearch(userId, res) {
  const r = await restrictionFor(userId);
  if (!r) return res;
  const all = [
    ...res.movies,
    ...res.series,
    ...res.people.flatMap((p) => p.knownFor),
    ...res.top?.kind === "media" ? [res.top.item] : [],
    ...res.top?.kind === "person" ? res.top.person.knownFor : []
  ];
  const ok = await allowedKeys(r, all.map(itemTitle2));
  const keep2 = (list) => list.filter((i) => ok.has(titleKey(itemTitle2(i))));
  const person = (p) => ({ ...p, knownFor: keep2(p.knownFor) });
  let top = res.top;
  if (top?.kind === "media" && !ok.has(titleKey(itemTitle2(top.item)))) top = null;
  else if (top?.kind === "person") top = { kind: "person", person: person(top.person) };
  return { ...res, top, movies: keep2(res.movies), series: keep2(res.series), people: res.people.map(person) };
}
async function filterProviderSearch(userId, res) {
  const r = await restrictionFor(userId);
  if (!r) return res;
  const ok = await allowedKeys(r, res.items.map(providerTitle));
  return { ...res, items: res.items.filter((i) => ok.has(titleKey(providerTitle(i)))) };
}

// server/routes-search.ts
var MAX_QUERY = 120;
var MAX_PAGE = 20;
function readLang(raw) {
  return typeof raw === "string" && /^[a-z]{2}$/i.test(raw) ? raw.toLowerCase() : "en";
}
function todayIso2() {
  const d = /* @__PURE__ */ new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
async function registerSearchRoutes(app, db, getWorkerConfig2) {
  async function context() {
    const cfg = await getWorkerConfig2();
    return cfg ? { db, cfg } : null;
  }
  void context().then((ctx) => {
    if (ctx) warmSearch(ctx);
  }).catch(() => void 0);
  app.get("/search", async (request, reply) => {
    const startedAt = Date.now();
    const query = request.query;
    const q = (query.q ?? "").slice(0, MAX_QUERY);
    const ctx = await context();
    if (!ctx) return reply.status(503).send({ message: "Vigie is not configured" });
    const opts = {
      lang: readLang(query.lang),
      page: Math.min(Math.max(1, Number(query.page) || 1), MAX_PAGE),
      showBlocked: query.showBlocked === "1",
      exact: query.exact === "1"
    };
    const swift = query.mode === "swift" ? await swiftSearch(ctx, q, opts) : null;
    const instant = query.mode === "instant" || swift?.complete === false;
    const ranked = swift ?? (instant ? instantSearch(ctx, q, opts) : await fullSearch(ctx, q, opts));
    if (swift?.complete === false) reply.header(STALE_HEADER, "1");
    const facets = opts.page === 1 && q.trim().length >= 2 ? [...genreFacets(q, opts.lang), ...await providerFacets(ctx.cfg, q, opts.lang, !instant)] : [];
    const res = presentHub(ranked, opts.page, facets, titleIndexBuilding(), startedAt, opts.showBlocked);
    return filterHubSearch(getUser(request).userId, res);
  });
  app.get("/search/provider", async (request, reply) => {
    const query = request.query;
    const q = (query.q ?? "").slice(0, MAX_QUERY);
    const ctx = await context();
    if (!ctx) return reply.status(503).send({ message: "Vigie is not configured" });
    const lang = readLang(query.lang);
    const type = query.type === "movie" || query.type === "series" ? query.type : null;
    const limit = Math.min(Math.max(1, Number(query.limit) || 8), 20);
    const opts = { lang, page: 1, showBlocked: false };
    const ranked = fullIfReady(ctx, q, opts) ?? instantSearch(ctx, q, opts);
    return filterProviderSearch(getUser(request).userId, presentProvider(ranked, type, limit, lang, todayIso2()));
  });
  app.get("/search/person", async (request, reply) => {
    const query = request.query;
    const name = (query.name ?? "").trim().slice(0, MAX_QUERY);
    const tmdb = Number(query.tmdb);
    const tmdbId = Number.isInteger(tmdb) && tmdb > 0 ? tmdb : null;
    const ctx = await context();
    if (!ctx) return reply.status(503).send({ message: "Vigie is not configured" });
    const empty2 = { query: name, correction: null, complete: true, items: [], moreHref: null };
    if (!name && tmdbId === null) return empty2;
    try {
      return await filterProviderSearch(getUser(request).userId, await personProvider(ctx.cfg, {
        name,
        tmdbId,
        lang: readLang(query.lang),
        limit: Math.min(Math.max(1, Number(query.limit) || 20), 40),
        type: query.type === "movie" || query.type === "series" ? query.type : null,
        role: readRole(query.role)
      }));
    } catch {
      return empty2;
    }
  });
  app.get("/search/collection", async (request, reply) => {
    const query = request.query;
    const tmdb = Number(query.tmdb);
    const ctx = await context();
    if (!ctx) return reply.status(503).send({ message: "Vigie is not configured" });
    const empty2 = { query: String(query.tmdb ?? ""), correction: null, complete: true, items: [], moreHref: null };
    if (!Number.isInteger(tmdb) || tmdb <= 0) return empty2;
    try {
      return await filterProviderSearch(getUser(request).userId, await collectionProvider(ctx.cfg, {
        collectionId: tmdb,
        lang: readLang(query.lang),
        limit: Math.min(Math.max(1, Number(query.limit) || 20), 40),
        today: todayIso2()
      }));
    } catch {
      return empty2;
    }
  });
}

// server/titles/title-rights.ts
function readLang2(raw) {
  return typeof raw === "string" && /^[a-z]{2}$/i.test(raw) ? raw.toLowerCase() : "en";
}
async function rightsOf(db, userId, cfg) {
  const masked = cfg?.allowMaskedRequests === true;
  const settings = await getUserSettings(db, userId).catch(() => null);
  if (!settings) return { movies: true, tv: true, masked };
  if (settings.blocked) return { movies: false, tv: false };
  return { movies: settings.allowMovies, tv: settings.allowTv || settings.allowAnime, masked };
}

// src/utils/media-status.ts
var MEDIA_STATUS_DELETED = 7;
function isRequestedSeasonStatus(status) {
  return status !== void 0 && status >= 2 && status !== MEDIA_STATUS_DELETED;
}
function isInLibraryStatus(status) {
  return status === 4 || status === 5;
}
function mediaStateOf(status) {
  switch (status) {
    case 2:
      return "requested";
    case 3:
      return "processing";
    case 4:
      return "partial";
    case 5:
      return "available";
    default:
      return null;
  }
}

// src/utils/season-locks.ts
function holds(request) {
  return request.status !== 3 && request.status !== 4;
}
function seasonLocks(info, localSeasons) {
  const map = /* @__PURE__ */ new Map();
  const deleted = /* @__PURE__ */ new Set();
  for (const s of info?.seasons ?? []) {
    if (s.status === MEDIA_STATUS_DELETED) deleted.add(s.seasonNumber);
    else if (isRequestedSeasonStatus(s.status)) map.set(s.seasonNumber, s.status);
  }
  if (info?.status !== MEDIA_STATUS_DELETED) {
    for (const r of info?.requests ?? []) {
      if (!holds(r)) continue;
      for (const se of r.seasons ?? []) {
        if (deleted.has(se.seasonNumber)) continue;
        const existing = map.get(se.seasonNumber);
        if (existing === void 0 || existing < 3) map.set(se.seasonNumber, 3);
      }
    }
  }
  for (const sn of localSeasons ?? []) {
    if (deleted.has(sn)) continue;
    const existing = map.get(sn);
    if (existing === void 0 || existing < 3) map.set(sn, 3);
  }
  return map;
}
function hasActiveRequest(info) {
  return (info?.requests ?? []).some(holds);
}
function isAnimeTitle(detail, item) {
  const genres = detail?.genres?.map((g) => g.id) ?? item.genreIds ?? [];
  const origins = item.originCountry ?? [];
  const japanese = origins.includes("JP") || origins.includes("KR") || detail?.originalLanguage === "ja";
  const keyword = (detail?.keywords ?? []).some((k) => k.id === 210024);
  return keyword || genres.includes(16) && japanese;
}

// src/utils/request-seasons.ts
function requestableSeasons(seasons, specials) {
  const regular = seasons.filter((s) => s.seasonNumber > 0);
  if (!specials) return regular;
  return [...regular, ...seasons.filter((s) => s.seasonNumber === 0 && (s.episodeCount ?? 0) > 0)];
}

// server/titles/title-seasons.ts
var MAX_REQUESTED_SEASONS = 100;
var LABELS5 = {
  fr: { requested: "Demand\xE9e", partial: "En partie", available: "Disponible" },
  en: { requested: "Requested", partial: "Partly here", available: "Available" }
};
function seasonBadge(lock, lang) {
  const l = lang === "fr" ? LABELS5.fr : LABELS5.en;
  if (lock === MEDIA_STATUS.AVAILABLE) return { label: l.available, tone: "success" };
  if (lock === MEDIA_STATUS.PARTIALLY_AVAILABLE) return { label: l.partial, tone: "success" };
  return lock === void 0 ? null : { label: l.requested, tone: "info" };
}
function titleSeasons(detail, localSeasons, rights, opts) {
  const locks = seasonLocks(detail.mediaInfo, localSeasons);
  const masked = detail.mediaInfo?.status === MEDIA_STATUS.BLOCKLISTED && rights.masked !== true;
  const open = rights.tv && !masked;
  return requestableSeasons(detail.seasons ?? [], opts.specials).map((season) => {
    const lock = locks.get(season.seasonNumber);
    return {
      number: season.seasonNumber,
      name: typeof season.name === "string" && season.name.trim() !== "" ? season.name.trim().slice(0, 80) : null,
      episodeCount: typeof season.episodeCount === "number" ? season.episodeCount : null,
      badge: seasonBadge(lock, opts.lang),
      requestable: open && lock === void 0
    };
  });
}
function parseRequestedSeasons(raw) {
  if (!Array.isArray(raw)) return null;
  const out = /* @__PURE__ */ new Set();
  for (const value2 of raw) {
    if (typeof value2 === "number" && Number.isInteger(value2) && value2 >= 0 && value2 < 1e3) out.add(value2);
    if (out.size >= MAX_REQUESTED_SEASONS) break;
  }
  return out.size > 0 ? [...out].sort((a, b) => a - b) : null;
}
function freeSeasons(chosen, seasons) {
  const free = new Set(seasons.filter((s) => s.requestable).map((s) => s.number));
  return chosen.filter((n) => free.has(n));
}

// server/titles/title-messages.ts
var FR = {
  requested: (title) => `\xAB ${title} \xBB est demand\xE9 \u2014 vous serez pr\xE9venu \xE0 son arriv\xE9e.`,
  blocked: "Votre compte ne peut pas faire de demandes.",
  moviesDenied: "Votre compte ne peut pas demander de films.",
  masked: "Ce titre est masqu\xE9 : sa demande n'est pas ouverte.",
  restricted: "Ce titre n'est pas disponible pour ce profil.",
  quota: (limit) => `Limite atteinte : ${limit} demande${limit > 1 ? "s" : ""} par jour.`,
  already: "Ce titre est d\xE9j\xE0 demand\xE9.",
  failed: "La demande n'a pas abouti.",
  unreachable: "Jellyseerr ne r\xE9pond pas pour l'instant."
};
var EN = {
  requested: (title) => `\u201C${title}\u201D requested \u2014 you'll be notified when it arrives.`,
  blocked: "Your account can't make requests.",
  moviesDenied: "Your account can't request movies.",
  masked: "This title is hidden: it can't be requested.",
  restricted: "This title isn't available for this profile.",
  quota: (limit) => `Limit reached: ${limit} request${limit > 1 ? "s" : ""} per day.`,
  already: "This title has already been requested.",
  failed: "The request didn't go through.",
  unreachable: "Jellyseerr isn't answering right now."
};
function words(lang) {
  return lang === "fr" ? FR : EN;
}
function requestedMessage(title, lang) {
  return words(lang).requested(title);
}
function restrictedMessage(lang) {
  return words(lang).restricted;
}
function unreachableMessage(lang) {
  return words(lang).unreachable;
}
function refusalMessage(status, body, lang) {
  const w = words(lang);
  if (status === 409) return w.already;
  if (body.errorKey === "seer:errUserBlocked") return w.blocked;
  if (body.errorKey === "seer:errMoviesDenied") return w.moviesDenied;
  if (body.errorKey === "seer:errMaskedDenied") return w.masked;
  if (body.errorKey === "seer:errRestrictedTitle") return w.restricted;
  if (body.errorKey === "seer:errQuotaReached" && typeof body.limit === "number") return w.quota(body.limit);
  return w.failed;
}

// server/routes-titles-seasons.ts
var TV_KEY = /^tv:([1-9]\d{0,9})$/;
async function readSeasons(db, cfg, user, tmdbId, lang) {
  const raw = await fetchMediaDetail(cfg.seerrUrl, cfg.seerrApiKey, "tv", tmdbId);
  if (!raw?.name) return null;
  const detail = withCorrectedInfo("tv", tmdbId, raw);
  const [local, rights, specials] = await Promise.all([
    localRequestedSeasons(db, user.userId, tmdbId).catch(() => []),
    rightsOf(db, user.userId, cfg),
    specialSeasonsQuick(cfg.seerrUrl, cfg.seerrApiKey)
  ]);
  return { detail, seasons: titleSeasons(detail, local, rights, { specials, lang }) };
}
function registerTitleSeasonRoutes(app, db, getWorkerConfig2) {
  app.get("/titles/seasons", async (request) => {
    const query = request.query;
    const match = typeof query.key === "string" ? TV_KEY.exec(query.key) : null;
    const lang = readLang2(query.lang);
    if (!match) return { seasons: [] };
    if (!await allowsTitle(getUser(request).userId, { mediaType: "tv", tmdbId: Number(match[1]) })) {
      return { ok: false, message: restrictedMessage(lang), seasons: [] };
    }
    const cfg = await getWorkerConfig2();
    const read2 = cfg ? await readSeasons(db, cfg, getUser(request), Number(match[1]), lang) : null;
    if (!read2) return { ok: false, message: unreachableMessage(lang), seasons: [] };
    return { seasons: read2.seasons };
  });
}
async function requestSeasons(db, getWorkerConfig2, user, tmdbId, chosen, lang, origin = null) {
  const cfg = await getWorkerConfig2();
  if (!cfg) return { ok: false, message: unreachableMessage(lang) };
  const read2 = await readSeasons(db, cfg, user, tmdbId, lang);
  if (!read2) return { ok: false, message: unreachableMessage(lang) };
  const rights = await rightsOf(db, user.userId, cfg);
  const known = read2.detail.mediaInfo?.status;
  const seasons = freeSeasons(chosen, read2.seasons);
  if (seasons.length === 0) {
    return { ok: false, message: refusalMessage(409, {}, lang), state: titleStateFor("tv", tmdbId, known, rights, lang) };
  }
  const { detail } = read2;
  const result2 = await submitRequest(db, getWorkerConfig2, user, {
    mediaType: "tv",
    tmdbId,
    title: detail.name,
    posterPath: detail.posterPath ?? null,
    backdropPath: detail.backdropPath ?? null,
    overview: detail.overview ?? null,
    year: detail.firstAirDate ? detail.firstAirDate.slice(0, 4) : null,
    seasons
  }, origin);
  if (result2.status !== 201) return { ok: false, message: refusalMessage(result2.status, result2.body, lang) };
  const after2 = known === MEDIA_STATUS.PARTIALLY_AVAILABLE ? known : MEDIA_STATUS.PENDING;
  return { ok: true, message: requestedMessage(detail.name, lang), state: titleStateFor("tv", tmdbId, after2, rights, lang) };
}

// server/titles/my-titles.ts
var MAX_MY_TITLES = 50;
var WAITING3 = /* @__PURE__ */ new Set([
  "queued",
  "processing",
  "sent_to_seer",
  "approved",
  "unavailable",
  "retry_pending"
]);
var RANK2 = { blocked: 1, pending: 2, importing: 3, arriving: 4 };
var still = (state2) => ({ state: state2, percent: null, etaSeconds: null });
function etaOf(download) {
  const eta = download.etaSeconds;
  return download.status === "downloading" && typeof eta === "number" && Number.isFinite(eta) && eta > 0 ? Math.round(eta) : null;
}
function arriving2(download) {
  if (download.stalled) return still("blocked");
  if (download.validating) return still("importing");
  const percent = download.percent;
  return {
    state: "arriving",
    percent: typeof percent === "number" && Number.isFinite(percent) ? Math.round(percent * 10) / 10 : null,
    etaSeconds: etaOf(download)
  };
}
function verdictOf(request, arr) {
  const status = arr?.status ?? request.status;
  const download = arr ? arr.download : request.download ?? null;
  if (status === "downloading") return download ? arriving2(download) : still("arriving");
  if (status === "partially_available") return download ? arriving2(download) : null;
  return WAITING3.has(status) ? still("pending") : null;
}
function yearOf2(raw) {
  const year2 = raw && /^\d{4}/.test(raw) ? Number(raw.slice(0, 4)) : NaN;
  return Number.isInteger(year2) ? year2 : null;
}
function myTitles(requests, verdicts) {
  const byKey = /* @__PURE__ */ new Map();
  for (const request of requests) {
    if (!(request.tmdbId > 0)) continue;
    const verdict = verdictOf(request, verdicts.get(request.id));
    if (!verdict) continue;
    const key = `${request.mediaType}:${request.tmdbId}`;
    const seasons = request.mediaType === "tv" && request.seasons?.length ? request.seasons : null;
    const known = byKey.get(key);
    if (!known) {
      if (byKey.size >= MAX_MY_TITLES) continue;
      byKey.set(key, {
        key,
        title: request.title,
        year: yearOf2(request.year),
        imageUrl: request.posterPath ? `https://image.tmdb.org/t/p/w185${request.posterPath}` : null,
        seasons: seasons ? [...new Set(seasons)].sort((a, b) => a - b) : null,
        ...verdict
      });
      continue;
    }
    if (known.seasons && seasons) known.seasons = [.../* @__PURE__ */ new Set([...known.seasons, ...seasons])].sort((a, b) => a - b);
    else known.seasons = null;
    if (RANK2[verdict.state] > RANK2[known.state]) Object.assign(known, verdict);
  }
  return [...byKey.values()];
}

// server/titles/title-overview.ts
var OVERVIEW_FETCH_NOW = 2;
var OVERVIEW_MAX = 600;
function overviewFetchBudget(keyCount) {
  return keyCount <= OVERVIEW_FETCH_NOW ? keyCount : 0;
}
function clipOverview(raw) {
  const text3 = (raw ?? "").replace(/\s+/g, " ").trim();
  if (!text3) return null;
  if (text3.length <= OVERVIEW_MAX) return text3;
  const cut = text3.slice(0, OVERVIEW_MAX);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  if (end > OVERVIEW_MAX / 3) return cut.slice(0, end + 1);
  const space = cut.lastIndexOf(" ");
  return `${cut.slice(0, space > 0 ? space : OVERVIEW_MAX)}\u2026`;
}
var refOf = (k) => ({ mediaType: k.mediaType, tmdbId: k.tmdbId });
function withOverview(state2, meta) {
  const overview = clipOverview(meta?.overview);
  return overview ? { ...state2, overview } : state2;
}

// server/routes-titles.ts
var MINE_TTL_MS = 1e4;
var MINE_META_BUDGET = 10;
function registerTitleRoutes(app, db, getWorkerConfig2) {
  app.get("/titles/state", async (request) => {
    const query = request.query;
    const keys2 = parseTitleKeys(query.keys);
    const cfg = await getWorkerConfig2();
    if (!cfg || keys2.length === 0) return { items: {} };
    refreshStatusMap(cfg);
    refreshLocalPending(db);
    const lang = readLang2(query.lang);
    const userId = getUser(request).userId;
    const rights = await rightsOf(db, userId, cfg);
    const allowed = new Set((await filterTitles(userId, keys2, (k) => k)).map((k) => k.key));
    const refs = keys2.filter((k) => allowed.has(k.key)).map(refOf);
    const { meta, missing } = await resolveTmdbMeta(db, cfg, refs, { maxFetch: overviewFetchBudget(refs.length) }).catch(() => ({ meta: /* @__PURE__ */ new Map(), missing: [] }));
    if (missing.length > 0) scheduleTmdbBackfill(db, cfg, missing);
    const items = {};
    for (const k of keys2) {
      if (!allowed.has(k.key)) {
        items[k.key] = { badge: null, request: null };
        continue;
      }
      const status = statusFor({ key: k.key, mediaType: k.mediaType, tmdbId: k.tmdbId, remoteStatus: void 0 });
      const state2 = titleStateFor(k.mediaType, k.tmdbId, status, rights, lang);
      const page = titlePage(k.mediaType, k.tmdbId, rights, lang);
      items[k.key] = withOverview(page ? { ...state2, page } : state2, meta.get(tmdbKey(refOf(k))));
    }
    return { items };
  });
  app.post("/titles/request", async (request, reply) => {
    const body = request.body ?? {};
    const mediaType = body.mediaType === "movie" || body.mediaType === "tv" ? body.mediaType : null;
    const tmdbId = Number(body.tmdbId);
    if (!mediaType || !Number.isSafeInteger(tmdbId) || tmdbId <= 0) {
      return reply.status(400).send({ ok: false, message: "mediaType and tmdbId are required" });
    }
    const lang = readLang2(body.lang);
    if (!await allowsTitle(getUser(request).userId, { mediaType, tmdbId })) return { ok: false, message: restrictedMessage(lang) };
    const origin = readRequestOrigin(body);
    if (mediaType === "tv") {
      const seasons = parseRequestedSeasons(body.seasons);
      if (!seasons) return { href: seasonsHref(tmdbId) };
      return requestSeasons(db, getWorkerConfig2, getUser(request), tmdbId, seasons, lang, origin);
    }
    const cfg = await getWorkerConfig2();
    if (!cfg) return { ok: false, message: unreachableMessage(lang) };
    const user = getUser(request);
    const rights = await rightsOf(db, user.userId, cfg);
    const detail = await fetchMediaDetail(cfg.seerrUrl, cfg.seerrApiKey, "movie", tmdbId);
    if (!detail?.title) return { ok: false, message: unreachableMessage(lang) };
    const known = correctMediaInfo("movie", tmdbId, detail.mediaInfo)?.status;
    const liftable = known === MEDIA_STATUS.BLOCKLISTED && cfg.allowMaskedRequests === true;
    if (known !== void 0 && known >= MEDIA_STATUS.PENDING && known <= MEDIA_STATUS.BLOCKLISTED && !liftable) {
      noteStatus("movie", tmdbId, known);
      return { ok: false, message: refusalMessage(409, {}, lang), state: titleStateFor("movie", tmdbId, known, rights, lang) };
    }
    const result2 = await submitRequest(db, getWorkerConfig2, user, {
      mediaType: "movie",
      tmdbId,
      title: detail.title,
      posterPath: detail.posterPath ?? null,
      backdropPath: detail.backdropPath ?? null,
      overview: detail.overview ?? null,
      year: detail.releaseDate ? detail.releaseDate.slice(0, 4) : null
    }, origin);
    if (result2.status === 201) {
      return {
        ok: true,
        message: requestedMessage(detail.title, lang),
        state: titleStateFor("movie", tmdbId, MEDIA_STATUS.PENDING, rights, lang)
      };
    }
    return { ok: false, message: refusalMessage(result2.status, result2.body, lang) };
  });
  app.get("/titles/access", async (request) => {
    const cfg = await getWorkerConfig2();
    if (!cfg) return { request: false };
    const rights = await rightsOf(db, getUser(request).userId, cfg);
    return { request: rights.movies || rights.tv };
  });
  app.get("/titles/mine", async (request) => {
    const user = getUser(request);
    const origin = readOriginFilter(request.query.origin);
    const cfg = await getWorkerConfig2();
    if (!cfg) return { items: [] };
    const key = `seer-cache:${user.userId}:mine${origin === void 0 ? "" : `:origin=${origin}`}`;
    const mine = await cached(key, MINE_TTL_MS, async () => {
      const rows = await loadMergedRows(db, cfg, user, (err, msg) => app.log?.warn?.({ err }, msg));
      const { meta, missing } = await resolveTmdbMeta(db, cfg, collectTmdbRefs(rows), { maxFetch: 0 });
      const requests = ofOrigin(hydrateRows(rows, meta, user), origin);
      const verdicts = await arrVerdicts(cfg, requests).catch(() => /* @__PURE__ */ new Map());
      let items = myTitles(requests, verdicts);
      const waiting = new Set(items.map((i) => i.key));
      const absent = missing.filter((ref) => waiting.has(tmdbKey(ref)));
      if (absent.length > 0) {
        const filled = await resolveTmdbMeta(db, cfg, absent, { maxFetch: MINE_META_BUDGET });
        for (const [k, v] of filled.meta) meta.set(k, v);
        items = myTitles(ofOrigin(hydrateRows(rows, meta, user), origin), verdicts);
      }
      return { items };
    });
    return { items: await filterTitles(user.userId, mine.items, (i) => titleFromKey(i.key)) };
  });
}

// server/titles/title-gaps.ts
var MAX_GAP_KEYS = 60;
var MAX_GAP_LOOKUPS = 24;
function hasGapsToTell(status) {
  return status === MEDIA_STATUS.PARTIALLY_AVAILABLE;
}
function seriesGaps(detail, localSeasons, rights, opts) {
  const locks = seasonLocks(detail.mediaInfo, localSeasons);
  return titleSeasons(detail, localSeasons, rights, opts).filter((season) => {
    const lock = locks.get(season.number);
    return lock !== MEDIA_STATUS.AVAILABLE && lock !== MEDIA_STATUS.PARTIALLY_AVAILABLE;
  });
}

// server/routes-titles-gaps.ts
var DETAIL_TTL_MS = 6e4;
var LOOKUP_CONCURRENCY = 4;
function tvDetail(cfg, tmdbId) {
  return cached(`seer:gaps:tv:${tmdbId}`, DETAIL_TTL_MS, async () => {
    const detail = await fetchMediaDetail(cfg.seerrUrl, cfg.seerrApiKey, "tv", tmdbId);
    if (!detail?.name) throw new Error(`Jellyseerr GET /tv/${tmdbId} : rien`);
    return detail;
  });
}
function registerTitleGapRoutes(app, db, getWorkerConfig2) {
  app.get("/titles/gaps", async (request) => {
    const query = request.query;
    const keys2 = parseTitleKeys(query.keys).filter((k) => k.mediaType === "tv").slice(0, MAX_GAP_KEYS);
    const cfg = await getWorkerConfig2();
    if (!cfg || keys2.length === 0) return { items: {} };
    refreshStatusMap(cfg);
    refreshLocalPending(db);
    const partial = keys2.filter((k) => hasGapsToTell(statusFor({ key: k.key, mediaType: k.mediaType, tmdbId: k.tmdbId, remoteStatus: void 0 }))).slice(0, MAX_GAP_LOOKUPS);
    if (partial.length === 0) return { items: {} };
    const user = getUser(request);
    const shown = await filterTitles(user.userId, partial, (k) => k);
    if (shown.length === 0) return { items: {} };
    const lang = readLang2(query.lang);
    const [rights, specials] = await Promise.all([
      rightsOf(db, user.userId, cfg),
      specialSeasonsQuick(cfg.seerrUrl, cfg.seerrApiKey)
    ]);
    const items = {};
    await mapLimit(shown, LOOKUP_CONCURRENCY, async (k) => {
      const [detail, local] = await Promise.all([
        tvDetail(cfg, k.tmdbId),
        localRequestedSeasons(db, user.userId, k.tmdbId).catch(() => [])
      ]);
      const seasons = seriesGaps(withCorrectedInfo("tv", k.tmdbId, detail), local, rights, { specials, lang });
      if (seasons.length > 0) items[k.key] = { seasons };
    });
    return { items };
  });
}

// server/live/library-store.ts
function sameLibrarySignature(a, b) {
  return !!a && !!b && a.total === b.total && a.departed === b.departed && a.last === b.last;
}
function ms(v) {
  return readStoredDate(v)?.getTime() ?? null;
}
var ROWS_SQL = `
  SELECT CASE WHEN contentKey LIKE 'e:t:%' THEN rtrim(contentKey, '0123456789') ELSE contentKey END AS k,
         MAX(CASE WHEN removedAt IS NULL THEN 1 ELSE 0 END) AS present,
         MAX(removedAt) AS departedAt
  FROM library_known_id
  WHERE contentKey LIKE 'm:t:%' OR contentKey LIKE 'e:t:%'
  GROUP BY k`;
function coreLibraryStore(db) {
  let warned2 = false;
  const unusable = (err) => {
    if (!warned2) {
      warned2 = true;
      console.warn(
        `[VigieLive] Liste des items de Jellyfin du serveur illisible \u2014 les suppressions ne seront vues que par Jellyseerr : ${err instanceof Error ? err.message : err}`
      );
    }
    return null;
  };
  return {
    async signature() {
      try {
        const [row3] = await db.query(
          "SELECT COUNT(*) AS total, COUNT(removedAt) AS departed, MAX(removedAt) AS last FROM library_known_id"
        );
        warned2 = false;
        return { total: Number(row3?.total ?? 0), departed: Number(row3?.departed ?? 0), last: ms(row3?.last) };
      } catch (err) {
        return unusable(err);
      }
    },
    async rows() {
      try {
        const rows = await db.query(ROWS_SQL);
        return rows.filter((r) => typeof r.k === "string").map((r) => ({ key: r.k, present: Number(r.present) === 1, departedAt: ms(r.departedAt) }));
      } catch (err) {
        return unusable(err);
      }
    }
  };
}

// server/live/live-sync.ts
var TICK_MS = 5e3;
var ACTIVE_EVERY_MS = 1e4;
var IDLE_EVERY_MS = 6e4;
var ACTIVE_WINDOW_MS = 5 * 6e4;
var RECHECK_MS = 2 * 6e4;
var CHECKS_PER_PASS = 8;
var timer2 = null;
var deps = null;
var lastActivity = 0;
var lastRun = 0;
var busy = false;
var librarySig = null;
var seerrUrl = null;
function markActivity(now = Date.now()) {
  const idle = now - lastActivity >= ACTIVE_WINDOW_MS;
  lastActivity = now;
  if (idle && deps && !busy) lastRun = 0;
}
function liveGeneration() {
  return liveState.generation;
}
function startLiveSync(d) {
  if (timer2) return;
  deps = d;
  timer2 = setInterval(() => {
    void tick();
  }, TICK_MS);
  timer2.unref?.();
  setTimeout(() => {
    void tick(true);
  }, 3e3).unref?.();
}
function stopLiveSync() {
  if (timer2) clearInterval(timer2);
  timer2 = null;
  deps = null;
}
async function tick(force = false) {
  const d = deps;
  if (!d || busy) return;
  const now = Date.now();
  const every = now - lastActivity < ACTIVE_WINDOW_MS ? ACTIVE_EVERY_MS : IDLE_EVERY_MS;
  if (!force && now - lastRun < every) return;
  busy = true;
  lastRun = now;
  try {
    await runPass(d, now);
  } catch (err) {
    console.warn("[VigieLive] Passe interrompue :", err);
  } finally {
    busy = false;
  }
}
async function runPass(d, now = Date.now()) {
  const libraryChanged = await refreshLibrary(d.store);
  const checked = await confirmDepartures(d.db, now);
  const cfg = await d.getWorkerConfig();
  if (!cfg) return;
  if (cfg.seerrUrl !== seerrUrl) {
    if (seerrUrl !== null) requestIndex.reset();
    seerrUrl = cfg.seerrUrl;
  }
  const change = await requestIndex.poll(cfg, now);
  if (change) await applyIndexChange(d.db, cfg, change);
  if (libraryChanged || checked) {
    invalidate("vigie:marks");
    if (!change) invalidateRequestCaches();
  }
  if (d.afterPass) await d.afterPass(cfg, now);
}
async function refreshLibrary(store2) {
  const sig = await store2.signature();
  if (sig === null) return liveState.setLibrary(null);
  if (sameLibrarySignature(sig, librarySig) && liveState.libraryReadable) return false;
  const rows = await store2.rows();
  if (rows === null) return liveState.setLibrary(null);
  librarySig = sig;
  return liveState.setLibrary(rows);
}
function departuresToCheck(now) {
  const out = [];
  for (const dep of liveState.departures()) {
    if (now - dep.at >= SETTLE_MS) continue;
    const key = `${dep.mediaType}:${dep.tmdbId}`;
    const check2 = liveState.checks.get(key);
    if (check2 && check2.at >= dep.at && now - check2.at < RECHECK_MS) continue;
    out.push({ mediaType: dep.mediaType, tmdbId: dep.tmdbId, seasons: dep.mediaType === "tv" ? dep.seasons : void 0 });
  }
  return out.slice(0, CHECKS_PER_PASS);
}
async function confirmDepartures(db, now) {
  const targets = departuresToCheck(now);
  if (targets.length === 0) return false;
  const results = await checkInJellyfin(db, targets);
  let changed = false;
  for (const [key, result2] of results) {
    if (!result2) continue;
    changed = liveState.setCheck(key, { at: Date.now(), present: result2.present, presentSeasons: result2.presentSeasons }) || changed;
  }
  return changed;
}
async function applyIndexChange(db, cfg, change) {
  if (change.deleted.length > 0) {
    const forgotten = await forgetLocalRequests(db, change.deleted.map((r) => r.id), "Demande supprim\xE9e c\xF4t\xE9 Jellyseerr");
    if (forgotten > 0) refreshLocalPending(db, true);
    const titles2 = change.deleted.map((r) => `${r.mediaType}:${r.tmdbId}#${r.id}`).join(", ");
    console.log(`[VigieLive] Demande(s) supprim\xE9e(s) dans Jellyseerr : ${titles2} \u2014 ${forgotten} ligne(s) de la file close(s)`);
  }
  invalidateRequestCaches();
  statusMapStale();
  refreshStatusMap(cfg);
}

// server/live/routes-live.ts
function registerLiveRoutes(app) {
  app.get("/sync/state", async () => ({ generation: liveGeneration() }));
}

// server/views/view-context.ts
var PLATFORMS = ["web", "desktop", "mobile", "tv"];
function viewLang(value2, fallback = "fr") {
  if (typeof value2 !== "string") return fallback;
  const base = value2.trim().toLowerCase().slice(0, 2);
  return base === "en" ? "en" : base === "fr" ? "fr" : fallback;
}
function viewPlatform(value2) {
  return PLATFORMS.includes(value2) ? value2 : "web";
}
function viewScreen(value2) {
  return value2 === "phone" ? "phone" : "wide";
}
function viewTimeZone(value2) {
  if (typeof value2 !== "string" || value2.length === 0 || value2.length > 64) return "UTC";
  try {
    new Intl.DateTimeFormat("en", { timeZone: value2 });
    return value2;
  } catch {
    return "UTC";
  }
}
function isAppPlatform(platform) {
  return platform === "mobile" || platform === "tv";
}

// server/views/context.ts
function read(request, name) {
  const query = request.query ?? {};
  const fromQuery = query[name];
  if (typeof fromQuery === "string") return fromQuery;
  return void 0;
}
async function viewContextOf(request, accountLang2, now = /* @__PURE__ */ new Date()) {
  const user = getUser(request);
  const asked = read(request, "lang");
  const lang = asked ? viewLang(asked) : await accountLang2(user.userId).catch(() => "fr");
  return {
    lang,
    platform: viewPlatform(read(request, "client") ?? read(request, "platform")),
    screen: viewScreen(read(request, "screen")),
    timeZone: viewTimeZone(read(request, "tz")),
    now,
    user: { userId: user.userId, username: user.username, isAdmin: user.isAdmin === true }
  };
}

// src/utils/nav-labels.ts
var DEFAULT_NAV_LABEL2 = "Vigie";
function shownLabels(labels2) {
  const fr = labels2.fr.trim();
  const en = labels2.en.trim();
  return { fr: fr || en || DEFAULT_NAV_LABEL2, en: en || fr || DEFAULT_NAV_LABEL2 };
}
function labelFor(labels2, lang) {
  const shown = shownLabels(labels2);
  return lang.toLowerCase().startsWith("fr") ? shown.fr : shown.en;
}

// server/views/models/hub-header.ts
var HUB_TABS = ["discover", "catalog", "requests", "calendar"];
var MIN_SEARCH = 2;
function badge(count) {
  return count <= 0 ? null : count > 99 ? "99+" : String(count);
}
function hubHeader(tab2, query, counts, navLabels, lang, t) {
  const named = navLabels ? labelFor({ fr: navLabels.fr ?? "", en: navLabels.en ?? "" }, lang) : DEFAULT_NAV_LABEL2;
  const searching = query.trim().length >= MIN_SEARCH;
  const entry = (value2, key, short, count = 0) => ({
    value: value2,
    label: t(key),
    shortLabel: t(short),
    selected: !searching && tab2 === value2,
    badge: badge(count)
  });
  return {
    title: named === DEFAULT_NAV_LABEL2 ? t("hubTitle") : named,
    subtitle: t("hubSubtitle"),
    tabParam: "tab",
    tabs: [
      entry("discover", "tabDiscover", "tabDiscover"),
      entry("catalog", "tabCatalog", "tabCatalog"),
      entry("requests", "tabRequests", "tabRequestsShort", counts.active),
      entry("calendar", "tabCalendar", "tabCalendar", counts.week)
    ],
    search: { param: "q", value: query, placeholder: t("hubSearchPlaceholder"), minLength: MIN_SEARCH }
  };
}

// src/utils/calendar-filter.ts
var DEFAULT_RELEASES_FILTERS = {
  providerIds: [],
  mediaFilter: "both",
  ratingMin: null,
  originalLanguage: null,
  requestedOnly: false,
  sortBy: "date"
};
function matchesType(item, filtre) {
  if (filtre === "both") return true;
  if (filtre === "anime") return item.isAnime === true;
  return item.mediaType === filtre;
}
function matchesReleaseFilters(item, f) {
  if (!matchesType(item, f.mediaFilter)) return false;
  if (f.providerIds.length > 0) {
    if (!item.providerIds.some((id) => f.providerIds.includes(id))) return false;
  }
  if (f.ratingMin != null && item.voteAverage != null && item.voteAverage < f.ratingMin) {
    return false;
  }
  if (f.originalLanguage && item.originalLanguage && item.originalLanguage !== f.originalLanguage) {
    return false;
  }
  if (f.requestedOnly && !item.requestStatus) return false;
  return true;
}
function compareInDay(a, b, sortBy) {
  switch (sortBy) {
    case "popularity":
      return (b.popularity ?? -1) - (a.popularity ?? -1) || a.title.localeCompare(b.title);
    case "rating":
      return (b.voteAverage ?? -1) - (a.voteAverage ?? -1) || a.title.localeCompare(b.title);
    case "title":
    case "date":
    default:
      return a.title.localeCompare(b.title);
  }
}
function sortReleases(items, sortBy) {
  return [...items].sort(
    (a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : compareInDay(a, b, sortBy)
  );
}
function activeReleasesFilterCount(f) {
  return (f.providerIds.length > 0 ? 1 : 0) + (f.mediaFilter === "both" ? 0 : 1) + (f.ratingMin != null ? 1 : 0) + (f.originalLanguage ? 1 : 0) + (f.requestedOnly ? 1 : 0);
}

// src/utils/format-units.ts
var UNITS = ["o", "Ko", "Mo", "Go", "To"];
var UNITS_EN = ["B", "KB", "MB", "GB", "TB"];
function formatBytesIn(lang, bytes) {
  if (bytes == null || !Number.isFinite(bytes) || bytes <= 0) return "";
  const units = lang.startsWith("fr") ? UNITS : UNITS_EN;
  let value2 = bytes;
  let i = 0;
  while (value2 >= 1e3 && i < units.length - 1) {
    value2 /= 1e3;
    i++;
  }
  const digits = value2 < 10 && i > 0 ? 1 : 0;
  return `${value2.toLocaleString(lang, { minimumFractionDigits: digits, maximumFractionDigits: digits })} ${units[i]}`;
}
function formatEtaIn(lang, seconds) {
  if (seconds == null || !Number.isFinite(seconds) || seconds <= 0) return "";
  const fr = lang.startsWith("fr");
  if (seconds < 60) return fr ? "< 1 min" : "< 1 min";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours < 24) return `${hours} h${rest > 0 ? ` ${String(rest).padStart(2, "0")}` : ""}`;
  const days = Math.round(hours / 24);
  return fr ? `${days} j` : `${days} d`;
}

// src/utils/tmdb-path.ts
var TMDB_ABSOLUTE = /^https?:\/\/image\.tmdb\.org\/t\/p\/[^/]+\/+(.+)$/i;
function tmdbPath(path) {
  const text3 = (path ?? "").trim();
  if (!text3) return null;
  if (text3.startsWith("/")) return `/${text3.replace(/^\/+/, "")}`;
  const absolute = TMDB_ABSOLUTE.exec(text3);
  return absolute ? `/${absolute[1]}` : null;
}
var TVDB_ABSOLUTE = /^https:\/\/artworks\.thetvdb\.com\/[^\s"'<>\\]+$/i;
function episodeStillUrl(stillPath, size) {
  const text3 = (stillPath ?? "").trim();
  if (TVDB_ABSOLUTE.test(text3)) return text3;
  const clean = tmdbPath(text3);
  return clean ? `https://image.tmdb.org/t/p/${size}${clean}` : null;
}

// server/views/format.ts
var TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";
function tmdbImage(path, size) {
  const clean = tmdbPath(path);
  return clean ? `${TMDB_IMAGE_BASE}/${size}${clean}` : null;
}
var pad = (n) => String(n).padStart(2, "0");
function dayIn(at, timeZone) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(at);
  const get = (type) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}
function todayOf(ctx) {
  return dayIn(ctx.now, ctx.timeZone);
}
function addDays2(date, days) {
  const at = /* @__PURE__ */ new Date(`${date}T12:00:00Z`);
  at.setUTCDate(at.getUTCDate() + days);
  return `${at.getUTCFullYear()}-${pad(at.getUTCMonth() + 1)}-${pad(at.getUTCDate())}`;
}
function localDayFromUtc(iso, timeZone) {
  if (!iso) return null;
  const at = new Date(iso);
  return Number.isNaN(at.getTime()) ? null : dayIn(at, timeZone);
}
function noonUtc(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const at = /* @__PURE__ */ new Date(`${date}T12:00:00Z`);
  return Number.isNaN(at.getTime()) ? null : at;
}
function shortDayLabel(date, ctx, t) {
  const ref = todayOf(ctx);
  if (date === ref) return t("releasesToday");
  if (date === addDays2(ref, 1)) return t("releasesTomorrow");
  const at = noonUtc(date);
  return at ? new Intl.DateTimeFormat(ctx.lang, { weekday: "short", day: "numeric", timeZone: "UTC" }).format(at) : date;
}
function longDayLabel(date, ctx) {
  const at = noonUtc(date);
  return at ? new Intl.DateTimeFormat(ctx.lang, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(at) : date;
}
function dayMonthOf(iso, ctx) {
  const at = new Date(iso);
  if (Number.isNaN(at.getTime())) return null;
  return new Intl.DateTimeFormat(ctx.lang, { day: "numeric", month: "short", timeZone: ctx.timeZone }).format(at);
}
function airTimeOf(iso, ctx) {
  if (!iso) return "";
  const at = new Date(iso);
  if (Number.isNaN(at.getTime())) return "";
  return new Intl.DateTimeFormat(ctx.lang, { hour: "numeric", minute: "2-digit", timeZone: ctx.timeZone }).format(at);
}
function etaOf2(seconds, ctx) {
  return formatEtaIn(ctx.lang, seconds);
}
function bytesOf(bytes, ctx) {
  return formatBytesIn(ctx.lang, bytes);
}

// server/views/calendar-days.ts
function applyLocalDays(items, timeZone) {
  return items.map((item) => {
    const day = localDayFromUtc(item.airDateUtc, timeZone);
    if (!day || day === item.date) return item;
    return { ...item, date: day, id: item.id.replace(/:[^:]+$/, `:${day}`) };
  });
}

// server/views/calendar-dates.ts
var noon = (date) => /* @__PURE__ */ new Date(`${date}T12:00:00Z`);
function startOfWeek(date) {
  const offset = (noon(date).getUTCDay() + 6) % 7;
  return addDays2(date, -offset);
}
function weekDays(date) {
  const monday = startOfWeek(date);
  return Array.from({ length: 7 }, (_, i) => addDays2(monday, i));
}
function startOfMonth(date) {
  return `${date.slice(0, 7)}-01`;
}
function monthMatrix(date) {
  const first = startOfMonth(date);
  const month = first.slice(5, 7);
  const start = startOfWeek(first);
  const weeks = [];
  for (let w = 0; w < 6; w++) {
    const week = Array.from({ length: 7 }, (_, d) => addDays2(start, w * 7 + d));
    weeks.push(week);
    if (w >= 4 && week[6].slice(5, 7) !== month) break;
  }
  return weeks;
}
function weekHeading(date, ctx) {
  const days = weekDays(date);
  const sameMonth = days[0].slice(5, 7) === days[6].slice(5, 7);
  const left = new Intl.DateTimeFormat(ctx.lang, sameMonth ? { day: "numeric", timeZone: "UTC" } : { day: "numeric", month: "short", timeZone: "UTC" }).format(noon(days[0]));
  const right = new Intl.DateTimeFormat(ctx.lang, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(noon(days[6]));
  return `${left} \u2013 ${right}`;
}
function monthHeading(date, ctx) {
  return new Intl.DateTimeFormat(ctx.lang, { month: "long", year: "numeric", timeZone: "UTC" }).format(noon(date));
}
function dayHeading(date, ctx, t) {
  const ref = todayOf(ctx);
  if (date === ref) return t("releasesToday");
  if (date === addDays2(ref, 1)) return t("releasesTomorrow");
  return longDayLabel(date, ctx);
}
function weekdayInitials(ctx) {
  const fmt = new Intl.DateTimeFormat(ctx.lang, { weekday: "narrow", timeZone: "UTC" });
  return weekDays("2026-01-05").map((d) => fmt.format(noon(d)));
}

// src/utils/calendar-collapse.ts
function episodeRange(items) {
  const eps = items.map((i) => i.episodeNumber).filter((n) => typeof n === "number").sort((a, b) => a - b);
  if (eps.length === 0) return null;
  const season = items[0].seasonNumber;
  const prefix = season != null ? `S${season}` : "";
  if (eps.length === 1) return `${prefix}E${eps[0]}`;
  return `${prefix}E${eps[0]}\u2013E${eps[eps.length - 1]}`;
}
function collapseSeriesInDay(items) {
  const groups = /* @__PURE__ */ new Map();
  for (const item of items) {
    const key = item.mediaType === "tv" && item.kind === "episode" ? `tv:${item.tmdbId}:${item.seasonNumber ?? "?"}` : item.id;
    const bucket = groups.get(key);
    if (bucket) bucket.push(item);
    else groups.set(key, [item]);
  }
  return Array.from(groups.values()).map((group2) => ({
    ...group2[0],
    group: group2,
    rangeLabel: group2.length > 1 ? episodeRange(group2) : null
  }));
}

// src/utils/episode-label.ts
function episodeLabel(season, episode) {
  if (season == null && episode == null) return "";
  if (season != null && episode != null) return `S${season}E${episode}`;
  if (season != null) return `S${season}`;
  return `E${episode}`;
}

// src/utils/title-state.ts
var STALLED = /* @__PURE__ */ new Set(["warning", "failed", "paused", "downloadClientUnavailable"]);
function percentOf(downloads) {
  let size = 0;
  let left = 0;
  for (const d of downloads) {
    if (typeof d.size !== "number" || d.size <= 0 || typeof d.sizeLeft !== "number") continue;
    size += d.size;
    left += Math.max(0, d.sizeLeft);
  }
  return size > 0 ? Math.min(100, Math.max(0, (size - left) / size * 100)) : null;
}
function stateFromMedia(info) {
  const status = info?.status;
  if (status === 5) return { state: "available", percent: null };
  const downloads = info?.downloadStatus ?? [];
  if (downloads.length > 0 && (status === 2 || status === 3 || status === 4)) {
    const stalled = downloads.every((d) => STALLED.has(d.status ?? ""));
    return { state: stalled ? "stalled" : "downloading", percent: percentOf(downloads) };
  }
  if (status === 4) return { state: "partial", percent: null };
  if (status === 2 || status === 3) return { state: "requested", percent: null };
  return null;
}
function arriving3(download) {
  if (download.stalled) return { state: "stalled", percent: download.percent };
  if (download.validating) return { state: "importing", percent: null };
  return { state: "downloading", percent: download.percent };
}
var moving = (s) => s.state === "downloading" || s.state === "importing" || s.state === "stalled";
var WAITING4 = /* @__PURE__ */ new Set([
  "queued",
  "processing",
  "sent_to_seer",
  "approved",
  "unavailable",
  "retry_pending"
]);
function stateFromRequest(request, progress2) {
  const download = progress2?.download;
  switch (request.status) {
    case "available":
      return { state: "available", percent: null };
    case "partially_available":
      return download ? arriving3(download) : { state: "partial", percent: null };
    case "downloading":
      return download ? arriving3(download) : { state: "downloading", percent: null };
    default:
      return WAITING4.has(request.status) ? { state: "requested", percent: null } : null;
  }
}
var RANK3 = { requested: 1, partial: 2, downloading: 3, importing: 3, stalled: 3, available: 4 };
function mergeStatus(media, mine) {
  if (!mine) return media;
  if (!media) return mine;
  if (media.state === "available") return media;
  if (moving(mine)) return mine;
  if (media.state === "partial" || moving(media)) return media;
  return RANK3[mine.state] >= RANK3[media.state] ? mine : media;
}
function strongest(a, b) {
  if (!a) return b;
  if (!b) return a;
  if (moving(a) !== moving(b)) return moving(a) ? a : b;
  if (moving(a)) return a;
  const here = (s) => s.state === "available" || s.state === "partial";
  if (here(a) !== here(b) || a.state === "partial" || b.state === "partial") return { state: "partial", percent: null };
  return RANK3[b.state] > RANK3[a.state] ? b : a;
}
function stateFromItem(state2, percent) {
  return state2 ? { state: state2, percent: state2 === "downloading" ? percent ?? null : null } : null;
}
function calendarStatus(item) {
  if (item.state !== void 0) return stateFromItem(item.state, item.percent);
  return item.requestStatus ? stateFromRequest({ status: item.requestStatus }) : null;
}
function groupStatus(items) {
  const all = items.map(calendarStatus);
  const known = all.filter((s) => s !== null);
  if (known.length === 0) return null;
  const stalled = known.find((s) => s.state === "stalled");
  if (stalled) return stalled;
  const down = known.filter((s) => s.state === "downloading");
  if (down.length > 0) {
    const measured = down.filter((s) => s.percent !== null);
    const percent = measured.length > 0 ? measured.reduce((n, s) => n + s.percent, 0) / measured.length : null;
    return { state: "downloading", percent };
  }
  const importing = known.find((s) => s.state === "importing");
  if (importing) return importing;
  const here = known.filter((s) => s.state === "available").length;
  if (here === all.length) return { state: "available", percent: null };
  if (here > 0) return { state: "partial", percent: null };
  return known.find((s) => s.state === "requested") ?? known[0];
}

// src/i18n/fr/common.ts
var common_default = {
  pluginName: "Vigie \u2014 Demandes de m\xE9dias",
  pluginDescription: "Demandez films et s\xE9ries, suivez leur arriv\xE9e et voyez les prochaines sorties. Se connecte \xE0 votre instance Jellyseerr / Overseerr \u2014 projet ind\xE9pendant, non affili\xE9 \xE0 Jellyseerr.",
  notAffiliated: "Vigie est un plugin ind\xE9pendant, sans aucun lien avec les projets Jellyseerr et Overseerr.",
  notAffiliatedLink: "Projet officiel Jellyseerr",
  // Navigation — « Catalogue » et non « Découvrir » : on y trouve ce qui n'est
  // PAS encore dans la bibliothèque, et on peut le demander.
  navDiscover: "Catalogue",
  navRequests: "Mes demandes",
  navMyRequests: "Mes demandes",
  navConfig: "Configuration Vigie",
  navSeer: "Vigie",
  navNotifications: "Notifications",
  navStats: "Statistiques",
  // Media types
  typeMovie: "Film",
  typeSeries: "S\xE9rie",
  typeAnime: "Anim\xE9",
  untitled: "Sans titre",
  noImage: "Pas d'image",
  // Statuses
  statusQueued: "En attente",
  statusProcessing: "Traitement",
  statusRequested: "Demand\xE9",
  statusSentToSeer: "Envoy\xE9",
  statusApproved: "Approuv\xE9",
  statusDownloading: "En route",
  statusAvailable: "Disponible",
  statusPartiallyAvailableBadge: "Partiellement dispo.",
  statusRetryPending: "Nouvelle tentative",
  statusUnavailable: "Demand\xE9e",
  statusFailed: "\xC9chec",
  statusDeleting: "En suppression",
  statusDeleteFailed: "\xC9chec suppression",
  statusDeleted: "Supprim\xE9e",
  statusCancelled: "Annul\xE9",
  status_queued: "En attente",
  status_processing: "Traitement",
  status_sent_to_seer: "Envoy\xE9",
  status_approved: "Approuv\xE9",
  status_downloading: "En route",
  status_partially_available: "Partiellement disponible",
  status_available: "Disponible",
  status_retry_pending: "Nouvelle tentative",
  status_unavailable: "Demand\xE9e",
  status_failed: "\xC9chec",
  status_deleting: "En suppression",
  status_delete_failed: "\xC9chec suppression",
  status_deleted: "Supprim\xE9e",
  // Status badges (for media cards)
  statusPending: "En attente",
  statusPartiallyAvailable: "Partiel"
};

// src/i18n/fr/catalog.ts
var catalog_default = {
  // Discover
  discoverTitle: "D\xE9couvrir",
  searchPlaceholder: "Rechercher un film, une s\xE9rie...",
  searchRequestsPlaceholder: "Rechercher dans mes demandes...",
  previousPage: "Pr\xE9c\xE9dent",
  nextPage: "Suivant",
  noResults: "Aucun r\xE9sultat",
  noContent: "Aucun contenu disponible",
  noContentHint: "Essayez de modifier vos filtres ou termes de recherche",
  connectionError: "Impossible de se connecter \xE0 Jellyseerr",
  moreInfo: "Plus d'infos",
  resetFilters: "R\xE9initialiser",
  resultCount_one: "{{count}} r\xE9sultat",
  resultCount_other: "{{count}} r\xE9sultats",
  // Blocage par tags (Jellyseerr « Bloquer le contenu avec des tags »)
  blockedHidden_one: "{{count}} r\xE9sultat masqu\xE9 par le filtre de contenu.",
  blockedHidden_other: "{{count}} r\xE9sultats masqu\xE9s par le filtre de contenu.",
  blockedFilterActive: "Le contenu sensible est masqu\xE9 par le filtre de contenu.",
  blockedShown: "Le contenu sensible est actuellement affich\xE9.",
  blockedShowAnyway: "Afficher quand m\xEAme",
  blockedHideAgain: "Masquer \xE0 nouveau",
  // Filters
  filterAll: "Toutes",
  filterQueued: "En attente",
  filterProcessing: "En cours",
  filterSent: "Envoy\xE9es",
  filterApproved: "Approuv\xE9es",
  filterDownloading: "En route",
  filterAvailable: "Disponibles",
  filterFailed: "\xC9checs",
  filterDeleting: "En suppression",
  filterAllType: "Tout",
  filterMovies: "Films",
  filterSeries: "S\xE9ries",
  filterAnimes: "Anim\xE9s",
  filterClearSection: "Effacer",
  filterPlatformSearch: "Rechercher une plateforme\u2026",
  filterPlatformMore_one: "+{{count}} autre",
  filterPlatformMore_other: "+{{count}} autres",
  filterApply: "Appliquer",
  filterShowResults_one: "Voir {{n}} r\xE9sultat",
  filterShowResults_other: "Voir {{n}} r\xE9sultats",
  filterTitle: "Filtres",
  filterChannel: "Canal de sortie",
  filterChannelHint: "Un titre appara\xEEt s'il est sorti par au moins un des canaux coch\xE9s.",
  filterSort: "Trier par",
  filterGenres: "Genres",
  filterPlatforms: "Plateformes",
  filterYear: "Ann\xE9e",
  filterYearFrom: "De",
  filterYearTo: "A",
  filterRating: "Note minimum",
  filterRatingAny: "Toutes",
  filterLanguage: "Langue originale",
  filterLanguageAll: "Toutes les langues",
  filterTvStatus: "Statut",
  // Sort
  sortDate: "Date",
  sortPopularity: "Popularit\xE9",
  sortTrending: "Tendances",
  sortRating: "Note",
  sortRecent: "R\xE9cent",
  sortTitle: "Titre",
  sortOrderDesc: "D\xE9croissant",
  sortOrderAsc: "Croissant",
  // Genres — Films
  genreAction: "Action",
  genreAdventure: "Aventure",
  genreAnimation: "Animation",
  genreComedy: "Com\xE9die",
  genreCrime: "Crime",
  genreDocumentary: "Documentaire",
  genreDrama: "Drame",
  genreFamily: "Famille",
  genreFantasy: "Fantastique",
  genreHistory: "Histoire",
  genreHorror: "Horreur",
  genreMusic: "Musique",
  genreMystery: "Myst\xE8re",
  genreRomance: "Romance",
  genreSciFi: "Science-Fiction",
  genreTvMovie: "T\xE9l\xE9film",
  genreThriller: "Thriller",
  genreWar: "Guerre",
  genreWestern: "Western",
  // Genres — TV uniquement
  genreActionAdventure: "Action & Aventure",
  genreKids: "Enfants",
  genreNews: "Actualit\xE9s",
  genreReality: "T\xE9l\xE9-r\xE9alit\xE9",
  genreSciFiFantasy: "Sci-Fi & Fantastique",
  genreSoap: "Soap",
  genreTalk: "Talk-show",
  genreWarPolitics: "Guerre & Politique",
  // Langues
  langEnglish: "Anglais",
  langFrench: "Fran\xE7ais",
  langGerman: "Allemand",
  langSpanish: "Espagnol",
  langItalian: "Italien",
  langPortuguese: "Portugais",
  langJapanese: "Japonais",
  langKorean: "Cor\xE9en",
  langChinese: "Chinois",
  langHindi: "Hindi",
  // Statuts TV
  tvStatusReturning: "En cours",
  tvStatusPlanned: "Planifi\xE9",
  tvStatusInProduction: "En production",
  tvStatusEnded: "Termin\xE9",
  tvStatusCancelled: "Annul\xE9",
  tvStatusPilot: "Pilote",
  // Detail modal — enrichi
  detailDirector: "R\xE9alisateur",
  detailCreator: "Cr\xE9ateur",
  detailStatus: "Statut",
  detailLanguage: "Langue",
  detailNetwork: "Cha\xEEne",
  detailBudget: "Budget",
  detailRevenue: "Recettes",
  detailStudios: "Studios",
  detailCertification: "Classification",
  synopsisTitle: "Synopsis",
  // Seasons
  seasonsTitle: "Saisons",
  selectAll: "Tout",
  selectNone: "Aucun",
  seasonFallback: "Saison {{number}}",
  seasonSpecials: "\xC9pisodes sp\xE9ciaux",
  episodeCount_one: "{{count}} \xE9pisode",
  episodeCount_other: "{{count}} \xE9pisodes",
  requestSeasons_one: "Demander {{count}} saison",
  requestSeasons_other: "Demander {{count}} saisons",
  seasonRequested: "Demand\xE9",
  seasonLocked: "d\xE9j\xE0 demand\xE9",
  seasonAvailable: "Disponible",
  seasonPartial: "Partiel",
  allSeasonsRequested: "Toutes les saisons sont d\xE9j\xE0 demand\xE9es",
  selectSeasonsPrompt: "S\xE9lectionnez des saisons",
  seasonsCount_one: "{{count}} saison",
  seasonsCount_other: "{{count}} saisons",
  // Detail modal
  castTitle: "Distribution",
  showMore: "Voir plus",
  showLess: "Voir moins",
  watchTrailer: "Bande-annonce",
  availableOn: "Disponible sur",
  similarMedia: "Similaires",
  openOnYoutube: "Ouvrir sur YouTube",
  extras: "Extras",
  // Ce que le catalogue du serveur dit d'une bande-annonce, sous sa vignette.
  trailerScopeSeason: "Saison {{season}}",
  trailerScopeSeries: "S\xE9rie",
  trailerVersion_vf: "VF",
  trailerVersion_vostfr: "VOSTFR",
  trailerVersion_vo: "VO",
  trailerVersion_localized: "Version locale",
  trailerVersion_subtitled: "Sous-titr\xE9e",
  trailerVersion_original: "Version originale",
  trailerOrigin_allocine: "AlloCin\xE9",
  trailerOrigin_youtube: "YouTube",
  trailerOrigin_dailymotion: "Dailymotion",
  trailerUnavailable: "Lecture int\xE9gr\xE9e indisponible \u2014 ouvrez la vid\xE9o sur YouTube",
  libraryGoSeries: "Voir la s\xE9rie",
  libraryGoMovie: "Regarder le film",
  libraryNotFound: "Introuvable dans la biblioth\xE8que pour le moment",
  maskedRequestClosed: "Titre masqu\xE9 par l'administrateur : sa demande n'est pas ouverte.",
  viewEpisodes: "Voir les \xE9pisodes",
  // Épisodes & dates de diffusion
  nextEpisodeTitle: "Prochain \xE9pisode",
  episodesTitle: "\xC9pisodes",
  episodeFallback: "\xC9pisode {{number}}",
  noEpisodeDates: "Aucune information d'\xE9pisode disponible",
  aired: "Diffus\xE9",
  dateTba: "\xC0 confirmer",
  airsToday: "Aujourd'hui",
  airsTomorrow: "Demain",
  airsInDays_one: "Dans {{count}} jour",
  airsInDays_other: "Dans {{count}} jours",
  prodStatusReleased: "Sorti",
  prodStatusPost: "Post-production",
  // Hero & extra actions
  heroAvailable: "Disponible",
  heroRequested: "Demand\xE9",
  discoverButton: "D\xE9couvrir du contenu",
  requestSeries: "Demander cette s\xE9rie",
  requestingSeries: "Envoi de la demande..."
};

// src/i18n/fr/requests.ts
var requests_default = {
  // Request actions
  sending: "Envoi...",
  request: "Demander",
  viewSeasons: "Voir les saisons",
  alreadyRequested: "D\xE9j\xE0 demand\xE9",
  requestingMovie: "Envoi de la demande...",
  requestMovie: "Demander ce film",
  requestAdded: "Ajout\xE9 \xE0 la file d'attente",
  requestError: "\xC9chec de la demande",
  requestDeleted: "Demande supprim\xE9e",
  requestForgotten: "\xAB {{title}} \xBB retir\xE9e de vos demandes",
  requestForgetError: "Impossible de retirer la demande",
  requestDeleteError: "\xC9chec de la suppression",
  requestRetried: "Demande relanc\xE9e",
  requestRetryError: "\xC9chec de la relance",
  requestDeleting: "Suppression en cours...",
  deleteFailedRetry: "Relancer la suppression",
  retryDelete: "Relancer la suppression",
  forceDelete: "Forcer la suppression",
  // Bulk actions
  bulkSelect: "S\xE9lectionner",
  bulkCancel: "Annuler",
  bulkDelete: "Supprimer ({{count}})",
  bulkRetry: "Redemander ({{count}})",
  bulkDeleteSuccess_one: "{{count}} demande en suppression",
  bulkDeleteSuccess_other: "{{count}} demandes en suppression",
  bulkRetrySuccess_one: "{{count}} demande relanc\xE9e",
  bulkRetrySuccess_other: "{{count}} demandes relanc\xE9es",
  bulkError: "Erreur lors de l'op\xE9ration",
  // Requests page
  myRequestsTitle: "Mes demandes",
  noRequestsAll: "Vous n'avez aucune demande",
  noRequestsFiltered: "Aucune demande avec ce statut",
  noRequestsHint: "D\xE9couvrez du contenu et demandez vos films et s\xE9ries pr\xE9f\xE9r\xE9s",
  addSeasons: "Saisons",
  seasonsLabel: "S{{seasons}}",
  retry: "Redemander",
  delete: "Supprimer",
  confirm: "Oui",
  cancel: "Annuler",
  confirmDelete: "Supprimer ?",
  confirmRetry: "Redemander ?",
  notAvailable: "N/A",
  retryCountLabel: "Tentative {{count}}/{{max}}",
  today: "Aujourd'hui",
  yesterday: "Hier",
  daysAgo_one: "Il y a {{count}} jour",
  daysAgo_other: "Il y a {{count}} jours",
  // Queue
  queueProcessing: "En cours : {{title}}",
  queuePending_one: "{{count}} demande en attente",
  queuePending_other: "{{count}} demandes en attente",
  queueWaiting_one: "{{count}} demande en file d'attente",
  queueWaiting_other: "{{count}} demandes en file d'attente",
  // Notifications
  notificationsTitle: "Notifications",
  markAllRead: "Tout marquer comme lu",
  noNotifications: "Aucune notification",
  // Season action modal
  seasonActionDeleteTitle: "Supprimer quelles saisons ?",
  seasonActionRetryTitle: "Redemander quelles saisons ?",
  seasonActionAll: "Toute la s\xE9rie",
  seasonActionSelected: "Saisons s\xE9lectionn\xE9es",
  seasonActionConfirm: "Confirmer",
  seasonActionDeleteWarn: "Les fichiers seront supprim\xE9s (pour tous les utilisateurs). La s\xE9rie/le film reste dans Sonarr/Radarr.",
  seasonActionRetryWarn: "Les donn\xE9es Sonarr/Radarr seront supprim\xE9es",
  // Permissions / quotas (erreurs métier renvoyées par le backend)
  errUserBlocked: "Tu n'as pas la permission de faire des demandes",
  errRequestGone: "Cette demande n'existe plus dans Jellyseerr : elle y a \xE9t\xE9 supprim\xE9e.",
  errMoviesDenied: "Tu n'as pas le droit de demander des films",
  errMaskedDenied: "Ce titre est masqu\xE9 : sa demande n'est pas ouverte",
  errRestrictedTitle: "Ce titre n'est pas disponible pour ce profil",
  restrictedTitle: "Non disponible pour ce profil",
  restrictedTitleHint: "Le contr\xF4le parental de ce profil ne permet pas de voir ni de demander ce titre.",
  errTvDenied: "Tu n'as pas le droit de demander des s\xE9ries",
  errAnimeDenied: "Tu n'as pas le droit de demander des anim\xE9s",
  errQuotaReached: "Tu as atteint ta limite de {{limit}} demande(s) par jour",
  errJellyseerrUserSync: "Impossible de synchroniser ton compte Jellyseerr \u2014 la demande sera retent\xE9e",
  statusRetryPendingBadge: "\xC9chec \u2014 nouvelle tentative {{count}}/{{max}}",
  requestRetryNotice: "Une de tes demandes a \xE9chou\xE9 et va \xEAtre renvoy\xE9e automatiquement",
  // Marquer manuellement le statut sur Jellyseerr
  markAs: "Marquer comme",
  markAsAvailable: "Disponible",
  markAsPartial: "Partiellement disponible",
  markAsUnknown: "Demand\xE9e",
  markAsProcessing: "En traitement",
  markedSuccess: "Statut mis \xE0 jour sur Jellyseerr",
  markedError: "\xC9chec de la mise \xE0 jour du statut",
  // Options destructives sur delete/retry
  deleteAlsoFiles: "Supprimer aussi le contenu (Sonarr/Radarr)",
  deleteAlsoFilesHint: "D\xE9coch\xE9 : on arr\xEAte le suivi (Sonarr/Radarr ne r\xE9cup\xE8re plus rien), le contenu d\xE9j\xE0 pr\xE9sent est conserv\xE9. Coch\xE9 : les fichiers sont aussi supprim\xE9s. La s\xE9rie/le film n'est jamais retir\xE9 de Sonarr/Radarr.",
  forceRedownload: "Forcer une nouvelle r\xE9cup\xE9ration",
  forceRedownloadHint: "D\xE9coch\xE9 : on relance simplement la demande dans Jellyseerr. Coch\xE9 : on supprime le m\xE9dia existant et on redemande.",
  // Stats
  statsTitle: "Statistiques",
  statsTotalRequests: "Total demandes",
  statsAvailable: "Disponibles",
  statsPending: "En attente",
  statsFailed: "\xC9checs",
  statsByStatus: "Par statut",
  statsByType: "Par type",
  statsSuccessRate: "Taux de r\xE9ussite",
  statsSuccessRateDesc: "des demandes compl\xE9t\xE9es",
  statsTopRequested: "Les plus demand\xE9s",
  statsTopUsers: "Top demandeurs"
};

// src/i18n/fr/releases.ts
var releases_default = {
  // Disponibilité — PAR OÙ un titre est sorti, et ce qu'une demande peut espérer.
  // Ne jamais employer « Disponible » ici : ce mot désigne, sur Mes demandes,
  // un titre déjà téléchargé et présent dans la bibliothèque. On nomme le
  // canal (salle, streaming, Blu-ray), jamais un état de possession.
  availStillInTheaters: "Encore au cin\xE9ma",
  availInTheaters: "Au cin\xE9ma",
  availInTheatersLong: "Encore au cin\xE9ma depuis le {{date}}",
  availTheatricalSoon: "Au cin\xE9ma le {{date}}",
  availTheatricalSoonLong: "Sortie en salle le {{date}}",
  availDigitalOut: "En streaming",
  availDigitalOutLong: "Sorti en streaming le {{date}}",
  availOnlineOn: "En streaming le {{date}}",
  availOnlineOnLong: "Sortie en streaming le {{date}}",
  // Sur une plateforme d'abonnement en ce moment, sans date de sortie connue :
  // c'est souvent tout ce qu'on sait d'une série ou d'un animé en cours.
  availStreamingNow: "En streaming",
  availStreamingNowLong: "Regardable en streaming sur abonnement",
  // Aucune sortie connue, nulle part. On le dit plutôt que de laisser une
  // carte muette — qui se lit comme un oubli, pas comme une absence d'info.
  availUncharted: "Potentiellement disponible",
  availUnchartedLong: "Aucune sortie connue en salle ni en streaming \u2014 une demande peut malgr\xE9 tout aboutir",
  availPhysicalOut: "En Blu-ray",
  availPhysicalOutLong: "Sorti en DVD / Blu-ray le {{date}}",
  availPhysicalSoon: "Blu-ray le {{date}}",
  availPhysicalSoonLong: "Sortie en DVD / Blu-ray le {{date}}",
  availReleaseOn: "Sortie le {{date}}",
  availReleaseOnLong: "Pas encore sorti \u2014 pr\xE9vu le {{date}}",
  availAirsOn: "Diffusion le {{date}}",
  availAirsOnLong: "Premi\xE8re diffusion le {{date}}",
  availNotAiredYet: "Diffusion pas encore commenc\xE9e",
  // Les chances d'aboutir, sans jamais les chiffrer ni les promettre.
  availOutlookLikely: "Une version existe : la demande a de bonnes chances d'aboutir.",
  availOutlookUnlikely: "Encore en salle uniquement : peu de chances qu'une version circule d\xE9j\xE0.",
  availOutlookNotYet: "Rien n'est encore sorti : la demande restera en attente jusque-l\xE0.",
  availRequestAnyway: "Demander quand m\xEAme",
  availRequestAnywayHint: "Rien ne pourra arriver avant la sortie. La demande restera en attente jusque-l\xE0.",
  // Progression réelle des téléchargements
  progressRemaining: "\u2248 {{eta}} restantes",
  progressPaused: "En pause",
  // Le fichier est complet mais pas encore rangé dans la bibliothèque.
  // Court dans la puce, qui partage sa ligne avec un titre tronqué.
  statusValidating: "En cours de validation",
  progressValidating: "Complet \u2014 import dans la biblioth\xE8que",
  // File de téléchargement du serveur (administrateurs)
  downloadsTab: "File du serveur",
  downloadsSubtitle: "La file de Sonarr et Radarr : tout ce que le serveur r\xE9cup\xE8re, demandes de tout le monde comprises.",
  downloadsEmpty: "Rien ne descend en ce moment",
  downloadsUnreachable: "{{service}} ne r\xE9pond pas \u2014 cette liste est peut-\xEAtre incompl\xE8te",
  progressSearching: "Recherche d'une source en cours",
  progressEpisodes_one: "{{count}} \xE9pisode en cours",
  progressEpisodes_other: "{{count}} \xE9pisodes en cours",
  // Détail par saison d'une demande de série
  // Heure réelle d'un épisode, quand Sonarr suit la série
  episodeAirTime: "{{date}} \xB7 {{time}}",
  progressSeason: "Saison {{season}}",
  progressSeasonWaiting: "En attente",
  progressNoSeason: "Hors saison",
  // Page Calendrier. Les libellés disent ce que chaque vue MONTRE :
  // « Sorties » partout (page, onglet…) n'évoquait rien et ne distinguait rien.
  navReleases: "Calendrier",
  releasesTitle: "Calendrier",
  releasesSubtitle: "Les dates de sortie de vos demandes et de toutes les plateformes",
  releasesTabPersonal: "Mes demandes",
  releasesOnlyRequested: "Seulement les demandes",
  // Tous les calendriers de la période, contenus non demandés compris.
  releasesTabAll: "Toutes les sorties",
  releasesScopeUpcoming: "Toutes mes demandes",
  releasesScopeAll: "Toutes les demandes",
  // Dit franchement ce que la vue partagée montre : ce que les autres ont
  // demandé. C'est un choix assumé, pas un effet de bord.
  releasesEveryoneHint: "Les demandes de tous les utilisateurs du serveur.",
  releasesEmptyEveryone: "Aucune sortie \xE0 venir parmi les demandes du serveur",
  releasesViewWeek: "Semaine",
  releasesViewMonth: "Mois",
  releasesEmptyPersonal: "Aucune sortie \xE0 venir parmi vos demandes",
  releasesEmptyPersonalHint: "Les titres d\xE9j\xE0 dans votre biblioth\xE8que n'apparaissent pas ici.",
  releasesEmptyGlobal: "Aucune sortie annonc\xE9e sur cette p\xE9riode",
  releasesPartial: "Chargement des dates en cours\u2026",
  // Première construction du calendrier partagé : dire ce qui se passe, pas
  // seulement qu'il faut attendre — les entrées apparaissent au fil de l'eau.
  releasesBuilding: "Construction du calendrier en cours \u2014 les sorties s'ajoutent au fur et \xE0 mesure.",
  // Filtres de l'agenda — plusieurs plateformes à la fois
  releasesFiltersTitle: "Filtres des sorties",
  filterType: "Type",
  releasesFilterPlatformsHint: "Une sortie appara\xEEt si au moins une des plateformes coch\xE9es la propose.",
  releasesEmptyFiltered: "Aucune sortie sur les plateformes choisies",
  releasesEmptyFilteredHint: "Un titre pas encore sorti n'est propos\xE9 par aucune plateforme : il n'appara\xEEt donc pas ici.",
  releasesShowResults_one: "Voir {{count}} sortie",
  releasesShowResults_other: "Voir {{count}} sorties",
  releasesFilterAll: "Tout",
  releasesFilterMovies: "Films",
  releasesFilterTv: "S\xE9ries",
  releasesToday: "Aujourd'hui",
  releasesTomorrow: "Demain",
  releasesDayEmpty: "Rien ne sort ce jour-l\xE0.",
  releasesPickDay: "Touchez un jour pour voir ce qui sort.",
  releasesThisMonth: "Ce mois-ci",
  releasesKindDigital: "En streaming",
  releasesKindTheatrical: "Au cin\xE9ma",
  releasesKindPhysical: "Blu-ray / DVD",
  releasesKindEpisode: "\xC9pisode",
  releasesKindPremiere: "Sortie",
  releasesRequested: "Demand\xE9",
  // Plateformes de streaming — « où puis-je déjà le regarder »
  streamingOn: "En streaming sur {{platforms}}",
  streamingLabel: "\xC0 voir sur",
  streamingNone: "Sur aucune plateforme d'abonnement",
  releasesCount_one: "{{count}} sortie",
  releasesCount_other: "{{count}} sorties",
  releasesMonthPrev: "Mois pr\xE9c\xE9dent",
  releasesMonthNext: "Mois suivant",
  releasesWeekPrev: "Semaine pr\xE9c\xE9dente",
  releasesWeekNext: "Semaine suivante",
  releasesThisWeek: "Cette semaine",
  releasesWindow30: "30 jours",
  releasesWindow90: "3 mois",
  releasesWindow180: "6 mois"
};

// src/i18n/fr/admin.ts
var admin_default = {
  // Profiles
  profileLabel: "Profil de qualit\xE9",
  profileDefault: "Par d\xE9faut",
  profilesTitle: "Profils de qualit\xE9",
  profileAdd: "Ajouter un profil",
  profilesEmpty: "Aucun profil configur\xE9 \u2014 les param\xE8tres Jellyseerr par d\xE9faut seront utilis\xE9s",
  profileNamePlaceholder: "Nom du profil (ex: Full HD, 4K HDR...)",
  profileTarget: "Type de m\xE9dia cibl\xE9",
  profileTags: "Tags personnalis\xE9s",
  profileTagsHint: "Si des tags sont s\xE9lectionn\xE9s, ils remplaceront les tags par d\xE9faut sur la demande",
  profileTagManual: "Tag ID...",
  // Config
  statusConnected: "Connect\xE9",
  statusError: "Erreur",
  statusTesting: "Test...",
  statusNotConfigured: "Non configur\xE9",
  urlLabel: "URL de votre Jellyseerr / Overseerr",
  urlPlaceholder: "https://seerr.example.com",
  testButton: "Tester",
  apiKeyLabel: "Cl\xE9 API",
  apiKeyPlaceholder: "Cl\xE9 API Jellyseerr / Overseerr",
  toggleEnabled: "Activer Vigie",
  toggleEnabledDesc: "Montre l'onglet dans Tentacle et permet d'y faire des demandes",
  toggleAutoApprove: "Approuver automatiquement",
  toggleAutoApproveDesc: "La demande d'un compte sans droit d'approbation dans Jellyseerr est valid\xE9e d\xE8s son envoi",
  toggleMaskedRequests: "Autoriser la demande de contenu masqu\xE9",
  toggleMaskedRequestsDesc: "Un titre que Jellyseerr masque (liste de blocage, mots-cl\xE9s bloqu\xE9s) peut \xEAtre demand\xE9 : Vigie le retire de la liste de blocage juste avant d'envoyer la demande",
  toggleWholeSeries: "Une s\xE9rie supprim\xE9e part en entier",
  toggleWholeSeriesDesc: "Quand une s\xE9rie est supprim\xE9e de Jellyfin, sa demande part enti\xE8rement, m\xEAme pour les saisons et \xE9pisodes encore attendus : Sonarr cesse de la surveiller, ses prochaines sorties n'arrivent pas. D\xE9sactiv\xE9, ce qui est encore attendu continue d'arriver",
  admSpecialSeasons: "\xC9pisodes sp\xE9ciaux",
  admSpecialSeasonsDesc: "La saison 0 se demande si Jellyseerr l'autorise (Param\xE8tres \u203A G\xE9n\xE9ral \u203A autoriser les demandes d'\xE9pisodes sp\xE9ciaux)",
  admSpecialSeasonsOn: "Autoris\xE9s",
  admSpecialSeasonsOff: "Non autoris\xE9s",
  saving: "Sauvegarde...",
  save: "Sauvegarder",
  configSaveError: "Erreur lors de la sauvegarde",
  // Admin — gestion utilisateurs
  adminUsersAllowMovies: "Films",
  adminUsersAllowTv: "S\xE9ries",
  adminUsersAllowAnime: "Anim\xE9s",
  adminUsersSaved: "Modifications enregistr\xE9es",
  // Réassignement des propriétaires de demandes
  adminReassignButton: "Synchroniser les demandes locales",
  adminReassignHint: "Pour chaque demande locale, v\xE9rifie le propri\xE9taire c\xF4t\xE9 Jellyseerr et le corrige si besoin. Cr\xE9e un utilisateur Jellyseerr placeholder si le compte Jellyfin a \xE9t\xE9 supprim\xE9 \u2014 son historique sera r\xE9cup\xE9r\xE9 d\xE8s qu'il recr\xE9e un compte avec le m\xEAme nom.",
  adminReassignDone: "{{reassigned}} r\xE9assign\xE9e(s), {{recreated}} recr\xE9\xE9e(s), {{orphansCreated}} placeholder(s), {{alreadyOk}} d\xE9j\xE0 OK, {{failed}} \xE9chec(s)"
};

// src/i18n/fr/admin-page.ts
var admin_page_default = {
  admSubtitle: "Demandes de films et de s\xE9ries, reli\xE9es \xE0 votre Jellyseerr",
  admTabSettings: "R\xE9glages",
  admTabUsers: "Utilisateurs",
  admTabProfiles: "Profils de qualit\xE9",
  admTabsLabel: "Sections de l'administration",
  admVersion: "Jellyseerr {{version}}",
  admLoadError: "Impossible de charger la configuration",
  admRetry: "R\xE9essayer",
  // Connexion
  admConnectionTitle: "Connexion \xE0 Jellyseerr",
  admConnectionDesc: "L'adresse de votre Jellyseerr ou Overseerr, et sa cl\xE9 API (Param\xE8tres \u2192 G\xE9n\xE9ral dans Jellyseerr).",
  admShowKey: "Afficher la cl\xE9",
  admHideKey: "Masquer la cl\xE9",
  admTestOk: "Connect\xE9 \xE0 Jellyseerr {{version}}",
  admTestOkNoVersion: "Connect\xE9 \xE0 Jellyseerr",
  admTestBadUrl: "Adresse invalide : elle commence par http:// ou https://",
  admTestUnreachable: "Jellyseerr ne r\xE9pond pas \xE0 cette adresse",
  admTestInvalidKey: "Jellyseerr r\xE9pond, mais refuse cette cl\xE9 API",
  admTestUntested: "Adresse ou cl\xE9 modifi\xE9e : testez avant d'enregistrer",
  admArrOk: "{{name}} r\xE9pond",
  admArrMissing: "{{name}} n'est pas configur\xE9 dans Jellyseerr",
  admArrUnreachable: "{{name}} ne r\xE9pond pas",
  admArrHint: "Les arriv\xE9es s'annoncent d\xE8s que Sonarr ou Radarr rangent le fichier. Sans eux, Vigie attend Jellyseerr.",
  // Dans Tentacle
  admDisplayTitle: "Dans Tentacle",
  admNavLabel: "Nom de l'onglet",
  admNavLabelHint: "Affich\xE9 dans la barre de Tentacle, sur le web, le bureau et le t\xE9l\xE9phone. Une application ouverte le prend \xE0 son prochain rafra\xEEchissement.",
  admNavLabelPreview: "Aper\xE7u",
  admNavLabelReset: "Revenir \xE0 \xAB Vigie \xBB",
  admNavLabelCount: "{{count}}/{{max}}",
  // Demandes
  admRequestsTitle: "Demandes",
  admDefaultLimit: "Limite quotidienne par d\xE9faut",
  admDefaultLimitHint: "Pour les comptes sans limite propre. 0 : aucune limite.",
  admDecrease: "Diminuer",
  admIncrease: "Augmenter",
  // Synchro
  admSyncTitle: "Synchronisation des comptes",
  admSyncDesc: "Vigie accorde Jellyfin, Jellyseerr et ses propres permissions : nouveaux comptes, renommages, comptes supprim\xE9s d'un c\xF4t\xE9 ou de l'autre.",
  admSyncLastAuto: "Derni\xE8re synchro {{when}}, automatique",
  admSyncLastManual: "Derni\xE8re synchro {{when}}, demand\xE9e",
  admSyncNever: "Pas encore de synchro depuis le d\xE9marrage du serveur",
  admSyncEvery: "Automatique toutes les {{minutes}} min",
  admSyncRunning: "Synchronisation\u2026",
  admSyncNow: "Synchroniser maintenant",
  admSyncPending_one: "{{count}} correction en attente",
  admSyncPending_other: "{{count}} corrections en attente",
  admSyncUpToDate: "Tout est \xE0 jour",
  admSyncDone_one: "Synchro termin\xE9e : {{count}} correction",
  admSyncDone_other: "Synchro termin\xE9e : {{count}} corrections",
  admSyncDoneNothing: "Synchro termin\xE9e : tout \xE9tait \xE0 jour",
  admSyncDoneFailures_one: "Synchro termin\xE9e, {{count}} \xE9chec : voir le d\xE9tail",
  admSyncDoneFailures_other: "Synchro termin\xE9e, {{count}} \xE9checs : voir le d\xE9tail",
  admSyncFailed: "La synchro a \xE9chou\xE9",
  admStatAccounts: "Comptes Jellyfin",
  admStatLinked: "Reli\xE9s \xE0 Jellyseerr",
  admStatMissing: "Sans compte Jellyseerr",
  admStatAttention: "\xC0 v\xE9rifier",
  admJellyfinError: "Jellyfin injoignable : {{error}}. La liste montre les comptes connus de Vigie, et rien n'est retir\xE9.",
  admSeerrError: "Jellyseerr injoignable : {{error}}",
  admImportMissing_one: "Cr\xE9er le compte Jellyseerr manquant",
  admImportMissing_other: "Cr\xE9er les {{count}} comptes Jellyseerr manquants",
  admImportConfirmTitle: "Cr\xE9er les comptes dans Jellyseerr ?",
  admImportConfirmBody: "Chaque compte sera import\xE9 depuis Jellyfin. Sans cela, il est cr\xE9\xE9 \xE0 sa premi\xE8re demande.",
  admImportDone_one: "{{count}} compte cr\xE9\xE9 dans Jellyseerr",
  admImportDone_other: "{{count}} comptes cr\xE9\xE9s dans Jellyseerr",
  // Compte rendu
  admReportTitle: "D\xE9tail de la derni\xE8re synchro",
  admReportCreated: "Nouveaux comptes",
  admReportRenamed: "Renomm\xE9s",
  admReportLinked: "Reli\xE9s \xE0 leur compte Jellyseerr",
  admReportUnlinked: "Liens retir\xE9s : compte Jellyseerr supprim\xE9",
  admReportRemoved: "Oubli\xE9s : supprim\xE9s de Jellyfin",
  admReportImported: "Cr\xE9\xE9s dans Jellyseerr",
  admReportFailures: "\xC9checs",
  admReportNothing: "Rien \xE0 corriger.",
  admReportDuration: "{{seconds}} s",
  admAdvanced: "Outil avanc\xE9",
  // À vérifier
  admAttentionTitle: "\xC0 v\xE9rifier",
  admGoneTitle: "Supprim\xE9s de Jellyfin, avec des demandes en cours",
  admGoneDesc: "Leurs demandes restent suivies. Oublier un compte retire ses permissions de Vigie ; son historique reste.",
  admGoneRequests_one: "{{count}} demande en cours",
  admGoneRequests_other: "{{count}} demandes en cours",
  admForget: "Oublier",
  admForgetConfirmTitle: "Oublier {{name}} ?",
  admForgetConfirmBody: "Ses permissions dans Vigie disparaissent. Ses demandes et leur historique restent.",
  admForgotten: "{{name}} oubli\xE9",
  admOrphansTitle: "Comptes Jellyseerr sans compte Jellyfin",
  admOrphansDesc: "Leur compte Jellyfin n'existe plus et aucun compte du m\xEAme nom ne peut les reprendre \u2014 ou Vigie les a cr\xE9\xE9s pour garder l'historique d'un compte supprim\xE9.",
  admOrphanPlaceholder: "Cr\xE9\xE9 par Vigie",
  admOrphanRequests_one: "{{count}} demande dans Jellyseerr",
  admOrphanRequests_other: "{{count}} demandes dans Jellyseerr",
  admDeleteSeerr: "Supprimer de Jellyseerr",
  admDeleteSeerrConfirmTitle: "Supprimer {{name}} de Jellyseerr ?",
  admDeleteSeerrConfirmBody: "Jellyseerr supprime aussi ses demandes. Les films et s\xE9ries d\xE9j\xE0 sur le serveur restent.",
  admDeletedSeerr: "{{name}} supprim\xE9 de Jellyseerr",
  admActionFailed: "Action impossible : {{error}}",
  // Liste des comptes
  admUsersSearch: "Rechercher un compte",
  admFilterAll: "Tous",
  admFilterLinked: "Reli\xE9s",
  admFilterUnlinked: "Sans compte Jellyseerr",
  admFilterUnlinkedShort: "Non reli\xE9s",
  admFilterBlocked: "Bloqu\xE9s",
  admUsersNone: "Aucun compte ne correspond",
  admUsersEmpty: "Aucun compte pour l'instant",
  admChipAdmin: "Admin",
  admChipDisabled: "D\xE9sactiv\xE9 dans Jellyfin",
  admChipBlocked: "Bloqu\xE9",
  admLinkLinked: "Jellyseerr : {{name}}",
  admLinkUnlinked: "Pas encore de compte Jellyseerr",
  admLinkStale: "Compte Jellyseerr supprim\xE9",
  admRequestsTodayLimit: "{{count}}/{{limit}} aujourd'hui",
  admRequestsToday: "{{count}} aujourd'hui",
  admRequestsTotal_one: "{{count}} demande au total",
  admRequestsTotal_other: "{{count}} demandes au total",
  admLastSeen: "Vu {{when}}",
  admEdit: "Modifier {{name}}",
  // Fiche d'un compte
  admAccessTitle: "Acc\xE8s",
  admBlockedToggle: "Bloquer ses demandes",
  admBlockedDesc: "Il ne peut plus rien demander ; ses demandes en cours continuent.",
  admAllowTitle: "Ce qu'il peut demander",
  admLimitTitle: "Limite quotidienne",
  admLimitDefault: "Par d\xE9faut ({{value}})",
  admLimitDefaultNone: "Par d\xE9faut (aucune)",
  admLimitUnlimited: "Illimit\xE9e",
  admLimitCustom: "Personnalis\xE9e",
  admLimitValue: "Demandes par jour",
  admSeerrTitle: "Compte Jellyseerr",
  admSeerrLinkedDesc: "Ses demandes partent sous le compte \xAB {{name}} \xBB (n\xB0 {{id}}).",
  admSeerrUnlinkedDesc: "Aucun compte pour l'instant : il sera cr\xE9\xE9 \xE0 sa premi\xE8re demande.",
  admSeerrStaleDesc: "Le compte reli\xE9 a \xE9t\xE9 supprim\xE9 dans Jellyseerr : un nouveau sera cr\xE9\xE9 \xE0 sa prochaine demande.",
  admLinkNow: "Cr\xE9er ou relier maintenant",
  admLinkDone: "Compte Jellyseerr reli\xE9",
  admStatsToday: "Aujourd'hui",
  admStatsActive: "En cours",
  admStatsTotal: "Au total",
  // Réglages en liste, fenêtres, profils
  admSaved: "Enregistr\xE9",
  admGroupConnection: "Connexion",
  admConnectionNotSet: "Pas encore configur\xE9",
  admSonarrRole: "Annonce les s\xE9ries d\xE8s qu'elles sont rang\xE9es",
  admRadarrRole: "Annonce les films d\xE8s qu'ils sont rang\xE9s",
  admArrUnknown: "\xC0 tester",
  admArrShort_ok: "R\xE9pond",
  admArrShort_missing: "Non configur\xE9",
  admArrShort_unreachable: "Ne r\xE9pond pas",
  admNavLabelSummary: "FR : {{fr}} \xB7 EN : {{en}}",
  admNavLabelSuggestions: "Suggestions",
  admNavLabelPhone: "Une langue laiss\xE9e vide prend le nom de l'autre. Sur t\xE9l\xE9phone, l'onglet porte un seul nom pour toutes les langues : le fran\xE7ais, l'anglais \xE0 d\xE9faut.",
  admLangFr: "Fran\xE7ais",
  admLangEn: "English",
  admTabShownAs: "onglet \xAB {{label}} \xBB",
  admTabProfilesShort: "Profils",
  admProfilesDesc: "Un profil choisit, au moment de la demande, le serveur, la qualit\xE9 et le dossier o\xF9 Sonarr ou Radarr rangent le titre. Sans profil, Jellyseerr applique ses r\xE9glages par d\xE9faut.",
  admProfilesEmptyTitle: "Aucun profil",
  admProfileNew: "Nouveau profil",
  admProfileEdit: "Modifier",
  admProfileEditTitle: "Modifier le profil",
  admProfileMakeDefault: "Utiliser par d\xE9faut",
  admProfileUnnamed: "Sans nom",
  admProfileName: "Nom",
  admProfileNameHint: "Le nom que les utilisateurs choisissent au moment de demander.",
  admProfileRadarr: "Radarr \xB7 films",
  admProfileSonarr: "Sonarr \xB7 s\xE9ries",
  admProfileSonarrAnime: "Sonarr \xB7 anim\xE9s",
  admProfileServer: "Serveur",
  admProfileServerDefault: "Serveur par d\xE9faut",
  admProfileQuality: "Qualit\xE9",
  admProfileQualityDefault: "Qualit\xE9 par d\xE9faut",
  admProfileFolder: "Dossier",
  admProfileFolderDefault: "Dossier par d\xE9faut",
  admProfileNoRadarr: "Aucun serveur Radarr dans Jellyseerr",
  admProfileNoSonarr: "Aucun serveur Sonarr dans Jellyseerr",
  admProfileNoServer: "aucun serveur",
  admProfileOptionsError: "Impossible de lire les serveurs de Jellyseerr : {{error}}",
  admProfileTagsNone: "Ni Sonarr ni Radarr n'ont de tag.",
  admProfileTagAdd: "Ajouter",
  admProfileTagRemove: "Retirer le tag {{id}}",
  admTargetAll: "Tout",
  admTargetMovie: "Films",
  admTargetTv: "S\xE9ries",
  admTargetAnime: "Anim\xE9s",
  admProfileDeleteTitle: "Supprimer \xAB {{name}} \xBB ?",
  admProfileDeleteBody: "Les demandes d\xE9j\xE0 envoy\xE9es gardent leurs r\xE9glages ; les prochaines ne pourront plus choisir ce profil.",
  admReportAdopted: "Repris par un compte Jellyfin du m\xEAme nom",
  admJellyfinFromSeerr: "Jellyfin, vu par Jellyseerr",
  admJellyfinRole: "Jellyseerr y importe les comptes et y constate les arriv\xE9es",
  admJellyfinBroken: "Jellyseerr n'arrive plus \xE0 lister les comptes de Jellyfin : aucun compte ne peut \xEAtre import\xE9, et ses propres constats d'arriv\xE9e en souffrent. Dans Jellyseerr, v\xE9rifiez Param\xE8tres \u2192 Jellyfin (adresse et cl\xE9 API) puis enregistrez.",
  admErr_import_and_local_refused: "Jellyseerr refuse de cr\xE9er ce compte : l'import depuis Jellyfin \xE9choue et le compte local est refus\xE9. V\xE9rifiez Jellyseerr \u2192 Param\xE8tres \u2192 Jellyfin.",
  admErr_local_needs_email: "Jellyseerr ne peut pas cr\xE9er ce compte : l'import depuis Jellyfin \xE9choue (sa connexion \xE0 Jellyfin ne liste plus les comptes), et un compte local exige ses notifications e-mail. Dans Jellyseerr : Param\xE8tres \u2192 Jellyfin (adresse et cl\xE9 API), ou Param\xE8tres \u2192 Notifications \u2192 E-mail."
};

// src/i18n/fr/hub.ts
var hub_default = {
  navHub: "Vigie",
  hubTitle: "Vigie",
  hubSubtitle: "Tout ce qui n'est pas encore sur le serveur : cherchez-le, demandez-le, suivez son arriv\xE9e.",
  hubSearchPlaceholder: "Film, s\xE9rie, acteur, plateforme\u2026",
  searching: "Recherche\u2026",
  searchJump: "Aller \xE0 la recherche",
  scrollToTop: "Revenir en haut",
  clearSearch: "Effacer la recherche",
  close: "Fermer",
  loading: "Chargement\u2026",
  seeAll: "Tout voir",
  watch: "Regarder",
  requestMoreSeasons: "Demander d'autres saisons",
  chooseSeasons: "Choisir les saisons",
  openDetails: "Ouvrir la fiche de {{title}}",
  requestTitle: "Demander {{title}}",
  requestAddedTitle: "\xAB {{title}} \xBB est demand\xE9 \u2014 vous serez pr\xE9venu \xE0 son arriv\xE9e",
  mediaType: "Type",
  // Onglets
  tabDiscover: "D\xE9couvrir",
  tabRequests: "Mes demandes",
  tabRequestsShort: "Demandes",
  tabCalendar: "Calendrier",
  // État d'un titre, sur son affiche
  stateAvailable: "Disponible",
  statePartial: "En partie",
  stateProcessing: "En route",
  stateRequested: "Demand\xE9",
  // Accueil
  heroLabel: "\xC0 la une",
  heroEyebrow: "Tendance cette semaine",
  heroGoTo: "Afficher {{title}}",
  railPrevious: "Pr\xE9c\xE9dent",
  railNext: "Suivant",
  railTrending: "Tendances",
  railPopularMovies: "Films populaires",
  railPopularSeries: "S\xE9ries populaires",
  railPopularAnime: "Anim\xE9s populaires",
  railUpcomingMovies: "Bient\xF4t au cin\xE9ma",
  railUpcomingSeries: "S\xE9ries \xE0 venir",
  railTopMovies: "Les mieux not\xE9s",
  railTopSeries: "S\xE9ries les mieux not\xE9es",
  releaseOn: "Le {{date}}",
  stripRequests: "Vos demandes",
  stripRequestsHint_one: "{{count}} en route",
  stripRequestsHint_other: "{{count}} en route",
  stripWeekMine: "Cette semaine pour vous",
  stripWeekMineHint_one: "{{count}} sortie parmi vos demandes",
  stripWeekMineHint_other: "{{count}} sorties parmi vos demandes",
  stripWeekAll: "\xC0 venir cette semaine",
  stripWeekAllHint: "Les sorties les plus attendues \u2014 demandez-les avant qu'elles arrivent",
  openCalendar: "Ouvrir le calendrier",
  byPlatform: "Par plateforme",
  byPlatformHint: "Ce qu'on trouve sur chacune",
  browsePlatform: "Parcourir {{name}}",
  byGenre: "Par genre",
  browseEverything: "Parcourir tout le catalogue",
  browseAll: "Tout le catalogue",
  browseBy: "Parcourir",
  platform: "Plateforme",
  howTitle: "Comment \xE7a marche",
  howSearch: "Cherchez",
  howSearchText: "Un film ou une s\xE9rie qui n'est pas encore sur le serveur.",
  howRequest: "Demandez",
  howRequestText: "Un clic suffit ; pour une s\xE9rie, choisissez les saisons.",
  howWatch: "Regardez",
  howWatchText: "Vous \xEAtes pr\xE9venu d\xE8s qu'il arrive \u2014 ses sorties apparaissent au calendrier.",
  // Parcourir
  backToDiscover: "Retour \xE0 D\xE9couvrir",
  titlesCount_one: "{{n}} titre",
  titlesCount_other: "{{n}} titres",
  titlesCountCapped: "Plus de {{n}} titres",
  // Recherche
  topResult: "Meilleur r\xE9sultat",
  resultsMovies: "Films",
  resultsSeries: "S\xE9ries",
  resultsPeople: "Personnes",
  resultsFor: "R\xE9sultats pour",
  searchInstead: "Rechercher \xAB {{query}} \xBB quand m\xEAme",
  searchIndexing: "Index de recherche en pr\xE9paration : les premiers r\xE9sultats sont partiels.",
  searchRefining: "Recherche \xE9tendue en cours\u2026",
  searchMore: "Plus de r\xE9sultats",
  searchNothing: "Aucun r\xE9sultat pour \xAB {{query}} \xBB",
  searchNothingHint: "V\xE9rifiez l'orthographe, ou cherchez un acteur, un r\xE9alisateur, une plateforme.",
  seeFilmography: "Voir la filmographie",
  filmography: "Filmographie",
  dept_Acting: "Interpr\xE9tation",
  dept_Directing: "R\xE9alisation",
  dept_Writing: "Sc\xE9nario",
  dept_Production: "Production",
  dept_Sound: "Musique et son",
  dept_Camera: "Image",
  dept_Editing: "Montage",
  dept_Art: "Direction artistique",
  dept_Creator: "Cr\xE9ation",
  // Mes demandes
  reqFilterAll: "Toutes",
  reqFilterActive: "En cours",
  reqFilterPartial: "En partie",
  reqFilterAvailable: "Disponibles",
  reqFilterAttention: "\xC0 v\xE9rifier",
  serverQueue: "File du serveur",
  groupActive: "En cours",
  groupPartial: "Disponibles en partie",
  groupAvailable: "Disponibles",
  groupAttention: "\xC0 v\xE9rifier",
  groupArchived: "Archiv\xE9es",
  showArchived_one: "Afficher {{count}} demande archiv\xE9e",
  showArchived_other: "Afficher {{count}} demandes archiv\xE9es",
  requestsEmptyTitle: "Aucune demande pour l'instant",
  requestsEmptyHint: "Cherchez un film ou une s\xE9rie qui manque au serveur, et demandez-le en un clic.",
  requestsNothingFiltered: "Aucune demande ne correspond",
  loadMoreRequests: "Charger plus de demandes",
  requestedOn: "Demand\xE9 le {{date}}",
  requestedByOn: "Demand\xE9 par {{name}} le {{date}}",
  requestsScope: "Quelles demandes",
  searchAllRequestsPlaceholder: "Titre ou compte\u2026",
  requestsAllEmptyTitle: "Aucune demande sur le serveur",
  requestsAllEmptyHint: "Les demandes de tous les comptes appara\xEEtront ici, avec qui les a faites.",
  seasonsShort_one: "Saison {{seasons}}",
  seasonsShort_other: "Saisons {{seasons}}",
  moreActions: "Plus d'actions pour {{title}}",
  selectRequest: "S\xE9lectionner {{title}}",
  phraseSending: "Envoi de la demande\u2026",
  phraseAwaitingApproval: "En attente de validation",
  phraseSearching: "Valid\xE9e \xB7 recherche en cours",
  phraseNotFoundYet: "Valid\xE9e \xB7 pas encore trouv\xE9e",
  phraseArriving: "En route",
  phraseArrivingPercent: "En route \xB7 {{percent}} %",
  phraseFinishing: "Presque l\xE0 \u2014 v\xE9rification en cours",
  phrasePartial: "Disponible en partie",
  phrasePartialArriving: "En partie l\xE0 \xB7 la suite arrive",
  phraseAvailable: "Disponible",
  phraseRetrySoon: "Nouvel essai bient\xF4t ({{count}}/{{max}})",
  phraseFailed: "\xC9chec \u2014 vous pouvez r\xE9essayer",
  phraseDeleting: "Suppression en cours",
  phraseDeleteFailed: "La suppression a \xE9chou\xE9",
  phraseDeleted: "Supprim\xE9e",
  action_open: "Voir la fiche",
  action_watch: "Regarder",
  action_addSeasons: "Ajouter des saisons",
  action_retry: "Redemander",
  action_mark: "Marquer comme\u2026",
  action_retryDelete: "Relancer la suppression",
  action_retryDeleteForce: "Forcer la suppression",
  action_forget: "Retirer la demande seulement",
  action_forgetHint: "Rien n'est touch\xE9 dans Jellyfin, Sonarr ni Radarr",
  action_delete: "Supprimer la demande",
  // Calendrier
  calendarScope: "Quelles sorties",
  calendarLayout: "Affichage",
  scopeMine: "Mes demandes",
  scopeEveryone: "Tout le serveur",
  scopeAll: "Toutes les sorties",
  scopeHint_mine: "Les films et \xE9pisodes de ce que vous avez demand\xE9.",
  scopeHint_everyone: "Ce que tout le monde attend sur le serveur.",
  scopeHint_all: "Toutes les sorties de votre r\xE9gion \u2014 demandez-les avant qu'elles arrivent.",
  releasesViewList: "Liste",
  calendarEmptyMine: "Rien de pr\xE9vu pour vos demandes",
  calendarEmptyMineHint: "Les prochains \xE9pisodes de vos s\xE9ries et les sorties de vos films appara\xEEtront ici.",
  seeAllReleases: "Voir toutes les sorties",
  showPastReleases_one: "Voir {{count}} sortie r\xE9cente",
  showPastReleases_other: "Voir {{count}} sorties r\xE9centes",
  hidePastReleases: "Masquer les sorties r\xE9centes",
  loadMoreDays: "Voir les {{count}} jours suivants"
};

// src/i18n/fr/states.ts
var states_default = {
  stRequested: "Demand\xE9",
  // Le parcours d'une demande, en ruban d'étapes (les vues de l'app).
  journeyRequested: "Demand\xE9",
  journeyComing: "En route",
  journeyFiling: "Rangement",
  journeyHere: "Chez vous",
  arrivesAt: "Arrive vers {{time}}",
  arrivesOn: "Arrive {{day}} vers {{time}}",
  // Hors des pages de Vigie : une fiche de l'app.
  slotSeasons_one: "Il manque une saison",
  slotSeasons_other: "Il manque {{count}} saisons",
  slotSeasonsHint_one: "Demandez-la : elle arrivera ici.",
  slotSeasonsHint_other: "Demandez-les : elles arriveront ici.",
  stDownloadingWeb: "En t\xE9l\xE9chargement",
  stDownloadingApp: "En route",
  stDownloadingShortWeb: "T\xE9l\xE9chargement",
  stDownloadingShortApp: "En route",
  stImporting: "En cours d'importation",
  stImportingShort: "Importation",
  stStalled: "Bloqu\xE9",
  stAvailable: "Disponible",
  stPartial: "Disponible en partie",
  stPartialShort: "En partie",
  stPercent: "{{percent}} %",
  stStalledHint: "N'avance plus pour l'instant \u2014 il reprendra d\xE8s qu'une source revient",
  stStalledSome_one: "{{count}} \xE9l\xE9ment bloqu\xE9",
  stStalledSome_other: "{{count}} \xE9l\xE9ments bloqu\xE9s",
  stStateOf: "{{title}} \u2014 {{state}}",
  // Canaux de sortie, en une ligne sous l'affiche
  chTheater: "Au cin\xE9ma",
  chTheaterOn: "Au cin\xE9ma le {{date}}",
  chStreaming: "En streaming",
  chStreamingOn: "En streaming le {{date}}",
  chPhysical: "En Blu-ray",
  chPhysicalOn: "Blu-ray le {{date}}",
  chUncharted: "Potentiellement disponible",
  chAirsOn: "Diffusion le {{date}}",
  chNotAired: "Pas encore diffus\xE9",
  chReleaseOn: "Sortie le {{date}}",
  // Titres d'un parcours : ils suivent le type affiché
  type_movies: "Films",
  type_tv: "S\xE9ries",
  type_anime: "Anim\xE9s",
  titleAll_movies: "Tous les films",
  titleAll_tv: "Toutes les s\xE9ries",
  titleAll_anime: "Tous les anim\xE9s",
  titlePopular_movies: "Films populaires",
  titlePopular_tv: "S\xE9ries populaires",
  titlePopular_anime: "Anim\xE9s populaires",
  titleTop_movies: "Films les mieux not\xE9s",
  titleTop_tv: "S\xE9ries les mieux not\xE9es",
  titleTop_anime: "Anim\xE9s les mieux not\xE9s",
  titleUpcoming_movies: "Bient\xF4t au cin\xE9ma",
  titleUpcoming_tv: "S\xE9ries \xE0 venir",
  titleUpcoming_anime: "Anim\xE9s \xE0 venir",
  // Barre d'un parcours
  sortLabel: "Trier",
  sortOptPopular: "Popularit\xE9",
  sortOptRating: "Mieux not\xE9s",
  sortOptNewest: "Plus r\xE9cents",
  sortOptOldest: "Plus anciens",
  sortOptTitle: "Titre (A \u2192 Z)",
  filtersAdvanced: "Filtres avanc\xE9s",
  filtersActive_one: "Filtres avanc\xE9s \u2014 {{count}} actif",
  filtersActive_other: "Filtres avanc\xE9s \u2014 {{count}} actifs",
  removeFilter: "Retirer {{label}}",
  clearAllFilters: "Tout effacer",
  tabCatalog: "Catalogue",
  browseCatalog: "Parcourir le catalogue",
  browseCatalogHint: "Tous les titres, tri\xE9s et filtr\xE9s comme vous voulez",
  // La nuance d'une demande, sous son état
  dtSending: "Envoi de la demande\u2026",
  dtAwaitingApproval: "En attente de validation",
  dtSearching: "Recherche d'une source",
  dtNotFound: "Pas encore trouv\xE9 \u2014 il arrivera d\xE8s qu'une source existe",
  dtRetrySoon: "Nouvel essai bient\xF4t ({{count}}/{{max}})",
  dtStalled: "N'avance plus pour l'instant",
  dtRemaining: "Reste {{eta}}",
  dtPartialHere: "D\xE9j\xE0 l\xE0 en partie",
  dtArrivedOn: "Arriv\xE9 le {{date}}",
  backToTab: "Retour \xE0 {{tab}}",
  scopeMineShort: "Les miennes",
  scopeEveryoneShort: "Le serveur",
  scopeAllShort: "Toutes",
  // Demande rapide de saisons (le « + » d'une affiche de série)
  quickSeasonsHint: "Cochez les saisons \xE0 demander. Celles qui sont d\xE9j\xE0 l\xE0 ou d\xE9j\xE0 demand\xE9es sont verrouill\xE9es.",
  quickSeasonsAll: "Toutes les saisons libres ({{count}})",
  quickSeasonsDone_one: "\xAB {{title}} \xBB : {{count}} saison demand\xE9e",
  quickSeasonsDone_other: "\xAB {{title}} \xBB : {{count}} saisons demand\xE9es",
  quickRequestSeasons: "Demander des saisons de {{title}}",
  profileDefaultChoice: "Qualit\xE9 par d\xE9faut",
  filterAllTypes: "Tous",
  type_all: "Tous",
  titleAll_all: "Tout le catalogue",
  titlePopular_all: "Les plus populaires",
  titleTop_all: "Les mieux not\xE9s",
  titleUpcoming_all: "\xC0 venir",
  detailReleases: "Sorties",
  detailFacts: "Fiche",
  backToTitle: "Retour \xE0 {{title}}",
  seasonsTrackedHint: "L'\xE9tat de chaque \xE9pisode, en direct du serveur",
  // Ce qui manque à une série en partie là (cf. utils/series-gaps.ts).
  gapShortSeasons_one: "Il manque {{count}} saison",
  gapShortSeasons_other: "Il manque {{count}} saisons",
  gapShortEpisodes: "Il manque des \xE9pisodes",
  gapShortBoth_one: "Il manque {{count}} saison et des \xE9pisodes",
  gapShortBoth_other: "Il manque {{count}} saisons et des \xE9pisodes",
  gapSeasonList_one: "la saison {{list}}",
  gapSeasonList_other: "les saisons {{list}}",
  gapSeasonMany: "{{count}} saisons",
  gapOfSeasonList_one: "de la saison {{list}}",
  gapOfSeasonList_other: "des saisons {{list}}",
  gapOfSeasonMany: "de {{count}} saisons",
  gapLongSeasons: "Il manque {{what}}",
  gapLongEpisodes: "Il manque des \xE9pisodes {{of}}",
  gapLongBoth: "Il manque {{what}}, et des \xE9pisodes {{of}}",
  gapAnd: " et ",
  // L'état d'UN épisode dans la fiche (M-16, vague 4M) : ni là ni demandé, ou pas encore diffusé.
  epMissing: "Manquant",
  epNotAired: "Pas encore sorti",
  episodeRuntime: "{{count}} min"
};

// src/i18n/fr/causes.ts
var causes_default = {
  dtBlocked_sample: "Le fichier re\xE7u n'est qu'un extrait, pas le titre complet. Un administrateur doit intervenir.",
  dtBlocked_notUpgrade: "Une version de qualit\xE9 \xE9gale ou meilleure est d\xE9j\xE0 en place : le fichier re\xE7u n'est pas gard\xE9. Un administrateur doit intervenir.",
  dtBlocked_alreadyHere: "Ce fichier est d\xE9j\xE0 pr\xE9sent dans la biblioth\xE8que. Un administrateur doit intervenir.",
  dtBlocked_unrecognized: "Le serveur ne reconna\xEEt pas le fichier re\xE7u et ne peut pas le ranger seul. Un administrateur doit intervenir.",
  dtBlocked_missingEpisodes: "Le fichier re\xE7u ne contient pas tous les \xE9pisodes attendus. Un administrateur doit intervenir.",
  dtBlocked_notVideo: "Le fichier re\xE7u n'est pas une vid\xE9o lisible. Un administrateur doit intervenir.",
  dtBlocked_qualityRejected: "Le fichier re\xE7u ne correspond pas \xE0 la qualit\xE9 ou \xE0 la langue voulues. Un administrateur doit intervenir.",
  dtBlocked_diskSpace: "Le serveur manque d'espace disque pour ranger ce titre. Un administrateur doit intervenir.",
  dtBlocked_fileAccess: "Le serveur n'a pas les droits pour ranger le fichier re\xE7u. Un administrateur doit intervenir.",
  dtBlocked_busyFile: "Le fichier re\xE7u est encore en cours de pr\xE9paration. \xC7a se r\xE9glera tout seul : le serveur r\xE9essaie de lui-m\xEAme, rien \xE0 faire de votre part.",
  dtBlocked_awaitingTitle: "L'\xE9pisode vient de sortir : le serveur attend son titre officiel pour le ranger. \xC7a se r\xE9glera tout seul : le serveur r\xE9essaie de lui-m\xEAme, rien \xE0 faire de votre part.",
  dtBlocked_importRefused: "Le fichier est arriv\xE9, mais le serveur refuse de le ranger. Si rien ne bouge, un administrateur devra intervenir.",
  dtBlocked_noSource: "Pas assez de personnes partagent ce fichier pour l'instant : le transfert est \xE0 l'arr\xEAt. \xC7a se r\xE9glera tout seul : le fichier sera recherch\xE9 \xE0 nouveau automatiquement, rien \xE0 faire de votre part.",
  dtBlocked_transferFailed: "Le transfert a \xE9chou\xE9 ; le serveur cherche une autre source. \xC7a se r\xE9glera tout seul : le fichier sera recherch\xE9 \xE0 nouveau automatiquement, rien \xE0 faire de votre part.",
  dtBlocked_clientUnreachable: "Le serveur n'arrive plus \xE0 joindre son logiciel de transfert. Si rien ne bouge, un administrateur devra intervenir.",
  dtBlocked_paused: "Le transfert a \xE9t\xE9 mis en pause sur le serveur. Un administrateur doit intervenir.",
  dtBlocked_notFound: "Aucune source n'a \xE9t\xE9 trouv\xE9e pour ce titre pour l'instant. \xC7a se r\xE9glera tout seul : le fichier sera recherch\xE9 \xE0 nouveau automatiquement, rien \xE0 faire de votre part.",
  dtBlocked_unknown: "Quelque chose emp\xEAche ce titre d'arriver. Si rien ne bouge, un administrateur devra intervenir."
};

// src/i18n/fr/marks.ts
var marks_default = {
  markLibrary: "Dans la biblioth\xE8que",
  markWatched: "Vu",
  markWatchlist: "Dans Ma liste",
  markLiked: "Aim\xE9",
  markYourRating: "Votre note : {{score}} sur 5",
  markPublicRating: "Note TMDB : {{score}} sur 10",
  maskedResult: "Masqu\xE9",
  maskedResultLabel: "Masqu\xE9, montr\xE9 parce que vous l'avez cherch\xE9",
  blockedShownCount_one: "{{count}} r\xE9sultat masqu\xE9 affich\xE9, car vous l'avez cherch\xE9.",
  blockedShownCount_other: "{{count}} r\xE9sultats masqu\xE9s affich\xE9s, car vous les avez cherch\xE9s.",
  collectionSubtitle_one: "{{count}} film",
  collectionSubtitle_other: "{{count}} films",
  collectionHere: "{{here}} sur {{count}} dans la biblioth\xE8que",
  collectionCurrent: "Cette fiche"
};

// src/i18n/fr/gestures.ts
var gestures_default = {
  markWatchlistPending: "Dans ma liste d\xE8s son arriv\xE9e",
  gestureAddToWatchlist: "Ajouter \xE0 ma liste",
  gestureRemoveFromWatchlist: "Retirer de ma liste",
  gestureAddOnArrival: "Ajouter \xE0 ma liste d\xE8s son arriv\xE9e",
  gestureRemoveOnArrival: "Ne plus l'ajouter \xE0 son arriv\xE9e",
  gestureWatchlistAdded: "Ajout\xE9 \xE0 ma liste.",
  gestureOnArrivalAdded: "Il entrera dans ma liste d\xE8s son arriv\xE9e.",
  gestureWatchlistFailed: "Ma liste n'a pas pu \xEAtre modifi\xE9e.",
  gestureAddToFavorites: "Ajouter aux favoris",
  gestureRemoveFromFavorites: "Retirer des favoris",
  gestureAddFavoriteOnArrival: "Ajouter aux favoris d\xE8s son arriv\xE9e",
  gestureRemoveFavoriteOnArrival: "Ne plus l'ajouter aux favoris \xE0 son arriv\xE9e",
  gestureFavoriteAdded: "Ajout\xE9 aux favoris.",
  gestureFavoriteOnArrivalAdded: "Aim\xE9 \u2014 il entrera dans vos favoris d\xE8s son arriv\xE9e.",
  gestureFavoriteFailed: "Les favoris n'ont pas pu \xEAtre modifi\xE9s.",
  gestureRatingFailed: "La note n'a pas pu \xEAtre enregistr\xE9e.",
  gestureYourRating: "Votre note",
  gestureRateAria: "Noter {{score}} sur 10",
  gestureRemoveRatingAria: "Retirer votre note ({{score}}/10)",
  gestureRateTitle: "Noter ce titre",
  gestureRateHint: "Touchez une \xE9toile \u2014 la moiti\xE9 gauche vaut une demi-\xE9toile.",
  gestureMoreInfo: "Plus d'infos",
  // La mini-carte d'aperçu de bande-annonce (src/preview/).
  previewMute: "Couper le son",
  previewUnmute: "Activer le son",
  previewVolume: "Volume de l'aper\xE7u",
  previewLabel: "Aper\xE7u de la bande-annonce \u2014 {{title}}"
};

// src/i18n/fr.ts
var fr_default = {
  ...common_default,
  ...catalog_default,
  ...requests_default,
  ...releases_default,
  ...admin_default,
  ...admin_page_default,
  ...hub_default,
  ...states_default,
  ...causes_default,
  ...marks_default,
  ...gestures_default
};

// src/i18n/en/common.ts
var common_default2 = {
  pluginName: "Vigie \u2014 Media Requests",
  pluginDescription: "Request movies and TV series, track them arriving, and see what's coming out. Connects to your own Jellyseerr / Overseerr instance \u2014 independent project, not affiliated with Jellyseerr.",
  notAffiliated: "Vigie is an independent plugin, unaffiliated with the Jellyseerr and Overseerr projects.",
  notAffiliatedLink: "Official Jellyseerr project",
  // Navigation — "Catalog" rather than "Discover": this is where you find what
  // is NOT yet in the library, and request it.
  navDiscover: "Catalog",
  navRequests: "My Requests",
  navMyRequests: "My Requests",
  navConfig: "Vigie Configuration",
  navSeer: "Vigie",
  navNotifications: "Notifications",
  navStats: "Statistics",
  // Media types
  typeMovie: "Movie",
  typeSeries: "Series",
  typeAnime: "Anime",
  untitled: "Untitled",
  noImage: "No image",
  // Statuses
  statusQueued: "Pending",
  statusProcessing: "Processing",
  statusRequested: "Requested",
  statusSentToSeer: "Sent",
  statusApproved: "Approved",
  statusDownloading: "On its way",
  statusAvailable: "Available",
  statusPartiallyAvailableBadge: "Partially avail.",
  statusRetryPending: "Retrying",
  statusUnavailable: "Requested",
  statusFailed: "Failed",
  statusDeleting: "Deleting",
  statusDeleteFailed: "Delete Failed",
  statusDeleted: "Deleted",
  statusCancelled: "Cancelled",
  status_queued: "Pending",
  status_processing: "Processing",
  status_sent_to_seer: "Sent",
  status_approved: "Approved",
  status_downloading: "On its way",
  status_partially_available: "Partially available",
  status_available: "Available",
  status_retry_pending: "Retrying",
  status_unavailable: "Requested",
  status_failed: "Failed",
  status_deleting: "Deleting",
  status_delete_failed: "Delete Failed",
  status_deleted: "Deleted",
  // Status badges (for media cards)
  statusPending: "Pending",
  statusPartiallyAvailable: "Partial"
};

// src/i18n/en/catalog.ts
var catalog_default2 = {
  // Discover
  discoverTitle: "Discover",
  searchPlaceholder: "Search for a movie, a series...",
  searchRequestsPlaceholder: "Search my requests...",
  previousPage: "Previous",
  nextPage: "Next",
  noResults: "No results",
  noContent: "No content available",
  noContentHint: "Try changing your filters or search terms",
  connectionError: "Unable to connect to Jellyseerr",
  moreInfo: "More info",
  resetFilters: "Reset",
  resultCount_one: "{{count}} result",
  resultCount_other: "{{count}} results",
  // Tag blocking (Jellyseerr "Block content with tags")
  blockedHidden_one: "{{count}} result hidden by the content filter.",
  blockedHidden_other: "{{count}} results hidden by the content filter.",
  blockedFilterActive: "Sensitive content is hidden by the content filter.",
  blockedShown: "Sensitive content is currently shown.",
  blockedShowAnyway: "Show anyway",
  blockedHideAgain: "Hide again",
  // Filters
  filterAll: "All",
  filterQueued: "Pending",
  filterProcessing: "Processing",
  filterSent: "Sent",
  filterApproved: "Approved",
  filterDownloading: "On its way",
  filterAvailable: "Available",
  filterFailed: "Failed",
  filterDeleting: "Deleting",
  filterAllType: "All",
  filterMovies: "Movies",
  filterSeries: "Series",
  filterAnimes: "Anime",
  filterClearSection: "Clear",
  filterPlatformSearch: "Search a platform\u2026",
  filterPlatformMore_one: "+{{count}} more",
  filterPlatformMore_other: "+{{count}} more",
  filterApply: "Apply",
  filterShowResults_one: "Show {{n}} result",
  filterShowResults_other: "Show {{n}} results",
  filterTitle: "Filters",
  filterChannel: "Release channel",
  filterChannelHint: "A title shows up if it came out through at least one ticked channel.",
  filterSort: "Sort by",
  filterGenres: "Genres",
  filterPlatforms: "Platforms",
  filterYear: "Year",
  filterYearFrom: "From",
  filterYearTo: "To",
  filterRating: "Minimum rating",
  filterRatingAny: "Any",
  filterLanguage: "Original language",
  filterLanguageAll: "All languages",
  filterTvStatus: "Status",
  // Sort
  sortDate: "Date",
  sortPopularity: "Popularity",
  sortTrending: "Trending",
  sortRating: "Rating",
  sortRecent: "Recent",
  sortTitle: "Title",
  sortOrderDesc: "Descending",
  sortOrderAsc: "Ascending",
  // Genres — Movies
  genreAction: "Action",
  genreAdventure: "Adventure",
  genreAnimation: "Animation",
  genreComedy: "Comedy",
  genreCrime: "Crime",
  genreDocumentary: "Documentary",
  genreDrama: "Drama",
  genreFamily: "Family",
  genreFantasy: "Fantasy",
  genreHistory: "History",
  genreHorror: "Horror",
  genreMusic: "Music",
  genreMystery: "Mystery",
  genreRomance: "Romance",
  genreSciFi: "Sci-Fi",
  genreTvMovie: "TV Movie",
  genreThriller: "Thriller",
  genreWar: "War",
  genreWestern: "Western",
  // Genres — TV only
  genreActionAdventure: "Action & Adventure",
  genreKids: "Kids",
  genreNews: "News",
  genreReality: "Reality",
  genreSciFiFantasy: "Sci-Fi & Fantasy",
  genreSoap: "Soap",
  genreTalk: "Talk",
  genreWarPolitics: "War & Politics",
  // Languages
  langEnglish: "English",
  langFrench: "French",
  langGerman: "German",
  langSpanish: "Spanish",
  langItalian: "Italian",
  langPortuguese: "Portuguese",
  langJapanese: "Japanese",
  langKorean: "Korean",
  langChinese: "Chinese",
  langHindi: "Hindi",
  // TV statuses
  tvStatusReturning: "Returning",
  tvStatusPlanned: "Planned",
  tvStatusInProduction: "In Production",
  tvStatusEnded: "Ended",
  tvStatusCancelled: "Cancelled",
  tvStatusPilot: "Pilot",
  // Detail modal — enriched
  detailDirector: "Director",
  detailCreator: "Creator",
  detailStatus: "Status",
  detailLanguage: "Language",
  detailNetwork: "Network",
  detailBudget: "Budget",
  detailRevenue: "Revenue",
  detailStudios: "Studios",
  detailCertification: "Rating",
  synopsisTitle: "Synopsis",
  // Seasons
  seasonsTitle: "Seasons",
  selectAll: "All",
  selectNone: "None",
  seasonFallback: "Season {{number}}",
  seasonSpecials: "Specials",
  episodeCount_one: "{{count}} episode",
  episodeCount_other: "{{count}} episodes",
  requestSeasons_one: "Request {{count}} season",
  requestSeasons_other: "Request {{count}} seasons",
  seasonRequested: "Requested",
  seasonLocked: "already requested",
  seasonAvailable: "Available",
  seasonPartial: "Partial",
  allSeasonsRequested: "All seasons already requested",
  selectSeasonsPrompt: "Select seasons",
  seasonsCount_one: "{{count}} season",
  seasonsCount_other: "{{count}} seasons",
  // Detail modal
  castTitle: "Cast",
  showMore: "Show more",
  showLess: "Show less",
  watchTrailer: "Watch trailer",
  availableOn: "Available on",
  similarMedia: "Similar",
  openOnYoutube: "Open on YouTube",
  extras: "Extras",
  // Ce que le catalogue du serveur dit d'une bande-annonce, sous sa vignette.
  trailerScopeSeason: "Season {{season}}",
  trailerScopeSeries: "Series",
  trailerVersion_vf: "French dub",
  trailerVersion_vostfr: "French subtitles",
  trailerVersion_vo: "Original",
  trailerVersion_localized: "Local version",
  trailerVersion_subtitled: "Subtitled",
  trailerVersion_original: "Original version",
  trailerOrigin_allocine: "AlloCin\xE9",
  trailerOrigin_youtube: "YouTube",
  trailerOrigin_dailymotion: "Dailymotion",
  trailerUnavailable: "Embedded playback unavailable \u2014 open the video on YouTube",
  libraryGoSeries: "Go to series",
  libraryGoMovie: "Watch movie",
  libraryNotFound: "Not found in the library right now",
  maskedRequestClosed: "Hidden by the administrator: this title can't be requested.",
  viewEpisodes: "View episodes",
  // Episodes & air dates
  nextEpisodeTitle: "Next episode",
  episodesTitle: "Episodes",
  episodeFallback: "Episode {{number}}",
  noEpisodeDates: "No episode information available",
  aired: "Aired",
  dateTba: "TBA",
  airsToday: "Today",
  airsTomorrow: "Tomorrow",
  airsInDays_one: "In {{count}} day",
  airsInDays_other: "In {{count}} days",
  prodStatusReleased: "Released",
  prodStatusPost: "Post-production",
  // Hero & extra actions
  heroAvailable: "Available",
  heroRequested: "Requested",
  discoverButton: "Discover content",
  requestSeries: "Request this show",
  requestingSeries: "Sending request..."
};

// src/i18n/en/requests.ts
var requests_default2 = {
  // Request actions
  sending: "Sending...",
  request: "Request",
  viewSeasons: "View seasons",
  alreadyRequested: "Already requested",
  requestingMovie: "Sending request...",
  requestMovie: "Request this movie",
  requestAdded: "Added to queue",
  requestError: "Failed to submit request",
  requestDeleted: "Request deleted",
  requestForgotten: "\u201C{{title}}\u201D removed from your requests",
  requestForgetError: "Couldn't remove the request",
  requestDeleteError: "Failed to delete request",
  requestRetried: "Request resubmitted",
  requestRetryError: "Failed to retry request",
  requestDeleting: "Deleting...",
  deleteFailedRetry: "Retry deletion",
  retryDelete: "Retry deletion",
  forceDelete: "Force deletion",
  // Bulk actions
  bulkSelect: "Select",
  bulkCancel: "Cancel",
  bulkDelete: "Delete ({{count}})",
  bulkRetry: "Retry ({{count}})",
  bulkDeleteSuccess_one: "{{count}} request being deleted",
  bulkDeleteSuccess_other: "{{count}} requests being deleted",
  bulkRetrySuccess_one: "{{count}} request resubmitted",
  bulkRetrySuccess_other: "{{count}} requests resubmitted",
  bulkError: "Error during operation",
  // Requests page
  myRequestsTitle: "My Requests",
  noRequestsAll: "You have no requests yet",
  noRequestsFiltered: "No requests with this status",
  noRequestsHint: "Discover content and request your favorite movies and series",
  addSeasons: "Seasons",
  seasonsLabel: "S{{seasons}}",
  retry: "Retry",
  delete: "Delete",
  confirm: "Yes",
  cancel: "Cancel",
  confirmDelete: "Delete?",
  confirmRetry: "Retry?",
  notAvailable: "N/A",
  retryCountLabel: "Attempt {{count}}/{{max}}",
  today: "Today",
  yesterday: "Yesterday",
  daysAgo_one: "{{count}} day ago",
  daysAgo_other: "{{count}} days ago",
  // Queue
  queueProcessing: "Processing: {{title}}",
  queuePending_one: "{{count}} request pending",
  queuePending_other: "{{count}} requests pending",
  queueWaiting_one: "{{count}} request waiting",
  queueWaiting_other: "{{count}} requests waiting",
  // Notifications
  notificationsTitle: "Notifications",
  markAllRead: "Mark all as read",
  noNotifications: "No notifications",
  // Season action modal
  seasonActionDeleteTitle: "Delete which seasons?",
  seasonActionRetryTitle: "Re-request which seasons?",
  seasonActionAll: "Entire series",
  seasonActionSelected: "Selected seasons",
  seasonActionConfirm: "Confirm",
  seasonActionDeleteWarn: "Files will be deleted (for all users). The series/movie stays in Sonarr/Radarr.",
  seasonActionRetryWarn: "Sonarr/Radarr data will be deleted",
  // Permissions / quotas (business errors returned by the backend)
  errUserBlocked: "You are not allowed to make requests",
  errRequestGone: "This request no longer exists in Jellyseerr: it was deleted there.",
  errMoviesDenied: "You are not allowed to request movies",
  errMaskedDenied: "This title is hidden: it can't be requested",
  errRestrictedTitle: "This title isn't available for this profile",
  restrictedTitle: "Not available for this profile",
  restrictedTitleHint: "This profile's parental controls don't allow viewing or requesting this title.",
  errTvDenied: "You are not allowed to request TV series",
  errAnimeDenied: "You are not allowed to request anime",
  errQuotaReached: "You have reached your limit of {{limit}} request(s) per day",
  errJellyseerrUserSync: "Unable to sync your Jellyseerr account \u2014 the request will be retried",
  statusRetryPendingBadge: "Failed \u2014 retry {{count}}/{{max}} in progress",
  requestRetryNotice: "One of your requests failed and will be retried automatically",
  // Admin — users management
  adminUsersAllowMovies: "Movies",
  adminUsersAllowTv: "TV series",
  adminUsersAllowAnime: "Anime",
  adminUsersSaved: "Changes saved",
  // Stats
  statsTitle: "Statistics",
  statsTotalRequests: "Total requests",
  statsAvailable: "Available",
  statsPending: "Pending",
  statsFailed: "Failed",
  statsByStatus: "By status",
  statsByType: "By type",
  statsSuccessRate: "Success rate",
  statsSuccessRateDesc: "of requests completed",
  statsTopRequested: "Most requested",
  statsTopUsers: "Top requesters"
};

// src/i18n/en/releases.ts
var releases_default2 = {
  // Availability — WHERE a title came out, and what a request can hope for.
  // Never use "Available" here: on My Requests it already means the title is
  // downloaded and sitting in the library. Name the channel (theaters, online,
  // Blu-ray), never a state of ownership.
  availStillInTheaters: "Still in theaters",
  availInTheaters: "In theaters",
  availInTheatersLong: "Still in theaters since {{date}}",
  availTheatricalSoon: "In theaters {{date}}",
  availTheatricalSoonLong: "Theatrical release on {{date}}",
  availDigitalOut: "Streaming",
  availDigitalOutLong: "Released for streaming on {{date}}",
  availOnlineOn: "Streaming {{date}}",
  availOnlineOnLong: "Streaming release on {{date}}",
  // On a subscription platform right now, with no known release date: often
  // all we know about a running series or anime.
  availStreamingNow: "Streaming",
  availStreamingNowLong: "Watchable on a subscription platform",
  // No known release anywhere. Say so rather than leave a silent card, which
  // reads as an oversight rather than as missing information.
  availUncharted: "Possibly obtainable",
  availUnchartedLong: "No known theatrical or streaming release \u2014 a request may still succeed",
  availPhysicalOut: "On Blu-ray",
  availPhysicalOutLong: "Released on DVD / Blu-ray on {{date}}",
  availPhysicalSoon: "Blu-ray {{date}}",
  availPhysicalSoonLong: "DVD / Blu-ray release on {{date}}",
  availReleaseOn: "Out {{date}}",
  availReleaseOnLong: "Not released yet \u2014 due {{date}}",
  availAirsOn: "Airs {{date}}",
  availAirsOnLong: "First airs on {{date}}",
  availNotAiredYet: "Has not started airing",
  // Odds of success, never a number and never a promise.
  availOutlookLikely: "A release exists: this request has a good chance of completing.",
  availOutlookUnlikely: "Theaters only for now: a release is unlikely to be circulating yet.",
  availOutlookNotYet: "Nothing is out yet: the request will stay pending until then.",
  availRequestAnyway: "Request anyway",
  availRequestAnywayHint: "Nothing can arrive before release. The request will stay pending until then.",
  // Real download progress
  progressRemaining: "\u2248 {{eta}} left",
  progressPaused: "Paused",
  // The file is complete but not yet filed into the library.
  // Short in the chip, which shares its line with a truncated title.
  statusValidating: "Validating",
  progressValidating: "Complete \u2014 importing into the library",
  // Server download queue (administrators)
  downloadsTab: "Server queue",
  downloadsSubtitle: "The Sonarr and Radarr queue: everything the server is fetching, everyone's requests included.",
  downloadsEmpty: "Nothing coming down right now",
  downloadsUnreachable: "{{service}} is not responding \u2014 this list may be incomplete",
  progressSearching: "Looking for a source",
  progressEpisodes_one: "{{count}} episode in progress",
  progressEpisodes_other: "{{count}} episodes in progress",
  // Per-season breakdown of a series request
  // Real air time of an episode, when Sonarr tracks the series
  episodeAirTime: "{{date}} \xB7 {{time}}",
  progressSeason: "Season {{season}}",
  progressSeasonWaiting: "Waiting",
  progressNoSeason: "Outside a season",
  // Calendar page. Labels state what each view SHOWS: "Releases" everywhere
  // (page, tab…) hinted at nothing and told the tabs apart even less.
  navReleases: "Calendar",
  releasesTitle: "Calendar",
  releasesSubtitle: "Release dates for your requests and across all platforms",
  releasesTabPersonal: "My requests",
  releasesOnlyRequested: "Requested only",
  // Every calendar for the period, unrequested content included.
  releasesTabAll: "All releases",
  releasesScopeUpcoming: "All my requests",
  releasesScopeAll: "All requests",
  // States plainly what the shared view shows: what other people requested.
  releasesEveryoneHint: "Requests from every user on this server.",
  releasesEmptyEveryone: "No upcoming releases among the server's requests",
  releasesViewWeek: "Week",
  releasesViewMonth: "Month",
  releasesEmptyPersonal: "No upcoming releases among your requests",
  releasesEmptyPersonalHint: "Titles already in your library are not listed here.",
  releasesEmptyGlobal: "No releases announced for this period",
  releasesPartial: "Loading dates\u2026",
  // First build of the shared calendar: say what is happening, not just "wait".
  releasesBuilding: "Building the calendar \u2014 releases fill in as they load.",
  // Calendar filters — several platforms at once
  releasesFiltersTitle: "Release filters",
  filterType: "Type",
  releasesFilterPlatformsHint: "A release shows up if at least one ticked platform carries it.",
  releasesEmptyFiltered: "No releases on the selected platforms",
  releasesEmptyFilteredHint: "A title that is not out yet is carried by no platform, so it does not show here.",
  releasesShowResults_one: "Show {{count}} release",
  releasesShowResults_other: "Show {{count}} releases",
  releasesFilterAll: "All",
  releasesFilterMovies: "Movies",
  releasesFilterTv: "TV",
  releasesToday: "Today",
  releasesTomorrow: "Tomorrow",
  releasesDayEmpty: "Nothing comes out that day.",
  releasesPickDay: "Tap a day to see what comes out.",
  releasesThisMonth: "This month",
  releasesKindDigital: "Streaming",
  releasesKindTheatrical: "In theaters",
  releasesKindPhysical: "Blu-ray / DVD",
  releasesKindEpisode: "Episode",
  releasesKindPremiere: "Release",
  releasesRequested: "Requested",
  // Streaming platforms — "where can I already watch it"
  streamingOn: "Streaming on {{platforms}}",
  streamingLabel: "Watch on",
  streamingNone: "On no subscription platform",
  releasesCount_one: "{{count}} release",
  releasesCount_other: "{{count}} releases",
  releasesMonthPrev: "Previous month",
  releasesMonthNext: "Next month",
  releasesWeekPrev: "Previous week",
  releasesWeekNext: "Next week",
  releasesThisWeek: "This week",
  releasesWindow30: "30 days",
  releasesWindow90: "3 months",
  releasesWindow180: "6 months"
};

// src/i18n/en/admin.ts
var admin_default2 = {
  // Profiles
  profileLabel: "Quality profile",
  profileDefault: "Default",
  profilesTitle: "Quality Profiles",
  profileAdd: "Add profile",
  profilesEmpty: "No profiles configured \u2014 Jellyseerr defaults will be used",
  profileNamePlaceholder: "Profile name (e.g. Full HD, 4K HDR...)",
  profileTarget: "Target media type",
  profileTags: "Custom tags",
  profileTagsHint: "If tags are selected, they will replace the default tags on the request",
  profileTagManual: "Tag ID...",
  // Config
  statusConnected: "Connected",
  statusError: "Error",
  statusTesting: "Testing...",
  statusNotConfigured: "Not configured",
  urlLabel: "Your Jellyseerr / Overseerr URL",
  urlPlaceholder: "https://seerr.example.com",
  testButton: "Test",
  apiKeyLabel: "API Key",
  apiKeyPlaceholder: "Jellyseerr / Overseerr API key",
  toggleEnabled: "Enable Vigie",
  toggleEnabledDesc: "Shows the tab in Tentacle and lets people make requests",
  toggleAutoApprove: "Approve automatically",
  toggleAutoApproveDesc: "A request from an account without approval rights in Jellyseerr is approved as soon as it is sent",
  toggleMaskedRequests: "Allow requesting hidden content",
  toggleMaskedRequestsDesc: "A title Jellyseerr hides (blocklist, blocked keywords) can be requested: Vigie removes it from the blocklist right before sending the request",
  toggleWholeSeries: "A deleted series goes entirely",
  toggleWholeSeriesDesc: "When a series is deleted from Jellyfin, its whole request goes, even for seasons and episodes still on their way: Sonarr stops monitoring it, its next releases don't come. Off, what is still on its way keeps coming",
  admSpecialSeasons: "Special episodes",
  admSpecialSeasonsDesc: "Season 0 can be requested when Jellyseerr allows it (Settings \u203A General \u203A allow special episodes requests)",
  admSpecialSeasonsOn: "Allowed",
  admSpecialSeasonsOff: "Not allowed",
  saving: "Saving...",
  save: "Save",
  configSaveError: "Error saving configuration",
  // Reassign request ownership
  adminReassignButton: "Sync local requests",
  adminReassignHint: "Walks through every local request, checks the owner on Jellyseerr and fixes it if wrong. Creates a placeholder Jellyseerr user if the Jellyfin account was removed \u2014 their history will be linked back when they recreate the account with the same username.",
  adminReassignDone: "{{reassigned}} reassigned, {{recreated}} recreated, {{orphansCreated}} placeholder(s), {{alreadyOk}} already OK, {{failed}} failed",
  // Manually mark Jellyseerr media status
  markAs: "Mark as",
  markAsAvailable: "Available",
  markAsPartial: "Partially available",
  markAsUnknown: "Requested",
  markAsProcessing: "Processing",
  markedSuccess: "Jellyseerr status updated",
  markedError: "Failed to update status",
  // Destructive options on delete/retry
  deleteAlsoFiles: "Also delete content (Sonarr/Radarr)",
  deleteAlsoFilesHint: "Unchecked: monitoring is turned off (Sonarr/Radarr stop fetching it), content already there is kept. Checked: files are deleted too. The series/movie is never removed from Sonarr/Radarr.",
  forceRedownload: "Force a fresh fetch",
  forceRedownloadHint: "Unchecked: simply re-trigger the request in Jellyseerr. Checked: delete existing media and re-request."
};

// src/i18n/en/admin-page.ts
var admin_page_default2 = {
  admSubtitle: "Film and series requests, connected to your Jellyseerr",
  admTabSettings: "Settings",
  admTabUsers: "Users",
  admTabProfiles: "Quality profiles",
  admTabsLabel: "Administration sections",
  admVersion: "Jellyseerr {{version}}",
  admLoadError: "Could not load the configuration",
  admRetry: "Try again",
  // Connection
  admConnectionTitle: "Jellyseerr connection",
  admConnectionDesc: "Your Jellyseerr or Overseerr address and its API key (Settings \u2192 General in Jellyseerr).",
  admShowKey: "Show key",
  admHideKey: "Hide key",
  admTestOk: "Connected to Jellyseerr {{version}}",
  admTestOkNoVersion: "Connected to Jellyseerr",
  admTestBadUrl: "Invalid address: it starts with http:// or https://",
  admTestUnreachable: "Jellyseerr does not answer at this address",
  admTestInvalidKey: "Jellyseerr answers, but rejects this API key",
  admTestUntested: "Address or key changed: test before saving",
  admArrOk: "{{name}} answers",
  admArrMissing: "{{name}} is not set up in Jellyseerr",
  admArrUnreachable: "{{name}} does not answer",
  admArrHint: "Arrivals are announced as soon as Sonarr or Radarr file them away. Without them, Vigie waits for Jellyseerr.",
  // In Tentacle
  admDisplayTitle: "In Tentacle",
  admNavLabel: "Tab name",
  admNavLabelHint: "Shown in Tentacle's bar on the web, desktop and phone. An open app picks it up on its next refresh.",
  admNavLabelPreview: "Preview",
  admNavLabelReset: 'Back to "Vigie"',
  admNavLabelCount: "{{count}}/{{max}}",
  // Requests
  admRequestsTitle: "Requests",
  admDefaultLimit: "Default daily limit",
  admDefaultLimitHint: "For accounts without their own limit. 0: no limit.",
  admDecrease: "Decrease",
  admIncrease: "Increase",
  // Sync
  admSyncTitle: "Account sync",
  admSyncDesc: "Vigie keeps Jellyfin, Jellyseerr and its own permissions in step: new accounts, renames, accounts removed on either side.",
  admSyncLastAuto: "Last sync {{when}}, automatic",
  admSyncLastManual: "Last sync {{when}}, on request",
  admSyncNever: "No sync yet since the server started",
  admSyncEvery: "Automatic every {{minutes}} min",
  admSyncRunning: "Syncing\u2026",
  admSyncNow: "Sync now",
  admSyncPending_one: "{{count}} fix waiting",
  admSyncPending_other: "{{count}} fixes waiting",
  admSyncUpToDate: "Everything is up to date",
  admSyncDone_one: "Sync done: {{count}} fix",
  admSyncDone_other: "Sync done: {{count}} fixes",
  admSyncDoneNothing: "Sync done: everything was up to date",
  admSyncDoneFailures_one: "Sync done, {{count}} failure: see the details",
  admSyncDoneFailures_other: "Sync done, {{count}} failures: see the details",
  admSyncFailed: "The sync failed",
  admStatAccounts: "Jellyfin accounts",
  admStatLinked: "Linked to Jellyseerr",
  admStatMissing: "No Jellyseerr account",
  admStatAttention: "To review",
  admJellyfinError: "Jellyfin unreachable: {{error}}. The list shows the accounts Vigie knows, and nothing is removed.",
  admSeerrError: "Jellyseerr unreachable: {{error}}",
  admImportMissing_one: "Create the missing Jellyseerr account",
  admImportMissing_other: "Create the {{count}} missing Jellyseerr accounts",
  admImportConfirmTitle: "Create the accounts in Jellyseerr?",
  admImportConfirmBody: "Each account will be imported from Jellyfin. Otherwise, it is created on its first request.",
  admImportDone_one: "{{count}} account created in Jellyseerr",
  admImportDone_other: "{{count}} accounts created in Jellyseerr",
  // Report
  admReportTitle: "Last sync details",
  admReportCreated: "New accounts",
  admReportRenamed: "Renamed",
  admReportLinked: "Linked to their Jellyseerr account",
  admReportUnlinked: "Links removed: Jellyseerr account deleted",
  admReportRemoved: "Forgotten: removed from Jellyfin",
  admReportImported: "Created in Jellyseerr",
  admReportFailures: "Failures",
  admReportNothing: "Nothing to fix.",
  admReportDuration: "{{seconds}} s",
  admAdvanced: "Advanced tool",
  // To review
  admAttentionTitle: "To review",
  admGoneTitle: "Removed from Jellyfin, with requests in progress",
  admGoneDesc: "Their requests are still followed. Forgetting an account removes its permissions from Vigie; its history stays.",
  admGoneRequests_one: "{{count}} request in progress",
  admGoneRequests_other: "{{count}} requests in progress",
  admForget: "Forget",
  admForgetConfirmTitle: "Forget {{name}}?",
  admForgetConfirmBody: "Their permissions in Vigie go away. Their requests and history stay.",
  admForgotten: "{{name}} forgotten",
  admOrphansTitle: "Jellyseerr accounts without a Jellyfin account",
  admOrphansDesc: "Their Jellyfin account no longer exists and no account with the same name can take them back \u2014 or Vigie created them to keep the history of a removed account.",
  admOrphanPlaceholder: "Created by Vigie",
  admOrphanRequests_one: "{{count}} request in Jellyseerr",
  admOrphanRequests_other: "{{count}} requests in Jellyseerr",
  admDeleteSeerr: "Delete from Jellyseerr",
  admDeleteSeerrConfirmTitle: "Delete {{name}} from Jellyseerr?",
  admDeleteSeerrConfirmBody: "Jellyseerr deletes their requests too. Movies and shows already on the server stay.",
  admDeletedSeerr: "{{name}} deleted from Jellyseerr",
  admActionFailed: "Could not do that: {{error}}",
  // Account list
  admUsersSearch: "Search an account",
  admFilterAll: "All",
  admFilterLinked: "Linked",
  admFilterUnlinked: "No Jellyseerr account",
  admFilterUnlinkedShort: "Unlinked",
  admFilterBlocked: "Blocked",
  admUsersNone: "No account matches",
  admUsersEmpty: "No accounts yet",
  admChipAdmin: "Admin",
  admChipDisabled: "Disabled in Jellyfin",
  admChipBlocked: "Blocked",
  admLinkLinked: "Jellyseerr: {{name}}",
  admLinkUnlinked: "No Jellyseerr account yet",
  admLinkStale: "Jellyseerr account deleted",
  admRequestsTodayLimit: "{{count}}/{{limit}} today",
  admRequestsToday: "{{count}} today",
  admRequestsTotal_one: "{{count}} request in total",
  admRequestsTotal_other: "{{count}} requests in total",
  admLastSeen: "Seen {{when}}",
  admEdit: "Edit {{name}}",
  // Account sheet
  admAccessTitle: "Access",
  admBlockedToggle: "Block their requests",
  admBlockedDesc: "They can no longer request anything; their requests in progress go on.",
  admAllowTitle: "What they can request",
  admLimitTitle: "Daily limit",
  admLimitDefault: "Default ({{value}})",
  admLimitDefaultNone: "Default (none)",
  admLimitUnlimited: "Unlimited",
  admLimitCustom: "Custom",
  admLimitValue: "Requests per day",
  admSeerrTitle: "Jellyseerr account",
  admSeerrLinkedDesc: 'Their requests go out under the "{{name}}" account (no. {{id}}).',
  admSeerrUnlinkedDesc: "No account yet: it will be created on their first request.",
  admSeerrStaleDesc: "The linked account was deleted in Jellyseerr: a new one will be created on their next request.",
  admLinkNow: "Create or link now",
  admLinkDone: "Jellyseerr account linked",
  admStatsToday: "Today",
  admStatsActive: "In progress",
  admStatsTotal: "In total",
  // Réglages en liste, fenêtres, profils
  admSaved: "Saved",
  admGroupConnection: "Connection",
  admConnectionNotSet: "Not set up yet",
  admSonarrRole: "Announces series as soon as they are filed",
  admRadarrRole: "Announces movies as soon as they are filed",
  admArrUnknown: "Not tested",
  admArrShort_ok: "Answers",
  admArrShort_missing: "Not set up",
  admArrShort_unreachable: "No answer",
  admNavLabelSummary: "FR: {{fr}} \xB7 EN: {{en}}",
  admNavLabelSuggestions: "Suggestions",
  admNavLabelPhone: "A language left empty takes the other one's name. On phones, the tab has a single name for every language: the French one, or the English one if it is missing.",
  admLangFr: "Fran\xE7ais",
  admLangEn: "English",
  admTabShownAs: 'tab "{{label}}"',
  admTabProfilesShort: "Profiles",
  admProfilesDesc: "A profile picks, when a request is made, the server, quality and folder where Sonarr or Radarr file the title. Without a profile, Jellyseerr applies its default settings.",
  admProfilesEmptyTitle: "No profile",
  admProfileNew: "New profile",
  admProfileEdit: "Edit",
  admProfileEditTitle: "Edit profile",
  admProfileMakeDefault: "Make default",
  admProfileUnnamed: "Untitled",
  admProfileName: "Name",
  admProfileNameHint: "The name people pick when they make a request.",
  admProfileRadarr: "Radarr \xB7 movies",
  admProfileSonarr: "Sonarr \xB7 series",
  admProfileSonarrAnime: "Sonarr \xB7 anime",
  admProfileServer: "Server",
  admProfileServerDefault: "Default server",
  admProfileQuality: "Quality",
  admProfileQualityDefault: "Default quality",
  admProfileFolder: "Folder",
  admProfileFolderDefault: "Default folder",
  admProfileNoRadarr: "No Radarr server in Jellyseerr",
  admProfileNoSonarr: "No Sonarr server in Jellyseerr",
  admProfileNoServer: "no server",
  admProfileOptionsError: "Could not read Jellyseerr's servers: {{error}}",
  admProfileTagsNone: "Neither Sonarr nor Radarr has tags.",
  admProfileTagAdd: "Add",
  admProfileTagRemove: "Remove tag {{id}}",
  admTargetAll: "All",
  admTargetMovie: "Movies",
  admTargetTv: "Series",
  admTargetAnime: "Anime",
  admProfileDeleteTitle: 'Delete "{{name}}"?',
  admProfileDeleteBody: "Requests already sent keep their settings; new ones can no longer pick this profile.",
  admReportAdopted: "Taken back by a Jellyfin account with the same name",
  admJellyfinFromSeerr: "Jellyfin, as Jellyseerr sees it",
  admJellyfinRole: "Jellyseerr imports accounts from it and notices arrivals there",
  admJellyfinBroken: "Jellyseerr can no longer list Jellyfin's accounts: no account can be imported, and its own arrival checks suffer too. In Jellyseerr, check Settings \u2192 Jellyfin (address and API key), then save.",
  admErr_import_and_local_refused: "Jellyseerr refuses to create this account: the import from Jellyfin fails and the local account is refused. Check Jellyseerr \u2192 Settings \u2192 Jellyfin.",
  admErr_local_needs_email: "Jellyseerr cannot create this account: the import from Jellyfin fails (its Jellyfin connection no longer lists accounts), and a local account requires its email notifications. In Jellyseerr: Settings \u2192 Jellyfin (address and API key), or Settings \u2192 Notifications \u2192 Email."
};

// src/i18n/en/hub.ts
var hub_default2 = {
  navHub: "Vigie",
  hubTitle: "Vigie",
  hubSubtitle: "Everything that isn't on the server yet: find it, request it, follow it until it arrives.",
  hubSearchPlaceholder: "Movie, series, actor, platform\u2026",
  searching: "Searching\u2026",
  searchJump: "Go to search",
  scrollToTop: "Back to top",
  clearSearch: "Clear search",
  close: "Close",
  loading: "Loading\u2026",
  seeAll: "See all",
  watch: "Watch",
  requestMoreSeasons: "Request more seasons",
  chooseSeasons: "Choose seasons",
  openDetails: "Open {{title}}",
  requestTitle: "Request {{title}}",
  requestAddedTitle: "\u201C{{title}}\u201D requested \u2014 you'll be notified when it arrives",
  mediaType: "Type",
  tabDiscover: "Discover",
  tabRequests: "My requests",
  tabRequestsShort: "Requests",
  tabCalendar: "Calendar",
  stateAvailable: "Available",
  statePartial: "Partial",
  stateProcessing: "On its way",
  stateRequested: "Requested",
  heroLabel: "Featured",
  heroEyebrow: "Trending this week",
  heroGoTo: "Show {{title}}",
  railPrevious: "Previous",
  railNext: "Next",
  railTrending: "Trending",
  railPopularMovies: "Popular movies",
  railPopularSeries: "Popular series",
  railPopularAnime: "Popular anime",
  railUpcomingMovies: "Coming to theaters",
  railUpcomingSeries: "Upcoming series",
  railTopMovies: "Top rated",
  railTopSeries: "Top rated series",
  releaseOn: "{{date}}",
  stripRequests: "Your requests",
  stripRequestsHint_one: "{{count}} on its way",
  stripRequestsHint_other: "{{count}} on their way",
  stripWeekMine: "This week for you",
  stripWeekMineHint_one: "{{count}} release among your requests",
  stripWeekMineHint_other: "{{count}} releases among your requests",
  stripWeekAll: "Coming this week",
  stripWeekAllHint: "The most awaited releases \u2014 request them before they land",
  openCalendar: "Open the calendar",
  byPlatform: "By platform",
  byPlatformHint: "What each one has",
  browsePlatform: "Browse {{name}}",
  byGenre: "By genre",
  browseEverything: "Browse the whole catalog",
  browseAll: "Whole catalog",
  browseBy: "Browse",
  platform: "Platform",
  howTitle: "How it works",
  howSearch: "Search",
  howSearchText: "A movie or a series that isn't on the server yet.",
  howRequest: "Request",
  howRequestText: "One click; for a series, pick the seasons.",
  howWatch: "Watch",
  howWatchText: "You're notified as soon as it arrives \u2014 its releases show up in the calendar.",
  backToDiscover: "Back to Discover",
  titlesCount_one: "{{n}} title",
  titlesCount_other: "{{n}} titles",
  titlesCountCapped: "Over {{n}} titles",
  topResult: "Top result",
  resultsMovies: "Movies",
  resultsSeries: "Series",
  resultsPeople: "People",
  resultsFor: "Results for",
  searchInstead: "Search for \u201C{{query}}\u201D instead",
  searchIndexing: "Search index warming up: first results are partial.",
  searchRefining: "Extended search in progress\u2026",
  searchMore: "More results",
  searchNothing: "No results for \u201C{{query}}\u201D",
  searchNothingHint: "Check the spelling, or search for an actor, a director, a platform.",
  seeFilmography: "See filmography",
  filmography: "Filmography",
  dept_Acting: "Acting",
  dept_Directing: "Directing",
  dept_Writing: "Writing",
  dept_Production: "Production",
  dept_Sound: "Music & sound",
  dept_Camera: "Camera",
  dept_Editing: "Editing",
  dept_Art: "Art direction",
  dept_Creator: "Creator",
  reqFilterAll: "All",
  reqFilterActive: "In progress",
  reqFilterPartial: "Partial",
  reqFilterAvailable: "Available",
  reqFilterAttention: "Needs attention",
  serverQueue: "Server queue",
  groupActive: "In progress",
  groupPartial: "Partially available",
  groupAvailable: "Available",
  groupAttention: "Needs attention",
  groupArchived: "Archived",
  showArchived_one: "Show {{count}} archived request",
  showArchived_other: "Show {{count}} archived requests",
  requestsEmptyTitle: "No requests yet",
  requestsEmptyHint: "Search for a movie or series the server doesn't have, and request it in one click.",
  requestsNothingFiltered: "No request matches",
  loadMoreRequests: "Load more requests",
  requestedOn: "Requested on {{date}}",
  requestedByOn: "Requested by {{name}} on {{date}}",
  requestsScope: "Which requests",
  searchAllRequestsPlaceholder: "Title or account\u2026",
  requestsAllEmptyTitle: "No requests on the server",
  requestsAllEmptyHint: "Every account's requests will show up here, with who made them.",
  seasonsShort_one: "Season {{seasons}}",
  seasonsShort_other: "Seasons {{seasons}}",
  moreActions: "More actions for {{title}}",
  selectRequest: "Select {{title}}",
  phraseSending: "Sending the request\u2026",
  phraseAwaitingApproval: "Awaiting approval",
  phraseSearching: "Approved \xB7 searching",
  phraseNotFoundYet: "Approved \xB7 not found yet",
  phraseArriving: "On its way",
  phraseArrivingPercent: "On its way \xB7 {{percent}}%",
  phraseFinishing: "Almost there \u2014 checking",
  phrasePartial: "Partially available",
  phrasePartialArriving: "Partly here \xB7 more coming",
  phraseAvailable: "Available",
  phraseRetrySoon: "Retrying soon ({{count}}/{{max}})",
  phraseFailed: "Failed \u2014 you can retry",
  phraseDeleting: "Being removed",
  phraseDeleteFailed: "Removal failed",
  phraseDeleted: "Removed",
  action_open: "Open details",
  action_watch: "Watch",
  action_addSeasons: "Add seasons",
  action_retry: "Request again",
  action_mark: "Mark as\u2026",
  action_retryDelete: "Retry removal",
  action_retryDeleteForce: "Force removal",
  action_forget: "Remove the request only",
  action_forgetHint: "Nothing is touched in Jellyfin, Sonarr or Radarr",
  action_delete: "Delete request",
  calendarScope: "Which releases",
  calendarLayout: "Display",
  scopeMine: "My requests",
  scopeEveryone: "Whole server",
  scopeAll: "All releases",
  scopeHint_mine: "Movies and episodes of what you requested.",
  scopeHint_everyone: "What everyone on the server is waiting for.",
  scopeHint_all: "Every release in your region \u2014 request them before they land.",
  releasesViewList: "List",
  calendarEmptyMine: "Nothing scheduled for your requests",
  calendarEmptyMineHint: "Upcoming episodes of your series and your movies' releases will show up here.",
  seeAllReleases: "See all releases",
  showPastReleases_one: "Show {{count}} recent release",
  showPastReleases_other: "Show {{count}} recent releases",
  hidePastReleases: "Hide recent releases",
  loadMoreDays: "Show the next {{count}} days"
};

// src/i18n/en/states.ts
var states_default2 = {
  stRequested: "Requested",
  // A request's journey, as a ribbon of steps (the app's views).
  journeyRequested: "Requested",
  journeyComing: "On its way",
  journeyFiling: "Being filed",
  journeyHere: "Here",
  arrivesAt: "Arrives around {{time}}",
  arrivesOn: "Arrives {{day}} around {{time}}",
  // Outside Vigie's own pages: a title page of the app.
  slotSeasons_one: "One season is missing",
  slotSeasons_other: "{{count}} seasons are missing",
  slotSeasonsHint_one: "Request it: it will show up here.",
  slotSeasonsHint_other: "Request them: they will show up here.",
  stDownloadingWeb: "Downloading",
  stDownloadingApp: "On its way",
  stDownloadingShortWeb: "Downloading",
  stDownloadingShortApp: "On its way",
  stImporting: "Importing",
  stImportingShort: "Importing",
  stStalled: "Stuck",
  stAvailable: "Available",
  stPartial: "Partially available",
  stPartialShort: "Partial",
  stPercent: "{{percent}}%",
  stStalledHint: "Not moving for now \u2014 it resumes as soon as a source is back",
  stStalledSome_one: "{{count}} item stuck",
  stStalledSome_other: "{{count}} items stuck",
  stStateOf: "{{title}} \u2014 {{state}}",
  chTheater: "In theaters",
  chTheaterOn: "In theaters {{date}}",
  chStreaming: "Streaming",
  chStreamingOn: "Streaming {{date}}",
  chPhysical: "On Blu-ray",
  chPhysicalOn: "Blu-ray {{date}}",
  chUncharted: "Possibly available",
  chAirsOn: "Airs {{date}}",
  chNotAired: "Not aired yet",
  chReleaseOn: "Out {{date}}",
  type_movies: "Movies",
  type_tv: "Series",
  type_anime: "Anime",
  titleAll_movies: "All movies",
  titleAll_tv: "All series",
  titleAll_anime: "All anime",
  titlePopular_movies: "Popular movies",
  titlePopular_tv: "Popular series",
  titlePopular_anime: "Popular anime",
  titleTop_movies: "Top rated movies",
  titleTop_tv: "Top rated series",
  titleTop_anime: "Top rated anime",
  titleUpcoming_movies: "Coming to theaters",
  titleUpcoming_tv: "Upcoming series",
  titleUpcoming_anime: "Upcoming anime",
  sortLabel: "Sort",
  sortOptPopular: "Popularity",
  sortOptRating: "Top rated",
  sortOptNewest: "Newest",
  sortOptOldest: "Oldest",
  sortOptTitle: "Title (A \u2192 Z)",
  filtersAdvanced: "Advanced filters",
  filtersActive_one: "Advanced filters \u2014 {{count}} active",
  filtersActive_other: "Advanced filters \u2014 {{count}} active",
  removeFilter: "Remove {{label}}",
  clearAllFilters: "Clear all",
  tabCatalog: "Catalog",
  browseCatalog: "Browse the catalog",
  browseCatalogHint: "Every title, sorted and filtered your way",
  dtSending: "Sending the request\u2026",
  dtAwaitingApproval: "Awaiting approval",
  dtSearching: "Looking for a source",
  dtNotFound: "Not found yet \u2014 it arrives as soon as a source exists",
  dtRetrySoon: "Retrying soon ({{count}}/{{max}})",
  dtStalled: "Not moving for now",
  dtRemaining: "{{eta}} left",
  dtPartialHere: "Partly here already",
  dtArrivedOn: "Arrived {{date}}",
  backToTab: "Back to {{tab}}",
  scopeMineShort: "Mine",
  scopeEveryoneShort: "Server",
  scopeAllShort: "All",
  quickSeasonsHint: "Tick the seasons to request. Those already here or requested are locked.",
  quickSeasonsAll: "Every free season ({{count}})",
  quickSeasonsDone_one: "\u201C{{title}}\u201D: {{count}} season requested",
  quickSeasonsDone_other: "\u201C{{title}}\u201D: {{count}} seasons requested",
  quickRequestSeasons: "Request seasons of {{title}}",
  profileDefaultChoice: "Default quality",
  filterAllTypes: "All",
  type_all: "All",
  titleAll_all: "The whole catalog",
  titlePopular_all: "Most popular",
  titleTop_all: "Top rated",
  titleUpcoming_all: "Upcoming",
  detailReleases: "Releases",
  detailFacts: "Details",
  backToTitle: "Back to {{title}}",
  seasonsTrackedHint: "Each episode's state, live from the server",
  gapShortSeasons_one: "{{count}} season missing",
  gapShortSeasons_other: "{{count}} seasons missing",
  gapShortEpisodes: "Some episodes missing",
  gapShortBoth_one: "{{count}} season and some episodes missing",
  gapShortBoth_other: "{{count}} seasons and some episodes missing",
  gapSeasonList_one: "season {{list}}",
  gapSeasonList_other: "seasons {{list}}",
  gapSeasonMany: "{{count}} seasons",
  gapOfSeasonList_one: "of season {{list}}",
  gapOfSeasonList_other: "of seasons {{list}}",
  gapOfSeasonMany: "of {{count}} seasons",
  gapLongSeasons: "Missing {{what}}",
  gapLongEpisodes: "Missing episodes {{of}}",
  gapLongBoth: "Missing {{what}}, and episodes {{of}}",
  gapAnd: " and ",
  // L'état d'UN épisode dans la fiche (M-16, vague 4M) : ni là ni demandé, ou pas encore diffusé.
  epMissing: "Missing",
  epNotAired: "Not out yet",
  episodeRuntime: "{{count}} min"
};

// src/i18n/en/causes.ts
var causes_default2 = {
  dtBlocked_sample: "The file received is only a sample, not the full title. An administrator needs to step in.",
  dtBlocked_notUpgrade: "A version of equal or better quality is already in place, so the new file isn't kept. An administrator needs to step in.",
  dtBlocked_alreadyHere: "This file is already in the library. An administrator needs to step in.",
  dtBlocked_unrecognized: "The server doesn't recognise the file it received and can't file it on its own. An administrator needs to step in.",
  dtBlocked_missingEpisodes: "The file received is missing some of the expected episodes. An administrator needs to step in.",
  dtBlocked_notVideo: "The file received isn't a playable video. An administrator needs to step in.",
  dtBlocked_qualityRejected: "The file received doesn't match the wanted quality or language. An administrator needs to step in.",
  dtBlocked_diskSpace: "The server is out of disk space to store this title. An administrator needs to step in.",
  dtBlocked_fileAccess: "The server doesn't have permission to store the file it received. An administrator needs to step in.",
  dtBlocked_busyFile: "The file received is still being prepared. This will sort itself out: the server keeps retrying on its own, nothing for you to do.",
  dtBlocked_awaitingTitle: "The episode just aired: the server is waiting for its official title before filing it. This will sort itself out: the server keeps retrying on its own, nothing for you to do.",
  dtBlocked_importRefused: "The file arrived, but the server won't add it to the library. If nothing changes, an administrator will need to step in.",
  dtBlocked_noSource: "Not enough people are sharing this file right now, so the transfer has stalled. This will sort itself out: the file will be searched for again automatically, nothing for you to do.",
  dtBlocked_transferFailed: "The transfer failed; the server is looking for another source. This will sort itself out: the file will be searched for again automatically, nothing for you to do.",
  dtBlocked_clientUnreachable: "The server can't reach its transfer software. If nothing changes, an administrator will need to step in.",
  dtBlocked_paused: "The transfer was paused on the server. An administrator needs to step in.",
  dtBlocked_notFound: "No source has been found for this title yet. This will sort itself out: the file will be searched for again automatically, nothing for you to do.",
  dtBlocked_unknown: "Something is keeping this title from arriving. If nothing changes, an administrator will need to step in."
};

// src/i18n/en/marks.ts
var marks_default2 = {
  markLibrary: "In the library",
  markWatched: "Watched",
  markWatchlist: "In My list",
  markLiked: "Liked",
  markYourRating: "Your rating: {{score}} out of 5",
  markPublicRating: "TMDB rating: {{score}} out of 10",
  maskedResult: "Hidden",
  maskedResultLabel: "Hidden, shown because you searched for it",
  blockedShownCount_one: "{{count}} hidden result shown, because you searched for it.",
  blockedShownCount_other: "{{count}} hidden results shown, because you searched for them.",
  collectionSubtitle_one: "{{count}} film",
  collectionSubtitle_other: "{{count}} films",
  collectionHere: "{{here}} of {{count}} in the library",
  collectionCurrent: "This title"
};

// src/i18n/en/gestures.ts
var gestures_default2 = {
  markWatchlistPending: "In my list once it arrives",
  gestureAddToWatchlist: "Add to my list",
  gestureRemoveFromWatchlist: "Remove from my list",
  gestureAddOnArrival: "Add to my list when it arrives",
  gestureRemoveOnArrival: "Don't add it when it arrives",
  gestureWatchlistAdded: "Added to my list.",
  gestureOnArrivalAdded: "It will join my list as soon as it arrives.",
  gestureWatchlistFailed: "My list couldn't be updated.",
  gestureAddToFavorites: "Add to favorites",
  gestureRemoveFromFavorites: "Remove from favorites",
  gestureAddFavoriteOnArrival: "Add to favorites when it arrives",
  gestureRemoveFavoriteOnArrival: "Don't add it to favorites when it arrives",
  gestureFavoriteAdded: "Added to favorites.",
  gestureFavoriteOnArrivalAdded: "Liked \u2014 it will join your favorites as soon as it arrives.",
  gestureFavoriteFailed: "Favorites couldn't be updated.",
  gestureRatingFailed: "The rating couldn't be saved.",
  gestureYourRating: "Your rating",
  gestureRateAria: "Rate {{score}} out of 10",
  gestureRemoveRatingAria: "Remove your rating ({{score}}/10)",
  gestureRateTitle: "Rate this title",
  gestureRateHint: "Tap a star \u2014 its left half counts as half a star.",
  gestureMoreInfo: "More info",
  // La mini-carte d'aperçu de bande-annonce (src/preview/).
  previewMute: "Mute",
  previewUnmute: "Unmute",
  previewVolume: "Preview volume",
  previewLabel: "Trailer preview \u2014 {{title}}"
};

// src/i18n/en.ts
var en_default = {
  ...common_default2,
  ...catalog_default2,
  ...requests_default2,
  ...releases_default2,
  ...admin_default2,
  ...admin_page_default2,
  ...hub_default2,
  ...states_default2,
  ...causes_default2,
  ...marks_default2,
  ...gestures_default2
};

// server/views/text.ts
var DICTIONARIES = {
  fr: fr_default,
  en: en_default
};
function interpolate(template, vars) {
  if (!vars) return template;
  return template.replace(
    /\{\{\s*(\w+)\s*\}\}/g,
    (whole, name) => Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : whole
  );
}
function pluralKey(dict, lang, key, vars) {
  const count = vars?.count;
  if (typeof count !== "number") return key;
  const form = new Intl.PluralRules(lang).select(count);
  const candidate = `${key}_${form}`;
  if (candidate in dict) return candidate;
  return `${key}_other` in dict ? `${key}_other` : key;
}
function bareKey(key) {
  return key.startsWith("seer:") ? key.slice(5) : key;
}
function translator(lang) {
  const dict = DICTIONARIES[lang];
  const fallback = DICTIONARIES.fr;
  return (rawKey, vars) => {
    const key = bareKey(rawKey);
    const chosen = pluralKey(dict, lang, key, vars);
    const template = dict[chosen] ?? fallback[pluralKey(fallback, "fr", key, vars)] ?? key;
    return interpolate(template, vars);
  };
}
function platformKey(base, platform) {
  return `${base}${isAppPlatform(platform) ? "App" : "Web"}`;
}

// server/views/models/state-badge.ts
function labels(state2, platform, t) {
  switch (state2) {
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
function stateBadge(status, platform, t) {
  if (!status) return null;
  const { long, short } = labels(status.state, platform, t);
  const percent = status.state === "downloading" && status.percent != null ? Math.floor(status.percent) : null;
  return { state: status.state, label: long, shortLabel: short, percent };
}

// server/views/models/calendar-entry.ts
var KIND_KEY = {
  digital: "releasesKindDigital",
  theatrical: "releasesKindTheatrical",
  physical: "releasesKindPhysical",
  episode: "releasesKindEpisode",
  premiere: "releasesKindPremiere"
};
var SHOWN_PROVIDERS = 3;
function calendarEntry(item, providers, ctx, t) {
  const known = item.providerIds.map((id) => providers.get(id)).filter((p) => Boolean(p));
  return {
    id: item.id,
    title: item.title || t("untitled"),
    posterUrl: tmdbImage(item.posterPath, ctx.platform === "desktop" ? "w342" : "w154"),
    backdropUrl: tmdbImage(item.backdropPath, "w780"),
    what: item.kind === "episode" ? item.rangeLabel ?? episodeLabel(item.seasonNumber, item.episodeNumber) : t(KIND_KEY[item.kind]),
    time: airTimeOf(item.airDateUtc, ctx),
    state: stateBadge(groupStatus(item.group), ctx.platform, t),
    providers: known.slice(0, SHOWN_PROVIDERS).map((p) => ({ name: p.name, logoUrl: tmdbImage(p.logoPath, "w92") })),
    moreProviders: Math.max(0, known.length - SHOWN_PROVIDERS),
    open: {
      kind: "view",
      id: "open",
      label: item.title,
      style: "plain",
      presentation: "sheet",
      view: { path: "/views/title", params: { title: `${item.mediaType}:${item.tmdbId}` } }
    }
  };
}
function dayEntries(items, providers, ctx, t) {
  return collapseSeriesInDay(items).map((item) => calendarEntry(item, providers, ctx, t));
}

// src/constants/languages.ts
var LANGUAGES = [
  { code: "en", key: "langEnglish" },
  { code: "fr", key: "langFrench" },
  { code: "de", key: "langGerman" },
  { code: "es", key: "langSpanish" },
  { code: "it", key: "langItalian" },
  { code: "pt", key: "langPortuguese" },
  { code: "ja", key: "langJapanese" },
  { code: "ko", key: "langKorean" },
  { code: "zh", key: "langChinese" },
  { code: "hi", key: "langHindi" }
];

// src/utils/platforms.ts
var PLATFORMS2 = [
  { id: 8, name: "Netflix" },
  { id: 337, name: "Disney+" },
  { id: 119, name: "Amazon Prime Video" },
  { id: 283, name: "Crunchyroll" },
  { id: 350, name: "Apple TV+" },
  { id: 531, name: "Paramount+" },
  { id: 1899, name: "Max" },
  { id: 415, name: "ADN" },
  { id: 56, name: "OCS" },
  { id: 381, name: "Canal+" },
  { id: 236, name: "Arte" }
];

// server/views/params.ts
function oneOf(value2, allowed, fallback) {
  return typeof value2 === "string" && allowed.includes(value2) ? value2 : fallback;
}
function text2(value2, max = 120) {
  return typeof value2 === "string" ? value2.slice(0, max) : "";
}
function flag(value2) {
  return value2 === "1" || value2 === "true";
}
function titleParam(value2) {
  if (typeof value2 !== "string") return null;
  const match = /^(movie|tv):(\d{1,9})$/.exec(value2);
  return match ? { mediaType: match[1], tmdbId: Number(match[2]) } : null;
}
function dateParam(value2) {
  return typeof value2 === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value2) ? value2 : null;
}

// server/views/models/calendar-filters.ts
var TYPES = [
  { value: "both", key: "filterAllType" },
  { value: "movie", key: "filterMovies" },
  { value: "tv", key: "filterSeries" },
  { value: "anime", key: "filterAnimes" }
];
var SORTS = [
  { value: "date", key: "sortDate" },
  { value: "popularity", key: "sortPopularity" },
  { value: "rating", key: "sortRating" }
];
function readReleasesFilters(query, scopeAll) {
  const rating = Number(query.rating);
  const lang = typeof query.olang === "string" && LANGUAGES.some((l) => l.code === query.olang) ? query.olang : null;
  const providers = typeof query.providers === "string" ? query.providers.split(",").map(Number).filter((n) => Number.isInteger(n) && n > 0).slice(0, 50) : [];
  return {
    ...DEFAULT_RELEASES_FILTERS,
    mediaFilter: oneOf(query.type, ["both", "movie", "tv", "anime"], "both"),
    sortBy: oneOf(query.sort, ["date", "popularity", "rating"], "date"),
    ratingMin: Number.isFinite(rating) && rating > 0 && rating <= 10 ? Math.round(rating * 2) / 2 : null,
    originalLanguage: lang,
    providerIds: providers,
    // « Seulement mes demandes » n'a de sens qu'en portée « Toutes les sorties ».
    requestedOnly: scopeAll && (query.requested === "1" || query.requested === "true")
  };
}
function orderedProviders(catalog, selected) {
  const rank2 = new Map(PLATFORMS2.map((p, i) => [p.id, i]));
  return [...catalog].sort((a, b) => {
    const sa = selected.has(a.id) ? 0 : 1;
    const sb = selected.has(b.id) ? 0 : 1;
    if (sa !== sb) return sa - sb;
    const ra = rank2.get(a.id) ?? Infinity;
    const rb = rank2.get(b.id) ?? Infinity;
    return ra !== rb ? ra - rb : a.name.localeCompare(b.name);
  });
}
function releasesFilterSheet(filters, catalog, resultCount, scopeAll, t) {
  const selected = new Set(filters.providerIds);
  return {
    title: t("releasesFiltersTitle"),
    activeCount: activeReleasesFilterCount(filters),
    sections: [
      ...scopeAll ? [{ kind: "toggle", param: "requested", title: t("releasesOnlyRequested"), value: filters.requestedOnly }] : [],
      {
        kind: "multi",
        param: "providers",
        title: t("filterPlatforms"),
        searchAbove: 14,
        hint: t("releasesFilterPlatformsHint"),
        summary: filters.providerIds.length > 0 ? String(filters.providerIds.length) : null,
        options: orderedProviders(catalog, selected).map((p) => ({
          value: String(p.id),
          label: p.name,
          imageUrl: tmdbImage(p.logoPath, "w92"),
          selected: selected.has(p.id)
        }))
      },
      {
        kind: "single",
        param: "type",
        title: t("filterType"),
        summary: null,
        options: TYPES.map((o) => ({ value: o.value, label: t(o.key), selected: filters.mediaFilter === o.value }))
      },
      {
        kind: "single",
        param: "sort",
        title: t("filterSort"),
        summary: null,
        options: SORTS.map((o) => ({ value: o.value, label: t(o.key), selected: filters.sortBy === o.value }))
      },
      {
        kind: "slider",
        param: "rating",
        title: t("filterRating"),
        min: 0,
        max: 10,
        step: 0.5,
        value: filters.ratingMin,
        anyLabel: t("filterRatingAny"),
        summary: filters.ratingMin != null ? `\u2605 ${filters.ratingMin.toFixed(1)}+` : null
      },
      {
        kind: "single",
        param: "olang",
        title: t("filterLanguage"),
        summary: null,
        options: [
          { value: "", label: t("filterLanguageAll"), selected: filters.originalLanguage == null },
          ...LANGUAGES.map((l) => ({ value: l.code, label: t(l.key), selected: filters.originalLanguage === l.code }))
        ]
      }
    ],
    reset: { label: t("resetFilters"), params: { type: "", sort: "", rating: "", olang: "", providers: "", requested: "" } },
    submitLabel: t("releasesShowResults", { count: resultCount })
  };
}

// server/views/models/calendar-page.ts
var LIST_DAYS = 60;
var REFRESH_MIN_MS = 2e3;
var AFTER_MIDNIGHT_MS = 1e3;
function msUntilLocalMidnight(ctx) {
  const today = todayOf(ctx);
  const tomorrow = addDays2(today, 1);
  let low = ctx.now.getTime();
  let high = low + 50 * 36e5;
  for (let i = 0; i < 40 && high - low > 1e3; i++) {
    const mid = Math.floor((low + high) / 2);
    if (dayIn(new Date(mid), ctx.timeZone) >= tomorrow) high = mid;
    else low = mid;
  }
  const midnight = Math.floor(high / 6e4) * 6e4;
  return Math.max(0, (midnight > low ? midnight : high) - ctx.now.getTime());
}
function refreshUntilMidnight(base, ctx) {
  return Math.max(REFRESH_MIN_MS, Math.min(base, msUntilLocalMidnight(ctx) + AFTER_MIDNIGHT_MS));
}
function calendarWindow(params, ctx) {
  const today = todayOf(ctx);
  const anchor = params.anchor ?? today;
  if (params.layout === "list") return { from: addDays2(today, -7), to: addDays2(today, params.listDays) };
  if (params.layout === "week") {
    const days = weekDays(anchor);
    return { from: days[0], to: days[6] };
  }
  const weeks = monthMatrix(anchor);
  return { from: weeks[0][0], to: weeks[weeks.length - 1][6] };
}
function mergeScopes(personal, global) {
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const item of [...personal, ...global]) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
  }
  return out;
}
function chip(value2, label, current) {
  return { value: value2, label, selected: value2 === current };
}
function calendarPage(params, data, ctx, t) {
  const today = todayOf(ctx);
  const anchor = params.anchor ?? today;
  const source2 = params.scope === "all" ? mergeScopes(data.personal, data.global) : [...data.personal];
  const items = sortReleases(applyLocalDays(source2, ctx.timeZone).filter((i) => matchesReleaseFilters(i, params.filters)), params.filters.sortBy);
  const byDay = /* @__PURE__ */ new Map();
  for (const item of items) byDay.set(item.date, [...byDay.get(item.date) ?? [], item]);
  const providers = new Map(data.providers.map((p) => [p.id, p]));
  const day = (date, inMonth = true) => ({
    date,
    heading: dayHeading(date, ctx, t),
    dayNumber: Number(date.slice(8, 10)),
    isToday: date === today,
    inMonth,
    entries: dayEntries(byDay.get(date) ?? [], providers, ctx, t)
  });
  const filters = releasesFilterSheet(params.filters, data.providers, items.length, params.scope === "all", t);
  const month = params.layout === "month";
  const prevDate = month ? startOfMonth(addDays2(startOfMonth(anchor), -1)) : addDays2(anchor, -7);
  const nextDate = month ? startOfMonth(addDays2(startOfMonth(anchor), 31)) : addDays2(anchor, 7);
  const nav = params.layout === "list" ? null : {
    title: month ? monthHeading(anchor, ctx) : weekHeading(anchor, ctx),
    prev: { label: t(month ? "releasesMonthPrev" : "releasesWeekPrev"), params: { date: prevDate } },
    next: { label: t(month ? "releasesMonthNext" : "releasesWeekNext"), params: { date: nextDate } },
    today: { label: t(month ? "releasesThisMonth" : "releasesThisWeek"), params: { date: today } }
  };
  const pastDays = [...byDay.keys()].filter((d) => d < today).length;
  const listDays = [...byDay.keys()].sort().filter((d) => params.showPast || d >= today);
  const seeAll = { kind: "view", id: "seeAll", label: t("seeAllReleases"), style: "primary", presentation: "push", view: { path: "/views/hub", params: { tab: "calendar", scope: "all" } } };
  const empty2 = items.length > 0 ? null : params.scope === "mine" && filters.activeCount === 0 ? { title: t("calendarEmptyMine"), hint: t("calendarEmptyMineHint"), action: seeAll } : filters.activeCount > 0 ? { title: t("releasesEmptyFiltered"), hint: t("releasesEmptyFilteredHint"), action: null } : { title: t("releasesEmptyGlobal"), hint: null, action: null };
  return {
    scope: {
      label: t("calendarScope"),
      hint: t(`scopeHint_${params.scope}`),
      options: [["mine", "scopeMine", "scopeMineShort"], ["everyone", "scopeEveryone", "scopeEveryoneShort"], ["all", "scopeAll", "scopeAllShort"]].map(([value2, key, short]) => ({ ...chip(value2, t(key), params.scope), shortLabel: t(short) }))
    },
    layout: {
      label: t("calendarLayout"),
      options: [chip("week", t("releasesViewWeek"), params.layout), chip("list", t("releasesViewList"), params.layout), chip("month", t("releasesViewMonth"), params.layout)]
    },
    nav,
    filters,
    week: params.layout === "week" ? weekDays(anchor).map((d) => day(d)) : null,
    month: month ? {
      initials: weekdayInitials(ctx),
      maxPerCell: 3,
      weeks: monthMatrix(anchor).map((week) => week.map((d) => day(d, d.slice(0, 7) === anchor.slice(0, 7))))
    } : null,
    list: params.layout === "list" ? {
      days: listDays.map((d) => day(d)),
      past: pastDays === 0 ? null : params.showPast ? { label: t("hidePastReleases"), params: { past: "" } } : { label: t("showPastReleases", { count: [...byDay.entries()].filter(([d]) => d < today).reduce((n, [, l]) => n + l.length, 0) }), params: { past: "1" } },
      more: { label: t("loadMoreDays", { count: LIST_DAYS }), params: { days: String(params.listDays + LIST_DAYS) } }
    } : null,
    building: data.partial ? t("releasesBuilding") : null,
    empty: empty2,
    today,
    refreshAfterMs: refreshUntilMidnight(data.partial ? 1e4 : 3e5, ctx)
  };
}

// src/search/masked.ts
var isMasked = (item) => item.masked === true;
function isMaskedItem(item) {
  return item.masked === true || item.mediaInfo?.status === 6;
}
function countMasked(data) {
  const keys2 = /* @__PURE__ */ new Set();
  const add = (item) => {
    if (isMasked(item)) keys2.add(`${item.mediaType}:${item.id}`);
  };
  data.movies.forEach(add);
  data.series.forEach(add);
  if (data.top?.kind === "media") add(data.top.item);
  return keys2.size;
}
function withoutMasked(data) {
  return {
    ...data,
    top: data.top?.kind === "media" && isMasked(data.top.item) ? null : data.top,
    movies: data.movies.filter((m) => !isMasked(m)),
    series: data.series.filter((m) => !isMasked(m))
  };
}

// server/views/models/poster-card.ts
function channelCaption(titles2, item) {
  const text3 = titles2.channelOf?.(`${item.mediaType}:${item.id}`) ?? null;
  return text3 ? { kind: "channel", text: text3 } : null;
}
var mediaName = (item) => item.title ?? item.name ?? "";
var mediaYear = (item) => (item.releaseDate ?? item.firstAirDate ?? "").slice(0, 4);
function titleRefOf(item) {
  return { mediaType: item.mediaType === "tv" ? "tv" : "movie", tmdbId: item.id };
}
function openTitleSheet(title, label, extra = {}) {
  return {
    kind: "view",
    id: "open",
    label,
    style: "plain",
    presentation: "sheet",
    view: { path: "/views/title", params: { title: `${title.mediaType}:${title.tmdbId}`, ...extra } }
  };
}
function requestMovieAction(item, t) {
  const name = mediaName(item) || t("untitled");
  return {
    kind: "call",
    id: "request",
    label: t("request"),
    style: "primary",
    method: "POST",
    path: "/requests",
    body: {
      mediaType: "movie",
      tmdbId: item.id,
      title: name,
      posterPath: item.posterPath ?? null,
      backdropPath: item.backdropPath ?? null,
      overview: item.overview ?? null,
      year: mediaYear(item)
    },
    feedback: { success: t("requestAddedTitle", { title: name }), error: t("requestError") }
  };
}
function chooseSeasonsAction(item, label) {
  return {
    kind: "view",
    id: "seasons",
    label,
    style: "primary",
    presentation: "sheet",
    view: { path: "/views/seasons", params: { title: `tv:${item.id}` } }
  };
}
function markWords(marks, here, t) {
  if (!marks) return [];
  const words2 = [];
  if (marks.library && !here) words2.push(t("markLibrary"));
  if (marks.watched) words2.push(t("markWatched"));
  if (marks.watchlist) words2.push(t("markWatchlist"));
  if (!marks.watchlist && marks.pending) words2.push(t("markWatchlistPending"));
  if (marks.liked) words2.push(t("markLiked"));
  return words2;
}
function watchlistKey(inLibrary2, active) {
  if (inLibrary2) return active ? "gestureRemoveFromWatchlist" : "gestureAddToWatchlist";
  return active ? "gestureRemoveOnArrival" : "gestureAddOnArrival";
}
function likeKey(inLibrary2, liked) {
  if (inLibrary2) return liked ? "gestureRemoveFromFavorites" : "gestureAddToFavorites";
  return liked ? "gestureRemoveFavoriteOnArrival" : "gestureAddFavoriteOnArrival";
}
function markActions(title, marks, inLibrary2, t) {
  const host = (id, act, label, pressed) => ({ kind: "host", id, label, style: "plain", host: { type: "title", act, title }, ...pressed !== void 0 ? { pressed } : {} });
  const listed = inLibrary2 ? marks?.watchlist === true : marks?.pending === true;
  const liked = marks?.liked === true;
  const state2 = (on) => marks === void 0 ? void 0 : on;
  return [
    host("watchlist", "watchlist", t(watchlistKey(inLibrary2, listed)), state2(listed)),
    host("like", "like", t(likeKey(inLibrary2, liked)), state2(liked)),
    host("rate", "rate", t("gestureRateTitle"))
  ];
}
function posterCard(input, platform, t) {
  const { item, status, marks } = input;
  const title = titleRefOf(item);
  const name = mediaName(item) || t("untitled");
  const here = status?.state === "available" || status?.state === "partial";
  const inLibrary2 = marks?.library === true || here;
  const masked = isMaskedItem(item);
  const openable = !masked || input.maskedAllowed;
  const requestable = input.quickRequest && marks?.library !== true && openable && (title.mediaType === "movie" ? status === null : status?.state === "partial" ? input.freeSeasons === true : status?.state !== "available");
  const incomplete = input.quickRequest && marks?.library === true && title.mediaType === "tv" && status !== null && status.state !== "available" && openable && input.freeSeasons === true;
  let primary = null;
  if (requestable) primary = title.mediaType === "tv" ? chooseSeasonsAction(item, t("chooseSeasons")) : requestMovieAction(item, t);
  else if (inLibrary2) primary = { kind: "host", id: "watch", label: t("watch"), style: "primary", host: { type: "title", act: "play", title } };
  const actions = [
    ...incomplete ? [chooseSeasonsAction(item, t("requestMoreSeasons"))] : [],
    ...markActions(title, marks, inLibrary2, t)
  ];
  const score2 = marks?.score ?? null;
  const vote = item.voteAverage ?? 0;
  return {
    key: `${title.mediaType}:${title.tmdbId}`,
    title,
    name,
    year: mediaYear(item),
    imageUrl: tmdbImage(item.posterPath, "w342"),
    backdropUrl: tmdbImage(item.backdropPath, "w780"),
    state: stateBadge(status, platform, t),
    marks: markWords(marks ?? null, here, t),
    rating: score2 !== null ? { value: score2, mine: true } : vote > 0 ? { value: Math.round(vote * 10) / 10, mine: false } : null,
    // Le canal se tait quand l'état dit déjà « là » ; ce qui manque, jamais.
    caption: input.caption?.kind === "gap" ? input.caption.text : null,
    channel: input.caption?.kind === "channel" && !here ? input.caption.text : null,
    masked: masked ? t("maskedResultLabel") : null,
    open: openTitleSheet(title, name),
    primary,
    actions
  };
}

// src/constants/genres.ts
var MOVIE_GENRES = [
  { id: 28, key: "genreAction" },
  { id: 12, key: "genreAdventure" },
  { id: 16, key: "genreAnimation" },
  { id: 35, key: "genreComedy" },
  { id: 80, key: "genreCrime" },
  { id: 99, key: "genreDocumentary" },
  { id: 18, key: "genreDrama" },
  { id: 10751, key: "genreFamily" },
  { id: 14, key: "genreFantasy" },
  { id: 36, key: "genreHistory" },
  { id: 27, key: "genreHorror" },
  { id: 10402, key: "genreMusic" },
  { id: 9648, key: "genreMystery" },
  { id: 10749, key: "genreRomance" },
  { id: 878, key: "genreSciFi" },
  { id: 10770, key: "genreTvMovie" },
  { id: 53, key: "genreThriller" },
  { id: 10752, key: "genreWar" },
  { id: 37, key: "genreWestern" }
];
var TV_GENRES = [
  { id: 10759, key: "genreActionAdventure" },
  { id: 16, key: "genreAnimation" },
  { id: 35, key: "genreComedy" },
  { id: 80, key: "genreCrime" },
  { id: 99, key: "genreDocumentary" },
  { id: 18, key: "genreDrama" },
  { id: 10751, key: "genreFamily" },
  { id: 10762, key: "genreKids" },
  { id: 9648, key: "genreMystery" },
  { id: 10763, key: "genreNews" },
  { id: 10764, key: "genreReality" },
  { id: 10765, key: "genreSciFiFantasy" },
  { id: 10766, key: "genreSoap" },
  { id: 10767, key: "genreTalk" },
  { id: 10768, key: "genreWarPolitics" },
  { id: 37, key: "genreWestern" }
];

// src/constants/tv-statuses.ts
var TV_STATUSES = [
  { value: 0, key: "tvStatusReturning" },
  { value: 1, key: "tvStatusPlanned" },
  { value: 2, key: "tvStatusInProduction" },
  { value: 3, key: "tvStatusEnded" },
  { value: 4, key: "tvStatusCancelled" },
  { value: 5, key: "tvStatusPilot" }
];

// src/utils/discover-sort.ts
function discoverSortBy(seerrType, sortBy, order) {
  const movies = seerrType === "movies";
  const field5 = sortBy === "release_date" ? movies ? "primary_release_date" : "first_air_date" : sortBy === "title" ? movies ? "original_title" : "original_name" : sortBy;
  return `${field5}.${order}`;
}

// src/api/discover-query.ts
var DEFAULT_FILTERS = {
  genres: [],
  watchProviders: [],
  yearFrom: null,
  yearTo: null,
  ratingMin: null,
  originalLanguage: null,
  tvStatus: [],
  sortBy: "popularity",
  sortOrder: "desc"
};
function discoverQuery(mediaType, page, filters, showBlocked = false, releasedFrom, watchRegion) {
  const seerrType = mediaType === "anime" ? "tv" : mediaType;
  const params = {};
  params.page = String(page);
  params.sortBy = discoverSortBy(seerrType, filters.sortBy, filters.sortOrder);
  if (filters.genres.length > 0) {
    params.genre = filters.genres.join(",");
  }
  if (filters.watchProviders.length > 0) {
    params.watchProviders = filters.watchProviders.join("|");
    params.watchRegion = watchRegion;
  }
  if (filters.yearFrom != null) {
    const key = seerrType === "movies" ? "primaryReleaseDateGte" : "firstAirDateGte";
    params[key] = `${filters.yearFrom}-01-01`;
  }
  if (filters.yearTo != null) {
    const key = seerrType === "movies" ? "primaryReleaseDateLte" : "firstAirDateLte";
    params[key] = `${filters.yearTo}-12-31`;
  }
  if (releasedFrom) {
    const key = seerrType === "movies" ? "primaryReleaseDateGte" : "firstAirDateGte";
    params[key] = releasedFrom;
  }
  if (filters.ratingMin != null) {
    params.voteAverageGte = String(filters.ratingMin);
    params.voteCountGte = "50";
  }
  if (filters.originalLanguage) {
    params.language = filters.originalLanguage;
  }
  if (seerrType === "tv" && filters.tvStatus.length > 0) {
    params.status = String(filters.tvStatus[0]);
  }
  if (mediaType === "anime") {
    params.keywords = "210024";
  }
  if (showBlocked) {
    params._showBlocked = "1";
  }
  const endpoint = seerrType === "movies" ? "movies" : "tv";
  return { path: `/api/v1/discover/${endpoint}`, params };
}

// src/browse/genre-map.ts
var MOVIE_TO_TV = {
  28: 10759,
  12: 10759,
  16: 16,
  35: 35,
  80: 80,
  99: 99,
  18: 18,
  10751: 10751,
  14: 10765,
  878: 10765,
  9648: 9648,
  10752: 10768,
  37: 37
};
var TV_TO_MOVIE = {
  10759: 28,
  16: 16,
  35: 35,
  80: 80,
  99: 99,
  18: 18,
  10751: 10751,
  10762: 10751,
  10765: 878,
  9648: 9648,
  10768: 10752,
  37: 37
};
var isMovies = (type) => type === "movies" || type === "all";
function mapGenres(genres, from, to) {
  if (isMovies(from) === isMovies(to)) return [...genres];
  const table = isMovies(from) ? MOVIE_TO_TV : TV_TO_MOVIE;
  return [...new Set(genres.map((g) => table[g]).filter((g) => g !== void 0))];
}

// server/views/models/catalog-params.ts
var TYPES2 = ["all", "movies", "tv", "anime"];
function readPreset(value2) {
  const base = { kind: "all", mediaType: "all", filters: {}, upcoming: false, providerId: null };
  if (typeof value2 !== "string") return base;
  const [kind, a, b] = value2.split(":");
  const typeOf2 = (v) => oneOf(v, TYPES2, "movies");
  switch (kind) {
    case "trending":
      return { ...base, kind: "trending", mediaType: "movies" };
    case "popular":
      return { ...base, kind: "popular", mediaType: typeOf2(a), filters: { sortBy: "popularity", sortOrder: "desc" } };
    case "top":
      return { ...base, kind: "top", mediaType: typeOf2(a), filters: { sortBy: "vote_average", sortOrder: "desc", ratingMin: 7 } };
    case "upcoming":
      return { ...base, kind: "upcoming", mediaType: typeOf2(a), upcoming: true, filters: { sortBy: "popularity", sortOrder: "desc" } };
    case "genre": {
      const id = Number(b);
      if (!Number.isInteger(id) || id <= 0) return base;
      return { ...base, kind: "genre", mediaType: a === "tv" ? "tv" : "movies", filters: { genres: [id], sortBy: "popularity", sortOrder: "desc" } };
    }
    case "provider": {
      const id = Number(b);
      if (!Number.isInteger(id) || id <= 0) return base;
      return { ...base, kind: "provider", mediaType: typeOf2(a), providerId: id, filters: { watchProviders: [id], sortBy: "popularity", sortOrder: "desc" } };
    }
    case "all":
      return { ...base, mediaType: oneOf(a, TYPES2, "all") };
    default:
      return base;
  }
}
var ids = (value2, max = 30) => typeof value2 === "string" ? value2.split(",").filter((part) => part.trim() !== "").map(Number).filter((n) => Number.isInteger(n) && n >= 0).slice(0, max) : null;
var year = (value2) => {
  if (value2 === void 0) return void 0;
  const n = Number(value2);
  return Number.isInteger(n) && n >= 1870 && n <= 2100 ? n : null;
};
function readCatalogParams(query) {
  const preset = readPreset(query.preset);
  const type = oneOf(query.type, TYPES2, preset.mediaType);
  const start = { ...DEFAULT_FILTERS, ...preset.filters };
  const genres = ids(query.genres) ?? mapGenres(start.genres, preset.mediaType, type);
  const sort = typeof query.sort === "string" ? query.sort.split(".") : [];
  const rating = Number(query.rating);
  const range = typeof query.years === "string" && query.years.includes(",") ? query.years.split(",") : null;
  const yFrom = year(range ? range[0] : query.yfrom);
  const yTo = year(range ? range[1] : query.yto);
  const page = Number(query.page);
  const filters = {
    ...start,
    genres,
    watchProviders: ids(query.providers) ?? start.watchProviders,
    yearFrom: yFrom === void 0 ? start.yearFrom : yFrom,
    yearTo: yTo === void 0 ? start.yearTo : yTo,
    ratingMin: query.rating === void 0 ? start.ratingMin : Number.isFinite(rating) && rating > 0 && rating <= 10 ? Math.round(rating * 2) / 2 : null,
    originalLanguage: query.olang === void 0 ? start.originalLanguage : LANGUAGES.some((l) => l.code === query.olang) ? String(query.olang) : null,
    tvStatus: type === "tv" || type === "anime" ? ids(query.tvstatus, 6) ?? start.tvStatus : [],
    sortBy: sort.length === 2 ? oneOf(sort[0], ["popularity", "vote_average", "release_date", "title"], start.sortBy) : start.sortBy,
    sortOrder: sort.length === 2 ? oneOf(sort[1], ["asc", "desc"], start.sortOrder) : start.sortOrder
  };
  return {
    preset,
    type,
    filters,
    from: typeof query.from === "string" && /^(discover|requests|calendar)$/.test(query.from) ? query.from : null,
    page: Number.isInteger(page) && page >= 1 && page <= 500 ? page : 1,
    filtersOpen: query.filters === "1"
  };
}
function activeFilterCount(f) {
  return [
    f.genres.length > 0,
    f.watchProviders.length > 0,
    f.yearFrom != null || f.yearTo != null,
    f.ratingMin != null,
    f.originalLanguage != null,
    f.tvStatus.length > 0
  ].filter(Boolean).length;
}

// server/views/models/catalog-filters.ts
var CATALOG_SORTS = [
  { id: "popularity.desc", key: "sortOptPopular" },
  { id: "vote_average.desc", key: "sortOptRating" },
  { id: "release_date.desc", key: "sortOptNewest" },
  { id: "release_date.asc", key: "sortOptOldest" },
  { id: "title.asc", key: "sortOptTitle" }
];
var isMovies2 = (type) => type === "movies" || type === "all";
function catalogFilterSheet(type, f, providers, total, lang, t) {
  const sort = `${f.sortBy}.${f.sortOrder}`;
  const genres = isMovies2(type) ? MOVIE_GENRES : TV_GENRES;
  const sections = [
    {
      kind: "single",
      param: "sort",
      title: t("filterSort"),
      summary: null,
      options: CATALOG_SORTS.map((s) => ({ value: s.id, label: t(s.key), selected: s.id === sort }))
    },
    {
      kind: "multi",
      param: "genres",
      title: t("filterGenres"),
      searchAbove: null,
      hint: null,
      summary: f.genres.length > 0 ? String(f.genres.length) : null,
      options: genres.map((g) => ({ value: String(g.id), label: t(g.key), selected: f.genres.includes(g.id) }))
    },
    {
      kind: "multi",
      param: "providers",
      title: t("filterPlatforms"),
      searchAbove: 14,
      hint: null,
      summary: f.watchProviders.length > 0 ? String(f.watchProviders.length) : null,
      options: providers.map((p) => ({ value: String(p.id), label: p.name, imageUrl: tmdbImage(p.logoPath, "w92"), selected: f.watchProviders.includes(p.id) }))
    },
    {
      kind: "range",
      param: "years",
      title: t("filterYear"),
      min: 1900,
      max: (/* @__PURE__ */ new Date()).getUTCFullYear() + 2,
      step: 1,
      value: f.yearFrom != null || f.yearTo != null ? [f.yearFrom ?? 1900, f.yearTo ?? (/* @__PURE__ */ new Date()).getUTCFullYear() + 2] : null,
      summary: f.yearFrom != null || f.yearTo != null ? `${f.yearFrom ?? "\u2026"} \u2013 ${f.yearTo ?? "\u2026"}` : null
    },
    {
      kind: "slider",
      param: "rating",
      title: t("filterRating"),
      min: 0,
      max: 10,
      step: 0.5,
      value: f.ratingMin,
      anyLabel: t("filterRatingAny"),
      summary: f.ratingMin != null ? `\u2605 ${f.ratingMin.toFixed(1)}+` : null
    },
    { kind: "single", param: "olang", title: t("filterLanguage"), summary: null, options: [
      { value: "", label: t("filterLanguageAll"), selected: f.originalLanguage == null },
      ...LANGUAGES.map((l) => ({ value: l.code, label: t(l.key), selected: f.originalLanguage === l.code }))
    ] }
  ];
  if (type === "tv" || type === "anime") {
    sections.push({ kind: "single", param: "tvstatus", title: t("filterTvStatus"), summary: null, options: [
      { value: "", label: t("filterAllTypes"), selected: f.tvStatus.length === 0 },
      ...TV_STATUSES.map((s) => ({ value: String(s.value), label: t(s.key), selected: f.tvStatus[0] === s.value }))
    ] });
  }
  const n = total ?? 0;
  return {
    title: t("filtersAdvanced"),
    activeCount: activeFilterCount(f),
    sections,
    reset: { label: t("resetFilters"), params: { genres: "", providers: "", years: "", yfrom: "", yto: "", rating: "", olang: "", tvstatus: "" } },
    submitLabel: t("filterShowResults", { count: n, n: new Intl.NumberFormat(lang).format(n) })
  };
}
function catalogPills(type, f, providers, t) {
  const genres = isMovies2(type) ? MOVIE_GENRES : TV_GENRES;
  const without = (list, id) => list.filter((x) => x !== id).join(",");
  const pills = [];
  for (const id of f.genres) {
    const g = genres.find((x) => x.id === id);
    if (g) pills.push({ label: t(g.key), remove: { genres: without(f.genres, id) } });
  }
  for (const id of f.watchProviders) {
    pills.push({ label: providers.find((p) => p.id === id)?.name ?? `#${id}`, remove: { providers: without(f.watchProviders, id) } });
  }
  if (f.yearFrom != null || f.yearTo != null) pills.push({ label: `${f.yearFrom ?? "\u2026"} \u2013 ${f.yearTo ?? "\u2026"}`, remove: { years: "", yfrom: "", yto: "" } });
  if (f.ratingMin != null) pills.push({ label: `\u2605 ${f.ratingMin.toFixed(1)}+`, remove: { rating: "" } });
  if (f.originalLanguage) {
    const lang = LANGUAGES.find((l) => l.code === f.originalLanguage);
    pills.push({ label: lang ? t(lang.key) : f.originalLanguage, remove: { olang: "" } });
  }
  for (const s of f.tvStatus) {
    const status = TV_STATUSES.find((x) => x.value === s);
    if (status) pills.push({ label: t(status.key), remove: { tvstatus: "" } });
  }
  return pills;
}

// server/views/models/catalog-page.ts
var isMovies3 = (type) => type === "movies" || type === "all";
function catalogTitle(params, providers, t) {
  const { preset, type, filters } = params;
  const typeLabel = t(`type_${type}`);
  switch (preset.kind) {
    case "trending":
      return t("railTrending");
    case "popular":
      return t(`titlePopular_${type}`);
    case "top":
      return t(`titleTop_${type}`);
    case "upcoming":
      return t(`titleUpcoming_${type}`);
    case "genre": {
      const genre = (isMovies3(type) ? MOVIE_GENRES : TV_GENRES).find((g) => g.id === filters.genres[0]);
      return genre ? `${t(genre.key)} \xB7 ${typeLabel}` : t(`titleAll_${type}`);
    }
    case "provider": {
      const name = providers.find((p) => p.id === preset.providerId)?.name;
      return name ? `${name} \xB7 ${typeLabel}` : t(`titleAll_${type}`);
    }
    case "all":
      return t(`titleAll_${type}`);
  }
}
var TAB_KEY = { discover: "tabDiscover", requests: "tabRequests", calendar: "tabCalendar" };
function catalogPage(params, data, titles2, ctx, t) {
  const { type, filters } = params;
  const sort = `${filters.sortBy}.${filters.sortOrder}`;
  const pills = catalogPills(type, filters, data.providers, t);
  const count = data.total === null ? null : t(data.capped ? "titlesCountCapped" : "titlesCount", {
    count: data.total,
    n: new Intl.NumberFormat(ctx.lang).format(data.total)
  });
  const hasMore = data.total !== null && params.page * 20 < data.total && data.items.length > 0;
  return {
    back: params.from ? {
      kind: "view",
      id: "back",
      label: t("backToTab", { tab: t(TAB_KEY[params.from] ?? "tabDiscover") }),
      style: "plain",
      presentation: "push",
      view: { path: "/views/hub", params: { tab: params.from } }
    } : null,
    title: catalogTitle(params, data.providers, t),
    count,
    types: ["all", "movies", "tv", "anime"].map((v) => ({
      value: v,
      label: t(v === "all" ? "filterAllTypes" : v === "movies" ? "filterMovies" : v === "tv" ? "filterSeries" : "filterAnimes"),
      selected: type === v
    })),
    sort: { label: t("sortLabel"), param: "sort", options: CATALOG_SORTS.map((s) => ({ value: s.id, label: t(s.key), selected: s.id === sort })) },
    filters: catalogFilterSheet(type, filters, data.providers, data.total, ctx.lang, t),
    filtersOpen: params.filtersOpen,
    pills,
    clearAll: pills.length > 0 ? { label: t("clearAllFilters"), params: { genres: "", providers: "", years: "", yfrom: "", yto: "", rating: "", olang: "", tvstatus: "" } } : null,
    cards: data.items.filter((i) => i.mediaType === "movie" || i.mediaType === "tv" || i.mediaType === void 0).map((raw) => {
      const item = raw.mediaType ? raw : { ...raw, mediaType: type === "movies" ? "movie" : "tv" };
      return posterCard({
        item,
        status: titles2.statusOf(item),
        marks: titles2.marksOf(`${item.mediaType}:${item.id}`),
        freeSeasons: titles2.hasFreeSeasons(item.id),
        caption: channelCaption(titles2, item),
        maskedAllowed: titles2.maskedAllowed,
        quickRequest: true
      }, ctx.platform, t);
    }),
    total: data.total,
    more: hasMore ? { page: String(params.page + 1) } : null,
    empty: data.failed ? { title: t("connectionError"), hint: null, action: { kind: "view", id: "retry", label: t("retry"), style: "secondary", presentation: "push", view: { path: "/views/hub", params: { tab: "catalog" } } } } : data.items.length === 0 ? { title: t("noContent"), hint: t("noContentHint"), action: null } : null
  };
}

// server/views/models/discover-page.ts
var RAIL_PRESET = {
  trending: "trending",
  movies: "popular:movies",
  series: "popular:tv",
  upcoming: "upcoming:movies",
  anime: "popular:anime",
  top: "top:movies"
};
var RAIL_TITLE = {
  trending: "railTrending",
  movies: "railPopularMovies",
  series: "railPopularSeries",
  upcoming: "railUpcomingMovies",
  anime: "railPopularAnime",
  top: "railTopMovies"
};
function catalogAction(id, label, params) {
  return { kind: "view", id, label, style: "plain", presentation: "push", view: { path: "/views/hub", params: { tab: "catalog", ...params } } };
}
function heroSlide(item, t) {
  const title = titleRefOf(item);
  const name = mediaName(item) || t("untitled");
  const state2 = mediaStateOf(item.mediaInfo?.status);
  const meta = [
    t(title.mediaType === "tv" ? "typeSeries" : "typeMovie"),
    mediaYear(item),
    (item.voteAverage ?? 0) > 0 ? `\u2605 ${item.voteAverage.toFixed(1)}` : ""
  ].filter(Boolean).join(" \xB7 ");
  let primary = null;
  if (state2 === "available" || state2 === "partial") {
    primary = { kind: "host", id: "watch", label: t("watch"), style: "primary", host: { type: "title", act: "play", title } };
  } else if (state2 === null) {
    primary = title.mediaType === "movie" ? requestMovieAction(item, t) : chooseSeasonsAction(item, t("chooseSeasons"));
  }
  return {
    key: `${title.mediaType}:${title.tmdbId}`,
    name,
    meta,
    backdropUrl: tmdbImage(item.backdropPath, "w1280"),
    posterUrl: tmdbImage(item.posterPath, "w780"),
    overview: item.overview ?? null,
    primary,
    stateLabel: state2 === "processing" ? t("stateProcessing") : state2 === "requested" ? t("stateRequested") : null,
    more: { ...openTitleSheet(title, name), label: t("moreInfo"), style: "secondary" }
  };
}
var TONES = 4;
function discoverPage(data, titles2, platform, t) {
  const cards = (items) => items.filter((i) => i.mediaType === "movie" || i.mediaType === "tv").map((item) => posterCard({
    item,
    status: titles2.statusOf(item),
    marks: titles2.marksOf(`${item.mediaType}:${item.id}`),
    freeSeasons: titles2.hasFreeSeasons(item.id),
    caption: channelCaption(titles2, item),
    maskedAllowed: titles2.maskedAllowed,
    quickRequest: true
  }, platform, t));
  const rail2 = (id) => ({
    kind: "rail",
    id,
    title: t(RAIL_TITLE[id]),
    seeAll: catalogAction("seeAll", t("seeAll"), { preset: RAIL_PRESET[id] }),
    cards: cards(data.rails[id])
  });
  const hero = data.rails.trending.filter((i) => i.mediaType !== "person" && i.backdropPath).slice(0, 6);
  const withLogo = data.providers.filter((p) => p.logoPath).slice(0, 12);
  const week = data.week ? { kind: "week", strip: data.week } : null;
  const sections = [
    hero.length > 0 ? { kind: "hero", label: t("heroLabel"), eyebrow: t("heroEyebrow"), slides: hero.map((i) => heroSlide(i, t)) } : null,
    { kind: "entrances", title: t("browseCatalog"), subtitle: t("browseCatalogHint"), tiles: [
      catalogAction("movies", t("filterMovies"), { type: "movies" }),
      catalogAction("tv", t("filterSeries"), { type: "tv" }),
      catalogAction("anime", t("filterAnimes"), { type: "anime" }),
      catalogAction("filters", t("filtersAdvanced"), { filters: "1" })
    ] },
    data.requests ? { kind: "requests", strip: data.requests } : null,
    data.weekLast ? null : week,
    rail2("trending"),
    rail2("movies"),
    rail2("series"),
    withLogo.length > 0 ? { kind: "platforms", title: t("byPlatform"), subtitle: t("byPlatformHint"), tiles: withLogo.map((p) => ({
      label: p.name,
      logoUrl: tmdbImage(p.logoPath, "w154"),
      open: catalogAction(`provider-${p.id}`, p.name, { preset: `provider:movies:${p.id}` })
    })) } : null,
    rail2("upcoming"),
    rail2("anime"),
    rail2("top"),
    { kind: "genres", title: t("byGenre"), tiles: MOVIE_GENRES.filter((g) => g.id !== 10770).map((g, i) => ({
      label: t(g.key),
      tone: i % TONES,
      open: catalogAction(`genre-${g.id}`, t(g.key), { preset: `genre:movie:${g.id}` })
    })) },
    data.weekLast ? week : null,
    { kind: "browseAll", action: { ...catalogAction("browseAll", t("browseEverything"), {}), style: "secondary" } }
  ];
  return sections.filter((s) => s !== null && (s.kind !== "rail" || s.cards.length > 0));
}

// src/requests/requestGroups.ts
var GROUP_ORDER = ["active", "partial", "available", "attention", "archived"];
var ACTIVE = /* @__PURE__ */ new Set([
  "queued",
  "processing",
  "sent_to_seer",
  "approved",
  "unavailable",
  "downloading",
  "retry_pending"
]);
function groupOf(request, downloading = false) {
  const { status } = request;
  if (ACTIVE.has(status)) return "active";
  if (status === "partially_available") return downloading ? "active" : "partial";
  if (status === "available") return "available";
  if (status === "failed" || status === "delete_failed") return "attention";
  return "archived";
}
function groupRequests(requests, isDownloading = () => false) {
  const out = new Map(GROUP_ORDER.map((g) => [g, []]));
  for (const request of requests) out.get(groupOf(request, isDownloading(request.id)))?.push(request);
  for (const list of out.values()) list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return out;
}
function countByGroup(byStatus) {
  const counts = { active: 0, partial: 0, available: 0, attention: 0, archived: 0 };
  for (const [status, n] of Object.entries(byStatus ?? {})) {
    counts[groupOf({ status })] += n ?? 0;
  }
  return counts;
}
function recentlyArrived(request, now = Date.now()) {
  if (request.status !== "available" && request.status !== "partially_available") return false;
  const when = Date.parse(request.completedAt ?? request.updatedAt);
  return Number.isFinite(when) && now - when < 7 * 864e5;
}

// src/requests/requestSearch.ts
function matchesRequestQuery(request, query, byRequester) {
  const q = query.trim().toLocaleLowerCase();
  if (q === "") return true;
  if ((request.title ?? "").toLocaleLowerCase().includes(q)) return true;
  return byRequester && (request.username ?? "").toLocaleLowerCase().includes(q);
}

// src/requests/requestPhrase.ts
function blockedPhrase(cause) {
  const key = `dtBlocked_${cause}`;
  return cause && key in causes_default ? { key: `seer:${key}`, tone: "warning" } : { key: "seer:dtStalled", tone: "warning" };
}
function requestView(request, progress2, format) {
  const status = stateFromRequest(request, progress2);
  const download = progress2?.download;
  const muted = (key, params) => ({ key, tone: "muted", params });
  switch (request.status) {
    case "queued":
    case "processing":
      return { status, detail: muted("seer:dtSending") };
    case "sent_to_seer":
      return { status, detail: { key: "seer:dtAwaitingApproval", tone: "warning" } };
    case "approved":
      return { status, detail: muted("seer:dtSearching") };
    case "unavailable":
      return { status, detail: muted("seer:dtNotFound") };
    case "retry_pending":
      return { status, detail: muted("seer:dtRetrySoon", { count: request.retryCount, max: request.maxRetries }) };
    case "downloading":
    case "partially_available": {
      if (download?.stalled) return { status, detail: blockedPhrase(download.blockedCause) };
      if (download?.validating) return { status, detail: null };
      const eta = format.eta(download?.etaSeconds);
      if (download && (download.stalledCount ?? 0) > 0) {
        return { status, detail: { key: "seer:stStalledSome", tone: "warning", params: { count: download.stalledCount } } };
      }
      if (eta) return { status, detail: muted("seer:dtRemaining", { eta }) };
      if (request.status === "partially_available" && download) return { status, detail: muted("seer:dtPartialHere") };
      return { status, detail: null };
    }
    case "available": {
      const date = request.completedAt ? format.day(request.completedAt) : null;
      return { status, detail: date ? muted("seer:dtArrivedOn", { date }) : null };
    }
    case "failed":
      return { status: null, detail: { key: "seer:phraseFailed", tone: "error" } };
    case "deleting":
      return { status: null, detail: muted("seer:phraseDeleting") };
    case "delete_failed":
      return { status: null, detail: { key: "seer:phraseDeleteFailed", tone: "error" } };
    case "deleted":
      return { status: null, detail: muted("seer:phraseDeleted") };
  }
}

// src/requests/requestActions.ts
function availableActions(request) {
  const { status } = request;
  const out = ["open"];
  if (status === "available" || status === "partially_available") out.push("watch");
  const tvWithSeasons = request.mediaType === "tv" && (request.seasons?.length ?? 0) > 0;
  if (tvWithSeasons && !["deleting", "processing", "delete_failed"].includes(status)) out.push("addSeasons");
  if (!["processing", "deleting", "delete_failed"].includes(status)) out.push("retry");
  if (request.seerrMediaId && ["downloading", "failed", "approved", "sent_to_seer", "partially_available", "available", "unavailable", "deleted"].includes(status)) {
    out.push("mark");
  }
  if (status === "deleting" || status === "delete_failed") out.push("retryDelete");
  if (status === "failed" || status === "delete_failed") out.push("forget");
  if (!["processing", "deleting"].includes(status)) out.push("delete");
  return out;
}
function primaryAction(request) {
  if (request.status === "available" || request.status === "partially_available") return "watch";
  return request.status === "failed" ? "retry" : null;
}
function canSelectRequest(request) {
  return !["deleting", "processing"].includes(request.status);
}

// src/utils/series-gaps.ts
var LISTED = 3;
function gapsFromSeasons(seasons) {
  if (!seasons || seasons.length === 0) return null;
  const missing = [];
  const partial = [];
  for (const s of seasons) {
    if (s.seasonNumber <= 0) continue;
    if (s.status === 4) partial.push(s.seasonNumber);
    else if (s.status !== 5) missing.push(s.seasonNumber);
  }
  if (missing.length === 0 && partial.length === 0) return null;
  return { missing: missing.sort((a, b) => a - b), partial: partial.sort((a, b) => a - b) };
}
function restrictGaps(gaps, seasons) {
  if (!gaps) return null;
  if (!seasons || seasons.length === 0) return gaps;
  const wanted = new Set(seasons);
  const missing = gaps.missing.filter((n) => wanted.has(n));
  const partial = gaps.partial.filter((n) => wanted.has(n));
  return missing.length > 0 || partial.length > 0 ? { missing, partial } : null;
}
function joined(numbers, t) {
  if (numbers.length <= 1) return String(numbers[0] ?? "");
  return `${numbers.slice(0, -1).join(", ")}${t("seer:gapAnd")}${numbers[numbers.length - 1]}`;
}
function seasonsPhrase(numbers, t) {
  return numbers.length > LISTED ? t("seer:gapSeasonMany", { count: numbers.length }) : t("seer:gapSeasonList", { count: numbers.length, list: joined(numbers, t) });
}
function ofSeasonsPhrase(numbers, t) {
  return numbers.length > LISTED ? t("seer:gapOfSeasonMany", { count: numbers.length }) : t("seer:gapOfSeasonList", { count: numbers.length, list: joined(numbers, t) });
}
function gapText(gaps, t, form) {
  if (!gaps) return null;
  const { missing, partial } = gaps;
  if (missing.length === 0 && partial.length === 0) return null;
  if (form === "short") {
    if (partial.length === 0) return t("seer:gapShortSeasons", { count: missing.length });
    if (missing.length === 0) return t("seer:gapShortEpisodes");
    return t("seer:gapShortBoth", { count: missing.length });
  }
  if (partial.length === 0) return t("seer:gapLongSeasons", { what: seasonsPhrase(missing, t) });
  if (missing.length === 0) return t("seer:gapLongEpisodes", { of: ofSeasonsPhrase(partial, t) });
  return t("seer:gapLongBoth", { what: seasonsPhrase(missing, t), of: ofSeasonsPhrase(partial, t) });
}

// src/utils/profiles-for.ts
function profilesFor(all, mediaType, isAnime) {
  return all.filter((p) => {
    const target = p.targetMediaType ?? "all";
    if (!mediaType) return true;
    if (mediaType === "movie") return target === "all" || target === "movie";
    if (isAnime) return target === "all" || target === "tv" || target === "anime";
    return target === "all" || target === "tv";
  });
}

// server/views/models/request-actions.ts
var enc = encodeURIComponent;
function seasonsField(request, t) {
  const seasons = request.seasons ?? [];
  if (seasons.length === 0) return [];
  return [{
    kind: "checkboxes",
    key: "seasons",
    label: t("seasonActionSelected"),
    options: [...seasons].sort((a, b) => a - b).map((n) => ({
      value: n,
      label: t("progressSeason", { season: n }),
      checked: true,
      disabled: false
    }))
  }];
}
function profileField(request, profiles, t) {
  const usable = profilesFor(profiles, request.mediaType, request.isAnime);
  if (usable.length === 0) return [];
  return [{
    kind: "select",
    key: "profileId",
    label: t("profileLabel"),
    value: request.profileId ?? null,
    options: usable.map((p) => ({ value: p.id, label: p.name }))
  }];
}
function deleteConfirm(request, t) {
  const hasSeasons = (request.seasons?.length ?? 0) > 0;
  return {
    title: hasSeasons ? t("seasonActionDeleteTitle") : t("confirmDelete"),
    message: null,
    fields: [
      ...seasonsField(request, t),
      { kind: "toggle", key: "deleteFiles", label: t("deleteAlsoFiles"), hint: t("deleteAlsoFilesHint"), value: true }
    ],
    submit: { label: t("seasonActionConfirm"), tone: "danger" }
  };
}
function retryConfirm(request, profiles, t) {
  const hasSeasons = (request.seasons?.length ?? 0) > 0;
  return {
    title: hasSeasons ? t("seasonActionRetryTitle") : t("confirmRetry"),
    message: null,
    fields: [
      ...seasonsField(request, t),
      ...profileField(request, profiles, t),
      { kind: "toggle", key: "forceRedownload", label: t("forceRedownload"), hint: t("forceRedownloadHint"), value: false }
    ],
    submit: { label: t("seasonActionConfirm"), tone: "primary" }
  };
}
function markConfirm(request, t) {
  const targets = ["available", ...request.mediaType === "tv" ? ["partial"] : [], "processing", "unknown"];
  const key = {
    available: "markAsAvailable",
    partial: "markAsPartial",
    processing: "markAsProcessing",
    unknown: "markAsUnknown"
  };
  return {
    title: t("markAs"),
    message: null,
    fields: [{
      kind: "select",
      key: "status",
      label: t("markAs"),
      value: "available",
      options: targets.map((value2) => ({ value: value2, label: t(key[value2]) }))
    }],
    submit: { label: t("seasonActionConfirm"), tone: "primary" }
  };
}
function requestAction(action2, request, profiles, t) {
  const title = { mediaType: request.mediaType, tmdbId: request.tmdbId };
  const path = `/requests/${enc(request.id)}`;
  const label = action2 === "retryDelete" && request.status === "deleting" ? t("action_retryDeleteForce") : t(`action_${action2}`);
  switch (action2) {
    case "open":
      return {
        kind: "view",
        id: action2,
        label,
        style: "plain",
        presentation: "sheet",
        view: { path: "/views/title", params: { title: `${request.mediaType}:${request.tmdbId}` } }
      };
    case "watch":
      return { kind: "host", id: action2, label, style: "primary", host: { type: "title", act: "play", title } };
    case "addSeasons":
      return {
        kind: "view",
        id: action2,
        label,
        style: "plain",
        presentation: "sheet",
        view: { path: "/views/title", params: { title: `tv:${request.tmdbId}`, locked: (request.seasons ?? []).join(","), profile: request.profileId ?? "" } }
      };
    case "retry":
      return {
        kind: "call",
        id: action2,
        label,
        style: "secondary",
        method: "POST",
        path: `${path}/retry`,
        confirm: retryConfirm(request, profiles, t),
        feedback: { success: t("requestRetried"), error: t("requestRetryError") }
      };
    case "mark":
      return {
        kind: "call",
        id: action2,
        label,
        style: "plain",
        method: "POST",
        path: `${path}/mark`,
        confirm: markConfirm(request, t),
        feedback: { success: t("markedSuccess"), error: t("markedError") }
      };
    case "retryDelete":
      return {
        kind: "call",
        id: action2,
        label,
        style: "plain",
        method: "POST",
        path: `${path}/retry-delete`,
        feedback: { success: t("requestDeleting"), error: t("requestDeleteError") }
      };
    case "forget":
      return {
        kind: "call",
        id: action2,
        label,
        style: "plain",
        method: "POST",
        path: `${path}/forget`,
        feedback: { success: t("requestForgotten", { title: request.title }), error: t("requestForgetError") }
      };
    case "delete":
      return {
        kind: "call",
        id: action2,
        label,
        style: "danger",
        method: "DELETE",
        path,
        confirm: deleteConfirm(request, t),
        feedback: { success: t("requestDeleting"), error: t("requestDeleteError") }
      };
  }
}
function requestMenu(request, profiles, t) {
  return availableActions(request).map((action2) => requestAction(action2, request, profiles, t));
}
function requestPrimary(request, profiles, t) {
  const action2 = primaryAction(request);
  if (!action2) return null;
  const model = requestAction(action2, request, profiles, t);
  return action2 === "watch" ? { ...model, label: t("watch") } : { ...model, label: t("retry") };
}

// src/utils/group-downloads.ts
function aggregatePercent(episodes) {
  let size = 0;
  let left = 0;
  let sized = 0;
  for (const e of episodes) {
    if (e.size != null && e.sizeLeft != null) {
      size += e.size;
      left += e.sizeLeft;
      sized++;
    }
  }
  if (sized === 0 || size === 0) return null;
  return Math.min(100, Math.max(0, (size - left) / size * 100));
}
function groupBySeason(items, requestedSeasons) {
  const bySeason = /* @__PURE__ */ new Map();
  for (const item of items ?? []) {
    const key = item.seasonNumber ?? null;
    const bucket = bySeason.get(key);
    if (bucket) bucket.push(item);
    else bySeason.set(key, [item]);
  }
  for (const season of requestedSeasons ?? []) {
    if (!bySeason.has(season)) bySeason.set(season, []);
  }
  const groups = [];
  for (const [seasonNumber, episodes] of bySeason) {
    const sorted = episodes.slice().sort((a, b) => (a.episodeNumber ?? 0) - (b.episodeNumber ?? 0));
    groups.push({
      seasonNumber,
      episodes: sorted,
      percent: aggregatePercent(sorted),
      waiting: sorted.length === 0,
      validating: sorted.length > 0 && sorted.every((e) => e.validating)
    });
  }
  return groups.sort((a, b) => {
    if (a.seasonNumber == null) return 1;
    if (b.seasonNumber == null) return -1;
    return a.seasonNumber - b.seasonNumber;
  });
}

// server/views/models/request-progress.ts
function caption(download, ctx, t) {
  const paused = download.status === "paused" || download.status === "delay";
  if (download.validating) return t("progressValidating");
  const parts = [];
  if (download.size) parts.push(`${bytesOf(download.size - (download.sizeLeft ?? 0), ctx)} / ${bytesOf(download.size, ctx)}`);
  const eta = etaOf2(download.etaSeconds, ctx);
  if (eta && !paused) parts.push(t("progressRemaining", { eta }));
  if (paused) parts.push(t("progressPaused"));
  return parts.join(" \xB7 ");
}
function progressModel(download, at, ctx, t) {
  const validating = download.validating === true;
  return {
    percent: download.percent,
    etaSeconds: download.etaSeconds,
    at,
    paused: download.status === "paused" || download.status === "delay",
    validating,
    caption: caption(download, ctx, t),
    hint: download.percent == null && !validating ? t("progressSearching") : null
  };
}
function seasonProgress(downloads, requestedSeasons, at, ctx, t) {
  const episodes = downloads?.length ?? 0;
  if (episodes <= 1 && (requestedSeasons?.length ?? 0) <= 1) return [];
  return groupBySeason(downloads, requestedSeasons).map((season) => ({
    seasonNumber: season.seasonNumber,
    label: season.seasonNumber == null ? t("progressNoSeason") : t("progressSeason", { season: season.seasonNumber }),
    waiting: season.waiting,
    waitingLabel: season.waiting ? t("progressSeasonWaiting") : null,
    progress: season.waiting ? null : {
      percent: season.percent,
      etaSeconds: null,
      at,
      paused: false,
      validating: season.validating,
      caption: season.validating ? t("statusValidating") : t("progressEpisodes", { count: season.episodes.length }),
      hint: null
    }
  }));
}

// server/views/models/journey.ts
var AT = {
  requested: { step: 0 },
  downloading: { step: 1 },
  stalled: { step: 1, error: true },
  importing: { step: 2 },
  partial: { step: 3 },
  available: { step: 4 }
};
var STEPS = ["journeyRequested", "journeyComing", "journeyFiling", "journeyHere"];
function arrivalHint(etaSeconds, ctx, t) {
  if (etaSeconds == null || !Number.isFinite(etaSeconds) || etaSeconds < 0) return null;
  const at = new Date(ctx.now.getTime() + etaSeconds * 1e3);
  const day = dayIn(at, ctx.timeZone);
  const time = airTimeOf(at.toISOString(), ctx);
  return day === todayOf(ctx) ? t("arrivesAt", { time }) : t("arrivesOn", { day: shortDayLabel(day, ctx, t).toLocaleLowerCase(ctx.lang), time });
}
function journeyOf(state2, etaSeconds, ctx, t) {
  if (!state2) return null;
  const at = AT[state2];
  const steps = STEPS.map((key, index) => ({
    label: t(key),
    state: index < at.step ? "done" : index > at.step ? "todo" : at.error ? "error" : "current"
  }));
  return { steps, hint: state2 === "downloading" ? arrivalHint(etaSeconds, ctx, t) : null };
}
function revealOf(state2, percent, gaps = null, seasons = null) {
  switch (state2) {
    case "requested":
      return 0;
    case "downloading":
    case "stalled":
      return percent == null ? 0 : Math.min(1, Math.max(0, percent / 100));
    case "importing":
    case "available":
      return 1;
    case "partial": {
      const asked = seasons?.length ?? 0;
      if (!gaps || asked === 0) return null;
      const missing = gaps.missing.filter((n) => seasons.includes(n)).length;
      const partial = gaps.partial.filter((n) => seasons.includes(n)).length;
      return Math.max(0, (asked - missing - partial / 2) / asked);
    }
    default:
      return null;
  }
}

// server/views/models/request-row.ts
function subtitle(request, t) {
  const parts = [t(request.mediaType === "tv" ? "typeSeries" : "typeMovie")];
  if (request.year) parts.push(request.year);
  if (request.seasons && request.seasons.length > 0) {
    parts.push(t("seasonsShort", { seasons: request.seasons.join(", "), count: request.seasons.length }));
  }
  return parts.join(" \xB7 ");
}
function requestRow(input, ctx, t) {
  const { request, progress: progress2, progressAt } = input;
  const { status, detail } = requestView(request, progress2, {
    eta: (seconds) => etaOf2(seconds, ctx),
    day: (iso) => dayMonthOf(iso, ctx)
  });
  const download = progress2?.download;
  const date = dayMonthOf(request.createdAt, ctx) ?? "";
  const gaps = !detail && status?.state === "partial" ? gapText(restrictGaps(input.gaps, request.seasons), t, "long") : null;
  return {
    id: request.id,
    title: request.title || t("untitled"),
    // Le bureau en fait un mur d'affiches : une image à leur taille.
    posterUrl: tmdbImage(request.posterPath, ctx.platform === "desktop" ? "w342" : "w185"),
    subtitle: subtitle(request, t),
    requested: input.showRequester ? t("requestedByOn", { name: request.username || "?", date }) : t("requestedOn", { date }),
    state: stateBadge(status, ctx.platform, t),
    detail: detail ? { text: t(detail.key, detail.params), tone: detail.tone } : null,
    gaps,
    progress: download ? progressModel(download, progressAt, ctx, t) : null,
    journey: journeyOf(status?.state, download?.etaSeconds, ctx, t),
    reveal: revealOf(status?.state, download?.percent ?? status?.percent, input.gaps, request.seasons),
    seasons: download ? seasonProgress(progress2?.downloads, request.seasons, progressAt, ctx, t) : [],
    error: request.status === "failed" ? request.lastError : null,
    nextRelease: input.nextRelease ? { label: input.nextRelease.label, view: { path: "/views/hub", params: { tab: "calendar", date: input.nextRelease.date, scope: "mine" } } } : null,
    primary: requestPrimary(request, input.profiles, t),
    menu: requestMenu(request, input.profiles, t),
    selectable: canSelectRequest(request),
    highlighted: input.highlighted
  };
}

// server/views/models/server-queue.ts
function serverQueue(items, unreachable, at, ctx, t) {
  return {
    title: t("downloadsTab"),
    subtitle: t("downloadsSubtitle"),
    unreachable: unreachable.length > 0 ? t("downloadsUnreachable", { service: unreachable.join(", ") }) : null,
    empty: items.length === 0 ? t("downloadsEmpty") : null,
    items: items.map((entry) => {
      const parts = [];
      if (entry.validating) parts.push(t("progressValidating"));
      else {
        if (entry.size) parts.push(bytesOf(entry.size, ctx));
        const eta = etaOf2(entry.etaSeconds, ctx);
        if (eta && !entry.paused) parts.push(t("progressRemaining", { eta }));
        if (entry.paused) parts.push(t("progressPaused"));
      }
      if (entry.warning) parts.push(entry.warning);
      const code = episodeLabel(entry.seasonNumber, entry.episodeNumber);
      return {
        id: entry.id,
        title: entry.title,
        detail: [code, entry.episodeTitle].filter(Boolean).join(" \xB7 ") || t(entry.mediaType === "movie" ? "typeMovie" : "typeSeries"),
        progress: {
          percent: entry.percent,
          etaSeconds: entry.etaSeconds,
          at,
          paused: entry.paused,
          validating: entry.validating,
          caption: parts.join(" \xB7 "),
          hint: null
        }
      };
    })
  };
}

// server/views/models/requests-page.ts
var SECTION_TITLE = {
  active: "groupActive",
  partial: "groupPartial",
  available: "groupAvailable",
  attention: "groupAttention",
  archived: "groupArchived"
};
function withLiveStatus(list, live) {
  return list.map((r) => {
    const status = live.get(r.id)?.status;
    return status && status !== r.status ? { ...r, status } : r;
  });
}
function nextReleases(items, ctx, t) {
  const from = todayOf(ctx);
  const out = /* @__PURE__ */ new Map();
  for (const item of [...items].sort((a, b) => a.date.localeCompare(b.date))) {
    if (item.date < from || out.has(item.tmdbId)) continue;
    const what = item.kind === "episode" ? episodeLabel(item.seasonNumber, item.episodeNumber) : "";
    out.set(item.tmdbId, { label: [shortDayLabel(item.date, ctx, t), what].filter(Boolean).join(" \xB7 "), date: item.date });
  }
  return out;
}
function filterChips(counts, filter, isAdmin, t) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const chip2 = (value2, key, count) => ({ value: value2, label: t(key), count, selected: filter === value2 });
  return [
    chip2("all", "reqFilterAll", total),
    chip2("active", "reqFilterActive", counts.active),
    ...counts.partial > 0 ? [chip2("partial", "reqFilterPartial", counts.partial)] : [],
    chip2("available", "reqFilterAvailable", counts.available),
    ...counts.attention > 0 ? [chip2("attention", "reqFilterAttention", counts.attention)] : [],
    ...isAdmin ? [chip2("server", "serverQueue")] : []
  ];
}
function requestsRefresh(data) {
  if (data.metaPending > 0) return 4e3;
  const items = [...data.progress.values()];
  if (items.some((p) => p.download)) return 1e4;
  return items.length > 0 ? 3e4 : 6e4;
}
function requestsPage2(params, data, ctx, t) {
  const isAdmin = ctx.user.isAdmin;
  const everyone = isAdmin && params.scope === "all";
  const all = withLiveStatus(data.list, data.progress);
  const filtered = all.filter((r) => (params.type === "all" || r.mediaType === params.type) && matchesRequestQuery(r, params.query, everyone));
  const groups = groupRequests(filtered, (id) => Boolean(data.progress.get(id)?.download));
  const next = nextReleases(data.upcoming, ctx, t);
  const visible2 = params.filter === "all" || params.filter === "server" ? GROUP_ORDER : [params.filter];
  const sections = params.filter === "server" ? [] : visible2.flatMap((group2) => {
    const list = groups.get(group2) ?? [];
    if (list.length === 0) return [];
    const collapsed = group2 === "archived" && params.filter === "all" && !params.showArchived ? { label: t("showArchived", { count: list.length }) } : null;
    const rows = collapsed ? [] : list.map((request) => requestRow({
      request,
      progress: data.progress.get(request.id),
      progressAt: data.progressAt,
      gaps: request.mediaType === "tv" ? data.gaps[request.tmdbId] ?? null : null,
      nextRelease: request.mediaType === "tv" ? next.get(request.tmdbId) ?? null : null,
      profiles: data.profiles,
      showRequester: everyone,
      highlighted: request.id === params.focusId
    }, ctx, t));
    return [{ group: group2, title: t(SECTION_TITLE[group2]), count: list.length, collapsed, rows }];
  });
  const noRequests = data.list.length === 0;
  const discover2 = {
    kind: "view",
    id: "discover",
    label: t("discoverButton"),
    style: "primary",
    presentation: "push",
    view: { path: "/views/hub", params: { tab: "discover" } }
  };
  const empty2 = noRequests ? { title: t(everyone ? "requestsAllEmptyTitle" : "requestsEmptyTitle"), hint: t(everyone ? "requestsAllEmptyHint" : "requestsEmptyHint"), action: discover2 } : params.filter !== "server" && filtered.length === 0 ? { title: t("requestsNothingFiltered"), hint: null, action: null } : null;
  return {
    scope: isAdmin ? {
      label: t("requestsScope"),
      value: params.scope,
      options: [
        { value: "mine", label: t("scopeMine"), selected: params.scope === "mine" },
        { value: "all", label: t("scopeEveryone"), selected: params.scope === "all" }
      ]
    } : null,
    filters: noRequests ? [] : filterChips(countByGroup(data.byStatus), params.filter, isAdmin, t),
    types: noRequests || params.filter === "server" ? null : [
      { value: "movie", label: t("filterMovies"), selected: params.type === "movie" },
      { value: "tv", label: t("filterSeries"), selected: params.type === "tv" }
    ],
    search: { value: params.query, placeholder: t(everyone ? "searchAllRequestsPlaceholder" : "searchRequestsPlaceholder") },
    sections,
    serverQueue: isAdmin && params.filter === "server" && data.queue ? serverQueue(data.queue.items, data.queue.unreachable, data.queue.updatedAt, ctx, t) : null,
    bulk: {
      selectLabel: t("bulkSelect"),
      cancelLabel: t("bulkCancel"),
      selectionKey: "ids",
      actions: [
        { kind: "call", id: "bulkRetry", label: t("bulkRetry", { count: "{count}" }), style: "secondary", method: "POST", path: "/requests/bulk-retry" },
        { kind: "call", id: "bulkDelete", label: t("bulkDelete", { count: "{count}" }), style: "danger", method: "POST", path: "/requests/bulk-delete" }
      ]
    },
    empty: empty2,
    refreshAfterMs: requestsRefresh(data)
  };
}

// server/views/models/search-page.ts
function personOpen(id, name) {
  return { kind: "view", id: "person", label: name, style: "plain", presentation: "sheet", view: { path: "/views/person", params: { id: String(id) } } };
}
function department(dept, t) {
  if (!dept) return null;
  const text3 = t(`dept_${dept}`);
  return text3 === `dept_${dept}` ? dept : text3;
}
function personChip(p, t) {
  return {
    id: p.id,
    name: p.name,
    imageUrl: tmdbImage(p.profilePath, "w185"),
    department: department(p.knownForDepartment, t),
    knownFor: p.knownFor.map((k) => k.title ?? k.name ?? "").filter(Boolean).slice(0, 4),
    open: personOpen(p.id, p.name)
  };
}
function searchPage(raw, hideMasked, titles2, platform, t) {
  const maskedCount = countMasked(raw);
  const data = hideMasked ? withoutMasked(raw) : raw;
  const card2 = (quick) => (item) => posterCard({
    item,
    status: titles2.statusOf(item),
    marks: titles2.marksOf(`${item.mediaType}:${item.id}`),
    freeSeasons: titles2.hasFreeSeasons(item.id),
    caption: channelCaption(titles2, item),
    maskedAllowed: titles2.maskedAllowed,
    quickRequest: quick
  }, platform, t);
  let top = null;
  if (data.top?.kind === "media") {
    const item = data.top.item;
    top = {
      kind: "media",
      label: t("topResult"),
      card: card2(true)(item),
      backdropUrl: tmdbImage(item.backdropPath, "w1280"),
      overview: item.overview ?? null,
      typeLabel: t(item.mediaType === "tv" ? "typeSeries" : "typeMovie"),
      moreInfo: t("moreInfo")
    };
  } else if (data.top?.kind === "person") {
    const person = personChip(data.top.person, t);
    top = {
      kind: "person",
      label: t("topResult"),
      person,
      works: data.top.person.knownFor.slice(0, 4).map(card2(true)),
      more: { ...person.open, label: t("seeFilmography"), style: "secondary" }
    };
  }
  const nothing2 = !data.top && data.movies.length === 0 && data.series.length === 0 && data.people.length === 0;
  return {
    correction: data.correction ? {
      text: `${t("resultsFor")} \xAB ${data.searched} \xBB`,
      instead: {
        kind: "view",
        id: "exact",
        label: t("searchInstead", { query: data.query }),
        style: "plain",
        presentation: "push",
        view: { path: "/views/hub", params: { q: data.query, exact: "1" } }
      }
    } : null,
    notice: data.indexing ? t("searchIndexing") : null,
    top,
    facets: data.facets.length > 0 ? { label: t("browseBy"), items: data.facets.map((f) => f.kind === "genre" ? {
      label: `${f.label} \xB7 ${t(f.mediaType === "movie" ? "filterMovies" : "filterSeries")}`,
      logoUrl: null,
      open: catalogAction(`genre-${f.id}`, f.label, { preset: `genre:${f.mediaType}:${f.id}`, from: "discover" })
    } : {
      label: f.logoPath ? f.label : `${f.label} \xB7 ${t("platform")}`,
      logoUrl: tmdbImage(f.logoPath, "w92"),
      open: catalogAction(`provider-${f.id}`, f.label, { preset: `provider:movies:${f.id}`, from: "discover" })
    }) } : null,
    people: data.people.length > 0 ? { title: t("resultsPeople"), items: data.people.map((p) => personChip(p, t)) } : null,
    movies: data.movies.length > 0 ? { title: t("resultsMovies"), cards: data.movies.map(card2(true)) } : null,
    // Les séries de la recherche n'ont pas le « + » rapide (le bundle non plus).
    series: data.series.length > 0 ? { title: t("resultsSeries"), cards: data.series.map(card2(false)) } : null,
    more: data.hasMore ? { label: t("searchMore"), params: { page: String(data.page + 1) } } : null,
    masked: maskedCount > 0 ? {
      text: hideMasked ? t("blockedHidden", { count: maskedCount }) : t("blockedShownCount", { count: maskedCount }),
      toggle: { label: t(hideMasked ? "blockedShowAnyway" : "blockedHideAgain"), params: { masked: hideMasked ? "" : "hide" } }
    } : null,
    empty: nothing2 ? { title: t("searchNothing", { query: data.query }), hint: t("searchNothingHint"), action: null } : null
  };
}

// server/views/read-params.ts
function readRequestsParams(query, isAdmin) {
  const filter = oneOf(query.filter, ["all", "active", "partial", "available", "attention", "archived", "server"], "all");
  return {
    scope: isAdmin ? oneOf(query.scope, ["mine", "all"], "mine") : "mine",
    filter: filter === "server" && !isAdmin ? "all" : filter,
    type: oneOf(query.type, ["all", "movie", "tv"], "all"),
    query: text2(query.q).trim(),
    showArchived: flag(query.archived),
    focusId: text2(query.focus, 80) || null
  };
}
function readCalendarParams(query) {
  const scope = oneOf(query.scope, ["mine", "everyone", "all"], "mine");
  const days = Number(query.days);
  return {
    scope,
    layout: oneOf(query.layout, ["week", "list", "month"], "week"),
    anchor: dateParam(query.date),
    // Par paliers de 60 jours, un an au plus : une fenêtre bornée.
    listDays: Number.isInteger(days) && days > 0 ? Math.min(Math.ceil(days / LIST_DAYS) * LIST_DAYS, 360) : LIST_DAYS,
    showPast: flag(query.past),
    filters: readReleasesFilters(query, scope === "all")
  };
}

// src/utils/region.ts
var REGION_BY_LANGUAGE = {
  fr: "FR",
  en: "US",
  de: "DE",
  es: "ES",
  it: "IT",
  pt: "BR",
  ja: "JP"
};
function regionForLanguage(lang, fallback) {
  return REGION_BY_LANGUAGE[lang.slice(0, 2).toLowerCase()] ?? fallback;
}

// server/views/sources/calendar-source.ts
async function loadCalendarData(fetch2, params, ctx) {
  const { from, to } = calendarWindow(params, ctx);
  const region = regionForLanguage(ctx.lang, "FR");
  const [personal, global, providers] = await Promise.all([
    fetch2.get("/calendar/personal", {
      region,
      from,
      to,
      all: "1",
      everyone: params.scope === "everyone" ? "1" : void 0
    }),
    params.scope === "all" ? fetch2.get("/calendar/global", { region, from, to }) : Promise.resolve(null),
    fetch2.get("/calendar/providers", { region })
  ]);
  return {
    personal: personal?.items ?? [],
    global: global?.items ?? [],
    partial: Boolean(personal?.partial || global?.partial),
    providers: providers?.results ?? []
  };
}

// src/browse/mix-slots.ts
function locate(index, a, b) {
  const pair2 = (i) => i % 2 === 0 ? { source: 0, offset: i / 2 } : { source: 1, offset: (i - 1) / 2 };
  if (a === null || b === null) return pair2(index);
  const shared = Math.min(a, b);
  if (index < 2 * shared) return pair2(index);
  return { source: a > b ? 0 : 1, offset: shared + (index - 2 * shared) };
}
function sourceRanges(from, to, a, b) {
  const ranges = [null, null];
  for (let i = Math.max(0, from); i <= to; i++) {
    const { source: source2, offset } = locate(i, a, b);
    const cur = ranges[source2];
    ranges[source2] = cur ? [Math.min(cur[0], offset), Math.max(cur[1], offset)] : [offset, offset];
  }
  return ranges;
}

// src/utils/as-media.ts
var REQUEST_TO_MEDIA = {
  queued: 2,
  processing: 2,
  sent_to_seer: 2,
  retry_pending: 2,
  approved: 3,
  unavailable: 3,
  downloading: 3,
  partially_available: 4,
  available: 5
};
function calendarAsMedia(item) {
  const movie = item.mediaType === "movie";
  const status = item.requestStatus ? REQUEST_TO_MEDIA[item.requestStatus] : void 0;
  return {
    ...status !== void 0 ? { mediaInfo: { status } } : {},
    id: item.tmdbId,
    mediaType: item.mediaType,
    ...movie ? { title: item.title, releaseDate: item.date } : { name: item.title, firstAirDate: item.date },
    posterPath: item.posterPath ?? void 0,
    backdropPath: item.backdropPath ?? void 0,
    overview: item.overview ?? void 0
  };
}

// src/hub/marks-merge.ts
var LIBRARY = 1;
var WATCHED = 2;
var WATCHLIST = 4;
var LIKED = 8;
var PENDING = 16;
function toMarks(bits, score2) {
  return {
    library: (bits & LIBRARY) !== 0,
    watched: (bits & WATCHED) !== 0,
    watchlist: (bits & WATCHLIST) !== 0,
    liked: (bits & LIKED) !== 0,
    score: score2 >= 1 && score2 <= 10 ? score2 : null,
    pending: (bits & PENDING) !== 0
  };
}

// server/views/sources/late.ts
var SOON_MS = 2e3;
var STEPS_MS = [SOON_MS, 3e3, 6e3, 15e3, 3e4];
var FORGET_MS = 9e4;
var MAX_VIEWS = 500;
var streaks = /* @__PURE__ */ new Map();
var trailing = /* @__PURE__ */ new Map();
function put2(known, key, value2) {
  known.delete(key);
  known.set(key, value2);
  for (const old of known.keys()) {
    if (known.size <= MAX_VIEWS) break;
    known.delete(old);
  }
}
var Late = class {
  /** `view` : la vue et qui la regarde — ses relectures se comptent ensemble. */
  constructor(view = "") {
    this.view = view;
  }
  missing = false;
  /** Quelque chose manque, ou date : la vue se relira bientôt. */
  note() {
    this.missing = true;
  }
  get any() {
    return this.missing;
  }
  /** Le résultat s'il vient en `ms`, sinon `null` — noté. */
  async within(reading2, ms2) {
    let timer3;
    const patience = new Promise((ok) => {
      timer3 = setTimeout(() => ok(LATE), ms2);
    });
    reading2.catch(() => void 0);
    const first = await Promise.race([reading2, patience]).finally(() => clearTimeout(timer3));
    if (first !== LATE) return first;
    this.note();
    return null;
  }
  /** Cette rangée se pose-t-elle au pied ? `late` : elle manque à cette lecture. */
  trailing(row3, late, now = Date.now()) {
    const key = `${this.view} ${row3}`;
    const at = trailing.get(key);
    if (!late && (at === void 0 || now - at >= FORGET_MS)) {
      trailing.delete(key);
      return false;
    }
    put2(trailing, key, now);
    return true;
  }
  /** Dans combien de temps relire : bientôt s'il manque quelque chose, sinon quand la vue le dit. */
  refresh(otherwise, now = Date.now()) {
    if (!this.missing) {
      streaks.delete(this.view);
      return otherwise;
    }
    const known = streaks.get(this.view);
    const times = this.view && known && now - known.at < FORGET_MS ? known.times + 1 : 0;
    put2(streaks, this.view, { times, at: now });
    const step = STEPS_MS[Math.min(times, STEPS_MS.length - 1)];
    return Math.min(step, otherwise ?? step);
  }
};
var LATE = /* @__PURE__ */ Symbol("late");

// server/views/sources/self-fetch.ts
function within(fetch2, reading2, ms2) {
  return fetch2.late && !fetch2.fresh ? fetch2.late.within(reading2, ms2) : reading2;
}
var FORWARDED = ["authorization", "cookie", "user-agent", "x-forwarded-for", "x-real-ip"];
function queryString(query) {
  const params = new URLSearchParams();
  for (const [key, value2] of Object.entries(query ?? {})) if (value2 !== void 0) params.set(key, value2);
  const text3 = params.toString();
  return text3 ? `?${text3}` : "";
}
function viewKey(origin) {
  const user = origin.user?.userId ?? "";
  return `${user}:${origin.url.replace(/([?&])fresh=1(&|$)/, "$1")}`;
}
var CATALOG = "/seerr/";
function selfFetch(app, origin, late = new Late(viewKey(origin))) {
  const headers = {};
  for (const name of FORWARDED) {
    const value2 = origin.headers[name];
    if (typeof value2 === "string") headers[name] = value2;
  }
  const fresh = origin.query?.fresh === "1";
  const ask2 = async (path, query) => {
    const kept = path.startsWith(CATALOG) ? { ...query, _keep: "1", _fresh: fresh ? "1" : void 0 } : query;
    const res = await app.inject({ method: "GET", url: `${app.prefix}${path}${queryString(kept)}`, headers });
    if (res.headers[STALE_HEADER] === "1") late.note();
    return res;
  };
  const read2 = async (path, query) => {
    try {
      const res = await ask2(path, query);
      let body = null;
      try {
        body = res.json();
      } catch {
        body = null;
      }
      return { status: res.statusCode, body };
    } catch {
      return { status: 0, body: null };
    }
  };
  const post = async (path, body) => {
    try {
      const res = await app.inject({ method: "POST", url: `${app.prefix}${path}`, headers: { ...headers, "content-type": "application/json" }, payload: JSON.stringify(body) });
      return res.statusCode >= 200 && res.statusCode < 300 ? res.json() : null;
    } catch {
      return null;
    }
  };
  return {
    read: read2,
    post,
    fresh,
    late,
    async get(path, query) {
      try {
        const res = await ask2(path, query);
        if (res.statusCode < 200 || res.statusCode >= 300) return null;
        return res.json();
      } catch {
        return null;
      }
    }
  };
}

// server/views/sources/title-context.ts
var ASIDE_MS = 150;
function emptyTitleContext() {
  return { statusOf: (item) => stateFromMedia(item.mediaInfo), marksOf: () => null, gapsOf: () => null, hasFreeSeasons: () => false, maskedAllowed: false, specialSeasons: false, isAdmin: false };
}
function buildTitleContext(requests, progress2, marks, gaps, config) {
  const live = new Map(progress2.map((p) => [p.id, p]));
  const mine = /* @__PURE__ */ new Map();
  const asked = /* @__PURE__ */ new Map();
  for (const request of requests?.results ?? []) {
    const key = `${request.mediaType}:${request.tmdbId}`;
    const status = stateFromRequest(request, live.get(request.id));
    mine.set(key, strongest(mine.get(key) ?? null, status));
    if (request.mediaType === "tv" && status !== null) {
      const before = asked.get(request.tmdbId);
      asked.set(request.tmdbId, before === null || request.seasons === null ? null : /* @__PURE__ */ new Set([...before ?? [], ...request.seasons.map(Number)]));
    }
  }
  const marksByKey = new Map((marks ?? []).map(([type, id, bits, score2]) => [`${type}:${id}`, toMarks(bits, score2)]));
  return {
    statusOf: (item) => mergeStatus(stateFromMedia(item.mediaInfo), mine.get(`${item.mediaType}:${item.id}`)),
    marksOf: (key) => marksByKey.get(key) ?? (marks === null ? void 0 : null),
    hasFreeSeasons: (tmdbId) => {
      const seasons = asked.get(tmdbId);
      return requests !== null && seasons !== null && (gaps[String(tmdbId)]?.missing ?? []).some((n) => !seasons?.has(n));
    },
    gapsOf: (tmdbId) => gaps[String(tmdbId)] ?? null,
    maskedAllowed: config?.maskedRequests === true,
    specialSeasons: config?.specialSeasons === true,
    isAdmin: config?.isAdmin === true
  };
}
async function loadTitleContext(fetch2) {
  const aside = [
    fetch2.get("/requests/progress"),
    // Après un geste de l'app, la bibliothèque du compte se relit chez Jellyfin (`/marks?fresh=1`).
    fetch2.get("/marks", fetch2.fresh ? { fresh: "1" } : void 0),
    fetch2.get("/series/gaps")
  ];
  const [requests, config] = await Promise.all([
    fetch2.get("/requests", { page: "1", limit: "100" }),
    fetch2.get("/config")
  ]);
  const [progress2, marks, gaps] = await Promise.all([
    within(fetch2, aside[0], ASIDE_MS),
    within(fetch2, aside[1], ASIDE_MS),
    within(fetch2, aside[2], ASIDE_MS)
  ]);
  return buildTitleContext(requests, progress2?.items ?? [], marks && !marks.partial ? marks.items : null, gaps?.items ?? {}, config);
}

// server/views/models/discover-strips.ts
var MAX_TILES = 14;
var tab = (id, label, params) => ({ kind: "view", id, label, style: "plain", presentation: "push", view: { path: "/views/hub", params } });
function requestsStrip(list, progress2, gaps, activeCount, ctx, t) {
  if (list.length === 0) {
    return { kind: "howItWorks", title: t("howTitle"), steps: [
      { title: t("howSearch"), text: t("howSearchText") },
      { title: t("howRequest"), text: t("howRequestText") },
      { title: t("howWatch"), text: t("howWatchText") }
    ] };
  }
  const now = ctx.now.getTime();
  const arriving4 = list.filter((r) => groupOf(r, progress2.has(r.id)) === "active");
  const arrived = list.filter((r) => recentlyArrived(r, now) && groupOf(r, progress2.has(r.id)) !== "active");
  const shown = [...arriving4, ...arrived].slice(0, MAX_TILES);
  if (shown.length === 0) return null;
  const format = { eta: (s) => etaOf2(s, ctx), day: (iso) => dayMonthOf(iso, ctx) };
  return {
    kind: "tiles",
    title: t("stripRequests"),
    subtitle: t("stripRequestsHint", { count: activeCount }),
    seeAll: tab("seeAll", t("seeAll"), { tab: "requests" }),
    tiles: shown.map((request) => {
      const { status, detail } = requestView(request, progress2.get(request.id), format);
      return {
        id: request.id,
        name: request.title || t("untitled"),
        imageUrl: tmdbImage(request.posterPath, "w342"),
        state: stateBadge(status, ctx.platform, t),
        detail: detail ? { text: t(detail.key, detail.params), tone: detail.tone } : null,
        reveal: revealOf(status?.state, progress2.get(request.id)?.download?.percent ?? status?.percent),
        gaps: request.mediaType === "tv" ? gapText(restrictGaps(gaps(request.tmdbId), request.seasons), t, "short") : null,
        open: openTitleSheet({ mediaType: request.mediaType, tmdbId: request.tmdbId }, request.title)
      };
    })
  };
}
function onePerTitle(items) {
  const seen = /* @__PURE__ */ new Set();
  return items.filter((item) => {
    const key = `${item.mediaType}:${item.tmdbId}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
function worthRequesting(item) {
  if (item.kind !== "episode" && item.kind !== "premiere") return true;
  return (item.seasonNumber ?? 0) <= 10 && (item.episodeNumber ?? 0) <= 40;
}
var KIND_KEY2 = {
  digital: "releasesKindDigital",
  theatrical: "releasesKindTheatrical",
  physical: "releasesKindPhysical",
  episode: "releasesKindEpisode",
  premiere: "releasesKindPremiere"
};
function weekStrip(mine, global, ctx, t, titles2 = emptyTitleContext()) {
  const from = todayOf(ctx);
  const own = onePerTitle(mine);
  const items = own.length > 0 ? own : onePerTitle(
    global.filter((i) => i.date >= from && i.posterPath && worthRequesting(i)).sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0)).slice(0, 40)
  ).slice(0, MAX_TILES).sort((a, b) => a.date.localeCompare(b.date));
  if (items.length === 0) return null;
  return {
    title: t(own.length > 0 ? "stripWeekMine" : "stripWeekAll"),
    subtitle: own.length > 0 ? t("stripWeekMineHint", { count: own.length }) : t("stripWeekAllHint"),
    seeAll: tab("calendar", t("openCalendar"), { tab: "calendar" }),
    cards: items.slice(0, MAX_TILES).map((item) => {
      const what = item.kind === "episode" ? episodeLabel(item.seasonNumber, item.episodeNumber) : t(KIND_KEY2[item.kind]);
      const day = shortDayLabel(item.date, ctx, t);
      const status = calendarStatus(item);
      const poster = posterCard({
        item: calendarAsMedia(item),
        status,
        marks: titles2.marksOf(`${item.mediaType}:${item.tmdbId}`),
        caption: null,
        maskedAllowed: titles2.maskedAllowed,
        quickRequest: false
      }, ctx.platform, t);
      return {
        key: item.id,
        name: item.title || t("untitled"),
        imageUrl: tmdbImage(item.posterPath, "w342"),
        ribbon: what ? `${day} \xB7 ${what}` : day,
        state: stateBadge(status, ctx.platform, t),
        open: openTitleSheet({ mediaType: item.mediaType, tmdbId: item.tmdbId }, item.title),
        poster
      };
    })
  };
}

// server/views/sources/discover-source.ts
function seerrDiscover(fetch2, path, params, lang) {
  return fetch2.get(`/seerr${path}`, { ...params, _lang: lang });
}
function rail(fetch2, id, today, lang) {
  if (id === "trending") return seerrDiscover(fetch2, "/api/v1/discover/trending", { page: "1" }, lang);
  const spec = {
    movies: { type: "movies", filters: {} },
    series: { type: "tv", filters: {} },
    anime: { type: "anime", filters: {} },
    upcoming: { type: "movies", filters: {}, upcoming: true },
    top: { type: "movies", filters: { sortBy: "vote_average", ratingMin: 7 } }
  }[id];
  const q = discoverQuery(spec.type, 1, { ...DEFAULT_FILTERS, ...spec.filters }, false, spec.upcoming ? today : void 0, "US");
  return seerrDiscover(fetch2, q.path, q.params, lang);
}
var RAILS = ["trending", "movies", "series", "upcoming", "anime", "top"];
var AFTER_MS = 90;
var ROW_MS = 1500;
async function readDiscover(fetch2, ctx) {
  const today = todayOf(ctx);
  const region = regionForLanguage(ctx.lang, "FR");
  const week = { region, from: today, to: addDays2(today, 6) };
  const rails = RAILS.map((id) => rail(fetch2, id, today, ctx.lang));
  const strips = [
    fetch2.get("/requests/progress"),
    fetch2.get("/calendar/personal", { ...week, all: "1" }),
    fetch2.get("/calendar/providers", { region })
  ];
  const requests = fetch2.get("/requests", { page: "1", limit: "100" });
  await rails[0];
  const [shown, progress2, mine, providers] = await Promise.all([
    Promise.all(rails.map((reading2) => within(fetch2, reading2, ROW_MS))),
    within(fetch2, strips[0], AFTER_MS),
    within(fetch2, strips[1], AFTER_MS),
    within(fetch2, strips[2], ROW_MS)
  ]);
  const own = ownWeek(mine, today, week.to, ctx);
  const global = own.length > 0 || !mine ? null : await within(fetch2, fetch2.get("/calendar/global", week), AFTER_MS);
  const weekLast = fetch2.late?.trailing("week", !mine || own.length === 0 && !global) ?? false;
  return {
    weekLast,
    today,
    to: week.to,
    requests: await requests,
    progress: progress2?.items ?? [],
    mine,
    global,
    providers: providers?.results ?? [],
    rails: Object.fromEntries(RAILS.map((id, i) => [id, shown[i]?.results ?? []]))
  };
}
function ownWeek(mine, from, to, ctx) {
  return applyLocalDays(mine?.items ?? [], ctx.timeZone).filter((i) => i.date >= from && i.date <= to).sort((a, b) => a.date.localeCompare(b.date));
}
function discoverData(read2, titles2, ctx, t) {
  const byId = new Map(read2.progress.map((p) => [p.id, p]));
  const list = (read2.requests?.results ?? []).map((r) => {
    const status = byId.get(r.id)?.status;
    return status && status !== r.status ? { ...r, status } : r;
  });
  const own = ownWeek(read2.mine, read2.today, read2.to, ctx);
  return {
    rails: read2.rails,
    requests: read2.requests ? requestsStrip(list, byId, titles2.gapsOf, countByGroup(read2.requests.stats?.byStatus).active, ctx, t) : null,
    week: read2.mine ? weekStrip(own, applyLocalDays(read2.global?.items ?? [], ctx.timeZone), ctx, t, titles2) : null,
    providers: read2.providers,
    weekLast: read2.weekLast
  };
}

// server/views/sources/catalog-source.ts
var PAGE_SIZE3 = 20;
var MAX_PAGES4 = 500;
var totalOf = (r) => r ? Math.min(r.totalResults ?? 0, Math.min(r.totalPages ?? 0, MAX_PAGES4) * PAGE_SIZE3) : null;
function source(fetch2, params, type, genres, ctx) {
  const releasedFrom = params.preset.upcoming ? todayOf(ctx) : void 0;
  return (page) => {
    const q = discoverQuery(type, page, { ...params.filters, genres }, false, releasedFrom, "US");
    return seerrDiscover(fetch2, q.path, q.params, ctx.lang);
  };
}
async function slice(load, from, to) {
  const first = Math.floor(from / PAGE_SIZE3) + 1;
  const last = Math.floor(to / PAGE_SIZE3) + 1;
  const pages = await Promise.all(Array.from({ length: last - first + 1 }, (_, i) => load(first + i)));
  const all = pages.flatMap((p) => p?.results ?? []);
  return all.slice(from - (first - 1) * PAGE_SIZE3, to - (first - 1) * PAGE_SIZE3 + 1);
}
async function loadCatalogPage(fetch2, params, ctx) {
  const start = (params.page - 1) * PAGE_SIZE3;
  if (params.preset.kind === "trending" && params.type === params.preset.mediaType) {
    const r = await seerrDiscover(fetch2, "/api/v1/discover/trending", { page: String(params.page) }, ctx.lang);
    return { items: r?.results ?? [], total: totalOf(r), capped: (r?.totalPages ?? 0) > MAX_PAGES4, failed: r === null };
  }
  if (params.type !== "all") {
    const r = await source(fetch2, params, params.type, params.filters.genres, ctx)(params.page);
    return { items: r?.results ?? [], total: totalOf(r), capped: (r?.totalPages ?? 0) > MAX_PAGES4, failed: r === null };
  }
  const movies = source(fetch2, params, "movies", params.filters.genres, ctx);
  const tvGenres = mapGenres(params.filters.genres, "movies", "tv");
  const seriesOff = !params.filters.genres.every((g) => mapGenres([g], "movies", "tv").length > 0);
  const series = source(fetch2, params, "tv", tvGenres, ctx);
  const [m1, s1] = await Promise.all([movies(1), seriesOff ? Promise.resolve(null) : series(1)]);
  const a = totalOf(m1) ?? 0;
  const b = seriesOff ? 0 : totalOf(s1) ?? 0;
  const end = Math.min(start + PAGE_SIZE3, a + b) - 1;
  const [ra, rb] = end >= start ? sourceRanges(start, end, a, b) : [null, null];
  const [fromMovies, fromSeries] = await Promise.all([
    ra ? slice(movies, ra[0], ra[1]) : Promise.resolve([]),
    rb ? slice(series, rb[0], rb[1]) : Promise.resolve([])
  ]);
  const items = [];
  for (let i = start; i <= end; i++) {
    const { source: which, offset } = locate(i, a, b);
    const item = which === 0 ? fromMovies[offset - (ra?.[0] ?? 0)] : fromSeries[offset - (rb?.[0] ?? 0)];
    if (item) items.push(item);
  }
  return {
    items,
    total: a + b,
    capped: (m1?.totalPages ?? 0) > MAX_PAGES4 || (s1?.totalPages ?? 0) > MAX_PAGES4,
    failed: m1 === null && (seriesOff || s1 === null)
  };
}

// server/views/models/channel.ts
function shortDate3(date, ctx) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
  const sameYear = date.slice(0, 4) === todayOf(ctx).slice(0, 4);
  return new Intl.DateTimeFormat(ctx.lang, sameYear ? { day: "numeric", month: "short", timeZone: "UTC" } : { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(/* @__PURE__ */ new Date(`${date}T12:00:00Z`));
}
function isUncharted(verdict) {
  return !!verdict && (verdict.channels?.length ?? 0) === 0 && verdict.outlook === "likely";
}
function channelOf(verdict, ctx, t) {
  const first = verdict.channels?.[0];
  if (first) {
    const date = first.date ? shortDate3(first.date, ctx) : "";
    switch (first.id) {
      case "theatrical":
        return first.released ? t("chTheater") : t("chTheaterOn", { date });
      case "digital":
        return first.released ? t("chStreaming") : t("chStreamingOn", { date });
      case "streaming":
        return t("chStreaming");
      case "physical":
        return first.released ? t("chPhysical") : t("chPhysicalOn", { date });
    }
  }
  if (verdict.kind === "not_aired") return verdict.date ? t("chAirsOn", { date: shortDate3(verdict.date, ctx) }) : t("chNotAired");
  if (verdict.kind === "upcoming" && verdict.date) return t("chReleaseOn", { date: shortDate3(verdict.date, ctx) });
  return isUncharted(verdict) ? t("chUncharted") : null;
}
var LONG = {
  physical: { out: "availPhysicalOutLong", soon: "availPhysicalSoonLong" },
  digital: { out: "availDigitalOutLong", soon: "availOnlineOnLong" },
  streaming: { out: "availStreamingNowLong", soon: "availStreamingNowLong" },
  theatrical: { out: "availInTheatersLong", soon: "availTheatricalSoonLong" }
};
function releaseLines(verdict, ctx, t) {
  const lines = verdict.channels.map((c) => t(c.released ? LONG[c.id].out : LONG[c.id].soon, { date: c.date ? shortDate3(c.date, ctx) : "" }));
  if (lines.length === 0 && verdict.kind === "not_aired") lines.push(verdict.date ? t("availAirsOnLong", { date: shortDate3(verdict.date, ctx) }) : t("availNotAiredYet"));
  if (lines.length === 0 && verdict.kind === "upcoming" && verdict.date) lines.push(t("availReleaseOnLong", { date: shortDate3(verdict.date, ctx) }));
  if (lines.length === 0 && isUncharted(verdict)) lines.push(t("availUnchartedLong"));
  return lines;
}
function outlookLine(verdict, t) {
  if (verdict.channels.length === 0) return null;
  const key = { likely: "availOutlookLikely", unlikely: "availOutlookUnlikely", not_yet: "availOutlookNotYet" }[verdict.outlook];
  return key ? t(key) : null;
}

// server/views/sources/channels.ts
var MAX = 120;
async function withChannels(fetch2, titles2, items, ctx, t) {
  const refs = [...new Map(items.filter((i) => i.mediaType === "movie" || i.mediaType === "tv").map((i) => [`${i.mediaType}:${i.id}`, { mediaType: i.mediaType, tmdbId: i.id }])).values()].slice(0, MAX);
  if (refs.length === 0 || !fetch2.post) return titles2;
  const found = await fetch2.post("/availability", { items: refs, region: regionForLanguage(ctx.lang, "FR"), wait: false });
  if ((found?.pending ?? 0) > 0) fetch2.late?.note();
  const lines = /* @__PURE__ */ new Map();
  for (const verdict of found?.results ?? []) {
    const line = channelOf(verdict, ctx, t);
    if (line) lines.set(`${verdict.mediaType}:${verdict.tmdbId}`, line);
  }
  return { ...titles2, channelOf: (key) => lines.get(key) ?? null };
}

// server/views/sources/hub-source.ts
var WEEK_MS = 15;
async function loadHubHeader(fetch2, ctx, shown) {
  const today = todayOf(ctx);
  const to = addDays2(today, 6);
  const weekRead = fetch2.get("/calendar/personal", { region: regionForLanguage(ctx.lang, "FR"), from: today, to, all: "1" });
  const [config, requests] = await Promise.all([
    fetch2.get("/config"),
    fetch2.get("/requests", { page: "1", limit: "100" }),
    shown
  ]);
  const week = await within(fetch2, weekRead, WEEK_MS);
  const days = applyLocalDays(week?.items ?? [], ctx.timeZone).filter((i) => i.date >= today && i.date <= to);
  return {
    navLabels: config?.navLabels ?? null,
    counts: { active: countByGroup(requests?.stats?.byStatus).active, week: days.length }
  };
}

// server/views/sources/requests-source.ts
var PAGE_SIZE4 = 100;
var MAX_PAGES5 = 20;
async function allRequests(fetch2, path) {
  const first = await fetch2.get(path, { page: "1", limit: String(PAGE_SIZE4) });
  if (!first) return { list: [], first: null };
  const pages = Math.min(first.pages ?? 1, MAX_PAGES5);
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, pages - 1) }, (_, i) => fetch2.get(path, { page: String(i + 2), limit: String(PAGE_SIZE4) }))
  );
  return { list: [first, ...rest].flatMap((r) => r?.results ?? []), first };
}
async function loadRequestsData(fetch2, everyone, ctx, withQueue = false) {
  const from = todayOf(ctx);
  const region = regionForLanguage(ctx.lang, "FR");
  const [requests, progress2, gaps, month, profiles, queue] = await Promise.all([
    allRequests(fetch2, everyone ? "/admin/requests" : "/requests"),
    fetch2.get(everyone ? "/admin/requests/progress" : "/requests/progress"),
    fetch2.get("/series/gaps"),
    fetch2.get("/calendar/personal", { region, from, to: addDays2(from, 30), all: "1" }),
    fetch2.get("/profiles"),
    withQueue ? fetch2.get("/downloads") : Promise.resolve(null)
  ]);
  const gapsById = {};
  for (const [id, value2] of Object.entries(gaps?.items ?? {})) gapsById[Number(id)] = value2;
  return {
    list: requests.list,
    byStatus: requests.first?.stats?.byStatus,
    progress: new Map((progress2?.items ?? []).map((p) => [p.id, p])),
    progressAt: progress2?.updatedAt ?? ctx.now.toISOString(),
    gaps: gapsById,
    upcoming: applyLocalDays(month?.items ?? [], ctx.timeZone),
    profiles: profiles?.profiles ?? [],
    metaPending: requests.first?.metaPending ?? 0,
    queue
  };
}

// server/views/contract/viewContract.ts
var VIEW_CONTRACT = 1;
var VIEW_RESERVED_PARAMS = ["lang", "client", "tz", "screen", "contract", "origin", "fresh"];

// server/views/deep-link.ts
var DEEP_LINK_KEYS = ["media", "request", "person"];
var TITLE_KEY2 = /^(movie|tv):(\d{1,10})$/;
function deepLinkOpen(query) {
  const media = text2(query.media).match(TITLE_KEY2);
  if (media) return { path: "/views/title", params: { title: `${media[1]}:${media[2]}` }, as: "sheet" };
  const request = text2(query.request).match(TITLE_KEY2);
  if (request) {
    const path = request[1] === "tv" ? "/views/seasons" : "/views/title";
    return { path, params: { title: `${request[1]}:${request[2]}` }, as: "sheet" };
  }
  const person = Number(text2(query.person));
  if (Number.isSafeInteger(person) && person > 0) return { path: "/views/person", params: { id: String(person) }, as: "sheet" };
  return null;
}

// server/views/schema/build.ts
function image(url, alt = null) {
  return url ? { url, auth: false, alt } : null;
}
var titleKey2 = (t) => `${t.mediaType}:${t.tmdbId}`;
var STATE_TONE = {
  requested: "brand",
  downloading: "info",
  importing: "info",
  stalled: "warning",
  available: "success",
  partial: "success"
};
function stateBadge2(state2, short = false) {
  if (!state2) return null;
  const label = short ? state2.shortLabel : state2.label;
  return { label: state2.percent != null ? `${label} \xB7 ${state2.percent} %` : label, tone: STATE_TONE[state2.state], icon: STATE_ICON[state2.state] };
}
var STATE_ICON = {
  requested: "clock",
  downloading: null,
  importing: "inbox",
  stalled: "alert",
  available: "check",
  partial: null
};
function stateBand(state2) {
  return state2 ? {
    label: state2.shortLabel,
    tone: STATE_TONE[state2.state],
    icon: STATE_ICON[state2.state],
    value: state2.percent != null ? state2.percent / 100 : null
  } : null;
}
function progress(p) {
  if (!p) return null;
  const timed = !p.paused && !p.validating && p.etaSeconds != null && Number.isFinite(Date.parse(p.at));
  return {
    value: p.validating ? 1 : p.percent != null ? Math.min(1, Math.max(0, p.percent / 100)) : null,
    label: [p.caption, p.hint].filter(Boolean).join(" \xB7 ") || null,
    tone: p.paused ? "warning" : "info",
    // L'ETA et l'instant de la mesure vont ensemble (contrat), sinon aucun.
    etaSec: timed ? p.etaSeconds : null,
    at: timed ? Date.parse(p.at) : null
  };
}
var STYLE = { primary: "primary", secondary: "secondary", danger: "danger", plain: "quiet" };
function value(v) {
  if (Array.isArray(v)) return v.every((x) => typeof x === "number") ? v : v.map(String);
  return v === void 0 ? null : v;
}
function field(f) {
  const base = {
    key: f.key,
    label: f.label,
    hint: null,
    placeholder: null,
    required: false,
    secretSet: false,
    min: null,
    max: null,
    step: null,
    debounceMs: null,
    change: null
  };
  switch (f.kind) {
    // Les valeurs d'un multi-choix sont des CHAÎNES (contrat) : la porte des gestes rend leurs nombres aux saisons.
    case "checkboxes":
      return {
        ...base,
        kind: "multiselect",
        hint: f.hint ? fitLine(f.hint, 200) : null,
        value: f.options.filter((o) => o.checked).map((o) => String(o.value)),
        options: f.options.map((o) => ({ value: String(o.value), label: o.label, hint: o.hint ?? null, image: null, disabled: o.disabled }))
      };
    case "toggle":
      return { ...base, kind: "toggle", hint: f.hint ? fitLine(f.hint, 200) : null, value: f.value, options: [] };
    case "select":
      return { ...base, kind: "select", value: f.value, options: f.options.map((o) => ({ value: o.value, label: o.label, hint: null, image: null, disabled: false })) };
  }
}
function confirm(c) {
  return c ? { title: c.title, text: c.message, confirm: c.submit.label, fields: c.fields.map(field) } : null;
}
function fitLine(text3, max) {
  if (text3.length <= max) return text3;
  const cut = text3.slice(0, max);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf(" : "));
  return end > 0 ? cut.slice(0, end + 1).trim() : cut.slice(0, cut.lastIndexOf(" ")).trim();
}
var FEEDBACK_KEY = "vigieOp";
function callDo(method, path, body, op) {
  const out = {};
  for (const [k, v] of Object.entries(body ?? {})) out[k] = value(v);
  if (op) out[FEEDBACK_KEY] = op;
  return { kind: "call", method, path: `/views/act${path}`, params: {}, body: out, after: "refresh" };
}
function action(a, op = null) {
  const base = {
    id: a.id,
    label: a.label,
    icon: null,
    tone: STYLE[a.style],
    disabled: false,
    ...a.pressed !== void 0 ? { pressed: a.pressed } : {}
  };
  switch (a.kind) {
    case "call":
      return { ...base, confirm: confirm(a.confirm), do: callDo(a.method, a.path, a.body, op) };
    case "view":
      return { ...base, confirm: null, do: { kind: "view", path: a.view.path, params: { ...a.view.params ?? {} }, as: a.presentation === "sheet" ? "sheet" : "page" } };
    case "host":
      return { ...base, confirm: null, do: a.host.type === "title" ? { kind: "title", act: a.host.act, title: titleKey2(a.host.title) } : { kind: "external", url: a.host.url } };
  }
}
function stateAction(id, label, set, style = "plain") {
  return { id, label, icon: null, tone: STYLE[style], confirm: null, disabled: false, do: { kind: "state", set } };
}
function empty(e) {
  return e ? { icon: null, title: e.title, text: e.hint, action: e.action ? action(e.action) : null } : null;
}

// server/views/schema/cards-doc.ts
function cardAction(a) {
  const request = a.kind === "call" && a.id === "request";
  const plus = request || a.kind === "view" && a.id === "seasons";
  return { ...action(a, request ? "request" : null), icon: plus ? "plus" : null };
}
function gridItem(card2) {
  return {
    id: card2.key,
    title: card2.name,
    // « En streaming · 2008 » : la sortie, puis l'année (`ChannelLine` du bundle).
    subtitle: [card2.channel, card2.year].filter(Boolean).join(" \xB7 ") || null,
    image: image(card2.imageUrl, card2.name),
    backdrop: image(card2.backdropUrl, card2.name),
    badges: card2.marks.slice(0, 4).map((m) => ({ label: m, tone: "neutral" })),
    band: stateBand(card2.state),
    lines: [card2.caption, card2.masked].filter((x) => Boolean(x)),
    logos: [],
    progress: null,
    // La note sur 10 : la sienne (l'app y pose aussi SES marques par le sujet), sinon celle de TMDB.
    rating: card2.rating?.value ?? null,
    subject: titleKey2(card2.title),
    open: cardAction(card2.open),
    primary: card2.primary ? cardAction(card2.primary) : null,
    actions: card2.actions.slice(0, 6).map(cardAction)
  };
}
function posterGrid(cards, row3, seeAll = null, total = null) {
  return {
    kind: "grid",
    layout: "poster",
    row: row3,
    total,
    items: cards.map(gridItem),
    empty: null,
    more: null,
    select: null,
    seeAll: seeAll ? action(seeAll) : null
  };
}

// server/views/schema/catalog-doc.ts
var field2 = (over) => ({
  hint: null,
  placeholder: null,
  required: false,
  secretSet: false,
  options: [],
  min: null,
  max: null,
  step: null,
  debounceMs: null,
  change: null,
  ...over
});
function filterSections(sheet3) {
  return sheet3.sections.map((s) => {
    switch (s.kind) {
      case "single":
        return { title: s.title, summary: s.summary, collapsed: s.summary === null, fields: [field2({
          key: s.param,
          kind: "select",
          label: s.title,
          value: s.options.find((o) => o.selected)?.value ?? "",
          options: s.options.map((o) => ({ value: o.value, label: o.label, hint: null, image: null, disabled: false }))
        })] };
      case "multi":
        return { title: s.title, summary: s.summary, collapsed: s.summary === null, fields: [field2({
          key: s.param,
          kind: "multiselect",
          label: s.title,
          hint: s.hint,
          value: s.options.filter((o) => o.selected).map((o) => o.value),
          options: s.options.slice(0, 50).map((o) => ({ value: o.value, label: o.label, hint: null, image: image(o.imageUrl, o.label), disabled: false }))
        })] };
      case "slider":
        return { title: s.title, summary: s.summary, collapsed: s.summary === null, fields: [field2({
          key: s.param,
          kind: "slider",
          label: s.title,
          hint: s.anyLabel,
          value: s.value,
          min: s.min,
          max: s.max,
          step: s.step
        })] };
      case "toggle":
        return { title: s.title, summary: null, collapsed: false, fields: [field2({ key: s.param, kind: "toggle", label: s.title, value: s.value })] };
      case "range":
        return { title: s.title, summary: s.summary, collapsed: s.summary === null, fields: [field2({
          key: s.param,
          kind: "range",
          label: s.title,
          value: s.value ?? [],
          min: s.min,
          max: s.max,
          step: s.step
        })] };
    }
  });
}
var TYPE_ICON = { all: "layers", movies: "film", movie: "film", tv: "tv", anime: "sparkle" };
function catalogNodes(page) {
  const nodes = [];
  if (page.back) nodes.push({ kind: "actions", style: "buttons", items: [action(page.back)] });
  nodes.push({ kind: "text", text: page.title, style: "title", tone: "neutral", clamp: null });
  if (page.count) nodes.push({ kind: "text", text: page.count, style: "caption", tone: "neutral", clamp: null });
  nodes.push({
    kind: "tabs",
    sticky: false,
    param: "type",
    style: "segmented",
    selected: page.types.find((t) => t.selected)?.value ?? null,
    tabs: page.types.map((t) => ({ value: t.value, label: t.label, badge: null, icon: TYPE_ICON[t.value] ?? null }))
  });
  nodes.push({ kind: "filters", live: true, resultCount: null, sections: [{ title: null, summary: null, collapsed: false, fields: [field2({
    key: page.sort.param,
    kind: "select",
    label: page.sort.label,
    value: page.sort.options.find((o) => o.selected)?.value ?? "",
    options: page.sort.options.map((o) => ({ value: o.value, label: o.label, hint: null, image: null, disabled: false }))
  })] }] });
  nodes.push({ kind: "filters", look: "chips", live: false, resultCount: page.total, sections: filterSections(page.filters) });
  if (page.pills.length > 0) {
    nodes.push({ kind: "actions", style: "buttons", items: [
      // Un bloc `actions` en garde six : cinq puces, puis « Tout effacer ».
      ...page.pills.slice(0, 5).map((p, i) => stateAction(`pill-${i}`, p.label, { ...p.remove, page: "" })),
      ...page.clearAll ? [stateAction("clear", page.clearAll.label, { ...page.clearAll.params, page: "" }, "secondary")] : []
    ] });
  }
  const grid = posterGrid(page.cards, false, null, page.total);
  nodes.push(grid.kind === "grid" ? { ...grid, empty: empty(page.empty), more: page.more ? { path: "/views/hub/more", params: page.more } : null } : grid);
  return nodes;
}
function searchNodes(page) {
  const nodes = [];
  if (page.correction) nodes.push({ kind: "notice", tone: "info", title: null, text: page.correction.text, actions: [action(page.correction.instead)] });
  if (page.notice) nodes.push({ kind: "notice", tone: "info", title: null, text: page.notice, actions: [] });
  if (page.masked) nodes.push({
    kind: "notice",
    tone: "neutral",
    title: null,
    text: page.masked.text,
    actions: [stateAction("masked", page.masked.toggle.label, page.masked.toggle.params)]
  });
  if (page.top?.kind === "media") {
    const c = page.top.card;
    const item = gridItem(c);
    const kind = [page.top.typeLabel, c.year].filter(Boolean).join(" \xB7 ");
    nodes.push({
      kind: "header",
      eyebrow: page.top.label,
      title: c.name,
      subtitle: null,
      image: image(c.imageUrl, c.name),
      backdrop: image(page.top.backdropUrl, c.name),
      meta: [kind, c.rating ? `\u2605 ${c.rating.value.toFixed(1)}` : ""].filter(Boolean),
      text: page.top.overview,
      badges: item.band ? [{ label: item.band.label, tone: item.band.tone, icon: item.band.icon }] : [],
      logos: [],
      subject: item.subject,
      open: item.open,
      actions: [...item.primary ? [item.primary] : [], ...item.open ? [{ ...item.open, label: page.top.moreInfo, tone: "secondary" }] : []]
    });
  } else if (page.top?.kind === "person") {
    const p = page.top.person;
    nodes.push({
      kind: "header",
      title: p.name,
      subtitle: page.top.label,
      image: image(p.imageUrl, p.name),
      backdrop: null,
      meta: [p.department ?? ""].filter(Boolean),
      text: null,
      badges: [],
      logos: [],
      subject: null,
      open: action(p.open),
      actions: [action(page.top.more)]
    });
    if (page.top.works.length > 0) nodes.push(posterGrid(page.top.works, true));
  }
  if (page.facets) nodes.push({ kind: "section", icon: null, title: page.facets.label, subtitle: null, collapsed: null, actions: [], children: [{
    kind: "grid",
    layout: "square",
    row: true,
    total: null,
    empty: null,
    more: null,
    select: null,
    seeAll: null,
    items: page.facets.items.map((f) => ({
      id: f.open.id,
      title: f.label,
      subtitle: null,
      image: image(f.logoUrl, f.label),
      badges: [],
      band: null,
      lines: [],
      logos: [],
      progress: null,
      rating: null,
      subject: null,
      open: action(f.open),
      primary: null,
      actions: []
    }))
  }] });
  for (const group2 of [page.movies, page.series]) {
    if (group2) nodes.push({ kind: "section", icon: null, title: group2.title, subtitle: null, collapsed: null, actions: [], children: [posterGrid(group2.cards, false)] });
  }
  if (page.people) nodes.push({ kind: "section", icon: null, title: page.people.title, subtitle: null, collapsed: null, actions: [], children: [{
    kind: "grid",
    layout: "round",
    row: true,
    total: null,
    empty: null,
    more: null,
    select: null,
    seeAll: null,
    items: page.people.items.map((p) => ({
      id: `person-${p.id}`,
      title: p.name,
      subtitle: p.department,
      image: image(p.imageUrl, p.name),
      // `PeopleRow` : le nom et le département, rien d'autre (« connu pour » n'y est pas).
      badges: [],
      band: null,
      lines: [],
      logos: [],
      progress: null,
      rating: null,
      subject: null,
      open: action(p.open),
      primary: null,
      actions: []
    }))
  }] });
  if (page.more) nodes.push({ kind: "actions", style: "buttons", items: [stateAction("more", page.more.label, page.more.params, "secondary")] });
  if (page.empty) nodes.push({ kind: "empty", empty: empty(page.empty) });
  return nodes;
}

// server/views/schema/calendar-doc.ts
function event(day, e) {
  const band = stateBand(e.state);
  return {
    id: e.id,
    date: day.date,
    time: e.time || null,
    title: e.title,
    subtitle: e.what || null,
    image: image(e.posterUrl, e.title),
    tone: band?.tone ?? "neutral",
    badges: [stateBadge2(e.state, true)].filter((b) => b !== null),
    logos: e.providers.map((p) => ({ label: p.name, image: image(p.logoUrl, p.name) })),
    subject: e.open.kind === "view" ? e.open.view.params?.title ?? null : null,
    open: action(e.open),
    ...e.backdropUrl ? { backdrop: image(e.backdropUrl, e.title) } : {}
  };
}
function calendarNodes(page, anchor) {
  const nodes = [
    {
      kind: "tabs",
      sticky: false,
      param: "scope",
      style: "segmented",
      selected: page.scope.options.find((o) => o.selected)?.value ?? null,
      tabs: page.scope.options.map((o) => ({ value: o.value, label: o.label, badge: null, icon: null }))
    },
    // Comme `CalendarToolbar` : la portée à gauche, la disposition et les filtres au BOUT de la même rangée,
    // puis la phrase de la portée.
    {
      kind: "tabs",
      sticky: false,
      param: "layout",
      style: "segmented",
      align: "end",
      selected: page.layout.options.find((o) => o.selected)?.value ?? null,
      tabs: page.layout.options.map((o) => ({ value: o.value, label: o.label, badge: null, icon: null }))
    },
    { kind: "filters", look: "chips", live: false, align: "end", resultCount: null, sections: filterSections(page.filters) },
    { kind: "text", text: page.scope.hint, style: "caption", tone: "neutral", clamp: null }
  ];
  if (page.building) nodes.push({ kind: "notice", tone: "info", title: null, text: page.building, actions: [] });
  const days = page.week ?? page.month?.weeks.flat() ?? page.list?.days ?? [];
  const mode = page.week ? "week" : page.month ? "month" : "agenda";
  nodes.push({
    kind: "calendar",
    mode,
    param: "date",
    value: anchor,
    title: page.nav?.title ?? page.layout.options.find((o) => o.selected)?.label ?? "",
    prev: page.nav?.prev.params.date ?? null,
    next: page.nav?.next.params.date ?? null,
    // Toujours dit, l'agenda compris : le client encadre ce jour-là (M-15).
    today: page.today,
    events: days.flatMap((d) => d.entries.map((e) => event(d, e))).slice(0, 500)
  });
  if (page.list) {
    nodes.push({ kind: "actions", style: "buttons", items: [
      ...page.list.past ? [stateAction("past", page.list.past.label, page.list.past.params)] : [],
      stateAction("more", page.list.more.label, page.list.more.params, "secondary")
    ] });
  }
  if (page.empty) nodes.push({ kind: "empty", empty: empty(page.empty) });
  return nodes;
}

// server/views/schema/discover-doc.ts
var ENTRANCE_ICONS = { movies: "film", tv: "tv", anime: "sparkle", filters: "filter" };
function section(title, subtitle2, children, icon = null) {
  return { kind: "section", icon, title, subtitle: subtitle2, collapsed: null, actions: [], children };
}
function discoverNodes(sections) {
  return sections.map((s) => {
    switch (s.kind) {
      case "hero":
        return { kind: "carousel", slides: s.slides.map((slide) => ({
          id: slide.key,
          eyebrow: s.eyebrow,
          title: slide.name,
          subtitle: slide.meta,
          text: slide.overview,
          backdrop: image(slide.backdropUrl, slide.name),
          poster: image(slide.posterUrl, slide.name),
          badges: slide.stateLabel ? [{ label: slide.stateLabel, tone: "info" }] : [],
          subject: slide.key,
          open: action(slide.more),
          actions: [...slide.primary ? [cardAction(slide.primary)] : [], action(slide.more)]
        })) };
      case "entrances":
        return section(s.title, s.subtitle, [{ kind: "actions", style: "tiles", items: s.tiles.map((a) => ({ ...action(a), icon: ENTRANCE_ICONS[a.id] ?? null })) }]);
      case "requests": {
        const strip = s.strip;
        if (strip.kind === "howItWorks") {
          return { kind: "steps", items: strip.steps.map((step) => ({ title: step.title, state: "todo", text: step.text, children: [] })) };
        }
        const items = strip.tiles.map((tile) => ({
          id: tile.id,
          title: tile.name,
          subtitle: tile.detail?.text ?? null,
          image: image(tile.imageUrl, tile.name),
          badges: [],
          band: stateBand(tile.state),
          lines: tile.gaps ? [tile.gaps] : [],
          logos: [],
          progress: null,
          rating: null,
          subject: null,
          open: action(tile.open),
          primary: null,
          actions: [],
          ...tile.reveal !== null ? { reveal: tile.reveal } : {}
        }));
        return section(strip.title, strip.subtitle, [{ kind: "grid", layout: "poster", row: true, total: null, items, empty: null, more: null, select: null, seeAll: action(strip.seeAll) }], "inbox");
      }
      case "week": {
        const items = s.strip.cards.map((card2) => ({
          ...gridItem(card2.poster),
          subtitle: card2.ribbon,
          lines: card2.poster.masked ? [card2.poster.masked] : []
        }));
        return section(s.strip.title, s.strip.subtitle, [{ kind: "grid", layout: "poster", row: true, total: null, items, empty: null, more: null, select: null, seeAll: action(s.strip.seeAll) }], "calendar");
      }
      case "rail":
        return section(s.title, null, [posterGrid(s.cards, true, s.seeAll)]);
      case "platforms":
        return section(s.title, s.subtitle, [{
          kind: "grid",
          layout: "square",
          row: true,
          total: null,
          empty: null,
          more: null,
          select: null,
          seeAll: null,
          items: s.tiles.map((tile, i) => ({
            id: `provider-${i}`,
            title: tile.label,
            subtitle: null,
            image: image(tile.logoUrl, tile.label),
            badges: [],
            band: null,
            lines: [],
            logos: [],
            progress: null,
            rating: null,
            subject: null,
            open: action(tile.open),
            primary: null,
            actions: []
          }))
        }]);
      // Plus de six gestes : une rangée de tuiles (un bloc `actions` en garde six).
      case "genres":
        return section(s.title, null, [{
          kind: "grid",
          layout: "square",
          row: true,
          total: null,
          empty: null,
          more: null,
          select: null,
          seeAll: null,
          items: s.tiles.map((tile) => ({
            id: tile.open.id,
            title: tile.label,
            subtitle: null,
            image: null,
            badges: [],
            band: null,
            lines: [],
            logos: [],
            progress: null,
            rating: null,
            subject: null,
            open: action(tile.open),
            primary: null,
            actions: []
          }))
        }]);
      case "browseAll":
        return { kind: "actions", style: "buttons", items: [action(s.action)] };
    }
  });
}

// server/views/schema/hub-doc.ts
var TAB_ICONS = { discover: "compass", catalog: "layers", requests: "list", calendar: "calendar" };
function hubDocument(header, shown, state2, body, refreshMs, open = null) {
  const top = [
    // La recherche AVANT les onglets, comme `HubHeader`.
    { kind: "filters", live: true, resultCount: null, sections: [{ title: null, summary: null, collapsed: false, fields: [{
      key: header.search.param,
      kind: "search",
      label: header.search.placeholder,
      hint: null,
      placeholder: header.search.placeholder,
      required: false,
      secretSet: false,
      value: header.search.value,
      options: [],
      min: null,
      max: null,
      step: null,
      debounceMs: 220,
      change: null
    }] }] },
    // Accrochés sous la barre du haut au défilement (`HubHeader` : `sticky top-0`), chacun à son icône.
    {
      kind: "tabs",
      sticky: true,
      param: header.tabParam,
      style: "tabs",
      selected: shown === "search" ? null : shown,
      tabs: header.tabs.map((t) => ({
        value: t.value,
        label: t.label,
        icon: TAB_ICONS[t.value] ?? null,
        badge: t.badge ? { label: t.badge, tone: "info" } : null
      }))
    }
  ];
  return {
    contract: VIEW_CONTRACT,
    title: header.title,
    subtitle: header.subtitle,
    state: state2,
    refreshMs,
    toolbar: [],
    body: [...top, ...body],
    open
  };
}

// server/views/schema/requests-doc.ts
var OP = { retry: "retry", delete: "delete", mark: "mark", retryDelete: "retryDelete", forget: "forget" };
function requestAction2(a, title) {
  if (a.kind !== "call") return action(a);
  const body = a.id === "forget" ? { ...a.body ?? {}, title } : a.body;
  return action({ ...a, body }, OP[a.id] ?? null);
}
function row(r) {
  const [open, ...rest] = r.menu;
  const meta = [r.requested, r.gaps, r.error, r.nextRelease?.label].filter((x) => Boolean(x));
  return {
    id: r.id,
    title: r.title,
    subtitle: r.subtitle,
    image: image(r.posterUrl, r.title),
    icon: null,
    // La phrase de l'état À CÔTÉ de sa pastille (`RequestRow`), jamais une seconde pastille ni une redite dans la méta.
    text: r.detail?.text ?? null,
    badges: [stateBadge2(r.state)].filter((b) => b !== null),
    meta,
    logos: [],
    progress: progress(r.progress),
    subject: null,
    open: open ? requestAction2(open, r.title) : null,
    primary: r.primary ? requestAction2(r.primary, r.title) : null,
    actions: rest.filter((a) => a.id !== r.primary?.id).map((a) => requestAction2(a, r.title)).slice(0, 6),
    controls: [],
    detail: r.seasons.map((s) => s.progress ? { kind: "progress", progress: { ...progress(s.progress), label: `${s.label} \xB7 ${s.progress.caption}` } } : { kind: "text", text: `${s.label} \xB7 ${s.waitingLabel ?? ""}`, style: "caption", tone: "neutral", clamp: null }),
    // L'affiche reprend ses couleurs à mesure qu'elle arrive ; son parcours, en ruban d'étapes.
    ...r.reveal !== null ? { reveal: r.reveal } : {},
    ...r.journey ? { journey: r.journey } : {}
  };
}
function requestsNodes(page, t) {
  const nodes = [];
  if (page.scope) {
    nodes.push({
      kind: "tabs",
      sticky: false,
      param: "scope",
      style: "segmented",
      selected: page.scope.value,
      tabs: page.scope.options.map((o) => ({ value: o.value, label: o.label, badge: null, icon: null }))
    });
  }
  if (page.filters.length > 0) {
    nodes.push({
      kind: "tabs",
      sticky: false,
      param: "filter",
      style: "pills",
      selected: page.filters.find((c) => c.selected)?.value ?? "all",
      tabs: page.filters.map((c) => ({
        value: c.value,
        label: c.label,
        icon: null,
        badge: c.count != null ? { label: String(c.count), tone: "neutral" } : null
      }))
    });
    nodes.push({ kind: "filters", live: true, resultCount: null, sections: [{ title: null, summary: null, collapsed: false, fields: [
      {
        key: "q",
        kind: "search",
        label: page.search.placeholder,
        hint: null,
        placeholder: page.search.placeholder,
        required: false,
        secretSet: false,
        value: page.search.value,
        options: [],
        min: null,
        max: null,
        step: null,
        debounceMs: 220,
        change: null
      }
    ] }] });
    if (page.types) {
      nodes.push({
        kind: "tabs",
        sticky: false,
        param: "type",
        style: "segmented",
        selected: page.types.find((c) => c.selected)?.value ?? "all",
        tabs: [
          { value: "all", label: t("filterAllType"), badge: null, icon: null },
          ...page.types.map((c) => ({ value: c.value, label: c.label, badge: null, icon: null }))
        ]
      });
    }
  }
  const select2 = { actions: page.bulk.actions.map((a) => ({ ...action(a), do: callDo("POST", a.kind === "call" ? a.path : "", {}, a.id === "bulkDelete" ? "bulkDelete" : "bulkRetry") })) };
  for (const section3 of page.sections) {
    nodes.push({
      kind: "section",
      icon: null,
      title: section3.title,
      subtitle: String(section3.count),
      collapsed: null,
      actions: section3.collapsed ? [stateAction("archived", section3.collapsed.label, { archived: "1" }, "secondary")] : [],
      children: section3.rows.length > 0 ? [{
        kind: "list",
        thumb: "poster",
        // Un mur d'affiches ; les archives restent une liste.
        look: section3.group === "archived" ? "rows" : "wall",
        total: section3.count,
        items: section3.rows.map(row),
        empty: null,
        more: null,
        select: select2
      }] : []
    });
  }
  if (page.serverQueue) {
    const q = page.serverQueue;
    nodes.push({ kind: "section", icon: null, title: q.title, subtitle: q.subtitle, collapsed: null, actions: [], children: [
      ...q.unreachable ? [{ kind: "notice", tone: "warning", title: null, text: q.unreachable, actions: [] }] : [],
      {
        kind: "list",
        thumb: "square",
        total: q.items.length,
        more: null,
        select: null,
        empty: q.empty ? { icon: null, title: q.empty, text: null, action: null } : null,
        items: q.items.map((i) => ({
          id: i.id,
          title: i.title,
          subtitle: i.detail,
          text: null,
          image: null,
          icon: null,
          badges: [],
          meta: [],
          logos: [],
          progress: progress(i.progress),
          subject: null,
          open: null,
          primary: null,
          actions: [],
          controls: [],
          detail: []
        }))
      }
    ] });
  }
  if (page.empty) nodes.push({ kind: "empty", empty: empty(page.empty) });
  return nodes;
}

// server/views/schema/wire.ts
function isImage(value2) {
  const keys2 = Object.keys(value2);
  return keys2.length === 3 && "url" in value2 && "auth" in value2 && "alt" in value2 && typeof value2.url === "string";
}
function serve(value2) {
  if (Array.isArray(value2)) return value2.map(serve);
  if (value2 === null || typeof value2 !== "object") return value2;
  const record = value2;
  if (isImage(record)) return record.alt ? { src: record.url, alt: record.alt } : record.url;
  if (record.kind === "progress" && record.progress && typeof record.progress === "object") {
    return { kind: "progress", ...serve(record.progress) };
  }
  const out = {};
  for (const [key, inner] of Object.entries(record)) out[key] = serve(inner);
  if ("confirm" in record && "title" in record && Array.isArray(record.fields) && record.fields.length === 0) delete out.fields;
  return out;
}
function toWire(doc2) {
  return serve(doc2);
}
function serveMore(items, more) {
  return serve({ items, more });
}

// server/views/hub-route.ts
var LOGOS_MS = 40;
var none = (model) => ({ model, nodes: [], refreshMs: null });
async function tabModel(fetch2, tab2, query, ctx) {
  const t = translator(ctx.lang);
  switch (tab2) {
    case "discover": {
      const [base, read2] = await Promise.all([loadTitleContext(fetch2), readDiscover(fetch2, ctx)]);
      const titles2 = await withChannels(fetch2, base, Object.values(read2.rails).flat(), ctx, t);
      const model = discoverPage(discoverData(read2, base, ctx, t), titles2, ctx.platform, t);
      return { model, nodes: discoverNodes(model), refreshMs: 6e4 };
    }
    case "requests": {
      const params = readRequestsParams(query, ctx.user.isAdmin);
      const model = requestsPage2(params, await loadRequestsData(fetch2, params.scope === "all", ctx, params.filter === "server"), ctx, t);
      return { model, nodes: requestsNodes(model, t), refreshMs: model.refreshAfterMs };
    }
    case "calendar": {
      const params = readCalendarParams(query);
      const model = calendarPage(params, await loadCalendarData(fetch2, params, ctx), ctx, t);
      return { model, nodes: calendarNodes(model, params.anchor ?? todayOf(ctx)), refreshMs: model.refreshAfterMs };
    }
    case "catalog": {
      const params = readCatalogParams(query);
      const logos = fetch2.get("/calendar/providers", { region: regionForLanguage(ctx.lang, "FR") });
      const [titles2, page] = await Promise.all([loadTitleContext(fetch2), loadCatalogPage(fetch2, params, ctx)]);
      const providers = await within(fetch2, logos, LOGOS_MS);
      const lit = await withChannels(fetch2, titles2, page.items, ctx, t);
      const model = catalogPage(params, { ...page, providers: providers?.results ?? [] }, lit, ctx, t);
      return { model, nodes: catalogNodes(model), refreshMs: null };
    }
    case "search": {
      const page = Number(query.page);
      const [titles2, found] = await Promise.all([
        loadTitleContext(fetch2),
        // `showBlocked=1` : les masqués viennent toujours, le masquage se fait ici (`masked=hide`).
        fetch2.get("/search", {
          q: text2(query.q).trim(),
          mode: fetch2.fresh ? "full" : "swift",
          lang: ctx.lang,
          showBlocked: "1",
          page: Number.isInteger(page) && page > 1 && page <= 50 ? String(page) : "1",
          exact: query.exact === "1" ? "1" : void 0
        })
      ]);
      if (!found) return none(null);
      const shown = [...found.top?.kind === "media" ? [found.top.item] : [], ...found.movies, ...found.series];
      const lit = await withChannels(fetch2, titles2, shown, ctx, t);
      const model = searchPage(found, query.masked === "hide", lit, ctx.platform, t);
      return { model, nodes: searchNodes(model), refreshMs: null };
    }
  }
}
function viewState(query) {
  const out = {};
  for (const [key, value2] of Object.entries(query)) {
    if (typeof value2 !== "string" || value2 === "" || VIEW_RESERVED_PARAMS.includes(key) || key === "format" || key === "fresh") continue;
    if (DEEP_LINK_KEYS.includes(key)) continue;
    out[key] = value2.slice(0, 200);
  }
  return out;
}
async function hubView(app, request, ctx) {
  const query = request.query ?? {};
  const q = text2(query.q).trim();
  const tab2 = oneOf(query.tab, HUB_TABS, "discover");
  const shown = q.length >= MIN_SEARCH ? "search" : tab2;
  const fetch2 = selfFetch(app, request);
  const reading2 = tabModel(fetch2, shown, query, ctx);
  const [header, result2] = await Promise.all([loadHubHeader(fetch2, ctx, reading2), reading2]);
  const head = hubHeader(tab2, q, header.counts, header.navLabels, ctx.lang, translator(ctx.lang));
  if (query.format === "model") return { view: "hub", tab: shown, header: head, model: result2.model };
  return toWire(hubDocument(head, shown, viewState(query), result2.nodes, fetch2.late?.refresh(result2.refreshMs) ?? result2.refreshMs, deepLinkOpen(query)));
}
async function hubMore(app, request, ctx) {
  const query = request.query ?? {};
  const result2 = await tabModel(selfFetch(app, request), "catalog", query, ctx);
  const grid = result2.nodes.find((n) => n.kind === "grid");
  return serveMore(grid?.items ?? [], grid?.more ?? null);
}

// src/person/filmography.ts
function filmography(credits, department2) {
  if (!credits) return [];
  const main = department2 === "Acting" ? credits.cast : [...credits.crew, ...credits.cast];
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const c of main) {
    if (c.mediaType !== "movie" && c.mediaType !== "tv") continue;
    const key = `${c.mediaType}:${c.id}`;
    if (seen.has(key)) continue;
    if (/^(himself|herself|self|lui-même|elle-même)$/i.test(c.character ?? "")) continue;
    seen.add(key);
    out.push(c);
  }
  return out.sort((a, b) => (b.voteCount ?? 0) - (a.voteCount ?? 0));
}

// server/views/models/person-page.ts
function personPage(detail, credits, filter, titles2, platform, t) {
  if (!detail) return null;
  const works = filmography(credits ?? void 0, detail.knownForDepartment);
  const shown = works.filter((w) => filter === "all" || w.mediaType === filter);
  const dept = detail.knownForDepartment ? t(`dept_${detail.knownForDepartment}`) : null;
  return {
    name: detail.name,
    imageUrl: tmdbImage(detail.profilePath, "w342"),
    department: dept && dept !== `dept_${detail.knownForDepartment}` ? dept : detail.knownForDepartment ?? null,
    bio: detail.biography ? { text: detail.biography, collapsedAt: 280, more: t("showMore"), less: t("showLess") } : null,
    filmography: {
      title: t("filmography"),
      count: works.length,
      filter: { param: "type", options: [
        { value: "all", label: t("filterAllType"), selected: filter === "all" },
        { value: "movie", label: t("filterMovies"), selected: filter === "movie" },
        { value: "tv", label: t("filterSeries"), selected: filter === "tv" }
      ] },
      cards: shown.map((item) => posterCard({
        item,
        status: titles2.statusOf(item),
        marks: titles2.marksOf(`${item.mediaType}:${item.id}`),
        freeSeasons: titles2.hasFreeSeasons(item.id),
        caption: channelCaption(titles2, item),
        maskedAllowed: titles2.maskedAllowed,
        quickRequest: true
      }, platform, t))
    }
  };
}

// server/views/schema/sheets-doc.ts
var doc = (title, subtitle2, state2, body, refreshMs = null, width = null) => ({ contract: VIEW_CONTRACT, open: null, title, subtitle: subtitle2, state: state2, refreshMs, toolbar: [], body, ...width ? { width } : {} });
var section2 = (title, children, subtitle2 = null) => ({ kind: "section", icon: null, title, subtitle: subtitle2, collapsed: null, actions: [], children });
function restrictedDocument(title, text3) {
  return doc(title, null, {}, [{ kind: "notice", tone: "neutral", title, text: text3, actions: [] }]);
}
function personDocument(p, state2) {
  const body = [
    {
      kind: "header",
      title: p.name,
      subtitle: p.department,
      image: image(p.imageUrl, p.name),
      backdrop: null,
      meta: [],
      text: p.bio?.text ?? null,
      badges: [],
      logos: [],
      subject: null,
      open: null,
      actions: []
    }
  ];
  body.push(section2(p.filmography.title, [
    {
      kind: "tabs",
      sticky: false,
      align: "end",
      param: p.filmography.filter.param,
      style: "segmented",
      selected: p.filmography.filter.options.find((o) => o.selected)?.value ?? null,
      tabs: p.filmography.filter.options.map((o) => ({ value: o.value, label: o.label, badge: null, icon: null }))
    },
    posterGrid(p.filmography.cards, false)
  ], String(p.filmography.count)));
  return doc(p.name, null, state2, body, null, "medium");
}
function seasonsForm(pick, id = "seasons") {
  if (pick.allTaken) return { kind: "notice", tone: "info", title: null, text: pick.allTaken, actions: [] };
  const submit = {
    ...action(pick.submit),
    label: pick.submitLabel,
    do: callDo("POST", "/requests", pick.submit.body, "requestSeasons")
  };
  return { kind: "form", id, fields: pick.fields.map(field), submit, secondary: [] };
}
function seasonsDocument(pick, more, state2) {
  const body = [seasonsForm(pick)];
  if (more) body.push({ kind: "actions", style: "buttons", items: [more] });
  return doc(pick.title, pick.hint, state2, body, null, "narrow");
}
function titleDocument(h, b, pick, state2, episodes = null) {
  const meta = [h.rating ? `\u2605 ${h.rating.value} (${h.rating.votes})` : "", h.certification ?? "", ...h.genres].filter(Boolean);
  const badges = [stateBadge2(h.state), h.channel ? { label: h.channel, tone: "neutral", icon: "play" } : null].filter((x) => x !== null);
  const request = h.request ? [{ ...action(h.request.submit, "request"), icon: "plus" }] : [];
  const body = [{
    kind: "header",
    eyebrow: h.eyebrow || null,
    title: h.name,
    subtitle: h.originalName,
    image: image(h.posterUrl, h.name),
    backdrop: image(h.backdropUrl, h.name),
    meta,
    text: h.gaps,
    badges,
    logos: h.providers.map((p) => ({ label: p.name, image: image(p.logoUrl, p.name) })),
    subject: titleKey2(h.title),
    open: null,
    actions: [...request, ...h.actions.map((a) => a.id === "seasons" ? { ...action(a), icon: "plus" } : action(a))].slice(0, 7),
    ...h.journey ? { journey: h.journey } : {}
  }];
  if (h.closedNote) body.push({ kind: "notice", tone: "neutral", title: null, text: h.closedNote, actions: [] });
  if (b.synopsis) body.push(section2(b.synopsis.title, [
    ...b.synopsis.tagline ? [{ kind: "text", text: b.synopsis.tagline, style: "caption", tone: "neutral", clamp: null }] : [],
    { kind: "text", text: b.synopsis.text, style: "body", tone: "neutral", clamp: 4 }
  ]));
  if (b.nextEpisode) body.push({
    kind: "notice",
    tone: "info",
    title: b.nextEpisode.title,
    text: `${b.nextEpisode.code} \xB7 ${b.nextEpisode.name} \u2014 ${b.nextEpisode.when}`,
    actions: [action(b.nextEpisode.open)]
  });
  if (b.seasons) body.push(section2(b.seasons.title, [
    ...seasonsNodes(h, b.seasons, episodes),
    ...pick && !pick.allTaken ? [seasonsForm(pick)] : []
  ], b.seasons.hint));
  if (b.cast) body.push(section2(b.cast.title, [{
    kind: "grid",
    layout: "round",
    row: true,
    total: null,
    empty: null,
    more: null,
    select: null,
    seeAll: null,
    items: b.cast.people.map((p, i) => ({
      id: `cast-${i}`,
      title: p.name,
      subtitle: p.role,
      image: image(p.imageUrl, p.name),
      badges: [],
      band: null,
      lines: [],
      logos: [],
      progress: null,
      rating: null,
      subject: null,
      open: action(p.open),
      primary: null,
      actions: []
    }))
  }]));
  const cards = [];
  if (h.providers.length > 0) cards.push(card(h.providersTitle, [{
    kind: "list",
    thumb: "square",
    total: null,
    empty: null,
    more: null,
    select: null,
    items: h.providers.map((p, i) => ({
      id: `provider-${i}`,
      title: p.name,
      subtitle: null,
      text: null,
      image: image(p.logoUrl, p.name),
      icon: null,
      badges: [],
      meta: [],
      logos: [],
      progress: null,
      subject: null,
      open: null,
      primary: null,
      actions: [],
      controls: [],
      detail: []
    }))
  }]));
  if (b.releases) cards.push(card(b.releases.title, [
    ...b.releases.lines.map((line) => ({ kind: "text", text: line, style: "body", tone: "neutral", clamp: null })),
    ...b.releases.outlook ? [{ kind: "text", text: b.releases.outlook, style: "caption", tone: "neutral", clamp: null }] : []
  ]));
  if (b.facts) cards.push(card(b.facts.title, [{ kind: "facts", rows: b.facts.rows.map((r) => ({ ...r, tone: "neutral" })) }]));
  if (cards.length > 1) body.push({ kind: "columns", children: cards });
  else body.push(...cards);
  if (b.collection) body.push(section2(b.collection.title, [posterGrid(b.collection.cards, true)], b.collection.subtitle));
  if (b.similar) body.push(section2(b.similar.title, [posterGrid(b.similar.cards, true)]));
  const moving2 = episodes?.rows.some((r) => r.state?.state === "downloading" || r.state?.state === "importing") ?? false;
  return doc(h.name, h.eyebrow, state2, body, moving2 ? 1e4 : 3e4);
}
var card = (title, children) => ({ kind: "section", icon: null, title, subtitle: null, collapsed: null, actions: [], children, look: "card" });
function seasonsNodes(h, seasons, episodes) {
  if (!episodes) {
    return [{ kind: "list", thumb: "square", total: seasons.items.length, empty: null, more: null, select: null, items: seasons.items.map((s) => ({
      id: `season-${s.number}`,
      title: s.name,
      subtitle: s.detail,
      text: null,
      image: null,
      icon: null,
      badges: [stateBadge2(s.state)].filter((x) => x !== null),
      meta: [],
      logos: [],
      progress: null,
      subject: null,
      primary: null,
      actions: [],
      controls: [],
      detail: [],
      open: {
        id: "episodes",
        label: s.name.slice(0, 40),
        icon: null,
        tone: "quiet",
        confirm: null,
        disabled: false,
        do: { kind: "view", path: "/views/season", params: { title: titleKey2(h.title), season: String(s.number) }, as: "sheet" }
      }
    })) }];
  }
  const nodes = [];
  if (seasons.items.length > 1) nodes.push({
    kind: "tabs",
    sticky: false,
    param: "season",
    style: "pills",
    selected: String(episodes.selected),
    tabs: seasons.items.map((s) => ({ value: String(s.number), label: s.name, badge: stateBadge2(s.state, true), icon: null }))
  });
  nodes.push({ kind: "text", text: episodes.detail, style: "caption", tone: "neutral", clamp: null });
  nodes.push(episodeList(episodes.rows));
  return nodes;
}
function episodeList(rows, empty2 = null) {
  return {
    kind: "list",
    thumb: "wide",
    total: rows.length,
    more: null,
    select: null,
    empty: empty2 ? { icon: null, title: empty2, text: null, action: null } : null,
    items: rows.map((r) => ({
      id: `e${r.number}`,
      title: r.title,
      subtitle: r.subtitle,
      text: r.overview,
      image: image(r.stillUrl, null),
      icon: null,
      badges: [r.state ? episodeBadge(r.state) : null, r.soon ? { label: r.soon, tone: "info", icon: "calendar" } : null].filter((b) => b !== null),
      meta: [],
      logos: [],
      progress: r.state?.state === "downloading" && r.state.percent != null ? { value: r.state.percent / 100, label: null, tone: "info", etaSec: null, at: null } : null,
      subject: null,
      open: null,
      primary: null,
      actions: [],
      controls: [],
      detail: []
    }))
  };
}
function episodeBadge(s) {
  const look = {
    available: { tone: "success", icon: "check" },
    downloading: { tone: "info", icon: null },
    importing: { tone: "info", icon: "inbox" },
    stalled: { tone: "warning", icon: "alert" },
    requested: { tone: "brand", icon: "clock" },
    missing: { tone: "warning", icon: "alert" },
    unaired: { tone: "neutral", icon: "calendar" }
  };
  return { label: s.percent != null ? `${s.label} \xB7 ${s.percent} %` : s.label, ...look[s.state] };
}

// server/views/person-route.ts
async function personView(app, request, ctx) {
  const query = request.query ?? {};
  const id = Number(query.id);
  if (!Number.isInteger(id) || id <= 0 || id > 1e9) return { view: "person", model: null };
  const fetch2 = selfFetch(app, request);
  const lang = { language: ctx.lang, _lang: ctx.lang };
  const [titles2, detail, credits] = await Promise.all([
    loadTitleContext(fetch2),
    fetch2.get(`/seerr/api/v1/person/${id}`, lang),
    fetch2.get(`/seerr/api/v1/person/${id}/combined_credits`, lang)
  ]);
  const filter = oneOf(query.type, ["all", "movie", "tv"], "all");
  const lit = detail ? await withChannels(fetch2, titles2, filmography(credits ?? void 0, detail.knownForDepartment), ctx, translator(ctx.lang)) : titles2;
  const model = personPage(detail, credits, filter, lit, ctx.platform, translator(ctx.lang));
  if (query.format === "model" || !model) return { view: "person", model };
  return toWire(personDocument(model, { id: String(id), ...filter !== "all" ? { type: filter } : {} }));
}

// src/utils/season-status.ts
function lockStatus(status) {
  if (status === 5) return { state: "available", percent: null };
  if (status === 4) return { state: "partial", percent: null };
  return isRequestedSeasonStatus(status) ? { state: "requested", percent: null } : null;
}
function numberingMatches(eps, tmdbSeasons) {
  return !eps?.seasons || eps.seasons.length === 0 || eps.seasons.length === tmdbSeasons;
}
function episodeStatus(eps, season, episode, airDate, sameNumbering = true) {
  const key = sameNumbering ? `S${season}E${episode}` : airDate ? eps?.dates?.[airDate] : void 0;
  const state2 = key ? eps?.states[key] : void 0;
  if (!key || !state2) return null;
  return { state: state2, percent: state2 === "downloading" ? eps?.percents[key] ?? null : null };
}
function seasonStatus(season, episodeCount, lock, eps, sameNumbering = true) {
  const prefix = `S${season}E`;
  const states = eps?.tracked && sameNumbering ? Object.entries(eps.states).filter(([key]) => key.startsWith(prefix)).map(([key, state2]) => ({ key, state: state2 })) : [];
  if (states.length === 0) return lockStatus(lock);
  if (states.some((s) => s.state === "stalled")) return { state: "stalled", percent: null };
  const moving2 = states.filter((s) => s.state === "downloading");
  if (moving2.length > 0) {
    const measured = moving2.map((s) => eps?.percents[s.key]).filter((p) => typeof p === "number");
    const percent = measured.length > 0 ? measured.reduce((a, b) => a + b, 0) / measured.length : null;
    return { state: "downloading", percent };
  }
  if (states.some((s) => s.state === "importing")) return { state: "importing", percent: null };
  const here = states.filter((s) => s.state === "available").length;
  if (here > 0 && here >= episodeCount) return { state: "available", percent: null };
  if (here > 0) return { state: "partial", percent: null };
  return { state: "requested", percent: null };
}

// server/views/models/season-pick.ts
function seasonName(name, seasonNumber, t) {
  const trimmed = (name ?? "").trim();
  if (trimmed && !/^\d+$/.test(trimmed)) return trimmed;
  return seasonNumber === 0 ? t("seasonSpecials") : t("seasonFallback", { number: seasonNumber });
}
function seasonPick(detail, localSeasons, specials, profiles, isAnime, platform, t, lockedExtra = [], defaultProfileId = null) {
  const name = detail.name || t("untitled");
  const locks = seasonLocks(detail.mediaInfo, [...localSeasons, ...lockedExtra]);
  const seasons = requestableSeasons(detail.seasons ?? [], specials);
  const rows = seasons.map((s) => {
    const status = lockStatus(locks.get(s.seasonNumber));
    const year2 = (s.airDate ?? "").slice(0, 4);
    return {
      number: s.seasonNumber,
      name: seasonName(s.name, s.seasonNumber, t),
      detail: [t("episodeCount", { count: s.episodeCount ?? 0 }), year2].filter(Boolean).join(" \xB7 "),
      state: stateBadge(status, platform, t),
      free: status === null
    };
  });
  const free = rows.filter((r) => r.free);
  const usable = profilesFor(profiles, "tv", isAnime);
  const fields = free.length === 0 ? [] : [
    // Toutes les saisons, comme `QuickSeasonsSheet` : les libres à cocher (leurs épisodes en aide), les prises
    // VERROUILLÉES avec leur état en aide (l'app le pose à droite, en pastille).
    // Sans aide : la feuille la dit déjà en tête (`QuickSeasonsSheet` ne la répète pas sous la liste).
    {
      kind: "checkboxes",
      key: "seasons",
      label: t("seasonsTitle"),
      options: rows.map((r) => ({
        value: r.number,
        label: r.name,
        checked: false,
        disabled: !r.free,
        hint: r.free ? r.detail : r.state?.label ?? r.detail
      }))
    },
    ...usable.length > 0 ? [{
      kind: "select",
      key: "profileId",
      label: t("profileLabel"),
      value: defaultProfileId,
      options: usable.map((p) => ({ value: p.id, label: p.name }))
    }] : []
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
      kind: "call",
      id: "requestSeasons",
      label: t("requestSeasons", { count: free.length }),
      style: "primary",
      method: "POST",
      path: "/requests",
      body: {
        mediaType: "tv",
        tmdbId: detail.id,
        title: name,
        posterPath: detail.posterPath ?? null,
        backdropPath: detail.backdropPath ?? null,
        overview: detail.overview ?? null,
        year: (detail.firstAirDate ?? "").slice(0, 4)
      },
      feedback: { success: t("quickSeasonsDone", { title: name, count: "{count}" }), error: t("requestError") }
    },
    submitTemplate: t("requestSeasons", { count: "{count}" }),
    emptyLabel: t("selectSeasonsPrompt"),
    submitLabel: t("request")
  };
}

// server/views/seasons-route.ts
async function loadDetail(fetch2, path, lang) {
  const res = await fetch2.read(path, { language: lang, _lang: lang });
  if (res.status >= 200 && res.status < 300) return { detail: res.body, restricted: false };
  const restricted = res.body?.code === "restricted_title" || res.body?.errorKey === "seer:errRestrictedTitle";
  return { detail: null, restricted };
}
async function seasonsView(app, request, ctx) {
  const query = request.query ?? {};
  const title = titleParam(query.title);
  const t = translator(ctx.lang);
  if (!title || title.mediaType !== "tv") return { view: "seasons", model: null };
  const fetch2 = selfFetch(app, request);
  const [titles2, { detail, restricted }, lookup, profiles] = await Promise.all([
    loadTitleContext(fetch2),
    loadDetail(fetch2, `/seerr/api/v1/tv/${title.tmdbId}`, ctx.lang),
    fetch2.get("/requests/lookup", { mediaType: "tv", tmdbId: String(title.tmdbId) }),
    fetch2.get("/profiles")
  ]);
  if (restricted) return query.format === "model" ? { view: "seasons", restricted: { title: t("restrictedTitle"), text: t("restrictedTitleHint") }, model: null } : toWire(restrictedDocument(t("restrictedTitle"), t("restrictedTitleHint")));
  if (!detail) return { view: "seasons", model: null };
  const model = seasonPick(
    detail,
    lookup?.seasons ?? [],
    titles2.specialSeasons,
    profiles?.profiles ?? [],
    isAnimeTitle(detail, { originCountry: detail.originCountry }),
    ctx.platform,
    t
  );
  if (query.format === "model") return { view: "seasons", model };
  const more = action({ kind: "view", id: "more", label: t("moreInfo"), style: "secondary", presentation: "sheet", view: { path: "/views/title", params: { title: `tv:${title.tmdbId}` } } });
  return toWire(seasonsDocument(model, more, { title: `tv:${title.tmdbId}` }));
}

// server/views/models/episode-rows.ts
var OVERVIEW_MAX2 = 180;
function shortOverview(text3) {
  const clean = (text3 ?? "").replace(/\s+/g, " ").trim();
  if (!clean) return null;
  if (clean.length <= OVERVIEW_MAX2) return clean;
  const cut = clean.slice(0, OVERVIEW_MAX2);
  const at = cut.lastIndexOf(" ");
  return `${(at > OVERVIEW_MAX2 / 2 ? cut.slice(0, at) : cut).replace(/[\s,;:.—-]+$/, "")}\u2026`;
}
function daysBetween2(from, to) {
  return Math.round((Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / 864e5);
}
function episodeState2(states, season, episode, day, today, lock, same) {
  const aired = day !== null && day <= today;
  const known = episodeStatus(states ?? void 0, season, episode.episodeNumber, episode.airDate, same);
  if (known) {
    if (known.state === "requested") return { state: aired ? "requested" : "unaired", percent: null };
    if (known.state === "partial") return { state: "available", percent: null };
    return { state: known.state, percent: known.state === "downloading" ? known.percent : null };
  }
  if (!aired) return { state: "unaired", percent: null };
  if (states?.tracked && same) return { state: "missing", percent: null };
  if (lock === 5) return { state: "available", percent: null };
  if (lock !== 4 && isRequestedSeasonStatus(lock)) return { state: "requested", percent: null };
  return null;
}
function stateLabel(state2, ctx, t) {
  switch (state2) {
    case "available":
      return t("stAvailable");
    case "downloading":
      return t(platformKey("stDownloading", ctx.platform));
    case "importing":
      return t("stImporting");
    case "stalled":
      return t("stStalled");
    case "requested":
      return t("stRequested");
    case "missing":
      return t("epMissing");
    case "unaired":
      return t("epNotAired");
  }
}
function episodeRows(input, ctx, t) {
  const today = todayOf(ctx);
  return input.episodes.map((ep) => {
    const at = input.airTimes[`S${input.season}E${ep.episodeNumber}`] ?? null;
    const day = localDayFromUtc(at, ctx.timeZone) ?? ep.airDate ?? null;
    const time = airTimeOf(at, ctx);
    const minutes = ep.runtime && ep.runtime > 0 ? ep.runtime : input.runtime;
    const subtitle2 = [day ? shortDate3(day, ctx) : t("dateTba"), time, minutes ? t("episodeRuntime", { count: minutes }) : null].filter(Boolean).join(" \xB7 ");
    const state2 = episodeState2(input.states, input.season, ep, day, today, input.lock, input.same);
    const until = day ? daysBetween2(today, day) : -1;
    const soon = state2?.state !== "unaired" || until < 0 ? null : until === 0 ? t("airsToday") : until === 1 ? t("airsTomorrow") : t("airsInDays", { count: until });
    return {
      number: ep.episodeNumber,
      title: `${ep.episodeNumber}. ${ep.name || t("episodeFallback", { number: ep.episodeNumber })}`,
      subtitle: subtitle2,
      overview: shortOverview(ep.overview),
      // Seerr 3.x rend `stillPath` en adresse absolue (TMDB, ou TVDB pour un animé), vide sans vignette (retour du 05/12).
      stillUrl: episodeStillUrl(ep.stillPath, "w300"),
      state: state2 ? { ...state2, label: stateLabel(state2.state, ctx, t), percent: state2.percent != null ? Math.floor(state2.percent) : null } : null,
      soon
    };
  });
}
function defaultSeason(seasons, next) {
  const regular = seasons.filter((s) => s.number > 0);
  if (next !== null && seasons.some((s) => s.number === next)) return next;
  const open = regular.find((s) => s.state?.state !== "available");
  return open?.number ?? regular[regular.length - 1]?.number ?? seasons[0]?.number ?? null;
}

// src/utils/collection.ts
function sortParts(parts) {
  return [...parts].sort((a, b) => {
    const da = a.releaseDate ?? "";
    const db = b.releaseDate ?? "";
    if (!da || !db) return da ? -1 : db ? 1 : 0;
    return da.localeCompare(db);
  });
}
function partsHere(parts) {
  return parts.filter((p) => p.mediaInfo?.status === 4 || p.mediaInfo?.status === 5).length;
}

// server/views/models/title-body.ts
var TV_STATUS_KEY = {
  "Returning Series": "tvStatusReturning",
  Planned: "tvStatusPlanned",
  "In Production": "tvStatusInProduction",
  Ended: "tvStatusEnded",
  Canceled: "tvStatusCancelled",
  Cancelled: "tvStatusCancelled",
  Pilot: "tvStatusPilot",
  Released: "prodStatusReleased",
  "Post Production": "prodStatusPost"
};
function languageName(code, lang) {
  try {
    return new Intl.DisplayNames([lang], { type: "language" }).of(code) ?? code;
  } catch {
    return code;
  }
}
var usd = (n, lang) => n && n > 0 ? new Intl.NumberFormat(lang, { style: "currency", currency: "USD", notation: "compact" }).format(n) : null;
function titleBody(input, titles2, ctx, t) {
  const { detail, mediaType } = input;
  const tv = mediaType === "tv" ? detail : null;
  const movie = mediaType === "movie" ? detail : null;
  const card2 = (item) => posterCard({
    item,
    status: titles2.statusOf(item),
    marks: titles2.marksOf(`${item.mediaType}:${item.id}`),
    freeSeasons: titles2.hasFreeSeasons(item.id),
    caption: channelCaption(titles2, item),
    maskedAllowed: titles2.maskedAllowed,
    quickRequest: true
  }, ctx.platform, t);
  const next = tv?.nextEpisodeToAir;
  const nextDay = next?.airDate ?? null;
  const seasons = (tv?.seasons ?? []).filter((s) => s.seasonNumber > 0 || (s.episodeCount ?? 0) > 0);
  const same = numberingMatches(input.episodes ?? void 0, seasons.filter((s) => s.seasonNumber > 0).length);
  const crew = movie?.credits?.crew ?? [];
  const directors = crew.filter((c) => c.job === "Director").map((c) => c.name);
  const rows = [];
  if (directors.length > 0) rows.push({ label: t("detailDirector"), value: directors.join(", ") });
  if (tv?.createdBy?.length) rows.push({ label: t("detailCreator"), value: tv.createdBy.map((c) => c.name).join(", ") });
  if (detail.status) rows.push({ label: t("detailStatus"), value: TV_STATUS_KEY[detail.status] ? t(TV_STATUS_KEY[detail.status]) : detail.status });
  if (detail.originalLanguage) rows.push({ label: t("detailLanguage"), value: languageName(detail.originalLanguage, ctx.lang) });
  if (tv?.networks?.length) rows.push({ label: t("detailNetwork"), value: tv.networks.map((n) => n.name).join(", ") });
  const budget = usd(movie?.budget, ctx.lang);
  if (budget) rows.push({ label: t("detailBudget"), value: budget });
  const revenue = usd(movie?.revenue, ctx.lang);
  if (revenue) rows.push({ label: t("detailRevenue"), value: revenue });
  if (detail.productionCompanies?.length) rows.push({ label: t("detailStudios"), value: detail.productionCompanies.slice(0, 8).map((c) => c.name).join(", ") });
  const parts = sortParts(input.collection);
  const releaseText = input.verdict ? releaseLines(input.verdict, ctx, t) : [];
  return {
    synopsis: detail.overview ? { title: t("synopsisTitle"), tagline: detail.tagline ? `\xAB ${detail.tagline} \xBB` : null, text: detail.overview, collapsedAt: 260 } : null,
    nextEpisode: next && nextDay ? {
      title: t("nextEpisodeTitle"),
      code: `S${next.seasonNumber}E${next.episodeNumber}`,
      name: next.name && !/^(Episode|Épisode) \d+$/i.test(next.name) ? next.name : t("episodeFallback", { number: next.episodeNumber }),
      when: longDayLabel(nextDay, ctx),
      open: {
        kind: "view",
        id: "calendar",
        label: t("openCalendar"),
        style: "plain",
        presentation: "push",
        view: { path: "/views/hub", params: { tab: "calendar", date: nextDay, scope: "all" } }
      }
    } : null,
    seasons: tv && seasons.length > 0 ? {
      title: t("seasonsTitle"),
      hint: input.episodes?.tracked ? t("seasonsTrackedHint") : null,
      items: seasons.map((s) => ({
        number: s.seasonNumber,
        name: seasonName(s.name, s.seasonNumber, t),
        detail: [t("episodeCount", { count: s.episodeCount ?? 0 }), (s.airDate ?? "").slice(0, 4)].filter(Boolean).join(" \xB7 "),
        state: stateBadge(seasonStatus(s.seasonNumber, s.episodeCount ?? 0, input.locks.get(s.seasonNumber), input.episodes ?? void 0, same), ctx.platform, t)
      }))
    } : null,
    cast: detail.credits?.cast?.length ? { title: t("castTitle"), people: detail.credits.cast.slice(0, 20).map((c) => ({
      name: c.name,
      role: c.character ?? null,
      imageUrl: c.profilePath ? `https://image.tmdb.org/t/p/w185${c.profilePath}` : null,
      open: personOpen(c.id, c.name)
    })) } : null,
    facts: rows.length > 0 ? { title: t("detailFacts"), rows } : null,
    releases: releaseText.length > 0 ? { title: t("detailReleases"), lines: releaseText, outlook: input.verdict ? outlookLine(input.verdict, t) : null } : null,
    collection: parts.length >= 2 && movie?.collection ? {
      title: movie.collection.name,
      subtitle: [t("collectionSubtitle", { count: parts.length }), t("collectionHere", { here: partsHere(parts), count: parts.length })].join(" \xB7 "),
      cards: parts.map(card2)
    } : null,
    similar: input.similar.length > 0 ? { title: t("similarMedia"), cards: input.similar.slice(0, 10).map(card2) } : null
  };
}

// src/utils/watch-providers.ts
var MAX_PROVIDERS2 = 6;
function pickWatchProviders(regions, lang) {
  if (!regions?.length) return [];
  const find = (country) => regions.find((r) => r.iso_3166_1 === country);
  const region = find(lang.toUpperCase()) ?? find("FR") ?? find("US");
  if (!region) return [];
  const list = region.flatrate?.length ? region.flatrate : region.buy ?? [];
  return list.slice(0, MAX_PROVIDERS2);
}

// server/views/models/title-header.ts
function formatRuntime(minutes) {
  if (!minutes) return "";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h === 0 ? `${m}min` : m === 0 ? `${h}h` : `${h}h ${m}min`;
}
function titleHeader(input, ctx, t) {
  const { title, detail, status, verdict } = input;
  const tv = title.mediaType === "tv" ? detail : null;
  const movie = title.mediaType === "movie" ? detail : null;
  const name = (movie?.title ?? tv?.name) || t("untitled");
  const original = movie?.originalTitle ?? tv?.originalName ?? null;
  const mediaStatus = detail.mediaInfo?.status ?? 0;
  const here = status?.state === "available" || status?.state === "partial";
  const masked = mediaStatus === 6;
  const closed = masked && !input.maskedAllowed;
  const seasonCount = tv?.seasons?.filter((s) => s.seasonNumber > 0).length || tv?.numberOfSeasons;
  const eyebrow = [
    t(tv ? "typeSeries" : "typeMovie"),
    (movie?.releaseDate ?? tv?.firstAirDate ?? "").slice(0, 4),
    movie?.runtime ? formatRuntime(movie.runtime) : seasonCount ? t("seasonsCount", { count: seasonCount }) : ""
  ].filter(Boolean).join(" \xB7 ");
  const actions = [];
  if (isInLibraryStatus(mediaStatus)) {
    actions.push({ kind: "host", id: "watch", label: t(tv ? "libraryGoSeries" : "libraryGoMovie"), style: "primary", host: { type: "title", act: "play", title } });
  }
  if (tv && input.freeSeasons > 0 && !closed) {
    actions.push({
      kind: "view",
      id: "seasons",
      label: t(isInLibraryStatus(mediaStatus) ? "requestMoreSeasons" : "chooseSeasons"),
      style: isInLibraryStatus(mediaStatus) ? "secondary" : "primary",
      presentation: "sheet",
      view: { path: "/views/seasons", params: { title: `tv:${title.tmdbId}` } }
    });
  }
  if (input.hasTrailer) actions.push({ kind: "host", id: "trailer", label: t("watchTrailer"), style: "secondary", host: { type: "title", act: "trailer", title } });
  const inLibrary2 = input.marks?.library === true || isInLibraryStatus(mediaStatus);
  const noted = input.marks?.score != null;
  actions.push(...markActions(title, input.marks, inLibrary2, t).map((a) => a.id === "rate" && noted ? { ...a, pressed: true } : a));
  const movieFree = !!movie && !closed && (mediaStatus < 2 || mediaStatus === 6 || mediaStatus === 7) && !hasActiveRequest(detail.mediaInfo) && status === null;
  const usable = profilesFor(input.profiles, "movie");
  const obtainable = verdict?.obtainable !== false;
  const providers = pickWatchProviders(detail.watchProviders, regionForLanguage(ctx.lang, "FR"));
  return {
    title,
    name,
    originalName: original && original !== name ? original : null,
    backdropUrl: tmdbImage(detail.backdropPath, "w1280"),
    posterUrl: tmdbImage(detail.posterPath, "w342"),
    eyebrow,
    rating: (detail.voteAverage ?? 0) > 0 ? { value: detail.voteAverage.toFixed(1), votes: new Intl.NumberFormat(ctx.lang, { notation: "compact" }).format(detail.voteCount ?? 0) } : null,
    certification: detail.certification ?? null,
    genres: (detail.genres ?? []).slice(0, 3).map((g) => g.name),
    state: stateBadge(status, ctx.platform, t),
    journey: here ? null : journeyOf(status?.state, null, ctx, t),
    gaps: status?.state === "partial" ? gapText(gapsFromSeasons(tv?.mediaInfo?.seasons), t, "long") : null,
    channel: verdict && !here ? channelOf(verdict, ctx, t) : null,
    providers: providers.map((p) => ({ name: p.name, logoUrl: tmdbImage(p.logoPath, "w92") })),
    providersTitle: t("availableOn"),
    actions,
    request: movieFree ? {
      submit: {
        kind: "call",
        id: "request",
        label: t(obtainable ? "request" : "availRequestAnyway"),
        style: "primary",
        method: "POST",
        path: "/requests",
        body: {
          mediaType: "movie",
          tmdbId: title.tmdbId,
          title: name,
          posterPath: detail.posterPath ?? null,
          backdropPath: detail.backdropPath ?? null,
          overview: detail.overview ?? null,
          year: (movie?.releaseDate ?? "").slice(0, 4)
        },
        confirm: requestConfirm(name, usable, obtainable, t),
        feedback: { success: t("requestAdded"), error: t("requestError") }
      }
    } : null,
    closedNote: closed ? t("maskedRequestClosed") : null
  };
}
function requestConfirm(name, usable, obtainable, t) {
  const choose = usable.length >= 2;
  if (!choose && obtainable) return void 0;
  const fields = choose ? [{
    kind: "select",
    key: "profileId",
    label: t("profileLabel"),
    value: "",
    options: [{ value: "", label: t("profileDefaultChoice") }, ...usable.map((p) => ({ value: p.id, label: p.name }))]
  }] : [];
  return {
    title: t("requestTitle", { title: name }),
    message: obtainable ? null : t("availRequestAnywayHint"),
    fields,
    submit: { label: t(obtainable ? "request" : "availRequestAnyway"), tone: "primary" }
  };
}

// server/views/season-episodes.ts
var MAX_EPISODES = 200;
async function readSeason(fetch2, tmdbId, season, lang, states) {
  const [detail, read2, times] = await Promise.all([
    fetch2.get(`/seerr/api/v1/tv/${tmdbId}/season/${season}`, { language: lang, _lang: lang }),
    states !== void 0 ? Promise.resolve(states) : fetch2.get("/episodes/states", { tmdbId: String(tmdbId) }),
    fetch2.get("/calendar/airtimes", { tmdbId: String(tmdbId) })
  ]);
  return { name: detail?.name, episodes: (detail?.episodes ?? []).slice(0, MAX_EPISODES), states: read2, times: times?.times ?? {} };
}
var runtimeOf = (detail) => (detail?.episodeRunTime ?? []).find((n) => n > 0) ?? null;
async function loadSeasonEpisodes(fetch2, tmdbId, season, detail, states, locks, seasons, ctx, t) {
  const read2 = await readSeason(fetch2, tmdbId, season, ctx.lang, states);
  if (read2.episodes.length === 0) return null;
  const regular = (detail.seasons ?? []).filter((s) => s.seasonNumber > 0).length;
  const rows = episodeRows({
    season,
    episodes: read2.episodes,
    states: read2.states,
    airTimes: read2.times,
    lock: locks.get(season),
    same: numberingMatches(read2.states ?? void 0, regular),
    runtime: runtimeOf(detail)
  }, ctx, t);
  const line = seasons.items.find((s) => s.number === season);
  const detailLine = [line?.detail ?? t("episodeCount", { count: rows.length }), line?.state?.label].filter(Boolean).join(" \xB7 ");
  return { selected: season, detail: detailLine, rows };
}
function seasonEpisodesDocument(tmdbId, season, name, rows, t) {
  return {
    contract: VIEW_CONTRACT,
    open: null,
    title: seasonName(name, season, t),
    subtitle: t("episodeCount", { count: rows.length }),
    state: { title: `tv:${tmdbId}`, season: String(season) },
    // Ce qui vient bientôt ou descend se relit plus vite.
    refreshMs: rows.some((r) => r.soon || r.state?.state === "downloading") ? 2e4 : null,
    toolbar: [],
    body: [episodeList(rows, t("noEpisodeDates"))]
  };
}
async function seasonView(app, request, ctx) {
  const query = request.query ?? {};
  const title = titleParam(query.title);
  const season = Number(query.season);
  const t = translator(ctx.lang);
  if (!title || title.mediaType !== "tv" || !Number.isInteger(season) || season < 0 || season > 200) return toWire(seasonEpisodesDocument(0, 0, void 0, [], t));
  const fetch2 = selfFetch(app, request);
  const [read2, show] = await Promise.all([
    readSeason(fetch2, title.tmdbId, season, ctx.lang),
    fetch2.get(`/seerr/api/v1/tv/${title.tmdbId}`, { language: ctx.lang, _lang: ctx.lang })
  ]);
  const regular = (show?.seasons ?? []).filter((s) => s.seasonNumber > 0).length;
  const rows = episodeRows({
    season,
    episodes: read2.episodes,
    states: read2.states,
    airTimes: read2.times,
    lock: show?.mediaInfo?.seasons?.find((s) => s.seasonNumber === season)?.status,
    same: numberingMatches(read2.states ?? void 0, regular),
    runtime: runtimeOf(show)
  }, ctx, t);
  return toWire(seasonEpisodesDocument(title.tmdbId, season, read2.name, rows, t));
}

// server/views/title-route.ts
var FOOT_MS = 80;
var SONARR_MS = 400;
function verdictOf2(title, detail, region) {
  return classifyAvailability(parseDetailToMeta(detail, title, region));
}
async function titleView(app, request, ctx) {
  const query = request.query ?? {};
  const title = titleParam(query.title);
  const t = translator(ctx.lang);
  if (!title) return { view: "title", model: null };
  const fetch2 = selfFetch(app, request);
  const lang = { language: ctx.lang, _lang: ctx.lang };
  const tv = title.mediaType === "tv";
  const read2 = `/seerr/api/v1/${title.mediaType}/${title.tmdbId}`;
  const raw = text2(query.season, 4);
  const asked = raw === "" ? Number.NaN : Number(raw);
  const similarRead = fetch2.get(`${read2}/similar`, lang);
  if (tv) void fetch2.get(`${read2}/season/${Number.isInteger(asked) && asked >= 0 ? asked : 1}`, lang);
  const [titles2, { detail, restricted }, lookup, episodes, profiles] = await Promise.all([
    loadTitleContext(fetch2),
    loadDetail(fetch2, read2, ctx.lang),
    tv ? fetch2.get("/requests/lookup", { mediaType: "tv", tmdbId: String(title.tmdbId) }) : Promise.resolve(null),
    tv ? within(fetch2, fetch2.get("/episodes/states", { tmdbId: String(title.tmdbId) }), SONARR_MS) : Promise.resolve(null),
    fetch2.get("/profiles")
  ]);
  if (restricted) return query.format === "model" ? { view: "title", restricted: { title: t("restrictedTitle"), text: t("restrictedTitleHint") }, model: null } : toWire(restrictedDocument(t("restrictedTitle"), t("restrictedTitleHint")));
  if (!detail) return { view: "title", model: null };
  const collectionId = !tv ? detail.collection?.id : void 0;
  const [similar, collection] = await Promise.all([
    within(fetch2, similarRead, FOOT_MS),
    collectionId ? within(fetch2, fetch2.get(`/seerr/api/v1/collection/${collectionId}`, lang), FOOT_MS) : Promise.resolve(null)
  ]);
  const locked = text2(query.locked, 200).split(",").map(Number).filter((n) => Number.isInteger(n) && n >= 0);
  const local = lookup?.seasons ?? [];
  const status = titles2.statusOf({ id: title.tmdbId, mediaType: title.mediaType, mediaInfo: detail.mediaInfo });
  const pick = tv ? seasonPick(
    detail,
    local,
    titles2.specialSeasons,
    profiles?.profiles ?? [],
    isAnimeTitle(detail, { originCountry: detail.originCountry }),
    ctx.platform,
    t,
    locked,
    text2(query.profile, 80) || null
  ) : null;
  const verdict = verdictOf2(title, detail, regionForLanguage(ctx.lang, "FR"));
  const parts = (collection?.parts ?? []).map((p) => ({ ...p, mediaType: "movie" }));
  const alike = (similar?.results ?? []).map((s) => ({ ...s, mediaType: s.mediaType ?? title.mediaType }));
  const lit = await withChannels(fetch2, titles2, [...parts, ...alike], ctx, t);
  const locks = seasonLocks(detail.mediaInfo, [...local, ...locked]);
  const body = titleBody({
    detail,
    mediaType: title.mediaType,
    verdict,
    episodes,
    locks,
    collection: parts,
    similar: alike
  }, lit, ctx, t);
  const shown = !body.seasons ? null : body.seasons.items.some((s) => s.number === asked) ? asked : defaultSeason(body.seasons.items, detail.nextEpisodeToAir?.seasonNumber ?? null);
  const seasonEpisodes = tv && shown !== null && body.seasons ? await loadSeasonEpisodes(fetch2, title.tmdbId, shown, detail, episodes, locks, body.seasons, ctx, t) : null;
  const model = {
    header: titleHeader({
      title,
      detail,
      status,
      verdict,
      profiles: profiles?.profiles ?? [],
      maskedAllowed: titles2.maskedAllowed,
      // Notre file n'a pas répondu : une saison demandée y passerait pour libre. Rien ne s'offre dans le doute.
      freeSeasons: pick && lookup ? pick.seasons.filter((s) => s.free).length : 0,
      // La bande-annonce, l'hôte la cherche lui-même (catalogue du serveur, TMDB) : le geste est toujours offert.
      hasTrailer: true,
      marks: titles2.marksOf(`${title.mediaType}:${title.tmdbId}`)
    }, ctx, t),
    body,
    seasonsForm: pick,
    episodes: seasonEpisodes
  };
  if (query.format === "model") return { view: "title", model };
  const state2 = { title: `${title.mediaType}:${title.tmdbId}` };
  if (locked.length > 0) state2.locked = locked.join(",");
  if (seasonEpisodes) state2.season = String(seasonEpisodes.selected);
  const doc2 = titleDocument(model.header, model.body, pick, state2, seasonEpisodes);
  return toWire({ ...doc2, refreshMs: fetch2.late?.refresh(doc2.refreshMs) ?? doc2.refreshMs });
}

// src/components/admin/users/userFilters.ts
var USER_FILTERS = ["all", "linked", "unlinked", "blocked"];
function matchesFilter(user, filter) {
  switch (filter) {
    case "linked":
      return user.link === "linked";
    case "unlinked":
      return user.link !== "linked";
    case "blocked":
      return user.blocked;
    default:
      return true;
  }
}
function foldText2(value2) {
  return value2.normalize("NFD").replace(new RegExp("\\p{Diacritic}", "gu"), "").toLowerCase().trim();
}
function filterUsers(users, filter, query) {
  const q = foldText2(query);
  return users.filter((u) => matchesFilter(u, filter) && (q === "" || foldText2(u.username).includes(q)));
}
function filterCounts(users) {
  const counts = { all: 0, linked: 0, unlinked: 0, blocked: 0 };
  for (const u of users) for (const f of USER_FILTERS) if (matchesFilter(u, f)) counts[f]++;
  return counts;
}
function effectiveLimit(dailyLimit, defaultLimit) {
  if (dailyLimit === -1) return null;
  return dailyLimit ?? defaultLimit;
}
function limitModeOf(dailyLimit) {
  if (dailyLimit === null) return "default";
  return dailyLimit === -1 ? "unlimited" : "custom";
}
function dailyLimitFor(mode, custom) {
  if (mode === "default") return null;
  if (mode === "unlimited") return -1;
  return Math.max(1, Math.floor(custom) || 1);
}

// server/views/act-route.ts
var ALLOWED = [
  ["POST", /^\/requests$/],
  ["DELETE", /^\/requests\/[\w-]{1,80}$/],
  ["POST", /^\/requests\/[\w-]{1,80}\/(retry|mark|retry-delete|forget)$/],
  ["POST", /^\/requests\/bulk-(delete|retry)$/],
  // Administration : les routes d'origine gardent leur `requireAdmin`, la porte n'y change rien.
  ["POST", /^\/admin\/users\/sync$/],
  ["POST", /^\/admin\/sync-requests-ownership$/],
  ["POST", /^\/admin\/users\/[\w-]{1,80}\/link$/],
  ["PUT", /^\/admin\/users\/[\w-]{1,80}$/],
  ["DELETE", /^\/admin\/users\/[\w-]{1,80}$/],
  ["DELETE", /^\/admin\/seerr-users\/\d{1,9}$/]
];
var FEEDBACK = {
  request: { ok: "requestAddedTitle", ko: "requestError" },
  requestSeasons: { ok: "quickSeasonsDone", ko: "requestError" },
  retry: { ok: "requestRetried", ko: "requestRetryError" },
  delete: { ok: "requestDeleting", ko: "requestDeleteError" },
  mark: { ok: "markedSuccess", ko: "markedError" },
  retryDelete: { ok: "requestDeleting", ko: "requestDeleteError" },
  forget: { ok: "requestForgotten", ko: "requestForgetError" },
  bulkDelete: { ok: "bulkDeleteSuccess", ko: "bulkError" },
  bulkRetry: { ok: "bulkRetrySuccess", ko: "bulkError" },
  sync: { ok: "admSaved", ko: "admSyncFailed" },
  import: { ok: "admSaved", ko: "admSyncFailed" },
  reassign: { ok: "admSaved", ko: "admActionFailed" },
  forgetUser: { ok: "admForgotten", ko: "admActionFailed" },
  deleteSeerr: { ok: "admDeletedSeerr", ko: "admActionFailed" },
  link: { ok: "admLinkDone", ko: "admActionFailed" },
  saveUser: { ok: "adminUsersSaved", ko: "admActionFailed" }
};
var isOp = (v) => typeof v === "string" && Object.prototype.hasOwnProperty.call(FEEDBACK, v);
function actResult(op, ok, body, t) {
  const count = Array.isArray(body.seasons) ? body.seasons.length : Array.isArray(body.ids) ? body.ids.length : 0;
  const vars = { title: typeof body.title === "string" ? body.title : "", name: typeof body.name === "string" ? body.name : "", count, error: t("statusError") };
  const message = op ? t(ok ? FEEDBACK[op].ok : FEEDBACK[op].ko, vars) : null;
  const poster = typeof body.posterPath === "string" ? tmdbImage(body.posterPath, "w92") : null;
  return {
    ok,
    message,
    tone: ok ? "success" : "danger",
    image: ok && poster ? { url: poster, auth: false, alt: null } : null,
    error: ok ? null : "failed",
    after: null,
    open: null
  };
}
function registerActRoute(app, db) {
  app.route({
    method: ["POST", "PUT", "DELETE"],
    url: "/views/act/*",
    handler: async (request, reply) => {
      const target = `/${request.params["*"] ?? ""}`;
      if (!ALLOWED.some(([m, re]) => m === request.method && re.test(target))) {
        return reply.status(404).send({ ok: false, error: "unknown_action", message: null });
      }
      const raw = request.body && typeof request.body === "object" ? request.body : {};
      const op = isOp(raw[FEEDBACK_KEY]) ? raw[FEEDBACK_KEY] : null;
      const forwarded = Object.fromEntries(Object.entries(raw).filter(([k]) => k !== FEEDBACK_KEY));
      if (forwarded.profileId === "") forwarded.profileId = null;
      if (Array.isArray(forwarded.seasons)) forwarded.seasons = forwarded.seasons.map(Number).filter((n) => Number.isInteger(n) && n >= 0);
      if (op === "saveUser" && typeof forwarded.limitMode === "string") {
        const mode = forwarded.limitMode === "unlimited" || forwarded.limitMode === "custom" ? forwarded.limitMode : "default";
        forwarded.dailyLimit = dailyLimitFor(mode, Number(forwarded.limitValue));
        delete forwarded.limitMode;
        delete forwarded.limitValue;
      }
      const headers = { "content-type": "application/json" };
      for (const name of ["authorization", "cookie", "user-agent", "x-forwarded-for", "x-real-ip"]) {
        const v = request.headers[name];
        if (typeof v === "string") headers[name] = v;
      }
      const res = await app.inject({ method: request.method, url: `${app.prefix}${target}`, headers, payload: JSON.stringify(forwarded) });
      const user = request.user;
      const lang = user ? await accountLang(db, user.userId).catch(() => "fr") : "fr";
      return actResult(op, res.statusCode >= 200 && res.statusCode < 300, forwarded, translator(lang));
    }
  });
}

// server/views/slot-route.ts
var nothing = (reply) => reply.code(404).send({ error: "nothing" });
var slot = (title, body, refreshMs) => toWire({
  contract: VIEW_CONTRACT,
  title,
  subtitle: null,
  state: {},
  refreshMs,
  toolbar: [],
  body,
  open: null
});
async function homeSlot(app, request, reply, ctx) {
  const fetch2 = selfFetch(app, request);
  const t = translator(ctx.lang);
  const [requests, progress2] = await Promise.all([
    fetch2.get("/requests", { page: "1", limit: "100" }),
    fetch2.get("/requests/progress")
  ]);
  const live = new Map((progress2?.items ?? []).map((p) => [p.id, p]));
  const list = (requests?.results ?? []).map((r) => {
    const status = live.get(r.id)?.status;
    return status && status !== r.status ? { ...r, status } : r;
  });
  const percent = (id) => live.get(id)?.download?.percent ?? -1;
  const strip = requestsStrip(
    [...list].sort((a, b) => percent(b.id) - percent(a.id)),
    live,
    () => null,
    countByGroup(requests?.stats?.byStatus).active,
    ctx,
    t
  );
  if (!strip || strip.kind !== "tiles") return nothing(reply);
  const moving2 = [...live.values()].some((p) => p.download);
  return slot(strip.title, discoverNodes([{ kind: "requests", strip }]), moving2 ? 3e4 : 3e5);
}
async function missingSeasons(fetch2, tmdbId, ctx) {
  const t = translator(ctx.lang);
  const [{ detail, restricted }, lookup, titles2, profiles] = await Promise.all([
    loadDetail(fetch2, `/seerr/api/v1/tv/${tmdbId}`, ctx.lang),
    fetch2.get("/requests/lookup", { mediaType: "tv", tmdbId: String(tmdbId) }),
    loadTitleContext(fetch2),
    fetch2.get("/profiles")
  ]);
  if (!detail || restricted || !lookup) return null;
  const pick = seasonPick(detail, lookup.seasons, titles2.specialSeasons, profiles?.profiles ?? [], false, ctx.platform, t);
  const free = pick.seasons.filter((season) => season.free);
  if (free.length === 0 || free.length === pick.seasons.length) return null;
  const posterOf = new Map((detail.seasons ?? []).map((s) => [s.seasonNumber, s.posterPath]));
  const choose = action({
    kind: "view",
    id: "seasons",
    label: t("chooseSeasons"),
    style: "primary",
    presentation: "sheet",
    view: { path: "/views/seasons", params: { title: `tv:${tmdbId}` } }
  });
  const items = free.map((season) => ({
    id: `season-${season.number}`,
    title: season.name,
    subtitle: season.detail,
    image: image(tmdbImage(posterOf.get(season.number) ?? detail.posterPath, "w342"), season.name),
    badges: [],
    band: null,
    lines: [],
    logos: [],
    progress: null,
    rating: null,
    subject: null,
    open: choose,
    primary: null,
    actions: [],
    reveal: 0
  }));
  return {
    kind: "section",
    icon: null,
    title: t("slotSeasons", { count: free.length }),
    subtitle: t("slotSeasonsHint", { count: free.length }),
    collapsed: null,
    actions: [{ ...choose, icon: "plus" }],
    children: [{ kind: "grid", layout: "poster", row: true, total: null, items, empty: null, more: null, select: null, seeAll: null }]
  };
}
async function titleSlot(app, request, reply, ctx) {
  const title = titleParam(request.query?.title);
  if (!title || title.mediaType !== "tv") return nothing(reply);
  const node = await missingSeasons(selfFetch(app, request), title.tmdbId, ctx);
  return node ? slot(translator(ctx.lang)("hubTitle"), [node], null) : nothing(reply);
}
async function navBadge(app, request) {
  const requests = await selfFetch(app, request).get("/requests", { page: "1", limit: "1" });
  const active = countByGroup(requests?.stats?.byStatus).active;
  return { badge: active > 0 ? { label: active > 99 ? "99+" : String(active), tone: "info" } : null };
}

// plugin.json
var plugin_default = {
  id: "seer",
  name: "Vigie \u2014 Jellyseerr (unofficial)",
  description: "Demandez films et s\xE9ries, suivez leur arriv\xE9e et voyez les prochaines sorties. Se connecte \xE0 votre instance Jellyseerr / Overseerr \u2014 projet ind\xE9pendant, sans affiliation avec Jellyseerr ni Overseerr.",
  version: "1.34.1",
  author: "Knaox",
  entry: "dist/plugin-seer.iife.js",
  server: "server/index.mjs",
  platforms: [
    "web",
    "desktop",
    "mobile"
  ],
  minTentacleVersion: "1.50.0",
  storage: {
    sqlite: true
  },
  navItems: [
    {
      path: "/discover",
      icon: "compass",
      platforms: [
        "web",
        "desktop",
        "mobile"
      ],
      labels: {
        en: "Vigie",
        fr: "Vigie"
      }
    },
    {
      path: "/admin/plugins/seer",
      icon: "settings",
      admin: true,
      platforms: [
        "web"
      ],
      labels: {
        en: "Settings",
        fr: "Param\xE8tres"
      }
    }
  ],
  tab: {
    icon: "compass"
  },
  search: {
    path: "/search/provider",
    person: "/search/person",
    collection: "/search/collection",
    types: [
      "movie",
      "series"
    ],
    labels: {
      fr: "Pas encore sur le serveur",
      en: "Not on the server yet"
    }
  },
  titles: {
    state: "/titles/state",
    request: "/titles/request",
    access: "/titles/access",
    mine: "/titles/mine",
    seasons: "/titles/seasons",
    gaps: "/titles/gaps"
  },
  setup: {
    title: {
      fr: "Connexion \xE0 Jellyseerr",
      en: "Jellyseerr connection"
    },
    description: {
      fr: "L'adresse de votre Jellyseerr ou Overseerr, et sa cl\xE9 API. Vigie s'active d\xE8s que le test r\xE9ussit.",
      en: "Your Jellyseerr or Overseerr address and its API key. Vigie turns on as soon as the test passes."
    },
    fields: [
      {
        key: "url",
        kind: "url",
        required: true,
        label: {
          fr: "Adresse de Jellyseerr",
          en: "Jellyseerr address"
        },
        placeholder: "http://jellyseerr:5055",
        hint: {
          fr: "Telle que le serveur Tentacle la joint, port compris.",
          en: "As the Tentacle server reaches it, port included."
        }
      },
      {
        key: "apiKey",
        kind: "secret",
        required: true,
        label: {
          fr: "Cl\xE9 API",
          en: "API key"
        },
        hint: {
          fr: "Dans Jellyseerr : Param\xE8tres \u2192 G\xE9n\xE9ral.",
          en: "In Jellyseerr: Settings \u2192 General."
        }
      }
    ],
    test: "/admin/test-connection",
    success: {
      fr: "Connect\xE9 \xE0 Jellyseerr {{version}}",
      en: "Connected to Jellyseerr {{version}}"
    },
    errors: {
      "bad-url": {
        fr: "Adresse invalide : elle commence par http:// ou https://",
        en: "Invalid address: it starts with http:// or https://"
      },
      unreachable: {
        fr: "Jellyseerr ne r\xE9pond pas \xE0 cette adresse",
        en: "Jellyseerr does not answer at this address"
      },
      "invalid-key": {
        fr: "Jellyseerr r\xE9pond, mais refuse cette cl\xE9 API",
        en: "Jellyseerr answers, but rejects this API key"
      }
    }
  },
  views: {
    contract: 1,
    pages: [
      {
        nav: "/discover",
        view: "/views/hub",
        badge: "/views/badge"
      },
      {
        nav: "/admin/plugins/seer",
        view: "/views/admin"
      }
    ],
    slots: [
      {
        place: "home",
        view: "/views/slot/home"
      },
      {
        place: "title",
        view: "/views/slot/title"
      }
    ],
    imageHosts: [
      "image.tmdb.org",
      "artworks.thetvdb.com"
    ],
    generation: "/sync/state"
  }
};

// src/components/admin/profiles/profileSummary.ts
var TARGETS = ["all", "movie", "tv", "anime"];
var usesRadarr = (target) => !target || target === "all" || target === "movie";
var usesSonarr = (target) => !target || target === "all" || target === "tv" || target === "anime";
function arrChoice(servers, serverId, profileId, folder) {
  const server = servers.find((s) => s.id === serverId) ?? servers.find((s) => s.isDefault) ?? servers[0] ?? null;
  const quality = server?.profiles.find((p) => p.id === profileId)?.name ?? null;
  return { server, quality, folder: folder || null };
}
function tagLabels(servers, ids2) {
  const known = /* @__PURE__ */ new Map();
  for (const s of servers) for (const tag of s.tags ?? []) known.set(tag.id, tag.label);
  return (ids2 ?? []).map((id) => known.get(id) ?? `#${id}`);
}
function emptyProfile() {
  return { id: crypto.randomUUID(), name: "", targetMediaType: "all", isDefault: false, tags: void 0 };
}
function withDefault(profiles, id) {
  return profiles.map((p) => ({ ...p, isDefault: p.id === id }));
}
function upsertProfile(profiles, profile) {
  const at = profiles.findIndex((p) => p.id === profile.id);
  if (at < 0) return [...profiles, profile];
  return profiles.map((p, i) => i === at ? profile : p);
}

// server/views/admin/config-patch.ts
function pair(value2) {
  if (typeof value2 !== "string" || !value2.includes(":")) return null;
  const at = value2.indexOf(":");
  const server = Number(value2.slice(0, at));
  return Number.isInteger(server) ? [server, value2.slice(at + 1)] : null;
}
function profilesPatch(profiles, body) {
  if (typeof body.defaultProfile === "string") return withDefault(profiles, body.defaultProfile);
  if (typeof body.deleteProfile === "string") return profiles.filter((p) => p.id !== body.deleteProfile);
  if (typeof body.profileId !== "string" || typeof body.name !== "string" || !body.name.trim()) return null;
  const before = profiles.find((p) => p.id === body.profileId);
  const target = TARGETS.find((x) => x === body.target) ?? "all";
  const profile = { ...before ?? { id: body.profileId, isDefault: false }, id: body.profileId, name: body.name.trim().slice(0, 40), targetMediaType: target };
  for (const kind of ["radarr", "sonarr"]) {
    const quality = pair(body[`${kind}Quality`]);
    const folder = pair(body[`${kind}Folder`]);
    const server = quality?.[0] ?? folder?.[0];
    profile[`${kind}ServerId`] = server;
    profile[`${kind}ProfileId`] = quality ? Number(quality[1]) : void 0;
    profile[`${kind}RootFolder`] = folder && (!quality || folder[0] === quality[0]) ? folder[1] : void 0;
  }
  const tags = Array.isArray(body.tags) ? body.tags.map(Number).filter((n) => Number.isInteger(n) && n >= 1) : [];
  profile.tags = tags.length > 0 ? tags : void 0;
  return upsertProfile(profiles, profile);
}
var FLAGS = ["enabled", "autoApprove", "allowMaskedRequests", "deleteWholeSeries"];
var asFlag = (v) => v === true || v === "1" || v === "true";
function patchConfig(current, body) {
  const next = { ...current };
  let touched = false;
  for (const key of FLAGS) {
    if (key in body) {
      next[key] = asFlag(body[key]);
      touched = true;
    }
  }
  if ("userLimit" in body) {
    const n = Math.floor(Number(body.userLimit));
    next.userLimit = Number.isFinite(n) && n > 0 ? Math.min(n, 999) : 0;
    touched = true;
  }
  const labels2 = current.navLabels ?? {};
  if ("navLabelFr" in body || "navLabelEn" in body) {
    next.navLabels = {
      fr: typeof body.navLabelFr === "string" ? body.navLabelFr.slice(0, 24) : labels2.fr ?? "",
      en: typeof body.navLabelEn === "string" ? body.navLabelEn.slice(0, 24) : labels2.en ?? ""
    };
    touched = true;
  }
  const profiles = profilesPatch(current.profiles ?? [], body);
  if (profiles) {
    next.profiles = profiles;
    touched = true;
  }
  if (typeof body.url === "string") {
    next.url = body.url.trim();
    touched = true;
  }
  if (typeof body.apiKey === "string" && body.apiKey.trim() !== "") {
    next.apiKey = body.apiKey.trim();
    touched = true;
  }
  return touched ? next : null;
}

// server/views/admin/admin-routes.ts
var result = (ok, message) => ({ ok, message, tone: ok ? "success" : "danger", image: null, error: ok ? null : "failed", after: "refresh", open: null });
var SETUP = plugin_default.setup;
function registerAdminRoutes(app, config, requireAdmin, langOf) {
  const lang = async (request) => {
    const asked = request.query?.lang;
    const user = request.user;
    return asked ? viewLang(asked) : user ? langOf(user.userId).catch(() => "fr") : "fr";
  };
  app.patch("/views/admin/config", { preHandler: requireAdmin }, async (request) => {
    const t = translator(await lang(request));
    const next = patchConfig(config.read(), request.body ?? {});
    if (!next) return result(false, t("configSaveError"));
    return config.write(next) ? result(true, t("admSaved")) : result(false, t("configSaveError"));
  });
  app.post("/views/admin/test", { preHandler: requireAdmin }, async (request) => {
    const l = await lang(request);
    const body = request.body ?? {};
    const current = config.read();
    const url = typeof body.url === "string" && body.url.trim() ? body.url.trim() : String(current.url ?? "");
    const apiKey = typeof body.apiKey === "string" && body.apiKey.trim() ? body.apiKey.trim() : String(current.apiKey ?? "");
    const res = await app.inject({
      method: "POST",
      url: `${app.prefix}/admin/test-connection`,
      headers: { authorization: String(request.headers.authorization ?? ""), cookie: String(request.headers.cookie ?? ""), "content-type": "application/json" },
      payload: JSON.stringify({ url, apiKey })
    });
    const out = (() => {
      try {
        return res.json();
      } catch {
        return {};
      }
    })();
    if (out.ok) return result(true, SETUP.success[l].replace("{{version}}", out.version ?? ""));
    const text3 = out.error && SETUP.errors[out.error]?.[l] || SETUP.errors.unreachable[l];
    return result(false, text3);
  });
}

// server/views/admin/profiles-doc.ts
var patch = (id, label, body, tone = "quiet", confirm2 = null) => ({ id, label, icon: null, tone, confirm: confirm2, disabled: false, do: { kind: "call", method: "PATCH", path: "/views/admin/config", params: {}, body, after: "refresh" } });
var sheet = (id, label, params, tone = "quiet") => ({ id, label, icon: null, tone, confirm: null, disabled: false, do: { kind: "view", path: "/views/admin/profile", params, as: "sheet" } });
var TARGET_KEY = { all: "admTargetAll", movie: "admTargetMovie", tv: "admTargetTv", anime: "admTargetAnime" };
function profilesNodes(config, options, t) {
  const profiles = config.profiles ?? [];
  const radarr = options?.radarr ?? [];
  const sonarr2 = options?.sonarr ?? [];
  const line = (name, servers, serverId, profileId, folder) => {
    const c = arrChoice(servers, serverId, profileId, folder);
    return `${name} \xB7 ${[c.server?.name ?? t("admProfileNoServer"), c.quality ?? t("admProfileQualityDefault"), c.folder ?? t("admProfileFolderDefault")].join(" \xB7 ")}`;
  };
  return [
    ...options ? [] : [{ kind: "notice", tone: "warning", title: null, text: t("admProfileOptionsError"), actions: [] }],
    {
      kind: "section",
      icon: null,
      title: t("profilesTitle"),
      subtitle: t("admProfilesDesc"),
      collapsed: null,
      actions: [sheet("add", t("profileAdd"), { id: "new" }, "primary")],
      children: [{
        kind: "list",
        thumb: "square",
        total: profiles.length,
        more: null,
        select: null,
        empty: { icon: null, title: t("admProfilesEmptyTitle"), text: t("profilesEmpty"), action: null },
        items: profiles.map((p) => ({
          id: `profile-${p.id}`.slice(0, 80),
          title: p.name || t("admProfileUnnamed"),
          subtitle: t(TARGET_KEY[p.targetMediaType ?? "all"]),
          text: null,
          image: null,
          icon: "settings",
          badges: p.isDefault ? [{ label: t("profileDefault"), tone: "info" }] : [],
          meta: [
            ...usesRadarr(p.targetMediaType) ? [line("Radarr", radarr, p.radarrServerId, p.radarrProfileId, p.radarrRootFolder)] : [],
            ...usesSonarr(p.targetMediaType) ? [line("Sonarr", sonarr2, p.sonarrServerId, p.sonarrProfileId, p.sonarrRootFolder)] : [],
            ...p.tags?.length ? [tagLabels([...radarr, ...sonarr2], p.tags).join(", ")] : []
          ],
          logos: [],
          progress: null,
          subject: null,
          controls: [],
          detail: [],
          open: sheet("edit", t("admProfileEdit"), { id: p.id }),
          primary: null,
          actions: [
            ...p.isDefault ? [] : [patch("default", t("admProfileMakeDefault"), { defaultProfile: p.id })],
            patch("delete", t("delete"), { deleteProfile: p.id }, "danger", { title: t("admProfileDeleteTitle"), text: t("admProfileDeleteBody"), confirm: t("delete"), fields: [] })
          ]
        }))
      }]
    }
  ];
}
var opt = (value2, label) => ({ value: value2, label, hint: null, image: null, disabled: false });
var select = (key, label, value2, options) => ({
  key,
  kind: "select",
  label,
  value: value2,
  options,
  hint: null,
  placeholder: null,
  required: false,
  secretSet: false,
  min: null,
  max: null,
  step: null,
  debounceMs: null,
  change: null
});
function profileDocument(p, isNew, options, t) {
  const arr = (kind, servers) => {
    const serverId = kind === "radarr" ? p.radarrServerId : p.sonarrServerId;
    const sid = serverId ?? arrChoice(servers).server?.id;
    const quality = kind === "radarr" ? p.radarrProfileId : p.sonarrProfileId;
    const folder = (kind === "radarr" ? p.radarrRootFolder : p.sonarrRootFolder) ?? "";
    const prefix = (s) => servers.length > 1 ? `${s.name} \xB7 ` : "";
    const title = t(kind === "radarr" ? "admProfileRadarr" : "admProfileSonarr");
    return [
      select(
        `${kind}Quality`,
        `${title} \xB7 ${t("admProfileQuality")}`,
        quality != null && sid != null ? `${sid}:${quality}` : "",
        [opt("", t("admProfileQualityDefault")), ...servers.flatMap((s) => s.profiles.map((q) => opt(`${s.id}:${q.id}`, `${prefix(s)}${q.name}`)))].slice(0, 50)
      ),
      select(
        `${kind}Folder`,
        `${title} \xB7 ${t("admProfileFolder")}`,
        folder && sid != null ? `${sid}:${folder}` : "",
        [opt("", t("admProfileFolderDefault")), ...servers.flatMap((s) => s.rootFolders.map((f) => opt(`${s.id}:${f.path}`, `${prefix(s)}${f.path}`)))].slice(0, 50)
      )
    ];
  };
  const tags = [...new Map([...options?.radarr ?? [], ...options?.sonarr ?? []].flatMap((s) => s.tags ?? []).map((tag) => [tag.id, tag])).values()];
  const fields = [
    { ...select("name", t("admProfileName"), "", []), kind: "text", value: p.name, hint: t("admProfileNameHint"), placeholder: t("profileNamePlaceholder"), required: true },
    select("target", t("profileTarget"), p.targetMediaType ?? "all", TARGETS.map((target) => opt(target, t(TARGET_KEY[target])))),
    ...usesRadarr(p.targetMediaType) ? arr("radarr", options?.radarr ?? []) : [],
    ...usesSonarr(p.targetMediaType) ? arr("sonarr", options?.sonarr ?? []) : [],
    {
      ...select("tags", t("profileTags"), "", tags.slice(0, 50).map((tag) => opt(String(tag.id), tag.label))),
      kind: "multiselect",
      hint: t("profileTagsHint"),
      value: (p.tags ?? []).map(String)
    }
  ];
  return {
    contract: VIEW_CONTRACT,
    open: null,
    title: isNew ? t("admProfileNew") : t("admProfileEditTitle"),
    subtitle: p.name || null,
    state: { id: isNew ? "new" : p.id },
    refreshMs: null,
    toolbar: [],
    body: [{ kind: "form", id: "profile", fields, secondary: [], submit: patch("save", t("save"), { profileId: p.id }, "primary") }]
  };
}

// server/views/admin/settings-doc.ts
var patch2 = (key) => ({
  id: `set-${key}`,
  label: key,
  icon: null,
  tone: "quiet",
  confirm: null,
  disabled: false,
  do: { kind: "call", method: "PATCH", path: "/views/admin/config", params: {}, body: {}, after: "refresh" }
});
var sheet2 = (id, label, path) => ({
  id,
  label,
  icon: null,
  tone: "quiet",
  confirm: null,
  disabled: false,
  do: { kind: "view", path, params: {}, as: "sheet" }
});
var control = (over) => ({
  hint: null,
  placeholder: null,
  required: false,
  secretSet: false,
  options: [],
  min: null,
  max: null,
  step: null,
  debounceMs: null,
  change: patch2(over.key),
  ...over
});
var row2 = (id, icon, title, subtitle2, extra = {}) => ({
  id,
  title,
  subtitle: subtitle2 ? fitLine(subtitle2, 200) : null,
  text: null,
  image: null,
  icon,
  badges: [],
  meta: [],
  logos: [],
  progress: null,
  subject: null,
  open: null,
  primary: null,
  actions: [],
  controls: [],
  detail: [],
  ...extra
});
var group = (title, items, caption2 = null) => ({
  kind: "section",
  icon: null,
  title,
  subtitle: caption2,
  collapsed: null,
  actions: [],
  look: "settings",
  children: [{ kind: "list", thumb: "square", total: null, empty: null, more: null, select: null, items }]
});
function probe(state2, t) {
  if (!state2) return { label: t("admArrUnknown"), tone: "neutral" };
  const ok = state2 === "ok";
  return { label: t(`admArrShort_${ok ? "ok" : state2 === "missing" ? "missing" : "unreachable"}`), tone: ok ? "success" : state2 === "missing" ? "neutral" : "danger" };
}
function hostOf(url) {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}
function settingsNodes(config, health, specialSeasons, t) {
  const labels2 = navLabelsOf(config);
  const configured = Boolean(config.url && config.apiKey);
  const jellyseerr = !configured ? { label: t("statusNotConfigured"), tone: "neutral" } : health?.ok ? { label: health.version ? t("admVersion", { version: health.version }) : t("statusConnected"), tone: "success" } : { label: t("statusError"), tone: "danger" };
  const arr = health?.ok ? health.arr : null;
  const toggle = (key, icon, title, hint) => row2(key, icon, title, hint, { controls: [control({ key, kind: "toggle", label: title, value: config[key] === true })] });
  return [
    group(t("admGroupConnection"), [
      row2(
        "jellyseerr",
        "link",
        "Jellyseerr",
        configured ? hostOf(String(config.url)) : t("admConnectionNotSet"),
        { badges: [jellyseerr], open: sheet2("connection", t("admConnectionTitle"), "/views/admin/connection") }
      ),
      row2("sonarr", "tv", "Sonarr", t("admSonarrRole"), { badges: [probe(arr?.sonarr, t)] }),
      row2("radarr", "film", "Radarr", t("admRadarrRole"), { badges: [probe(arr?.radarr, t)] }),
      row2("jellyfin", "users", t("admJellyfinFromSeerr"), t("admJellyfinRole"), { badges: [probe(health?.ok ? health.jellyfin : null, t)] })
    ], t("admArrHint")),
    ...health?.ok && health.jellyfin === "unreachable" ? [{ kind: "notice", tone: "warning", title: null, text: t("admJellyfinBroken"), actions: [] }] : [],
    group(t("admDisplayTitle"), [
      toggle("enabled", "eye", t("toggleEnabled"), t("toggleEnabledDesc")),
      row2(
        "navLabel",
        "compass",
        t("admNavLabel"),
        t("admNavLabelSummary", { fr: labels2.fr || "Vigie", en: labels2.en || "Vigie" }),
        { open: sheet2("label", t("admNavLabel"), "/views/admin/label") }
      )
    ]),
    group(t("admRequestsTitle"), [
      toggle("autoApprove", "check", t("toggleAutoApprove"), t("toggleAutoApproveDesc")),
      toggle("allowMaskedRequests", "eye-off", t("toggleMaskedRequests"), t("toggleMaskedRequestsDesc")),
      toggle("deleteWholeSeries", "trash", t("toggleWholeSeries"), t("toggleWholeSeriesDesc")),
      row2(
        "specialSeasons",
        "tv",
        t("admSpecialSeasons"),
        t("admSpecialSeasonsDesc"),
        { badges: [{ label: t(specialSeasons ? "admSpecialSeasonsOn" : "admSpecialSeasonsOff"), tone: specialSeasons ? "success" : "neutral" }] }
      ),
      row2("userLimit", "clock", t("admDefaultLimit"), t("admDefaultLimitHint"), {
        controls: [control({
          key: "userLimit",
          kind: "number",
          label: t("admDefaultLimit"),
          value: Number(config.userLimit ?? 0),
          min: 0,
          max: 999,
          step: 1
        })]
      })
    ])
  ];
}

// server/views/admin/settings-sheets.ts
var save = (t) => ({
  id: "save",
  label: t("save"),
  icon: null,
  tone: "primary",
  confirm: null,
  disabled: false,
  do: { kind: "call", method: "PATCH", path: "/views/admin/config", params: {}, body: {}, after: "close" }
});
var field3 = (over) => ({
  hint: null,
  placeholder: null,
  required: false,
  secretSet: false,
  options: [],
  min: null,
  max: null,
  step: null,
  debounceMs: null,
  change: null,
  ...over,
  ...over.hint ? { hint: fitLine(over.hint, 200) } : {}
});
var sheetDoc = (title, body) => ({ contract: VIEW_CONTRACT, open: null, title, subtitle: null, state: {}, refreshMs: null, toolbar: [], body });
function connectionDocument(config, t) {
  const configured = Boolean(config.url && config.apiKey);
  return sheetDoc(t("admConnectionTitle"), [
    { kind: "text", text: t("admConnectionDesc"), tone: "neutral", style: "body", clamp: null },
    { kind: "form", id: "connection", fields: [
      field3({ key: "url", kind: "url", label: t("urlLabel"), placeholder: t("urlPlaceholder"), required: true, value: String(config.url ?? "") }),
      field3({
        key: "apiKey",
        kind: "secret",
        label: t("apiKeyLabel"),
        placeholder: t("apiKeyPlaceholder"),
        required: !config.apiKey,
        value: null,
        secretSet: Boolean(config.apiKey)
      })
    ], submit: save(t), secondary: [
      {
        id: "test",
        label: t("testButton"),
        icon: null,
        tone: "secondary",
        confirm: null,
        disabled: !configured,
        do: { kind: "call", method: "POST", path: "/views/admin/test", params: {}, body: {}, after: "none" }
      }
    ] },
    { kind: "text", text: t("admArrHint"), tone: "neutral", style: "caption", clamp: null }
  ]);
}
function labelDocument(config, t) {
  const labels2 = navLabelsOf(config);
  return sheetDoc(t("admNavLabel"), [
    { kind: "form", id: "label", secondary: [], submit: save(t), fields: [
      field3({ key: "navLabelFr", kind: "text", label: `${t("admNavLabel")} (FR)`, placeholder: "Vigie", value: labels2.fr ?? "" }),
      field3({ key: "navLabelEn", kind: "text", label: `${t("admNavLabel")} (EN)`, placeholder: "Vigie", value: labels2.en ?? "" })
    ] }
  ]);
}

// server/views/admin/users-doc.ts
var call = (id, label, method, path, op, tone = "quiet", confirm2 = null, body = {}) => ({ id, label, icon: null, tone, confirm: confirm2, disabled: false, do: { kind: "call", method, path: `/views/act${path}`, params: {}, body: { ...body, [FEEDBACK_KEY]: op }, after: "refresh" } });
var ask = (title, text3, confirm2) => ({ title, text: text3, confirm: confirm2, fields: [] });
var enc2 = encodeURIComponent;
function linkText(u, t) {
  if (u.link === "linked") return t("admLinkLinked", { name: u.seerr?.name ?? `#${u.jellyseerrUserId}` });
  return t(u.link === "stale" ? "admLinkStale" : "admLinkUnlinked");
}
function usersNodes(o, filter, query, t) {
  const missing = o.attention.missingSeerr.length;
  const counts = filterCounts(o.users);
  const nodes = [
    { kind: "section", icon: null, title: t("admSyncTitle"), subtitle: t("admSyncDesc"), collapsed: null, actions: [
      call("sync", t("admSyncNow"), "POST", "/admin/users/sync", "sync", "primary", null, { importMissing: false }),
      ...missing > 0 && !o.sync.seerrError ? [call(
        "import",
        t("admImportMissing", { count: missing }),
        "POST",
        "/admin/users/sync",
        "import",
        "secondary",
        ask(t("admImportConfirmTitle"), o.attention.missingSeerr.map((m) => m.username).join(", ").slice(0, 300), t("admImportMissing", { count: missing }).slice(0, 40)),
        { importMissing: true }
      )] : [],
      ...o.sync.seerrError ? [] : [call("reassign", t("adminReassignButton"), "POST", "/admin/sync-requests-ownership", "reassign")]
    ], children: [
      { kind: "stats", items: [
        { label: t("admStatAccounts"), value: String(o.users.length), hint: null, tone: "neutral" },
        { label: t("admStatLinked"), value: String(counts.linked), hint: null, tone: "success" },
        { label: t("admStatMissing"), value: String(missing), hint: null, tone: missing > 0 ? "warning" : "neutral" },
        { label: t("admStatAttention"), value: String(o.attention.gone.length + o.attention.orphanSeerr.length), hint: null, tone: "neutral" }
      ] },
      {
        kind: "text",
        style: "caption",
        tone: "neutral",
        clamp: null,
        text: o.sync.running ? t("admSyncRunning") : o.sync.pending > 0 ? t("admSyncPending", { count: o.sync.pending }) : o.sync.last ? t("admSyncUpToDate") : t("admSyncNever")
      },
      ...o.sync.jellyfinError ? [{ kind: "notice", tone: "danger", title: null, text: t("admJellyfinError"), actions: [] }] : [],
      ...o.sync.seerrError ? [{ kind: "notice", tone: "danger", title: null, text: t("admSeerrError"), actions: [] }] : []
    ] }
  ];
  if (o.attention.gone.length > 0 || o.attention.orphanSeerr.length > 0) {
    nodes.push({ kind: "section", icon: null, title: t("admAttentionTitle"), subtitle: null, collapsed: null, actions: [], children: [
      { kind: "list", thumb: "square", total: null, empty: null, more: null, select: null, items: [
        ...o.attention.gone.map((g) => ({
          id: `gone-${g.jellyfinUserId}`,
          title: g.username,
          subtitle: t("admGoneTitle"),
          text: null,
          image: null,
          icon: "user",
          badges: [],
          meta: [t("admGoneRequests", { count: g.activeRequests })],
          logos: [],
          progress: null,
          subject: null,
          open: null,
          primary: null,
          controls: [],
          detail: [],
          actions: [
            call("forget", t("admForget"), "DELETE", `/admin/users/${enc2(g.jellyfinUserId)}`, "forgetUser", "quiet", ask(t("admForgetConfirmTitle"), t("admForgetConfirmBody"), t("admForget")), { name: g.username }),
            ...g.seerr ? [call("deleteSeerr", t("admDeleteSeerr"), "DELETE", `/admin/seerr-users/${g.seerr.id}`, "deleteSeerr", "danger", ask(t("admDeleteSeerrConfirmTitle"), t("admDeleteSeerrConfirmBody"), t("admDeleteSeerr")), { name: g.seerr.name })] : []
          ]
        })),
        ...o.attention.orphanSeerr.map((s) => ({
          id: `orphan-${s.id}`,
          title: s.name,
          subtitle: s.email,
          text: null,
          image: null,
          icon: "user",
          badges: s.placeholder ? [{ label: t("admOrphanPlaceholder"), tone: "neutral" }] : [],
          meta: [t("admOrphansTitle")],
          logos: [],
          progress: null,
          subject: null,
          open: null,
          primary: null,
          controls: [],
          detail: [],
          actions: [call("deleteSeerr", t("admDeleteSeerr"), "DELETE", `/admin/seerr-users/${s.id}`, "deleteSeerr", "danger", ask(t("admDeleteSeerrConfirmTitle"), t("admDeleteSeerrConfirmBody"), t("admDeleteSeerr")), { name: s.name })]
        }))
      ] }
    ] });
  }
  const shown = filterUsers(o.users, filter, query);
  nodes.push(
    {
      kind: "tabs",
      sticky: false,
      param: "users",
      style: "segmented",
      selected: filter,
      tabs: USER_FILTERS.map((f) => ({ value: f, label: t(`admFilter${f[0].toUpperCase()}${f.slice(1)}${f === "unlinked" ? "Short" : ""}`), badge: { label: String(counts[f]), tone: "neutral" }, icon: null }))
    },
    { kind: "filters", live: true, resultCount: shown.length, sections: [{ title: null, summary: null, collapsed: false, fields: [{
      key: "uq",
      kind: "search",
      label: t("admUsersSearch"),
      hint: null,
      placeholder: t("admUsersSearch"),
      required: false,
      secretSet: false,
      value: query,
      options: [],
      min: null,
      max: null,
      step: null,
      debounceMs: 150,
      change: null
    }] }] },
    {
      kind: "table",
      empty: { icon: null, title: t(o.users.length === 0 ? "admUsersNone" : "admUsersEmpty"), text: null, action: null },
      columns: [
        { key: "name", label: t("admTabUsers"), align: "start" },
        { key: "link", label: t("admSeerrTitle"), align: "start" },
        { key: "today", label: t("admStatsToday"), align: "end" },
        { key: "total", label: t("admStatsTotal"), align: "end" }
      ],
      rows: shown.slice(0, 200).map((u) => {
        const limit = effectiveLimit(u.dailyLimit, o.defaults.dailyLimit);
        const chip2 = u.blocked ? { label: t("admChipBlocked"), tone: "danger" } : u.jellyfin?.isAdmin ? { label: t("admChipAdmin"), tone: "info" } : u.jellyfin?.isDisabled ? { label: t("admChipDisabled"), tone: "neutral" } : null;
        return {
          id: `user-${u.jellyfinUserId}`,
          actions: [],
          open: {
            id: "edit",
            label: t("admEdit"),
            icon: null,
            tone: "quiet",
            confirm: null,
            disabled: false,
            do: { kind: "view", path: "/views/admin/user", params: { id: u.jellyfinUserId }, as: "sheet" }
          },
          cells: [
            { text: u.username, badge: chip2, control: null },
            { text: linkText(u, t), badge: null, control: null },
            { text: limit != null ? t("admRequestsTodayLimit", { count: u.requestsToday, limit }) : t("admRequestsToday", { count: u.requestsToday }), badge: null, control: null },
            { text: String(u.requestsTotal), badge: null, control: null }
          ]
        };
      })
    }
  );
  return nodes;
}
var field4 = (over) => ({
  hint: null,
  placeholder: null,
  required: false,
  secretSet: false,
  options: [],
  min: null,
  max: null,
  step: null,
  debounceMs: null,
  change: null,
  ...over
});
function userDocument(u, defaultLimit, t) {
  const mode = limitModeOf(u.dailyLimit);
  return { contract: VIEW_CONTRACT, open: null, title: u.username, subtitle: linkText(u, t), state: { id: u.jellyfinUserId }, refreshMs: null, toolbar: [], body: [
    { kind: "stats", items: [
      { label: t("admStatsToday"), value: String(u.requestsToday), hint: null, tone: "neutral" },
      { label: t("admStatsActive"), value: String(u.activeRequests), hint: null, tone: "neutral" },
      { label: t("admStatsTotal"), value: String(u.requestsTotal), hint: null, tone: "neutral" }
    ] },
    {
      kind: "form",
      id: "user",
      secondary: u.link !== "linked" ? [call("link", t("admLinkNow"), "POST", `/admin/users/${enc2(u.jellyfinUserId)}/link`, "link")] : [],
      submit: call("save", t("save"), "PUT", `/admin/users/${enc2(u.jellyfinUserId)}`, "saveUser", "primary", null, { username: u.username }),
      fields: [
        field4({ key: "blocked", kind: "toggle", label: t("admBlockedToggle"), hint: t("admBlockedDesc"), value: u.blocked }),
        field4({ key: "allowMovies", kind: "toggle", label: t("adminUsersAllowMovies"), value: u.allowMovies }),
        field4({ key: "allowTv", kind: "toggle", label: t("adminUsersAllowTv"), value: u.allowTv }),
        field4({ key: "allowAnime", kind: "toggle", label: t("adminUsersAllowAnime"), value: u.allowAnime }),
        field4({ key: "limitMode", kind: "select", label: t("admLimitTitle"), value: mode, options: [
          { value: "default", label: defaultLimit != null ? t("admLimitDefault", { count: defaultLimit }) : t("admLimitDefaultNone"), hint: null, image: null, disabled: false },
          { value: "unlimited", label: t("admLimitUnlimited"), hint: null, image: null, disabled: false },
          { value: "custom", label: t("admLimitCustom"), hint: null, image: null, disabled: false }
        ] }),
        field4({ key: "limitValue", kind: "number", label: t("admLimitValue"), value: mode === "custom" ? u.dailyLimit : 3, min: 1, max: 999, step: 1 })
      ]
    }
  ] };
}

// server/views/admin/admin-view.ts
var TABS = ["settings", "users", "profiles"];
async function adminView(app, request, ctx, config) {
  const query = request.query ?? {};
  const tab2 = oneOf(query.tab, TABS, "settings");
  const t = translator(ctx.lang);
  const fetch2 = selfFetch(app, request);
  const current = config.read();
  const configured = Boolean(current.url && current.apiKey);
  const health = configured ? await fetch2.post("/admin/test-connection", { url: current.url, apiKey: current.apiKey }) : null;
  let body;
  if (tab2 === "users") {
    const overview = await fetch2.get("/admin/users");
    body = overview ? usersNodes(overview, oneOf(query.users, USER_FILTERS, "all"), text2(query.uq, 60), t) : [{ kind: "notice", tone: "danger", title: null, text: t("admLoadError"), actions: [] }];
  } else if (tab2 === "profiles") {
    const options = await fetch2.get("/profiles/options");
    body = profilesNodes(current, options, t);
  } else {
    const publicConfig = await fetch2.get("/config");
    body = settingsNodes(current, health, publicConfig?.specialSeasons === true, t);
  }
  const labels2 = navLabelsOf(current);
  const shown = labelFor({ fr: labels2.fr ?? "", en: labels2.en ?? "" }, ctx.lang);
  const status = !configured ? { label: t("statusNotConfigured"), tone: "neutral" } : health?.ok ? { label: t("statusConnected"), tone: "success" } : { label: t("statusError"), tone: "danger" };
  const doc2 = {
    contract: VIEW_CONTRACT,
    open: null,
    title: "Vigie",
    subtitle: t("admSubtitle"),
    state: { tab: tab2, ...query.users ? { users: String(query.users) } : {} },
    refreshMs: tab2 === "users" ? 15e3 : null,
    toolbar: [],
    body: [
      {
        kind: "header",
        title: "Vigie",
        subtitle: shown !== DEFAULT_NAV_LABEL2 ? t("admTabShownAs", { label: shown }) : t("admSubtitle"),
        image: null,
        backdrop: null,
        meta: [],
        text: null,
        badges: [status],
        logos: [],
        subject: null,
        open: null,
        actions: [],
        icon: "compass"
      },
      { kind: "tabs", sticky: false, param: "tab", style: "segmented", selected: tab2, tabs: [
        { value: "settings", label: t("admTabSettings"), badge: null, icon: "sliders" },
        { value: "users", label: t("admTabUsers"), badge: null, icon: "users" },
        { value: "profiles", label: t("admTabProfiles"), badge: null, icon: "layers" }
      ] },
      ...body
    ]
  };
  return toWire(doc2);
}
async function adminUserView(app, request, ctx) {
  const id = text2(request.query?.id, 80);
  const overview = await selfFetch(app, request).get("/admin/users");
  const user = overview?.users.find((u) => u.jellyfinUserId === id);
  const t = translator(ctx.lang);
  if (!user || !overview) {
    return toWire({
      contract: VIEW_CONTRACT,
      open: null,
      title: t("admTabUsers"),
      subtitle: null,
      state: { id },
      refreshMs: null,
      toolbar: [],
      body: [{ kind: "notice", tone: "danger", title: null, text: t("admLoadError"), actions: [] }]
    });
  }
  return toWire(userDocument(user, overview.defaults.dailyLimit, t));
}
async function adminProfileView(app, request, ctx, config) {
  const id = text2(request.query?.id, 80);
  const profiles = config.read().profiles ?? [];
  const found = profiles.find((p) => p.id === id);
  const options = await selfFetch(app, request).get("/profiles/options");
  return toWire(profileDocument(found ?? emptyProfile(), !found, options, translator(ctx.lang)));
}
function adminSettingsSheet(which, ctx, config) {
  const t = translator(ctx.lang);
  return toWire(which === "connection" ? connectionDocument(config.read(), t) : labelDocument(config.read(), t));
}

// server/views/routes-views.ts
function registerViewRoutes(app, db, options) {
  const langOf = (userId) => accountLang(db, userId);
  registerActRoute(app, db);
  if (options) {
    registerAdminRoutes(app, options.config, options.requireAdmin, langOf);
    const guard = { preHandler: options.requireAdmin };
    app.get("/views/admin", guard, async (request) => adminView(app, request, await viewContextOf(request, langOf), options.config));
    app.get("/views/admin/user", guard, async (request) => adminUserView(app, request, await viewContextOf(request, langOf)));
    app.get("/views/admin/profile", guard, async (request) => adminProfileView(app, request, await viewContextOf(request, langOf), options.config));
    app.get("/views/admin/connection", guard, async (request) => adminSettingsSheet("connection", await viewContextOf(request, langOf), options.config));
    app.get("/views/admin/label", guard, async (request) => adminSettingsSheet("label", await viewContextOf(request, langOf), options.config));
  }
  app.get("/views/hub", async (request) => hubView(app, request, await viewContextOf(request, langOf)));
  app.get("/views/hub/more", async (request) => hubMore(app, request, await viewContextOf(request, langOf)));
  app.get("/views/title", async (request) => titleView(app, request, await viewContextOf(request, langOf)));
  app.get("/views/season", async (request) => seasonView(app, request, await viewContextOf(request, langOf)));
  app.get("/views/seasons", async (request) => seasonsView(app, request, await viewContextOf(request, langOf)));
  app.get("/views/person", async (request) => personView(app, request, await viewContextOf(request, langOf)));
  app.get("/views/slot/home", async (request, reply) => homeSlot(app, request, reply, await viewContextOf(request, langOf)));
  app.get("/views/slot/title", async (request, reply) => titleSlot(app, request, reply, await viewContextOf(request, langOf)));
  app.get("/views/badge", async (request) => navBadge(app, request));
}

// server/index.ts
var __pluginDir = dirname(dirname(fileURLToPath(import.meta.url)));
function getPluginConfig(ctx) {
  return readPluginConfig(__pluginDir, ctx.pluginId);
}
async function getWorkerConfig(ctx) {
  const config = getPluginConfig(ctx);
  const url = config.url;
  const apiKey = config.apiKey;
  if (!url || !apiKey) return null;
  const profiles = config.profiles ?? [];
  return {
    seerrUrl: url.replace(/\/$/, ""),
    seerrApiKey: apiKey,
    interval: 6e4,
    syncEvery: 2,
    profiles,
    autoApprove: config.autoApprove === true,
    defaultDailyLimit: defaultDailyLimit(config),
    allowMaskedRequests: config.allowMaskedRequests === true
  };
}
async function seerBackend(app, ctx) {
  const db = await openVigieDb(ctx);
  if (!db) return;
  applyNavLabel(__pluginDir, ctx.pluginId, navLabelsOf(getPluginConfig(ctx)));
  onTitleRequested(ctx.recommendations?.titleRequested ?? null);
  setContentPolicy(ctx.contentPolicy ?? null);
  liveState.setPolicy(forgetPolicyOf(getPluginConfig(ctx)));
  startWorker(db, () => getWorkerConfig(ctx));
  startLiveSync({
    db,
    store: coreLibraryStore(db),
    getWorkerConfig: () => getWorkerConfig(ctx),
    afterPass: createAutoForget(db, () => getPluginConfig(ctx))
  });
  void getWorkerConfig(ctx).then((w) => w ? specialSeasonsEnabled(w.seerrUrl, w.seerrApiKey) : false).catch(() => false);
  app.addHook("onClose", async () => {
    stopWorker();
    stopLiveSync();
  });
  app.addHook("preHandler", ctx.requireAuth);
  app.addHook("onRequest", async () => {
    markActivity();
  });
  app.get("/config", async (request) => {
    const config = getPluginConfig(ctx);
    const user = request.user;
    const worker = await getWorkerConfig(ctx);
    const requests = {
      specialSeasons: worker ? await specialSeasonsQuick(worker.seerrUrl, worker.seerrApiKey) : false,
      maskedRequests: config.allowMaskedRequests === true
    };
    if (user?.isAdmin) {
      return { ...config, navLabels: navLabelsOf(config), isAdmin: true, ...requests };
    }
    return {
      url: config.url || "",
      enabled: !!config.enabled,
      hasApiKey: !!config.apiKey,
      isAdmin: false,
      navLabels: navLabelsOf(config),
      ...requests
    };
  });
  app.put("/config", { preHandler: ctx.requireAdmin }, async (request, reply) => {
    const saved = writePluginConfig(__pluginDir, ctx.pluginId, request.body);
    if (!saved) return reply.status(404).send({ error: "Plugin not found in installed.json" });
    liveState.setPolicy(forgetPolicyOf(saved));
    return saved;
  });
  registerProxyRoutes(app, () => getPluginConfig(ctx));
  const gwc = () => getWorkerConfig(ctx);
  registerRequestRoutes(app, db, gwc);
  registerBulkRoutes(app, db, gwc);
  registerProfileRoutes(app, () => getPluginConfig(ctx), () => {
    const c = getPluginConfig(ctx);
    const url = c.url;
    const apiKey = c.apiKey;
    if (!url || !apiKey) return null;
    return { seerrUrl: url.replace(/\/$/, ""), seerrApiKey: apiKey };
  });
  registerUsersRoutes(app, db, gwc, ctx.requireAdmin, () => defaultDailyLimit(getPluginConfig(ctx)));
  registerUserSyncRoutes(app, db, gwc, ctx.requireAdmin);
  registerOwnershipRoutes(app, db, gwc, ctx.requireAdmin);
  registerConnectionRoutes(app, ctx.requireAdmin);
  registerAvailabilityRoutes(app, db, gwc);
  registerProgressRoutes(app, db, gwc, ctx.requireAdmin);
  registerAllRequestsRoutes(app, db, gwc, ctx.requireAdmin);
  registerCalendarRoutes(app, db, gwc);
  registerMiscRoutes(app, db, gwc, ctx.requireAdmin);
  registerVendorRoutes(app, __pluginDir);
  await registerSearchRoutes(app, db, gwc);
  registerTitleRoutes(app, db, gwc);
  registerTitleSeasonRoutes(app, db, gwc);
  registerTitleGapRoutes(app, db, gwc);
  registerLiveRoutes(app);
  registerViewRoutes(app, db, {
    config: {
      read: () => getPluginConfig(ctx),
      // Même porte que PUT /config : la politique de retrait suit aussitôt.
      write: (next) => {
        const saved = writePluginConfig(__pluginDir, ctx.pluginId, next);
        if (saved) liveState.setPolicy(forgetPolicyOf(saved));
        return saved;
      }
    },
    requireAdmin: ctx.requireAdmin
  });
  console.log("[SeerBackend] Routes registered");
}
export {
  seerBackend as default
};
