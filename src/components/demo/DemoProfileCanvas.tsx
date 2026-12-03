"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { publicLinkHref } from "@/data/drafts";
import type { DemoEdits } from "@/data/demoEdits";
import { demoPreviewConnect, demoPreviewReady, demoPreviewUpdate, isDemoEdits } from "./demoPreviewMessage";

const DemoEditsContext = createContext<{ initial: DemoEdits; edits: DemoEdits } | null>(null);

export default function DemoProfileCanvas({ initial, children }: { initial: DemoEdits; children: ReactNode }) {
  const [edits, setEdits] = useState(initial);

  useEffect(() => {
    const origin = window.location.origin;
    const ready = () => window.parent.postMessage(demoPreviewReady, origin);

    function update(event: MessageEvent) {
      if (event.origin !== origin || event.source !== window.parent || window.parent === window) return;
      if (event.data === demoPreviewConnect) ready();
      if (event.data?.type === demoPreviewUpdate && isDemoEdits(event.data.edits)) setEdits(event.data.edits);
    }
    window.addEventListener("message", update);
    if (window.parent !== window) ready();
    return () => window.removeEventListener("message", update);
  }, []);

  return <DemoEditsContext.Provider value={{ initial, edits }}>
    <div inert>{children}</div>
  </DemoEditsContext.Provider>;
}

export function DemoCanvasText({ field, children }: { field: "headline" | "intro"; children: ReactNode }) {
  const context = useContext(DemoEditsContext);
  return context && context.edits[field] !== context.initial[field] ? context.edits[field] : children;
}

export function DemoCanvasLink({ className, children }: { className?: string; children?: ReactNode }) {
  const context = useContext(DemoEditsContext);
  if (!context) return null;
  const { edits, initial } = context;
  const href = publicLinkHref(edits.linkUrl);
  const label = edits.linkLabel.trim();
  if (!href || !label) return null;
  return <a className={className} href={href}>{edits.linkLabel === initial.linkLabel && children ? children : label}</a>;
}
