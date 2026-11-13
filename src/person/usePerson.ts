/* ------------------------------------------------------------------ */
/*  Vigie — Une personne et sa filmographie                            */
/* ------------------------------------------------------------------ */

import { useQuery } from "@tanstack/react-query";
import { proxyFetch } from "../api/endpoints";
import { getCurrentLanguage } from "../utils/media-helpers";
import type { SeerrSearchResult } from "../api/types";

import type { PersonCredits, PersonDetail } from "./filmography";

export { filmography, type PersonCredits, type PersonDetail } from "./filmography";

export function usePerson(id: number | null) {
  const lang = getCurrentLanguage();
  const detail = useQuery({
    queryKey: ["vigie-person", id, lang],
    queryFn: () => proxyFetch<PersonDetail>(`/api/v1/person/${id}?language=${lang}`),
    enabled: id !== null,
    staleTime: 60 * 60_000,
  });
  const credits = useQuery({
    queryKey: ["vigie-person-credits", id, lang],
    queryFn: () => proxyFetch<PersonCredits>(`/api/v1/person/${id}/combined_credits?language=${lang}`),
    enabled: id !== null,
    staleTime: 10 * 60_000,
  });
  return { detail, credits };
}
