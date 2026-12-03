import { draftAssetIds, mapDraftAssets } from "@/data/draftAssets";
import type { DemoDraft } from "@/data/drafts";
import { workspaceRequest, type CloudProfile } from "@/lib/workspaceContract";
import { uploadCloudImage } from "./cloudMedia";
import { readDraftImage } from "./draftMedia";

export async function importLocalDraft(owner: string, local: DemoDraft) {
  const profile = await workspaceRequest<CloudProfile>({
    op: "create", id: crypto.randomUUID(), template: local.templateSlug, name: local.name, importKey: local.id,
  });
  if (!profile.importPending) return profile;

  const sources = await Promise.all(draftAssetIds(local).map(async id => {
    const blob = await readDraftImage(id);
    if (!blob) throw new Error("A photo is missing from this browser. Re-add it to your draft and try again.");
    return { id, blob };
  }));
  const assets = new Map<string, string>();
  for (const { id, blob } of sources) assets.set(id, await uploadCloudImage(owner, profile.draft.id, blob));
  const draft = mapDraftAssets({ ...local, id: profile.draft.id }, source => assets.get(source) ?? "");
  return workspaceRequest<CloudProfile>({ op: "finish-import", id: draft.id, draft, revision: profile.revision });
}
