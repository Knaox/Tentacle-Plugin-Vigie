/* ------------------------------------------------------------------ */
/*  Vigie — L'administration, onglet « Utilisateurs », dans le contrat  */
/* ------------------------------------------------------------------ */

/*
 * Portage de `UsersTab` (`SyncCard`, `AttentionPanel`, `UserList`,
 * `UserEditSheet`) : la synchro des comptes et ses quatre chiffres, créer les
 * comptes Jellyseerr manquants (confirmé), réattribuer les demandes ; les
 * comptes à vérifier (oublier, supprimer le compte Jellyseerr — confirmés) ;
 * le tableau des comptes (filtre, recherche sans accents : `userFilters`,
 * partagé) ; la feuille d'un compte (blocage, types permis, limite du jour).
 */

import type { AdminUserRow, UsersOverview } from "../../../src/api/types";
import { effectiveLimit, filterCounts, filterUsers, limitModeOf, USER_FILTERS, type UserFilter } from "../../../src/components/admin/users/userFilters";
import type { ViewAction, ViewField } from "../contract/viewContract";
import type { ViewDocument, ViewNode } from "../contract/viewContractNodes";
import { VIEW_CONTRACT } from "../contract/viewContract";
import { FEEDBACK_KEY } from "../schema/build";
import type { Translate } from "../text";

const call = (id: string, label: string, method: "POST" | "PUT" | "DELETE", path: string, op: string, tone: ViewAction["tone"] = "quiet",
  confirm: ViewAction["confirm"] = null, body: Record<string, string | number | boolean> = {}): ViewAction =>
  ({ id, label, icon: null, tone, confirm, disabled: false, do: { kind: "call", method, path: `/views/act${path}`, params: {}, body: { ...body, [FEEDBACK_KEY]: op }, after: "refresh" } });

const ask = (title: string, text: string, confirm: string) => ({ title, text, confirm, fields: [] });
const enc = encodeURIComponent;

function linkText(u: AdminUserRow, t: Translate): string {
  if (u.link === "linked") return t("admLinkLinked", { name: u.seerr?.name ?? `#${u.jellyseerrUserId}` });
  return t(u.link === "stale" ? "admLinkStale" : "admLinkUnlinked");
}

export function usersNodes(o: UsersOverview, filter: UserFilter, query: string, t: Translate): ViewNode[] {
  const missing = o.attention.missingSeerr.length;
  const counts = filterCounts(o.users);
  const nodes: ViewNode[] = [
    { kind: "section", icon: null, title: t("admSyncTitle"), subtitle: t("admSyncDesc"), collapsed: null, actions: [
      call("sync", t("admSyncNow"), "POST", "/admin/users/sync", "sync", "primary", null, { importMissing: false }),
      ...(missing > 0 && !o.sync.seerrError ? [call("import", t("admImportMissing", { count: missing }), "POST", "/admin/users/sync", "import", "secondary",
        ask(t("admImportConfirmTitle"), o.attention.missingSeerr.map((m) => m.username).join(", ").slice(0, 300), t("admImportMissing", { count: missing }).slice(0, 40)), { importMissing: true })] : []),
      ...(o.sync.seerrError ? [] : [call("reassign", t("adminReassignButton"), "POST", "/admin/sync-requests-ownership", "reassign")]),
    ], children: [
      { kind: "stats", items: [
        { label: t("admStatAccounts"), value: String(o.users.length), hint: null, tone: "neutral" },
        { label: t("admStatLinked"), value: String(counts.linked), hint: null, tone: "success" },
        { label: t("admStatMissing"), value: String(missing), hint: null, tone: missing > 0 ? "warning" : "neutral" },
        { label: t("admStatAttention"), value: String(o.attention.gone.length + o.attention.orphanSeerr.length), hint: null, tone: "neutral" },
      ] },
      { kind: "text", style: "caption", tone: "neutral", clamp: null,
        text: o.sync.running ? t("admSyncRunning") : o.sync.pending > 0 ? t("admSyncPending", { count: o.sync.pending }) : o.sync.last ? t("admSyncUpToDate") : t("admSyncNever") },
      ...(o.sync.jellyfinError ? [{ kind: "notice" as const, tone: "danger" as const, title: null, text: t("admJellyfinError"), actions: [] }] : []),
      ...(o.sync.seerrError ? [{ kind: "notice" as const, tone: "danger" as const, title: null, text: t("admSeerrError"), actions: [] }] : []),
    ] },
  ];
  if (o.attention.gone.length > 0 || o.attention.orphanSeerr.length > 0) {
    nodes.push({ kind: "section", icon: null, title: t("admAttentionTitle"), subtitle: null, collapsed: null, actions: [], children: [
      { kind: "list", thumb: "square", total: null, empty: null, more: null, select: null, items: [
        ...o.attention.gone.map((g) => ({ id: `gone-${g.jellyfinUserId}`, title: g.username, subtitle: t("admGoneTitle"), text: null, image: null, icon: "user" as const,
          badges: [], meta: [t("admGoneRequests", { count: g.activeRequests })], logos: [], progress: null, subject: null, open: null, primary: null, controls: [], detail: [],
          actions: [
            call("forget", t("admForget"), "DELETE", `/admin/users/${enc(g.jellyfinUserId)}`, "forgetUser", "quiet", ask(t("admForgetConfirmTitle"), t("admForgetConfirmBody"), t("admForget")), { name: g.username }),
            ...(g.seerr ? [call("deleteSeerr", t("admDeleteSeerr"), "DELETE", `/admin/seerr-users/${g.seerr.id}`, "deleteSeerr", "danger", ask(t("admDeleteSeerrConfirmTitle"), t("admDeleteSeerrConfirmBody"), t("admDeleteSeerr")), { name: g.seerr.name })] : []),
          ] })),
        ...o.attention.orphanSeerr.map((s) => ({ id: `orphan-${s.id}`, title: s.name, subtitle: s.email, text: null, image: null, icon: "user" as const,
          badges: s.placeholder ? [{ label: t("admOrphanPlaceholder"), tone: "neutral" as const }] : [], meta: [t("admOrphansTitle")], logos: [], progress: null,
          subject: null, open: null, primary: null, controls: [], detail: [],
          actions: [call("deleteSeerr", t("admDeleteSeerr"), "DELETE", `/admin/seerr-users/${s.id}`, "deleteSeerr", "danger", ask(t("admDeleteSeerrConfirmTitle"), t("admDeleteSeerrConfirmBody"), t("admDeleteSeerr")), { name: s.name })] })),
      ] },
    ] });
  }
  const shown = filterUsers(o.users, filter, query);
  nodes.push(
    { kind: "tabs", sticky: false, param: "users", style: "segmented", selected: filter,
      tabs: USER_FILTERS.map((f) => ({ value: f, label: t(`admFilter${f[0].toUpperCase()}${f.slice(1)}${f === "unlinked" ? "Short" : ""}`), badge: { label: String(counts[f]), tone: "neutral" }, icon: null })) },
    { kind: "filters", live: true, resultCount: shown.length, sections: [{ title: null, summary: null, collapsed: false, fields: [{
      key: "uq", kind: "search", label: t("admUsersSearch"), hint: null, placeholder: t("admUsersSearch"), required: false, secretSet: false,
      value: query, options: [], min: null, max: null, step: null, debounceMs: 150, change: null }] }] },
    { kind: "table", empty: { icon: null, title: t(o.users.length === 0 ? "admUsersNone" : "admUsersEmpty"), text: null, action: null },
      columns: [{ key: "name", label: t("admTabUsers"), align: "start" }, { key: "link", label: t("admSeerrTitle"), align: "start" },
        { key: "today", label: t("admStatsToday"), align: "end" }, { key: "total", label: t("admStatsTotal"), align: "end" }],
      rows: shown.slice(0, 200).map((u) => {
        const limit = effectiveLimit(u.dailyLimit, o.defaults.dailyLimit);
        const chip = u.blocked ? { label: t("admChipBlocked"), tone: "danger" as const } : u.jellyfin?.isAdmin ? { label: t("admChipAdmin"), tone: "info" as const }
          : u.jellyfin?.isDisabled ? { label: t("admChipDisabled"), tone: "neutral" as const } : null;
        return { id: `user-${u.jellyfinUserId}`, actions: [],
          open: { id: "edit", label: t("admEdit"), icon: null, tone: "quiet", confirm: null, disabled: false,
            do: { kind: "view", path: "/views/admin/user", params: { id: u.jellyfinUserId }, as: "sheet" } },
          cells: [{ text: u.username, badge: chip, control: null }, { text: linkText(u, t), badge: null, control: null },
            { text: limit != null ? t("admRequestsTodayLimit", { count: u.requestsToday, limit }) : t("admRequestsToday", { count: u.requestsToday }), badge: null, control: null },
            { text: String(u.requestsTotal), badge: null, control: null }] };
      }) },
  );
  return nodes;
}

const field = (over: Partial<ViewField> & Pick<ViewField, "key" | "kind" | "label" | "value">): ViewField => ({
  hint: null, placeholder: null, required: false, secretSet: false, options: [], min: null, max: null, step: null, debounceMs: null, change: null, ...over,
});

/** La feuille d'un compte : `PUT /admin/users/{id}` par la porte des gestes (la limite y est recalculée). */
export function userDocument(u: AdminUserRow, defaultLimit: number | null, t: Translate): ViewDocument {
  const mode = limitModeOf(u.dailyLimit);
  return { contract: VIEW_CONTRACT, open: null, title: u.username, subtitle: linkText(u, t), state: { id: u.jellyfinUserId }, refreshMs: null, toolbar: [], body: [
    { kind: "stats", items: [
      { label: t("admStatsToday"), value: String(u.requestsToday), hint: null, tone: "neutral" },
      { label: t("admStatsActive"), value: String(u.activeRequests), hint: null, tone: "neutral" },
      { label: t("admStatsTotal"), value: String(u.requestsTotal), hint: null, tone: "neutral" },
    ] },
    { kind: "form", id: "user", secondary: u.link !== "linked" ? [call("link", t("admLinkNow"), "POST", `/admin/users/${enc(u.jellyfinUserId)}/link`, "link")] : [],
      submit: call("save", t("save"), "PUT", `/admin/users/${enc(u.jellyfinUserId)}`, "saveUser", "primary", null, { username: u.username }),
      fields: [
        field({ key: "blocked", kind: "toggle", label: t("admBlockedToggle"), hint: t("admBlockedDesc"), value: u.blocked }),
        field({ key: "allowMovies", kind: "toggle", label: t("adminUsersAllowMovies"), value: u.allowMovies }),
        field({ key: "allowTv", kind: "toggle", label: t("adminUsersAllowTv"), value: u.allowTv }),
        field({ key: "allowAnime", kind: "toggle", label: t("adminUsersAllowAnime"), value: u.allowAnime }),
        field({ key: "limitMode", kind: "select", label: t("admLimitTitle"), value: mode, options: [
          { value: "default", label: defaultLimit != null ? t("admLimitDefault", { count: defaultLimit }) : t("admLimitDefaultNone"), hint: null, image: null, disabled: false },
          { value: "unlimited", label: t("admLimitUnlimited"), hint: null, image: null, disabled: false },
          { value: "custom", label: t("admLimitCustom"), hint: null, image: null, disabled: false },
        ] }),
        field({ key: "limitValue", kind: "number", label: t("admLimitValue"), value: mode === "custom" ? u.dailyLimit : 3, min: 1, max: 999, step: 1 }),
      ] },
  ] };
}
