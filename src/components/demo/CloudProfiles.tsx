"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { draftAssetIds, mapDraftAssets } from "@/data/draftAssets";
import { draftEditorHref, type DemoDraft } from "@/data/drafts";
import { getTemplate } from "@/data/templates";
import { profileShareHref } from "@/lib/profileShare";
import { cloudEditorHref, workspaceRequest, type CloudProfile, type CloudTag, type Publication } from "@/lib/workspaceContract";
import { uploadCloudImage } from "./cloudMedia";
import { readDraftImage } from "./draftMedia";
import { useWorkspace } from "./workspaceState";

export default function CloudProfiles({ initial, publications, tags, owner, signOutFailed }: {
  initial: CloudProfile[]; publications: Publication[]; tags: CloudTag[]; owner: string; signOutFailed: boolean;
}) {
  const [profiles, setProfiles] = useState(initial);
  const [visibility, setVisibility] = useState(publications);
  const [deleted, setDeleted] = useState<CloudProfile>();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(signOutFailed ? "Couldn’t sign out. Try again." : "");
  const [imported, setImported] = useState<Set<string>>(new Set());
  const running = useRef(false);
  const local = useWorkspace();

  async function perform(action: () => Promise<void>) {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setNotice("");
    try { await action(); } catch (error) { setNotice(error instanceof Error ? error.message : "Couldn’t complete this action."); }
    finally { running.current = false; setBusy(false); }
  }

  async function rename(event: FormEvent<HTMLFormElement>, profile: CloudProfile) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    await perform(async () => {
      const saved = await workspaceRequest<CloudProfile>({ op: "save", id: profile.draft.id, revision: profile.revision, draft: { ...profile.draft, name: data.get("name") } });
      setProfiles(list => list.map(item => item.draft.id === saved.draft.id ? saved : item));
      setNotice("Profile renamed.");
    });
  }

  async function remove(profile: CloudProfile) {
    if (!window.confirm(`Remove “${profile.draft.name}”? Its public page and tags will be unavailable.`)) return;
    await perform(async () => {
      await workspaceRequest({ op: "delete", id: profile.draft.id });
      setProfiles(list => list.filter(item => item.draft.id !== profile.draft.id));
      setDeleted(profile);
      setVisibility(list => list.map(item => item.profile_id === profile.draft.id ? { ...item, active: false, listed: false } : item));
      setNotice("Profile removed.");
    });
  }

  async function restore(profile: CloudProfile) {
    await perform(async () => {
      await workspaceRequest({ op: "restore", id: profile.draft.id });
      const restored = await workspaceRequest<CloudProfile>({ op: "read", id: profile.draft.id });
      setProfiles(list => [restored, ...list]);
      setDeleted(undefined);
      setNotice("Draft restored. Publish it again to make the public page available.");
    });
  }

  async function importDraft(localDraft: DemoDraft) {
    await perform(async () => {
      const profile = await workspaceRequest<CloudProfile>({
        op: "create", id: crypto.randomUUID(), template: localDraft.templateSlug, name: localDraft.name, importKey: localDraft.id,
      });
      let saved = profile;
      if (profile.importPending) {
        const assets = new Map<string, string>();
        for (const source of draftAssetIds(localDraft)) {
          const blob = await readDraftImage(source);
          if (!blob) throw new Error("An image is missing from this browser. Open the local draft and re-add the image before retrying.");
          assets.set(source, await uploadCloudImage(owner, profile.draft.id, blob));
        }
        const draft = mapDraftAssets({ ...localDraft, id: profile.draft.id }, asset => assets.get(asset) ?? "");
        saved = await workspaceRequest<CloudProfile>({ op: "finish-import", id: draft.id, draft, revision: profile.revision });
      }
      setProfiles(list => list.some(item => item.draft.id === saved.draft.id) ? list : [saved, ...list]);
      setImported(previous => new Set(previous).add(localDraft.id));
      setNotice("Draft copied to your account. You can still open the original in this browser.");
    });
  }

  return <div className="workspace-stack cloud-workspace">
    {notice && <p className="cloud-feedback" role="status">{notice}</p>}
    {deleted && <div className="demo-panel workspace-panel workspace-actions"><span>Removed {deleted.draft.name}</span><button className="demo-button secondary" disabled={busy} onClick={() => restore(deleted)}>Undo</button></div>}
    {profiles.length === 0 && <section className="demo-panel workspace-panel"><h2>Start your first profile</h2><p>Pick a template and make it your own.</p></section>}
    {profiles.map(profile => {
      const { draft, revision } = profile;
      const publication = visibility.find(item => item.profile_id === draft.id);
      const tagCount = tags.filter(tag => tag.profile_id === draft.id).length;
      return <section className="demo-panel workspace-panel cloud-profile" key={draft.id}>
        <div className="workspace-row"><h2>{draft.name}</h2><span className="demo-chip">{publication?.active ? publication.listed ? "Public · Listed" : "Public · Unlisted" : "Private draft"}</span></div>
        <p>{getTemplate(draft.templateSlug)?.title} · {tagCount} connected {tagCount === 1 ? "tag" : "tags"}</p>
        <div className="workspace-actions">
          <Link className="demo-button" href={cloudEditorHref(draft)}>Edit draft</Link>
          <Link className="demo-button secondary" href={profileShareHref(draft.id)} aria-label={`Share & tags for ${draft.name}`}>Share & tags</Link>
          <button className="demo-button secondary" onClick={() => remove(profile)} disabled={busy}>Remove</button>
        </div>
        <details className="cloud-details">
          <summary>Rename draft</summary>
          <form className="cloud-form" key={revision} onSubmit={event => rename(event, profile)}>
            <label>Draft name <input name="name" defaultValue={draft.name} maxLength={60} required /></label>
            <button className="demo-button secondary" disabled={busy}>Save name</button>
          </form>
        </details>
      </section>;
    })}
    {local.drafts.length > 0 && <section className="demo-panel workspace-panel">
      <h2>Drafts in this browser</h2>
      <p>Choose which drafts to copy into your account. Your browser copies stay here.</p>
      {local.drafts.map(draft => <div key={draft.id} className="workspace-row cloud-local-draft">
        <span>{draft.name}</span><div className="workspace-actions">
          <Link className="demo-button secondary" href={draftEditorHref(draft)}>Open local draft</Link>
          <button className="demo-button secondary" disabled={busy || imported.has(draft.id)} onClick={() => importDraft(draft)}>{imported.has(draft.id) ? "Copied" : "Copy to account"}</button>
        </div>
      </div>)}
    </section>}
  </div>;
}
