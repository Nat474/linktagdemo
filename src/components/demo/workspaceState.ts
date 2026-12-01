"use client";

import { useSyncExternalStore } from "react";
import { normalizeDraft, type DemoDraft } from "@/data/drafts";
import { draftAssetIds } from "@/data/draftAssets";
import demo from "@/data/demo.json";
import { demoTagProfiles, type TagRecord } from "@/lib/profileShare";
import { clearDraftImages, removeDraftImage } from "./draftMedia";

export type DeletedDraft = { draft: DemoDraft; index: number; expiresAt: number };
type WorkspaceState = {
  drafts: DemoDraft[];
  tags: TagRecord[];
  deleted?: DeletedDraft;
};
type StoredTags = { tags?: unknown[]; tag?: { profileSlug?: unknown; active?: unknown } };
type WorkspaceSnapshot = WorkspaceState & { ready: boolean; persistence: "idle" | "stored" | "memory" };

const storageKey = "linktagdemo-workspace";
const sampleTag: TagRecord = { id: demo.keychainId, label: "Sample keychain", profile_id: demo.currentProfileSlug, enabled: true };
const defaults: WorkspaceState = { drafts: [], tags: [sampleTag] };
const serverSnapshot: WorkspaceSnapshot = { ...defaults, ready: false, persistence: "idle" };
const listeners = new Set<() => void>();
let snapshot: WorkspaceSnapshot | undefined;

function readTags(saved: StoredTags): TagRecord[] {
  if (Array.isArray(saved.tags)) {
    const seen = new Set<string>();
    return saved.tags.flatMap(value => {
      if (!value || typeof value !== "object") return [];
      const { id, label, profile_id, enabled } = value as Partial<TagRecord>;
      if (typeof id !== "string" || !id || seen.has(id) || typeof label !== "string" || !label.trim()
        || typeof enabled !== "boolean" || typeof profile_id !== "string" || !demoTagProfiles.some(profile => profile.id === profile_id)) return [];
      seen.add(id);
      return [{ id, label, profile_id, enabled }];
    });
  }
  const previous = saved.tag;
  const destination = demoTagProfiles.find(profile => profile.id === previous?.profileSlug);
  return destination && typeof previous?.active === "boolean"
    ? [{ ...sampleTag, profile_id: destination.id, enabled: previous.active }]
    : defaults.tags;
}

function readStorage(): WorkspaceSnapshot {
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(storageKey);
  } catch {
    return { ...defaults, ready: true, persistence: "memory" };
  }
  if (!raw) return { ...defaults, ready: true, persistence: "idle" };

  try {
    const saved: StoredTags & { drafts?: unknown[]; deleted?: DeletedDraft } = JSON.parse(raw);
    const tombstone = saved.deleted;
    const deleted = normalizeDraft(tombstone?.draft);
    return {
      drafts: Array.isArray(saved.drafts) ? saved.drafts.flatMap(value => { const draft = normalizeDraft(value); return draft ? [draft] : []; }) : [],
      tags: readTags(saved),
      deleted: deleted && tombstone && typeof tombstone.index === "number" && typeof tombstone.expiresAt === "number"
        ? { draft: deleted, index: tombstone.index, expiresAt: tombstone.expiresAt } : undefined,
      ready: true,
      persistence: "stored",
    };
  } catch {
    return { ...defaults, ready: true, persistence: "idle" };
  }
}

function readSnapshot() {
  snapshot ??= readStorage();
  return snapshot;
}

function onStorage(event: StorageEvent) {
  if ((event.key === storageKey || event.key === null) && snapshot?.persistence !== "memory") {
    snapshot = readStorage();
    listeners.forEach(listener => listener());
  }
}

function subscribe(listener: () => void) {
  if (!listeners.size) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener("storage", onStorage);
  };
}

export function useWorkspace() {
  return useSyncExternalStore(subscribe, readSnapshot, () => serverSnapshot);
}

function referencedImages(state: WorkspaceState) {
  const drafts = [...state.drafts, ...(state.deleted ? [state.deleted.draft] : [])];
  return new Set(drafts.flatMap(draftAssetIds));
}

export function updateWorkspace(update: (current: WorkspaceState) => WorkspaceState) {
  const cached = readSnapshot();
  const current = cached.persistence === "memory" ? cached : readStorage();
  const { drafts, tags, deleted } = update(current);
  const next = { drafts, tags, deleted: deleted && deleted.expiresAt > Date.now() ? deleted : undefined };
  let persistence: WorkspaceSnapshot["persistence"] = "stored";
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(next));
  } catch {
    persistence = "memory";
  }
  snapshot = { ...next, ready: true, persistence };
  listeners.forEach(listener => listener());
  if (persistence === "stored") {
    const retained = referencedImages(next);
    for (const id of referencedImages(current)) {
      if (!retained.has(id)) void removeDraftImage(id).catch(() => {});
    }
  }
  return persistence;
}

export async function resetWorkspace() {
  if (updateWorkspace(() => defaults) !== "stored") return false;
  await clearDraftImages();
  return true;
}
