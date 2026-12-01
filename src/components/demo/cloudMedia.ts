"use client";

import { browserSupabase } from "@/lib/supabase/browser";
import { mediaBucket, mediaObjectPath, workspaceRequest } from "@/lib/workspaceContract";
import { validateDraftImage } from "./draftMedia";

export async function uploadCloudImage(owner: string, profile: string, file: Blob) {
  await validateDraftImage(file);
  const asset = crypto.randomUUID();
  const supabase = browserSupabase();
  const path = mediaObjectPath(owner, profile, asset);
  const { error } = await supabase.storage.from(mediaBucket).upload(path, file, { upsert: false, contentType: file.type, cacheControl: "0" });
  if (error) throw new Error("The image could not be uploaded. Try again.");
  await workspaceRequest({ op: "register-image", id: profile, asset });
  return asset;
}
