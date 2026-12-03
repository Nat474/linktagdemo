"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import Link from "next/link";
import { draftEditorHref, type DemoDraft } from "@/data/drafts";
import type { TemplateDefinition } from "@/data/templates";
import DraftContentFields from "./DraftContentFields";
import DraftDesignFields from "./DraftDesignFields";
import DraftPage from "./DraftPage";
import { updateWorkspace } from "./workspaceState";

const tabs = ["Content", "Design"] as const;
type Tab = typeof tabs[number];

export default function DraftEditor({ draft, template, persistence, showLocalPreview, handoff, cloud }: {
  draft: DemoDraft;
  template: TemplateDefinition;
  persistence: "idle" | "stored" | "memory";
  showLocalPreview: boolean;
  handoff?: ReactNode;
  cloud?: { title: string; publicationStatus: string; status: string; updateDraft: (update: (draft: DemoDraft) => DemoDraft) => boolean; togglePreview: () => void; back: () => void; actions: ReactNode; busy: boolean };
}) {
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [tab, setTab] = useState<Tab>("Content");
  const [confirmCreative, setConfirmCreative] = useState(false);
  const [quickField, setQuickField] = useState<{ slot: "heading" | "cover" }>();
  const editorId = useId();
  const localPreview = useRef<HTMLElement>(null);
  const fields = useRef<HTMLDivElement>(null);
  const warning = "Browser storage is unavailable. Your edits may be lost if you refresh.";
  const status = cloud?.status ?? (persistence === "memory" ? warning : persistence === "stored" ? "Saved in this browser" : "Drafts are saved in this browser.");

  useEffect(() => {
    if (showLocalPreview) localPreview.current?.focus();
  }, [showLocalPreview]);

  useEffect(() => {
    if (!quickField) return;
    const section = fields.current?.querySelector<HTMLDetailsElement>(`[data-draft-slot="${quickField.slot}"]`);
    if (!section) return;
    section.open = true;
    section.querySelector<HTMLInputElement>('input:not([type="checkbox"])')?.focus();
  }, [quickField]);

  function openField(slot: "heading" | "cover") {
    setTab("Content");
    setQuickField({ slot });
  }

  function updateDraft(update: (draft: DemoDraft) => DemoDraft) {
    if (cloud) return cloud.updateDraft(update);
    let changed = false;
    updateWorkspace(current => {
      const index = current.drafts.findIndex(item => item.id === draft.id && item.templateSlug === draft.templateSlug);
      if (index < 0) return current;
      const next = update(current.drafts[index]);
      if (next === current.drafts[index]) return current;
      const drafts = [...current.drafts];
      drafts[index] = next;
      changed = true;
      return { ...current, drafts };
    });
    return changed;
  }

  function onTabKey(event: KeyboardEvent<HTMLButtonElement>) {
    const next = event.key === "Home" ? tabs[0] : event.key === "End" ? tabs[1]
      : event.key === "ArrowRight" || event.key === "ArrowLeft" ? tabs.find(item => item !== tab) : undefined;
    if (!next) return;
    event.preventDefault();
    setTab(next);
    document.getElementById(`${editorId}-${next}`)?.focus();
  }

  if (showLocalPreview) {
    return (
      <section ref={localPreview} className="local-draft-view" aria-label={cloud ? "Private draft preview" : "Local preview"} tabIndex={-1}>
        <div className="editor-toolbar">
          <div className="local-draft-description">
            <strong>{cloud ? "Private draft preview" : "Local preview"}</strong>
            <p>{cloud ? "Only you can see this version." : "This page is visible in this browser."}</p>
            {persistence === "memory" && <p role="status">{warning}</p>}
          </div>
          {cloud ? <button className="demo-button secondary" type="button" onClick={cloud.togglePreview}>Back to editing</button> : <Link className="demo-button secondary" href={draftEditorHref(draft)}>Back to editing</Link>}
          {handoff}
        </div>
        <DraftPage draft={draft} renderer={template.renderer} />
      </section>
    );
  }

  return (
    <>
      <div className="demo-page-heading">
        <div><h1>{cloud?.title ?? draft.name}</h1><p>{template.title} · {draft.mode === "creative" ? "Creative" : "Follow template"}</p>{cloud && <span className="demo-chip">{cloud.publicationStatus}</span>}</div>
        {cloud ? <button className="demo-button secondary" type="button" disabled={cloud.busy} onClick={cloud.back}>Back to profiles</button> : <Link href="/dashboard/profile" className="demo-button secondary">Back to profiles</Link>}
      </div>
      <div className="editor-toolbar draft-toolbar">
        <p className="draft-save-status" role="status">{status}</p>
        {cloud ? <button type="button" className="demo-button" onClick={cloud.togglePreview}>Preview my page</button> : <Link className="demo-button" href={draftEditorHref(draft, "preview")}>Preview my page</Link>}
        {cloud?.actions}
      </div>
      {handoff && <div className="draft-publish-handoff">{handoff}</div>}
      <div className="draft-editor-layout">
        <div className="demo-panel workspace-panel draft-editor-form" inert={cloud?.busy ?? false}>
          {draft.mode === "follow" && <div className="workspace-actions draft-quick-start" aria-label="Quick start" role="group">
            <button type="button" className="demo-button secondary" onClick={() => openField("heading")}>{draft.sections.find(section => section.slot === "heading")?.values.name ? "Edit your name" : "Add your name"}</button>
            <button type="button" className="demo-button secondary" onClick={() => openField("cover")}>{draft.sections.find(section => section.slot === "cover")?.values.image ? "Change photo" : "Add a photo"}</button>
          </div>}
          <div className="editor-tabs" role="tablist" aria-label="Editor controls">
            {tabs.map(item => <button key={item} type="button" id={`${editorId}-${item}`} role="tab" aria-selected={item === tab}
              aria-controls={`${editorId}-panel`} tabIndex={item === tab ? 0 : -1} onKeyDown={onTabKey} onClick={() => setTab(item)}>{item}</button>)}
          </div>
          <div ref={fields} id={`${editorId}-panel`} role="tabpanel" aria-labelledby={`${editorId}-${tab}`}>
            {tab === "Content"
              ? <DraftContentFields draft={draft} renderer={template.renderer} updateDraft={updateDraft} />
              : <DraftDesignFields draft={draft} renderer={template.renderer} updateDraft={updateDraft} />}
          </div>
          {draft.mode === "follow" && (
            <div className="editor-mode-action">
              {confirmCreative ? (
                <>
                  <p>Creative mode lets you move, add, and remove sections. Your content and design stay with this draft. To use the original layout again, start a new draft.</p>
                  <div className="workspace-actions">
                    <button type="button" className="demo-button" onClick={() => {
                      updateDraft(current => ({ ...current, mode: "creative" }));
                      setConfirmCreative(false);
                    }}>Unlock Creative</button>
                    <button type="button" className="demo-button secondary" onClick={() => setConfirmCreative(false)}>Cancel</button>
                  </div>
                </>
              ) : <button type="button" className="demo-button secondary" onClick={() => setConfirmCreative(true)}>Unlock Creative mode</button>}
            </div>
          )}
        </div>
        <section className="editor-stage draft-live-preview" aria-labelledby={`${editorId}-canvas`}>
          <div className="draft-canvas-heading">
            <h2 id={`${editorId}-canvas`}>Live preview</h2>
            <div className="workspace-actions" role="group" aria-label="Preview size">
              <button type="button" className="demo-button secondary" aria-pressed={device === "desktop"} onClick={() => setDevice("desktop")}>Desktop</button>
              <button type="button" className="demo-button secondary" aria-pressed={device === "mobile"} onClick={() => setDevice("mobile")}>Mobile</button>
            </div>
          </div>
          <div className={`editor-canvas ${device}`} tabIndex={0} aria-label={device === "mobile" ? "Mobile canvas" : "Desktop canvas"}>
            <div inert><DraftPage draft={draft} renderer={template.renderer} embedded /></div>
          </div>
        </section>
      </div>
    </>
  );
}
