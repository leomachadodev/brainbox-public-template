// BrainBox — store with Supabase persistence + localStorage cache.
// Multi-user: each user only sees their own rows (RLS enforced server-side).
// The API stays synchronous to avoid churning every consumer.

import { useSyncExternalStore } from "react";
import { supabase } from "@/integrations/supabase/client";

export const LIVE_APP_TYPES = [
  "github",
  "url",
  "site",
  "framework",
  "method",
  "skill",
  "document",
  "video",
  "course",
  "rss",
  "youtube",
  "pdf",
  "api",
  "prompt",
  "other",
] as const;
export type LiveAppType = (typeof LIVE_APP_TYPES)[number];

export const LIVE_APP_TYPE_LABELS: Record<LiveAppType, string> = {
  github: "GitHub",
  url: "URL",
  site: "Site",
  framework: "Framework",
  method: "Método",
  skill: "Skill",
  document: "Documento",
  video: "Vídeo",
  course: "Curso",
  rss: "RSS",
  youtube: "YouTube",
  pdf: "PDF",
  api: "API",
  prompt: "Prompt",
  other: "Outro",
};

export const LIVE_APP_TYPE_DRIVER: Record<LiveAppType, string> = {
  github: "GitHub Driver",
  url: "OpenGraph Driver",
  site: "OpenGraph Driver",
  framework: "None",
  method: "None",
  skill: "None",
  document: "None",
  video: "OpenGraph Driver",
  course: "None",
  rss: "RSS Driver",
  youtube: "YouTube Driver",
  pdf: "None",
  api: "API Driver",
  prompt: "None",
  other: "None",
};

export interface Space {
  id: string;
  name: string;
  description: string;
  accent: string;
  coverUrl?: string;
  favorite: boolean;
  archivedAt: number | null;
  createdAt: number;
  order: number;
}

export type Hero = never;

export interface LiveApp {
  id: string;
  spaceId: string;
  type: LiveAppType;
  name: string;
  url?: string;
  description?: string;
  image?: string;
  icon?: string;
  tags: string[];
  favorite: boolean;
  featured: boolean;
  archivedAt: number | null;
  createdAt: number;
  order: number;
}

export interface HistoryEntry {
  path: string;
  label: string;
  at: number;
}

interface BrainBoxState {
  spaces: Space[];
  apps: LiveApp[];
  history: HistoryEntry[];
  userId: string | null;
  hydrated: boolean;
}

const EMPTY_STATE: BrainBoxState = {
  spaces: [],
  apps: [],
  history: [],
  userId: null,
  hydrated: false,
};

// ---------- state ----------

let state: BrainBoxState = EMPTY_STATE;
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}
function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}
function getSnapshot() {
  return state;
}
function getServerSnapshot() {
  return EMPTY_STATE;
}

function setState(updater: (s: BrainBoxState) => BrainBoxState) {
  state = updater(state);
  persistLocal();
  emit();
}

// ---------- local cache (per-user) ----------

function storageKey(uid: string | null) {
  return uid ? `brainbox:v2:${uid}` : "brainbox:v2:anon";
}

function persistLocal() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      storageKey(state.userId),
      JSON.stringify({ spaces: state.spaces, apps: state.apps, history: state.history }),
    );
  } catch {
    // ignore
  }
}

function readLocal(uid: string | null): Pick<BrainBoxState, "spaces" | "apps" | "history"> {
  if (typeof window === "undefined") return { spaces: [], apps: [], history: [] };
  try {
    const raw = window.localStorage.getItem(storageKey(uid));
    if (!raw) return { spaces: [], apps: [], history: [] };
    const p = JSON.parse(raw);
    return { spaces: p.spaces ?? [], apps: p.apps ?? [], history: p.history ?? [] };
  } catch {
    return { spaces: [], apps: [], history: [] };
  }
}

// Legacy v1 (anonymous, pre-cloud) — used for one-shot import on first login.
function readLegacyV1(): Pick<BrainBoxState, "spaces" | "apps" | "history"> {
  if (typeof window === "undefined") return { spaces: [], apps: [], history: [] };
  try {
    const raw = window.localStorage.getItem("brainbox:v1");
    if (!raw) return { spaces: [], apps: [], history: [] };
    const p = JSON.parse(raw);
    interface LegacyHero { id: string; spaceId: string }
    const heroes: LegacyHero[] = p.heroes ?? [];
    const heroSpaceMap = new Map(heroes.map((h) => [h.id, h.spaceId]));
    interface LegacyApp extends LiveApp { heroId?: string }
    const apps = ((p.apps ?? []) as LegacyApp[]).map((a) => {
      const { heroId, ...rest } = a;
      const spaceId = rest.spaceId || (heroId ? (heroSpaceMap.get(heroId) ?? "") : "");
      return { ...rest, spaceId };
    });
    return { spaces: p.spaces ?? [], apps, history: p.history ?? [] };
  } catch {
    return { spaces: [], apps: [], history: [] };
  }
}

// ---------- Supabase row mapping ----------

interface SpaceRow {
  id: string;
  name: string;
  description: string | null;
  accent: string | null;
  cover_url: string | null;
  favorite: boolean;
  archived_at: number | null;
  order_index: number;
  created_at: number;
}
interface AppRow {
  id: string;
  space_id: string;
  type: string;
  name: string;
  url: string | null;
  description: string | null;
  image: string | null;
  icon: string | null;
  tags: string[] | null;
  favorite: boolean;
  featured: boolean;
  archived_at: number | null;
  order_index: number;
  created_at: number;
}
interface HistoryRow {
  path: string;
  label: string;
  at: number;
}

function spaceFromRow(r: SpaceRow): Space {
  return {
    id: r.id,
    name: r.name,
    description: r.description ?? "",
    accent: r.accent ?? "",
    coverUrl: r.cover_url ?? undefined,
    favorite: r.favorite,
    archivedAt: r.archived_at,
    order: r.order_index,
    createdAt: r.created_at,
  };
}
function spaceToRow(s: Space, userId: string) {
  return {
    id: s.id,
    user_id: userId,
    name: s.name,
    description: s.description,
    accent: s.accent,
    cover_url: s.coverUrl ?? null,
    favorite: s.favorite,
    archived_at: s.archivedAt,
    order_index: s.order,
    created_at: s.createdAt,
  };
}
function appFromRow(r: AppRow): LiveApp {
  return {
    id: r.id,
    spaceId: r.space_id,
    type: (LIVE_APP_TYPES as readonly string[]).includes(r.type) ? (r.type as LiveAppType) : "other",
    name: r.name,
    url: r.url ?? undefined,
    description: r.description ?? undefined,
    image: r.image ?? undefined,
    icon: r.icon ?? undefined,
    tags: r.tags ?? [],
    favorite: r.favorite,
    featured: r.featured,
    archivedAt: r.archived_at,
    order: r.order_index,
    createdAt: r.created_at,
  };
}
function appToRow(a: LiveApp, userId: string) {
  return {
    id: a.id,
    user_id: userId,
    space_id: a.spaceId,
    type: a.type,
    name: a.name,
    url: a.url ?? null,
    description: a.description ?? null,
    image: a.image ?? null,
    icon: a.icon ?? null,
    tags: a.tags,
    favorite: a.favorite,
    featured: a.featured,
    archived_at: a.archivedAt,
    order_index: a.order,
    created_at: a.createdAt,
  };
}

// ---------- Remote sync ----------

async function fetchRemote(userId: string) {
  const [sp, ap, hi] = await Promise.all([
    supabase.from("spaces").select("*").eq("user_id", userId),
    supabase.from("live_apps").select("*").eq("user_id", userId),
    supabase.from("history_entries").select("path,label,at").eq("user_id", userId).order("at", { ascending: false }).limit(50),
  ]);
  const spaces = (sp.data ?? []).map((r) => spaceFromRow(r as unknown as SpaceRow));
  const apps = (ap.data ?? []).map((r) => appFromRow(r as unknown as AppRow));
  const history = (hi.data ?? []) as HistoryRow[];
  return { spaces, apps, history };
}

async function pushSpace(s: Space) {
  if (!state.userId) return;
  await supabase.from("spaces").upsert(spaceToRow(s, state.userId));
}
async function pushApp(a: LiveApp) {
  if (!state.userId) return;
  await supabase.from("live_apps").upsert(appToRow(a, state.userId));
}
async function removeSpaceRemote(id: string) {
  if (!state.userId) return;
  await supabase.from("spaces").delete().eq("id", id);
}
async function removeAppRemote(id: string) {
  if (!state.userId) return;
  await supabase.from("live_apps").delete().eq("id", id);
}

// One-shot import of legacy anonymous data on first login
async function importIfEmpty(userId: string, remote: { spaces: Space[]; apps: LiveApp[] }) {
  if (remote.spaces.length > 0 || remote.apps.length > 0) return null;
  const legacy = readLegacyV1();
  if (legacy.spaces.length === 0 && legacy.apps.length === 0) return null;
  // Push legacy data to remote
  if (legacy.spaces.length > 0) {
    await supabase.from("spaces").insert(legacy.spaces.map((s) => spaceToRow(s, userId)));
  }
  if (legacy.apps.length > 0) {
    await supabase.from("live_apps").insert(legacy.apps.map((a) => appToRow(a, userId)));
  }
  // Move legacy blob aside so it doesn't re-import
  try { window.localStorage.removeItem("brainbox:v1"); } catch { /* ignore */ }
  return legacy;
}

// ---------- Init / auth ----------

let initStarted = false;

export function initBrainBoxStore() {
  if (initStarted || typeof window === "undefined") return;
  initStarted = true;

  supabase.auth.getUser().then(({ data }) => {
    void applyUser(data.user?.id ?? null);
  });

  supabase.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_OUT") {
      state = { ...EMPTY_STATE, hydrated: true };
      emit();
      return;
    }
    if (event === "SIGNED_IN" || event === "INITIAL_SESSION" || event === "TOKEN_REFRESHED") {
      const uid = session?.user?.id ?? null;
      if (uid !== state.userId) void applyUser(uid);
    }
  });
}

async function applyUser(userId: string | null) {
  if (!userId) {
    state = { ...EMPTY_STATE, hydrated: true };
    emit();
    return;
  }
  // 1) show local cache immediately
  const local = readLocal(userId);
  state = { ...local, userId, hydrated: true };
  emit();
  // 2) fetch remote and reconcile
  try {
    const remote = await fetchRemote(userId);
    await importIfEmpty(userId, remote);
    const final = await fetchRemote(userId);
    state = { ...final, userId, hydrated: true };
    persistLocal();
    emit();
  } catch (e) {
    console.error("[BrainBox] remote fetch failed", e);
  }
}

// ---------- Hooks ----------

export function useBrainBox() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

// ---------- Utils ----------

function uid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

const ACCENTS = [
  "oklch(0.72 0.18 300)",
  "oklch(0.72 0.15 220)",
  "oklch(0.72 0.13 150)",
  "oklch(0.72 0.16 60)",
  "oklch(0.7 0.19 20)",
  "oklch(0.72 0.1 200)",
  "oklch(0.72 0.12 340)",
  "oklch(0.72 0.14 100)",
];
function nextAccent(spaces: Space[]) {
  return ACCENTS[spaces.length % ACCENTS.length];
}
function nextOrder(items: { order: number }[]) {
  return items.reduce((m, i) => Math.max(m, i.order), 0) + 1;
}

// ---------- Selectors ----------

export function selectSpace(s: BrainBoxState, id: string) {
  return s.spaces.find((x) => x.id === id && !x.archivedAt);
}
export function selectApp(s: BrainBoxState, id: string) {
  return s.apps.find((x) => x.id === id && !x.archivedAt);
}
export function selectSpaces(s: BrainBoxState) {
  return [...s.spaces]
    .filter((x) => !x.archivedAt)
    .sort((a, b) => Number(b.favorite) - Number(a.favorite) || a.order - b.order);
}
export function selectAppsBySpace(s: BrainBoxState, spaceId: string) {
  return s.apps
    .filter((a) => a.spaceId === spaceId && !a.archivedAt)
    .sort((a, b) => Number(b.favorite) - Number(a.favorite) || a.order - b.order);
}
export function selectFeaturedApps(s: BrainBoxState) {
  return s.apps
    .filter((a) => a.featured && !a.archivedAt)
    .sort((a, b) => a.order - b.order)
    .slice(0, 10);
}
export function selectFavorites(s: BrainBoxState) {
  return {
    spaces: s.spaces.filter((x) => x.favorite && !x.archivedAt),
    apps: s.apps.filter((x) => x.favorite && !x.archivedAt),
  };
}
export function countAppsBySpace(s: BrainBoxState, spaceId: string) {
  return s.apps.filter((a) => a.spaceId === spaceId && !a.archivedAt).length;
}

// ---------- Actions: Spaces ----------

export function createSpace(input: {
  name: string;
  description?: string;
  accent?: string;
  coverUrl?: string;
}) {
  const id = uid("sp");
  const space: Space = {
    id,
    name: input.name.trim(),
    description: input.description?.trim() ?? "",
    accent: input.accent ?? nextAccent(state.spaces),
    coverUrl: input.coverUrl?.trim() || undefined,
    favorite: false,
    archivedAt: null,
    createdAt: Date.now(),
    order: nextOrder(state.spaces),
  };
  setState((s) => ({ ...s, spaces: [...s.spaces, space] }));
  void pushSpace(space);
  return id;
}

export function updateSpace(id: string, patch: Partial<Omit<Space, "id" | "createdAt">>) {
  let updated: Space | undefined;
  setState((s) => ({
    ...s,
    spaces: s.spaces.map((x) => {
      if (x.id !== id) return x;
      updated = { ...x, ...patch };
      return updated;
    }),
  }));
  if (updated) void pushSpace(updated);
}

export function deleteSpace(id: string) {
  setState((s) => ({
    ...s,
    spaces: s.spaces.filter((x) => x.id !== id),
    apps: s.apps.filter((a) => a.spaceId !== id),
  }));
  void removeSpaceRemote(id);
}

export function duplicateSpace(id: string) {
  const original = state.spaces.find((x) => x.id === id);
  if (!original) return;
  const newId = uid("sp");
  const newSpace: Space = {
    ...original,
    id: newId,
    name: `${original.name} (cópia)`,
    favorite: false,
    createdAt: Date.now(),
    order: nextOrder(state.spaces),
  };
  const newApps: LiveApp[] = state.apps
    .filter((a) => a.spaceId === id)
    .map((a) => ({ ...a, id: uid("ap"), spaceId: newId }));
  setState((s) => ({ ...s, spaces: [...s.spaces, newSpace], apps: [...s.apps, ...newApps] }));
  void pushSpace(newSpace);
  for (const a of newApps) void pushApp(a);
}

export function toggleFavoriteSpace(id: string) {
  const target = state.spaces.find((x) => x.id === id);
  if (!target) return;
  const next = { ...target, favorite: !target.favorite };
  setState((s) => ({ ...s, spaces: s.spaces.map((x) => (x.id === id ? next : x)) }));
  void pushSpace(next);
}

export function archiveSpace(id: string) {
  const target = state.spaces.find((x) => x.id === id);
  if (!target) return;
  const next = { ...target, archivedAt: Date.now() };
  setState((s) => ({ ...s, spaces: s.spaces.map((x) => (x.id === id ? next : x)) }));
  void pushSpace(next);
}

// ---------- Actions: Live Apps ----------

export interface CreateAppInput {
  spaceId: string;
  type: LiveAppType;
  name: string;
  url?: string;
  description?: string;
  image?: string;
  icon?: string;
  tags?: string[];
}

export function createApp(input: CreateAppInput) {
  const id = uid("ap");
  const app: LiveApp = {
    id,
    spaceId: input.spaceId,
    type: input.type,
    name: input.name.trim(),
    url: input.url?.trim() || undefined,
    description: input.description?.trim() || undefined,
    image: input.image?.trim() || undefined,
    icon: input.icon?.trim() || undefined,
    tags: input.tags?.filter(Boolean) ?? [],
    favorite: false,
    featured: false,
    archivedAt: null,
    createdAt: Date.now(),
    order: nextOrder(state.apps.filter((a) => a.spaceId === input.spaceId)),
  };
  setState((s) => ({ ...s, apps: [...s.apps, app] }));
  void pushApp(app);
  return id;
}

export function updateApp(id: string, patch: Partial<Omit<LiveApp, "id" | "createdAt">>) {
  let updated: LiveApp | undefined;
  setState((s) => ({
    ...s,
    apps: s.apps.map((x) => {
      if (x.id !== id) return x;
      updated = { ...x, ...patch };
      return updated;
    }),
  }));
  if (updated) void pushApp(updated);
}

export function deleteApp(id: string) {
  setState((s) => ({ ...s, apps: s.apps.filter((x) => x.id !== id) }));
  void removeAppRemote(id);
}

export function duplicateApp(id: string) {
  const original = state.apps.find((x) => x.id === id);
  if (!original) return;
  const copy: LiveApp = {
    ...original,
    id: uid("ap"),
    name: `${original.name} (cópia)`,
    favorite: false,
    featured: false,
    createdAt: Date.now(),
    order: nextOrder(state.apps.filter((a) => a.spaceId === original.spaceId)),
  };
  setState((s) => ({ ...s, apps: [...s.apps, copy] }));
  void pushApp(copy);
}

export function toggleFavoriteApp(id: string) {
  const target = state.apps.find((x) => x.id === id);
  if (!target) return;
  const next = { ...target, favorite: !target.favorite };
  setState((s) => ({ ...s, apps: s.apps.map((x) => (x.id === id ? next : x)) }));
  void pushApp(next);
}

export function toggleFeaturedApp(id: string) {
  const target = state.apps.find((x) => x.id === id);
  if (!target) return;
  const next = { ...target, featured: !target.featured };
  setState((s) => ({ ...s, apps: s.apps.map((x) => (x.id === id ? next : x)) }));
  void pushApp(next);
}

export function archiveApp(id: string) {
  const target = state.apps.find((x) => x.id === id);
  if (!target) return;
  const next = { ...target, archivedAt: Date.now() };
  setState((s) => ({ ...s, apps: s.apps.map((x) => (x.id === id ? next : x)) }));
  void pushApp(next);
}

export function moveApp(id: string, newSpaceId: string) {
  const target = state.apps.find((x) => x.id === id);
  if (!target) return;
  const next = { ...target, spaceId: newSpaceId };
  setState((s) => ({ ...s, apps: s.apps.map((x) => (x.id === id ? next : x)) }));
  void pushApp(next);
}

// ---------- History ----------

export function pushHistory(entry: { path: string; label: string }) {
  const at = Date.now();
  setState((s) => {
    const filtered = s.history.filter((h) => h.path !== entry.path);
    return { ...s, history: [{ ...entry, at }, ...filtered].slice(0, 50) };
  });
  if (state.userId) {
    void supabase.from("history_entries").upsert(
      { user_id: state.userId, path: entry.path, label: entry.label, at },
      { onConflict: "user_id,path" },
    );
  }
}

export function clearHistory() {
  setState((s) => ({ ...s, history: [] }));
  if (state.userId) void supabase.from("history_entries").delete().eq("user_id", state.userId);
}
