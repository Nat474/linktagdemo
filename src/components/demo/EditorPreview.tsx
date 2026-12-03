"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getTemplate } from "@/data/templates";
import type { DemoDraft } from "@/data/drafts";
import { draftAuthHref, draftReturn } from "@/lib/draftReturn";
import { cloudEditorHref } from "@/lib/workspaceContract";
import DraftEditor from "./DraftEditor";
import UseTemplateButton from "./UseTemplateButton";
import { importLocalDraft } from "./importLocalDraft";
import { useWorkspace } from "./workspaceState";

type Props = {
  children: ReactNode;
  draftId?: string;
  owner?: string;
  showLocalPreview: boolean;
  templateSlug: string;
  title: string;
  templateName: string;
};

export default function EditorPreview({ children, draftId, owner, showLocalPreview, templateSlug, title, templateName }: Props) {
  const workspace = useWorkspace();
  const draft = workspace.drafts.find(item => item.id === draftId && item.templateSlug === templateSlug);

  if (draftId !== undefined && !workspace.ready) return <p role="status">Opening draft…</p>;

  if (draftId !== undefined && !draft) {
    return (
      <div className="demo-panel workspace-panel">
        <h1>Draft unavailable</h1>
        <p>Open a draft from My Profiles to continue. Drafts are stored in the browser where you create them.</p>
        <div><Link href="/dashboard/profile" className="demo-button">Go to My Profiles</Link></div>
      </div>
    );
  }

  const template = getTemplate(templateSlug);
  if (draft && template) {
    const continuation = draftReturn(draft.id, draft.templateSlug);
    const handoff = owner ? <CopyLocalDraft draft={draft} owner={owner} /> : continuation && workspace.persistence !== "memory"
      ? <Link className="demo-button secondary" href={draftAuthHref("/sign-in", continuation)}>Sign in to publish</Link> : undefined;
    return <DraftEditor key={draft.id} draft={draft} template={template} persistence={workspace.persistence} showLocalPreview={showLocalPreview} handoff={handoff} />;
  }

  return (
    <ReadOnlyEditor templateSlug={templateSlug} title={title} templateName={templateName}>
      {children}
    </ReadOnlyEditor>
  );
}

function CopyLocalDraft({ draft, owner }: { draft: DemoDraft; owner: string }) {
  const router = useRouter();
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function copy() {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      const saved = await importLocalDraft(owner, draft);
      router.push(cloudEditorHref(saved.draft));
    } catch (error) {
      setError(error instanceof Error ? error.message : "Couldn’t copy this draft. Try again.");
      pending.current = false;
      setBusy(false);
    }
  }

  return <div className="draft-handoff">
    <p>Copy this draft and its photos to your account to publish. Your browser copy stays here.</p>
    <button className="demo-button secondary" type="button" disabled={busy} onClick={() => void copy()}>{busy ? "Copying draft…" : "Copy to account"}</button>
    {error && <p role="alert">{error}</p>}
  </div>;
}

function ReadOnlyEditor({ children, templateSlug, title, templateName }: Omit<Props, "draftId" | "showLocalPreview">) {
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");

  return <>
    <div className="demo-page-heading"><div><h1>{title}</h1><p>Editor preview · {templateName}</p></div><Link href="/dashboard/profile" className="demo-button secondary">Back to profiles</Link></div>
    <div className="editor-toolbar">
      <div className="workspace-actions" role="group" aria-label="Preview size">
        <button className="demo-button secondary" type="button" aria-pressed={device === "desktop"} onClick={() => setDevice("desktop")}>Desktop</button>
        <button className="demo-button secondary" type="button" aria-pressed={device === "mobile"} onClick={() => setDevice("mobile")}>Mobile</button>
      </div>
      <div className="workspace-actions"><button className="demo-button secondary" type="button" disabled>Save</button><button className="demo-button secondary" type="button" disabled>Publish</button></div>
    </div>
    <div className="editor-layout">
      <aside className="demo-panel workspace-panel editor-side"><h2>Blocks</h2><ol><li>Profile header</li><li>About</li><li>Featured content</li><li>Links</li></ol><button className="demo-button secondary" type="button" disabled>Add block</button></aside>
      <section className="editor-stage" aria-label={device === "mobile" ? "Mobile canvas preview" : "Desktop canvas preview"}>
        <div className={`editor-canvas ${device}`} tabIndex={0}><div inert>{children}</div></div>
      </section>
      <aside className="demo-panel workspace-panel editor-side"><h2>Style</h2><fieldset disabled><label>Palette<select defaultValue="template"><option value="template">Template default</option></select></label><label>Typography<select defaultValue="template"><option value="template">Template default</option></select></label></fieldset></aside>
    </div>
    <div className="workspace-row editor-note"><p>Preview only. Editing, saving, and publishing are unavailable.</p><UseTemplateButton templateSlug={templateSlug} /></div>
  </>;
}
