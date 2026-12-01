"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createLocalId, draftEditorHref, makeDraft, nextDraftName } from "@/data/drafts";
import { backendConfigured } from "@/lib/supabase/config";
import { cloudEditorHref, workspaceRequest, WorkspaceError, type CloudProfile } from "@/lib/workspaceContract";
import { getTemplate } from "@/data/templates";
import { updateWorkspace } from "./workspaceState";

export default function UseTemplateButton({ templateSlug }: { templateSlug: string }) {
  const router = useRouter();
  const started = useRef(false);
  const [pending, setPending] = useState(false);

  const [error, setError] = useState("");
  const cloudId = useRef<string | null>(null);

  async function useTemplate() {
    const template = getTemplate(templateSlug);
    if (!template || started.current) return;
    started.current = true;
    setPending(true);
    setError("");
    if (backendConfigured && typeof crypto.randomUUID === "function") {
      cloudId.current ??= crypto.randomUUID();
      try {
        const { draft } = await workspaceRequest<CloudProfile>({ op: "create", id: cloudId.current, template: templateSlug });
        router.push(cloudEditorHref(draft));
        return;
      } catch (error) {
        if (!(error instanceof WorkspaceError && error.status === 401)) {
          setError(error instanceof Error ? error.message : "Couldn’t open a draft. Try again.");
          started.current = false;
          setPending(false);
          return;
        }
      }
    }
    const id = createLocalId();
    updateWorkspace(current => ({
      ...current,
      drafts: [...current.drafts, makeDraft(template, id, nextDraftName(template, current.drafts))],
    }));
    router.push(draftEditorHref({ id, templateSlug }));
  }

  return <><button type="button" className="demo-button" disabled={pending} onClick={useTemplate}>{pending ? "Opening draft…" : "Use template"}</button>{error && <span role="alert">{error}</span>}</>;
}
