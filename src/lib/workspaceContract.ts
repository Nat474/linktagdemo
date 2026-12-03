import { draftEditorHref, type DemoDraft } from "@/data/drafts";
import { getTemplate } from "@/data/templates";

export type CloudProfile = { draft: DemoDraft; revision: number; importPending?: boolean };
export type Publication = { profile_id: string; slug: string; active: boolean; listed: boolean; public_name: string | null };
export type CloudTag = { id: string; code: string; label: string; profile_id: string; enabled: boolean };
export const mediaBucket = "linktag-media";
export const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
export const slugPattern = /^(?=.{3,48}$)[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const tagCodePattern = /^[A-Za-z0-9_-]{22}$/;

export function cloudEditorHref(draft: Pick<DemoDraft, "id" | "templateSlug">) {
  return draftEditorHref(draft) + "&source=cloud";
}

export function workspaceProfileName(draft: Pick<DemoDraft, "name" | "templateSlug">, publication?: Publication | null) {
  if (!publication?.active) return draft.name;
  return publication.public_name?.trim() || getTemplate(draft.templateSlug)?.title || "LinkTag profile";
}

export function publicationLabel(publication?: Publication | null) {
  if (!publication?.active) return "Private draft";
  return publication.listed ? "Published · Listed" : "Published · Unlisted";
}

export function mediaObjectPath(owner: string, profile: string, asset: string) {
  return [owner, profile, asset].join("/");
}

export class WorkspaceError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export async function workspaceRequest<T>(body: Record<string, unknown>): Promise<T> {
  const response = await fetch("/api/workspace", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) throw new WorkspaceError(response.status, result?.error ?? "Couldn’t connect to the workspace. Try again.");
  return result as T;
}
