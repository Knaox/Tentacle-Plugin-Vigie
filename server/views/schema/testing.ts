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
  return plainSpaces(read);
}

export function plainSpaces<T>(value: T): T {
  return JSON.parse(JSON.stringify(value).replace(/[\u00a0\u202f]/g, " ")) as T;
}
