import "server-only";

import { cache } from "react";
import { normalizeDraft } from "@/data/drafts";
import { backendAdmin, getSession } from "@/lib/supabase/server";
import { slugPattern, tagCodePattern, type CloudProfile, type CloudTag, type Publication } from "./workspaceContract";

export const noStore = { "Cache-Control": "no-store" };
export const publicationFields = "profile_id, slug, active, listed, public_name:snapshot->>name";
export const profileFields = "id, name, template_slug, draft_document, revision, import_pending";
export const tagFields = "id, code, label, profile_id, enabled";
export type Session = NonNullable<Awaited<ReturnType<typeof getSession>>>;
type ProfileRow = { id: string; name: string; template_slug: string; draft_document: object; revision: number; import_pending: boolean };

export function toCloudProfile(row: ProfileRow): CloudProfile {
  const draft = normalizeDraft({ ...row.draft_document, id: row.id, name: row.name, templateSlug: row.template_slug });
  if (!draft) throw new Error("Invalid stored draft");
  return { draft, revision: row.revision, importPending: row.import_pending };
}

export async function ownerProfile(session: Session, id: string) {
  const { data, error } = await session.supabase.from("profiles").select(profileFields).eq("owner_id", session.id).eq("id", id).is("deleted_at", null).maybeSingle();
  if (error) throw error;
  return data ? toCloudProfile(data) : null;
}

export async function ownerWorkspace(session: Session) {
  const results = await Promise.all([
    session.supabase.from("profiles").select(profileFields).eq("owner_id", session.id).is("deleted_at", null).eq("import_pending", false).order("updated_at", { ascending: false }),
    session.supabase.from("published_profiles").select(publicationFields).eq("owner_id", session.id),
    session.supabase.from("tags").select(tagFields).eq("owner_id", session.id).order("created_at", { ascending: false }),
  ]);
  const error = results.find(result => result.error)?.error;
  if (error) throw error;
  const [profiles, publications, tags] = results;
  return { profiles: profiles.data?.map(toCloudProfile) ?? [], publications: (publications.data ?? []) satisfies Publication[], tags: (tags.data ?? []) as CloudTag[] };
}

export const publicPublication = cache(async (slug: string) => {
  if (!slugPattern.test(slug)) return null;
  const admin = backendAdmin();
  if (!admin) return null;
  const { data } = await admin.from("published_profiles").select("profile_id, owner_id, snapshot, listed").eq("slug", slug).eq("active", true).maybeSingle();
  const draft = data && normalizeDraft(data.snapshot);
  return data && draft ? { draft, profileId: data.profile_id as string, owner: data.owner_id as string, listed: data.listed as boolean } : null;
});

export async function listedPublications() {
  const admin = backendAdmin();
  if (!admin) return [];
  const { data } = await admin.from("published_profiles").select("slug, snapshot").eq("active", true).eq("listed", true).order("published_at", { ascending: false }).limit(48);
  return (data ?? []).flatMap(row => {
    const draft = normalizeDraft(row.snapshot);
    return draft ? [{ slug: row.slug as string, draft }] : [];
  });
}

export async function resolveTag(code: string) {
  if (!tagCodePattern.test(code)) return null;
  const admin = backendAdmin();
  if (!admin) return null;
  const { data, error } = await admin.rpc("resolve_linktag_tag", { requested_code: code });
  if (error) throw error;
  return typeof data === "string" && slugPattern.test(data) ? data : null;
}
