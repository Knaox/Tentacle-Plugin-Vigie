/* ------------------------------------------------------------------ */
/*  Vigie — Éprouver un document par le lecteur du contrat (tests)      */
/* ------------------------------------------------------------------ */

import assert from "node:assert/strict";
import { readViewDocument } from "../contract/viewDocument";
import type { ViewDocument } from "../contract/viewContractNodes";
import { IMAGE_HOSTS } from "./build";
import { toWire } from "./wire";

/**
 * Le document tel que l'app le LIRA : servi, passé par JSON (le réseau), relu.
 * Le lecteur range les espaces insécables (milliers, « 21 k ») en espaces
 * simples : les deux côtés de la comparaison les rangent de même.
 */
export function readBack(doc: ViewDocument): ViewDocument {
  const read = readViewDocument(JSON.parse(JSON.stringify(toWire(doc))), { pluginId: "seer", imageHosts: IMAGE_HOSTS });
  assert.ok(read, "le document doit se lire");
  return plainSpaces(withoutAddedDefaults(read, doc) as ViewDocument);
}

/**
 * Les champs FACULTATIFS du contrat (`icon` d'une pastille, `pressed`, `backdrop`, `eyebrow`, `align`, `width`) :
 * la lecture les pose toujours, à leur défaut, même quand Vigie ne les sert pas. Retirés de la relecture là où le
 * document servi ne les avait pas ET qu'ils valent leur défaut — tout le reste se compare tel quel.
 */
function withoutAddedDefaults(read: unknown, served: unknown): unknown {
  if (Array.isArray(read)) return read.map((item, index) => withoutAddedDefaults(item, Array.isArray(served) ? served[index] : undefined));
  if (!read || typeof read !== "object") return read;
  const source = served && typeof served === "object" ? (served as Record<string, unknown>) : {};
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(read as Record<string, unknown>)) {
    const isDefault = value === null || (key === "align" && value === "start");
    if (OPTIONAL_KEYS.has(key) && isDefault && !(key in source)) continue;
    out[key] = withoutAddedDefaults(value, source[key]);
  }
  return out;
}

const OPTIONAL_KEYS = new Set(["icon", "pressed", "backdrop", "eyebrow", "align", "width"]);

export function plainSpaces<T>(value: T): T {
  return JSON.parse(JSON.stringify(value).replace(/[\u00a0\u202f]/g, " ")) as T;
}
