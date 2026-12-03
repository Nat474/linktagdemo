"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import Link from "next/link";
import { demoEditLimits, type DemoEdits } from "@/data/demoEdits";
import { publicLinkHref } from "@/data/drafts";
import { demoPreviewConnect, demoPreviewReady, demoPreviewUpdate } from "./demoPreviewMessage";

export default function DemoProfileEditor({ slug, title, initial }: { slug: string; title: string; initial: DemoEdits }) {
  const [edits, setEdits] = useState(initial);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [expanded, setExpanded] = useState(false);
  const [ready, setReady] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const linkError = Boolean(edits.linkUrl.trim() && !publicLinkHref(edits.linkUrl));

  const sync = useEffectEvent(() => {
    frame.current?.contentWindow?.postMessage({ type: demoPreviewUpdate, edits }, window.location.origin);
  });

  useEffect(() => {
    const canvas = frame.current;
    const origin = window.location.origin;
    const connect = () => canvas?.contentWindow?.postMessage(demoPreviewConnect, origin);

    function onReady(event: MessageEvent) {
      if (event.origin !== origin || event.source !== canvas?.contentWindow || event.data !== demoPreviewReady) return;
      setReady(true);
      sync();
    }

    window.addEventListener("message", onReady);
    canvas?.addEventListener("load", connect);
    connect();
    return () => {
      window.removeEventListener("message", onReady);
      canvas?.removeEventListener("load", connect);
    };
  }, []);

  useEffect(() => {
    if (ready) sync();
  }, [edits, ready]);

  function update(field: keyof DemoEdits, value: string) {
    setEdits(previous => ({ ...previous, [field]: value }));
  }

  return <>
    <div className="demo-page-heading">
      <div><h1>{title}</h1><p>Demo edits aren’t saved.</p></div>
      <Link href={"/p/" + slug} className="demo-button secondary">Back to example</Link>
    </div>
    <div className="workspace-actions demo-edit-toolbar">
      <button type="button" className="demo-button" onClick={() => setExpanded(value => !value)}>{expanded ? "Back to editing" : "Preview edits"}</button>
    </div>
    <div className={"demo-edit-layout" + (expanded ? " expanded" : "")}>
      <section className="demo-panel workspace-panel demo-edit-fields" hidden={expanded} aria-labelledby="demo-edit-fields">
        <h2 id="demo-edit-fields">Quick edits</h2>
        {!ready && <p role="status">Opening preview…</p>}
        <fieldset className="cloud-form" disabled={!ready}>
          <label>Headline<input value={edits.headline} maxLength={demoEditLimits.headline} onChange={event => update("headline", event.target.value)} /></label>
          <label><span id="demo-intro-label">Intro</span><textarea aria-labelledby="demo-intro-label" value={edits.intro} rows={4} maxLength={demoEditLimits.intro} onChange={event => update("intro", event.target.value)} /></label>
          <label>Link label<input value={edits.linkLabel} maxLength={demoEditLimits.linkLabel} onChange={event => update("linkLabel", event.target.value)} /></label>
          <label>Link URL<input type="url" value={edits.linkUrl} placeholder="https://example.com" maxLength={demoEditLimits.linkUrl}
            aria-invalid={linkError || undefined} aria-describedby={linkError ? "demo-link-error" : undefined} onChange={event => update("linkUrl", event.target.value)} /></label>
          {linkError && <p id="demo-link-error" role="status">Enter a link that starts with https:// or http://.</p>}
          <button type="button" className="demo-button secondary" onClick={() => setEdits(initial)}>Reset edits</button>
        </fieldset>
      </section>
      <section className="editor-stage demo-edit-stage" aria-labelledby="demo-edit-preview">
        <div className="draft-canvas-heading">
          <h2 id="demo-edit-preview">Live preview</h2>
          <div className="workspace-actions" role="group" aria-label="Preview size">
            <button type="button" className="demo-button secondary" aria-pressed={device === "desktop"} onClick={() => setDevice("desktop")}>Desktop</button>
            <button type="button" className="demo-button secondary" aria-pressed={device === "mobile"} onClick={() => setDevice("mobile")}>Mobile</button>
          </div>
        </div>
        <iframe ref={frame} src={"/dashboard/editor/demo/" + slug} className={"demo-edit-frame " + device}
          title={title + " live preview"} />
      </section>
    </div>
  </>;
}
