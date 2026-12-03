import { draftLimits, makeDraft, nextDraftName, normalizeDraft } from "@/data/drafts";
import { draftAssetIds, mapDraftAssets } from "@/data/draftAssets";
import { isSeededPublicSlug } from "@/data/directory";
import { getTemplate } from "@/data/templates";
import { backendAdmin, getSession } from "@/lib/supabase/server";
import { mediaBucket, mediaObjectPath, slugPattern, uuidPattern, type Publication } from "@/lib/workspaceContract";
import { noStore, ownerProfile, profileFields, publicationFields, tagFields, toCloudProfile, type Session } from "@/lib/workspaceServer";

const fail = (error: string, status: number) => Response.json({ error }, { status, headers: noStore });
const ok = (data: object) => Response.json(data, { headers: noStore });
const unavailable = () => fail("Profiles are temporarily unavailable. Try again.", 503);
const conflict = () => fail("This draft has changed. Reload the latest version or save your changes as a copy.", 409);
const missing = () => fail("This item is unavailable.", 404);
const invalid = () => fail("Check the information and try again.", 400);
const nameValue = (value: unknown) => typeof value === "string" ? value.trim() : "";
const validName = (name: string) => name.length > 0 && name.length <= draftLimits.name;
const validId = (id: unknown): id is string => typeof id === "string" && uuidPattern.test(id);
const validRevision = (value: unknown): value is number => typeof value === "number" && Number.isSafeInteger(value) && value > 0;
const maxImageBytes = 5 * 1024 * 1024;

async function findMedia(session: Session, profile: string, assets: string[]) {
  if (!assets.length) return [];
  if (assets.some(id => !validId(id))) return null;
  const { data, error } = await session.supabase.from("profile_media").select("id, object_path, content_type")
    .eq("owner_id", session.id).eq("profile_id", profile).in("id", assets);
  if (error) throw error;
  return data.length === assets.length ? data : null;
}

async function createProfile(session: Session, id: string, templateSlug: string, name: string, importKey?: string) {
  const template = getTemplate(templateSlug);
  if (!template) return invalid();
  const { supabase, id: owner } = session;
  if (!name) {
    const { data, error } = await supabase.from("profiles").select("name").eq("owner_id", owner).eq("template_slug", templateSlug).is("deleted_at", null);
    if (error) throw error;
    name = nextDraftName(template, (data ?? []).map(row => makeDraft(template, id, row.name))).slice(0, draftLimits.name);
  }
  if (!validName(name)) return invalid();
  const inserted = await supabase.from("profiles").insert({
    id, owner_id: owner, template_slug: templateSlug, name, draft_document: makeDraft(template, id, name), import_key: importKey, import_pending: Boolean(importKey),
  }).select(profileFields).single();
  if (inserted.error?.code === "23505") {
    if (importKey) {
      const existing = await supabase.from("profiles").select(profileFields).eq("owner_id", owner).eq("import_key", importKey).is("deleted_at", null).maybeSingle();
      if (existing.error) throw existing.error;
      if (existing.data) return ok(toCloudProfile(existing.data));
    }
    const existing = await ownerProfile(session, id);
    if (existing) return ok(existing);
    return fail("This draft has already been removed.", 409);
  }
  if (inserted.error) throw inserted.error;
  return ok(toCloudProfile(inserted.data));
}

function imageType(bytes: Buffer) {
  if (bytes.length < 12) return null;
  if (bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255]))) return "image/jpeg";
  if (bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return "image/png";
  if (bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  return null;
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const requestOrigin = new URL(request.url).origin;
  if (!origin || origin !== requestOrigin) return fail("This request was blocked.", 403);
  const session = await getSession();
  if (!session) return fail("Sign in to access your account.", 401);
  const raw = await request.text();
  if (Buffer.byteLength(raw) > 410000) return fail("This draft is too large to save.", 413);
  let body;
  try { body = JSON.parse(raw); } catch { return invalid(); }
  if (!body || typeof body !== "object") return invalid();
  const { op, id } = body;
  const name = nameValue(body.name);
  const { supabase, id: owner } = session;

  try {
    if (op === "tag-create" || op === "tag-update") {
      if (!validId(id) || !validId(body.profileId) || !validName(name) || (op === "tag-update" && typeof body.enabled !== "boolean")) return invalid();
      const current = op === "tag-update"
        ? await supabase.from("tags").select("profile_id").eq("id", id).eq("owner_id", owner).maybeSingle() : null;
      if (current?.error) throw current.error;
      if (current && !current.data) return missing();
      if (current?.data?.profile_id !== body.profileId) {
        const target = await supabase.from("published_profiles").select("profile_id").eq("owner_id", owner).eq("profile_id", body.profileId).eq("active", true).maybeSingle();
        if (target.error) throw target.error;
        if (!target.data) return fail("Choose one of your published profiles.", 400);
      }
      const values = { profile_id: body.profileId, label: name };
      const saved = op === "tag-create"
        ? await supabase.from("tags").insert({ ...values, id, owner_id: owner }).select(tagFields).single()
        : await supabase.from("tags").update({ ...values, enabled: body.enabled }).eq("id", id).eq("owner_id", owner).select(tagFields).maybeSingle();
      if (saved.error?.code === "23505" && op === "tag-create") {
        const existing = await supabase.from("tags").select(tagFields).eq("id", id).eq("owner_id", owner).maybeSingle();
        if (existing.error) throw existing.error;
        return existing.data ? ok({ tag: existing.data }) : fail("Couldn’t create this tag. Refresh and try again.", 409);
      }
      if (saved.error?.code === "23514") return fail("Choose one of your published profiles.", 400);
      if (saved.error) throw saved.error;
      return saved.data ? ok({ tag: saved.data }) : missing();
    }

    if (!validId(id)) return invalid();
    if (op === "create") {
      if (typeof body.template !== "string" || (body.importKey !== undefined && (typeof body.importKey !== "string" || !/^[A-Za-z0-9_-]{1,120}$/.test(body.importKey)))) return invalid();
      return await createProfile(session, id, body.template, name, body.importKey);
    }

    if (op === "restore" || op === "delete" || op === "unpublish" || op === "listing") {
      if (op === "listing" && typeof body.listed !== "boolean") return invalid();
      const admin = backendAdmin();
      if (!admin) return unavailable();
      const { data, error } = await admin.rpc("change_linktag_profile_state", {
        requested_id: id, requested_owner: owner, operation: op, requested_listing: body.listed === true,
      });
      if (error) throw error;
      return data ? ok({ success: true }) : missing();
    }

    const current = await ownerProfile(session, id);
    if (!current) return missing();
    if (op === "read") {
      const { data, error } = await supabase.from("published_profiles").select(publicationFields).eq("owner_id", owner).eq("profile_id", id).maybeSingle();
      if (error) throw error;
      return ok({ ...current, publication: data });
    }

    if (op === "register-image") {
      const asset = body.asset;
      if (!validId(asset)) return invalid();
      const admin = backendAdmin();
      if (!admin) return unavailable();
      const objectPath = mediaObjectPath(owner, id, asset);
      const existing = await findMedia(session, id, [asset]);
      if (existing) return ok({ asset });
      const stored = await supabase.storage.from(mediaBucket).download(objectPath);
      if (stored.error) return missing();
      const file = stored.data;
      const type = imageType(Buffer.from(await file.slice(0, 12).arrayBuffer()));
      if (!type || type !== file.type || file.size > maxImageBytes) {
        await admin.storage.from(mediaBucket).remove([objectPath]);
        return fail("Choose a JPG, PNG, or WebP image up to 5 MB.", 400);
      }
      const { error } = await admin.from("profile_media").insert({
        id: asset, owner_id: owner, profile_id: id, object_path: objectPath, content_type: type,
      });
      if (error && !(error.code === "23505" && await findMedia(session, id, [asset]))) throw error;
      return ok({ asset });
    }

    if (op === "publish") {
      if (current.importPending) return missing();
      if (!validRevision(body.revision) || body.revision !== current.revision) return conflict();
      const slug = nameValue(body.slug);
      if (!slugPattern.test(slug) || isSeededPublicSlug(slug)) return fail("Choose an available URL with 3–48 lowercase letters, numbers, or hyphens.", 400);
      if (typeof body.listed !== "boolean") return invalid();
      const displayName = current.draft.sections.find(section => section.slot === "heading" && !section.hidden)?.values.name?.trim();
      const publicName = displayName || getTemplate(current.draft.templateSlug)?.title || "LinkTag profile";
      const snapshot = mapDraftAssets({ ...current.draft, id: slug, name: publicName }, asset => asset, true);
      if (!(await findMedia(session, id, draftAssetIds(snapshot)))) return fail("One or more images are unavailable. Re-add them before publishing.", 400);
      const admin = backendAdmin();
      if (!admin) return unavailable();
      const { data, error } = await admin.rpc("publish_linktag_profile", {
        requested_id: id, requested_owner: owner, expected_revision: body.revision,
        requested_slug: slug, requested_snapshot: snapshot, requested_listing: body.listed,
      }).single<Omit<Publication, "public_name">>();
      if (error?.code === "23505") return fail("That public URL is already taken.", 409);
      if (error?.code === "40001") return conflict();
      if (error?.code === "22023") return fail("This profile already has a permanent public URL.", 409);
      if (error?.code === "P0002") return missing();
      if (error) throw error;
      if (!data) return unavailable();
      return ok({ publication: { profile_id: data.profile_id, slug: data.slug, active: data.active, listed: data.listed, public_name: publicName } });
    }

    if (op === "save" || op === "copy" || op === "finish-import") {
      const document = body.draft;
      if (document?.version !== 2 || !Array.isArray(document.sections) || !validName(nameValue(document.name))) return invalid();
      const draft = normalizeDraft({ ...document, id, name: nameValue(document.name), templateSlug: current.draft.templateSlug });
      if (!draft || Buffer.byteLength(JSON.stringify(draft)) > 370000) return invalid();
      const assets = await findMedia(session, id, draftAssetIds(draft));
      if (!assets) return fail("One or more images are unavailable. Re-add them and try again.", 400);

      if (op === "finish-import") {
        if (!current.importPending) return ok(current);
        if (!validRevision(body.revision) || body.revision !== current.revision) return conflict();
        const admin = backendAdmin();
        if (!admin) return unavailable();
        const { data, error } = await admin.from("profiles").update({ name: draft.name, draft_document: draft, import_pending: false })
          .eq("id", id).eq("owner_id", owner).eq("revision", body.revision).eq("import_pending", true).is("deleted_at", null).select(profileFields).maybeSingle();
        if (error) throw error;
        if (data) return ok(toCloudProfile(data));
        const latest = await ownerProfile(session, id);
        return latest && !latest.importPending ? ok(latest) : conflict();
      }
      if (current.importPending) return missing();

      if (op === "copy") {
        const admin = backendAdmin();
        if (!admin) return unavailable();
        const copyId = crypto.randomUUID();
        const copyName = draft.name.slice(0, 53) + " (copy)";
        const creation = await createProfile(session, copyId, draft.templateSlug, copyName);
        if (!creation.ok) return creation;
        const mapped = new Map<string, string>();
        const paths: string[] = [];
        try {
          for (const item of assets) {
            const asset = crypto.randomUUID();
            const path = mediaObjectPath(owner, copyId, asset);
            const copied = await admin.storage.from(mediaBucket).copy(item.object_path, path);
            if (copied.error) throw copied.error;
            paths.push(path);
            const registration = await admin.from("profile_media").insert({
              id: asset, profile_id: copyId, owner_id: owner, object_path: path, content_type: item.content_type,
            });
            if (registration.error) throw registration.error;
            mapped.set(item.id, asset);
          }
          const copy = mapDraftAssets({ ...draft, id: copyId, name: copyName }, asset => mapped.get(asset) ?? "");
          const { data, error } = await supabase.from("profiles").update({ name: copy.name, draft_document: copy })
            .eq("id", copyId).eq("owner_id", owner).eq("revision", 1).select(profileFields).single();
          if (error) throw error;
          return ok(toCloudProfile(data));
        } catch (error) {
          if (paths.length) await admin.storage.from(mediaBucket).remove(paths);
          await admin.from("profiles").delete().eq("id", copyId).eq("owner_id", owner);
          throw error;
        }
      }

      if (!validRevision(body.revision) || body.revision !== current.revision) return conflict();
      const { data, error } = await supabase.from("profiles").update({ name: draft.name, draft_document: draft })
        .eq("id", id).eq("owner_id", owner).eq("revision", body.revision).is("deleted_at", null).select(profileFields).maybeSingle();
      if (error) throw error;
      return data ? ok(toCloudProfile(data)) : conflict();
    }
    return invalid();
  } catch (error) {
    console.error("Workspace request failed", typeof op === "string" ? op.slice(0, 30) : "", error && typeof error === "object" && "code" in error ? error.code : "");
    return unavailable();
  }
}
