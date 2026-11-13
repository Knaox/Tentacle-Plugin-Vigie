/* ------------------------------------------------------------------ */
/*  Vigie — Du document construit à ce qui part sur le réseau           */
/* ------------------------------------------------------------------ */

/*
 * Les adaptateurs construisent le document dans les TYPES du contrat (ce que
 * l'app aura LU) ; le réseau en porte la forme SERVIE, que le lecteur de
 * l'app relit : une image s'écrit `{ src, alt }`, un nœud `progress` porte sa
 * mesure à plat. Les tests vérifient que `lire(servir(document)) = document`.
 */

import type { ViewDocument } from "../contract/viewContractNodes";

function isImage(value: Record<string, unknown>): boolean {
  const keys = Object.keys(value);
  return keys.length === 3 && "url" in value && "auth" in value && "alt" in value && typeof value.url === "string";
}

function serve(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(serve);
  if (value === null || typeof value !== "object") return value;
  const record = value as Record<string, unknown>;
  if (isImage(record)) return record.alt ? { src: record.url, alt: record.alt } : record.url;
  if (record.kind === "progress" && record.progress && typeof record.progress === "object") {
    return { kind: "progress", ...(serve(record.progress) as Record<string, unknown>) };
  }
  const out: Record<string, unknown> = {};
  for (const [key, inner] of Object.entries(record)) out[key] = serve(inner);
  // Une confirmation sans champ : `fields` omis (le lecteur refuse `[]`, défaut signalé à `extensions` le 13/11).
  if ("confirm" in record && "title" in record && Array.isArray(record.fields) && record.fields.length === 0) delete out.fields;
  return out;
}

export function toWire(doc: ViewDocument): unknown {
  return serve(doc);
}

/** Une page suivante (`ViewMorePage`), dans sa forme servie. */
export function serveMore<T>(items: readonly T[], more: { path: string; params: Record<string, string> } | null): unknown {
  return serve({ items, more });
}
