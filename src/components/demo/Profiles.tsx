"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { demoEditHref } from "@/data/demoEdits";
import { draftEditorHref, draftLimits } from "@/data/drafts";
import { getTemplate } from "@/data/templates";
import { ownedProfiles } from "@/data/workspace";
import { profileShareHref } from "@/lib/profileShare";
import { updateWorkspace, useWorkspace } from "./workspaceState";

export default function Profiles() {
  const { drafts, deleted, persistence, tags } = useWorkspace();
  const [renaming, setRenaming] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!deleted) return;
    const timer = window.setTimeout(() => {
      updateWorkspace(current => current.deleted?.draft.id === deleted.draft.id
        ? { ...current, deleted: undefined }
        : current);
    }, Math.max(0, deleted.expiresAt - Date.now()));
    return () => window.clearTimeout(timer);
  }, [deleted]);

  function renameDraft(event: FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("name") ?? "").trim();
    if (!name) {
      setNotice("Enter a name for your draft.");
      return;
    }
    updateWorkspace(current => ({ ...current, drafts: current.drafts.map(draft => draft.id === id ? { ...draft, name } : draft) }));
    setRenaming(null);
    setNotice(`Draft renamed to ${name}.`);
  }

  function deleteDraft(id: string) {
    updateWorkspace(current => {
      const index = current.drafts.findIndex(draft => draft.id === id);
      if (index === -1) return current;
      return {
        ...current,
        drafts: current.drafts.filter(draft => draft.id !== id),
        deleted: { draft: current.drafts[index], index, expiresAt: Date.now() + 10_000 },
      };
    });
    setNotice("");
  }

  function undoDelete() {
    if (!deleted) return;
    let restored = false;
    updateWorkspace(current => {
      const removed = current.deleted;
      if (!removed || removed.draft.id !== deleted.draft.id || removed.expiresAt <= Date.now()) return current;
      const drafts = [...current.drafts];
      if (!drafts.some(draft => draft.id === removed.draft.id)) drafts.splice(removed.index, 0, removed.draft);
      restored = true;
      return { ...current, drafts, deleted: undefined };
    });
    if (restored) setNotice(`${deleted.draft.name} restored.`);
  }

  return (
    <div className="workspace-stack">
      <section className="demo-panel workspace-panel" aria-labelledby="drafts-heading">
        <h2 id="drafts-heading">Drafts</h2>
        {!drafts.length && <p>Choose a template to start a profile in this browser.</p>}
        <ul className="draft-list">
          {drafts.map(draft => <li className="workspace-row" key={draft.id}>
            {renaming === draft.id ? (
              <form className="workspace-actions" onSubmit={event => renameDraft(event, draft.id)}>
                <label>Draft name<input name="name" defaultValue={draft.name} required maxLength={draftLimits.name} /></label>
                <button className="demo-button" type="submit">Save name</button>
                <button className="demo-button secondary" type="button" onClick={() => setRenaming(null)}>Cancel</button>
              </form>
            ) : <>
              <div><strong>{draft.name}</strong><p>{getTemplate(draft.templateSlug)?.title} · {draft.mode === "creative" ? "Creative" : "Follow template"}</p></div>
              <div className="workspace-actions">
                <Link className="demo-button secondary" href={draftEditorHref(draft)}>Continue editing</Link>
                <details className="draft-menu">
                  <summary className="demo-button secondary" aria-label={`Actions for ${draft.name}`}>Actions</summary>
                  <div>
                    <button type="button" onClick={() => { setNotice(""); setRenaming(draft.id); }}>Rename</button>
                    <button type="button" onClick={() => deleteDraft(draft.id)}>Delete draft</button>
                  </div>
                </details>
              </div>
            </>}
          </li>)}
        </ul>
        {deleted && (
          <div className="workspace-row draft-deletion">
            <p role="status">{deleted.draft.name} deleted.</p>
            <button className="demo-button secondary" type="button" onClick={undoDelete}>Undo</button>
          </div>
        )}
        {persistence === "memory" && <p role="status">Browser storage is unavailable. Changes may be lost if you refresh.</p>}
        <p role="status">{notice}</p>
      </section>

      <section aria-labelledby="published-heading">
        <h2 id="published-heading">Published examples</h2>
        <div className="workspace-grid two">
          {ownedProfiles.map(profile => {
            const tagCount = tags.filter(tag => tag.profile_id === profile.slug).length;
            return <article key={profile.slug} className="demo-panel workspace-panel">
              <div className="identity-banner" aria-hidden="true">
                <Image src={profile.art} alt="" fill sizes="(max-width: 520px) 100vw, 40vw" />
              </div>
              <div className="workspace-row"><h3>{profile.name}</h3><span className="demo-chip">{profile.unlisted ? "Unlisted" : "Published"}</span></div>
              <p>{profile.description}</p>
              <p>{tagCount} connected {tagCount === 1 ? "tag" : "tags"}</p>
              <div className="workspace-actions">
                <Link className="demo-button" href={`/p/${profile.slug}`}>Open page <span aria-hidden="true">↗</span></Link>
                <Link className="demo-button secondary" href={demoEditHref(profile.slug)} aria-label={`Try editing ${profile.name}`}>Try editing</Link>
                <Link className="demo-button secondary" href={profileShareHref(profile.slug)} aria-label={`Share & tags for ${profile.name}`}>Share &amp; tags</Link>
              </div>
            </article>;
          })}
        </div>
      </section>
    </div>
  );
}
