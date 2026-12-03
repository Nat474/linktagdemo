"use client";

import { useEffect, useEffectEvent, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import ProfileActions from "@/components/ProfileActions";
import { useRouter } from "next/navigation";
import { type DemoDraft } from "@/data/drafts";
import type { TemplateDefinition } from "@/data/templates";
import { profileShareHref } from "@/lib/profileShare";
import { cloudEditorHref, publicationLabel, workspaceProfileName, workspaceRequest, WorkspaceError, type CloudProfile, type Publication } from "@/lib/workspaceContract";
import DraftEditor from "./DraftEditor";
import DraftMediaScope from "./DraftMediaScope";

type EditorView = CloudProfile & { publication: Publication | null };
const message = (error: unknown) => error instanceof Error ? error.message : "The workspace is unavailable. Try again.";

export default function CloudDraftEditor({ initial, template, owner, initialPreview }: {
  initial: EditorView;
  template: TemplateDefinition;
  owner: string;
  initialPreview: boolean;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState(initial.draft);
  const [publication, setPublication] = useState(initial.publication);
  const [preview, setPreview] = useState(initialPreview);
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState("Saved to your account");
  const [collision, setCollision] = useState(false);
  const [busy, setBusy] = useState(false);
  const [publishStatus, setPublishStatus] = useState("");
  const current = useRef({ draft: initial.draft, revision: initial.revision, dirty: false, conflict: false });
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const saving = useRef<Promise<boolean> | null>(null);
  const acting = useRef(false);

  const flushNavigation = useEffectEvent(() => flush());

  useEffect(() => {
    function protectInput(event: BeforeUnloadEvent) {
      if (current.current.dirty) event.preventDefault();
    }
    function protectLinks(event: MouseEvent) {
      if (!current.current.dirty || event.defaultPrevented || event.button !== 0 || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(anchor instanceof HTMLAnchorElement) || anchor.origin !== window.location.origin || anchor.target || anchor.download || anchor.pathname.startsWith("/api/qr/")) return;
      if (anchor.pathname === window.location.pathname && anchor.search === window.location.search) return;
      event.preventDefault();
      void flushNavigation().then(saved => { if (saved) router.push(anchor.pathname + anchor.search + anchor.hash); });
    }
    function protectSignOut(event: SubmitEvent) {
      if (!current.current.dirty || !(event.target instanceof HTMLFormElement) || !event.target.hasAttribute("data-sign-out")) return;
      event.preventDefault();
      void flushNavigation().then(saved => { if (saved && event.target instanceof HTMLFormElement) event.target.requestSubmit(); });
    }
    const saveOnHistoryNavigation = () => { if (current.current.dirty) void flushNavigation(); };
    window.addEventListener("popstate", saveOnHistoryNavigation);
    document.addEventListener("click", protectLinks, true);
    document.addEventListener("submit", protectSignOut, true);
    window.addEventListener("beforeunload", protectInput);
    return () => {
      clearTimeout(timer.current);
      window.removeEventListener("popstate", saveOnHistoryNavigation);
      document.removeEventListener("click", protectLinks, true);
      document.removeEventListener("submit", protectSignOut, true);
      window.removeEventListener("beforeunload", protectInput);
    };
  }, [router]);

  function save() {
    if (saving.current) return saving.current;
    const before = current.current;
    if (before.conflict || !before.dirty) return Promise.resolve(!before.conflict);

    setStatus("Saving…");
    const pending = workspaceRequest<CloudProfile>({ op: "save", id: before.draft.id, draft: before.draft, revision: before.revision })
      .then(saved => {
        const now = current.current;
        const dirty = now.draft !== before.draft;
        current.current = { draft: now.draft, revision: saved.revision, dirty, conflict: false };
        setDirty(dirty);
        setStatus(dirty ? "Unsaved changes" : "Saved to your account");
        return true;
      })
      .catch(error => {
        if (error instanceof WorkspaceError && error.status === 409) {
          current.current.conflict = true;
          setCollision(true);
        }
        setStatus(message(error));
        return false;
      })
      .finally(() => { saving.current = null; });
    saving.current = pending;
    return pending;
  }

  async function flush() {
    clearTimeout(timer.current);
    while (current.current.dirty) {
      if (!(await save())) return false;
    }
    return true;
  }

  function updateDraft(update: (draft: DemoDraft) => DemoDraft) {
    if (acting.current) return false;
    const before = current.current;
    const next = update(before.draft);
    if (before.draft === next) return false;
    current.current = { ...before, draft: next, dirty: true };
    setDraft(next);
    setDirty(true);
    if (!before.conflict) {
      setStatus("Unsaved changes");
      clearTimeout(timer.current);
      timer.current = setTimeout(() => void flush(), 600);
    }
    return true;
  }

  async function perform(operation: () => Promise<void>) {
    if (acting.current) return;
    acting.current = true;
    setBusy(true);
    setPublishStatus("");
    try { await operation(); } catch (error) { setPublishStatus(message(error)); }
    finally { acting.current = false; setBusy(false); }
  }

  async function reload() {
    if (!window.confirm("Discard your unsaved changes and load the latest saved version?")) return;
    await perform(async () => {
      const latest = await workspaceRequest<EditorView>({ op: "read", id: draft.id });
      current.current = { draft: latest.draft, revision: latest.revision, dirty: false, conflict: false };
      setDraft(latest.draft);
      setDirty(false);
      setPublication(latest.publication);
      setCollision(false);
      setStatus("Loaded the latest saved version");
    });
  }

  async function saveAsCopy() {
    await perform(async () => {
      const copy = await workspaceRequest<CloudProfile>({ op: "copy", id: draft.id, draft: current.current.draft });
      current.current.dirty = false;
      setDirty(false);
      router.push(cloudEditorHref(copy.draft));
    });
  }

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    await perform(async () => {
      if (!(await flush())) return;
      const { publication: saved } = await workspaceRequest<{ publication: Publication }>({
        op: "publish", id: draft.id, revision: current.current.revision, slug: publication?.slug ?? fields.get("slug"), listed: publication?.active ? publication.listed : fields.get("listed") === "on",
      });
      setPublication(saved);
      setPublishStatus("Your public profile is live.");
      router.refresh();
    });
  }

  async function visibility(op: "unpublish" | "listing", listed = false) {
    await perform(async () => {
      if (!publication) return;
      if (op === "unpublish" && !window.confirm("Unpublish this profile? Its URL and assigned tags will be unavailable until you publish again.")) return;
      await workspaceRequest({ op, id: draft.id, listed });
      setPublication({ ...publication, listed, active: op !== "unpublish" });
      setPublishStatus(op === "unpublish" ? "Profile unpublished. Your URL is reserved." : "Explore visibility updated.");
      router.refresh();
    });
  }

  const name = workspaceProfileName(draft, publication);

  return <DraftMediaScope scope={{ owner, profile: draft.id }}>
    <DraftEditor draft={draft} template={template} persistence="idle" showLocalPreview={preview} cloud={{
      title: name, publicationStatus: publicationLabel(publication), status, updateDraft, togglePreview: () => setPreview(value => !value), busy,
      back: () => void perform(async () => { if (await flush()) router.push("/dashboard/profile"); }),
      actions: <>
        {collision && <div className="workspace-actions">
          <button className="demo-button secondary" type="button" disabled={busy} onClick={reload}>Reload latest</button>
          <button className="demo-button secondary" type="button" disabled={busy} onClick={saveAsCopy}>Save as copy</button>
        </div>}
        {!collision && dirty && <button className="demo-button secondary" type="button" disabled={busy} onClick={() => void flush()}>Save now</button>}
      </>,
    }} />
    {!preview && <section className="demo-panel workspace-panel cloud-publish" aria-labelledby="publish-heading">
      <h2 id="publish-heading">Publish and share</h2>
      <p>{publication?.active ? "Your edits stay private until you publish updates." : "Publishing makes a copy of your saved draft visible at a permanent URL."}</p>
      {publication && <p>{publication.active ? <a className="text-link" href={`/p/${publication.slug}`} target="_blank" rel="noopener noreferrer">View public profile ↗</a> : `Reserved URL /p/${publication.slug}`}</p>}
      <form key={`${publication?.active}-${publication?.listed}`} className="cloud-form" onSubmit={publish}>
        {!publication && <label>Public URL <input name="slug" autoComplete="off" minLength={3} maxLength={48} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" placeholder="your-profile" required /></label>}
        {!publication?.active && <label className="cloud-checkbox"><input name="listed" type="checkbox" defaultChecked={publication?.listed ?? false} /> List in Explore</label>}
        <div className="workspace-actions">
          <button className="demo-button" disabled={busy || collision}>{publication?.active ? "Publish updates" : "Publish profile"}</button>
          {publication?.active && <>
            <button className="demo-button secondary" type="button" disabled={busy} onClick={() => visibility("listing", !publication.listed)}>{publication.listed ? "Remove from Explore" : "List in Explore"}</button>
            <button className="demo-button secondary" type="button" disabled={busy} onClick={() => visibility("unpublish")}>Unpublish</button>
          </>}
        </div>
      </form>
      {publication?.active && <div className="workspace-actions">
        <ProfileActions path={`/p/${publication.slug}`} name={name} role="" copyOnly />
        <Link className="demo-button secondary" href={`${profileShareHref(draft.id)}#profile-qr-downloads`}>Download QR</Link>
        <Link className="text-link" href={profileShareHref(draft.id)}>Share &amp; tags</Link>
      </div>}
    </section>}
    {publishStatus && <p className="cloud-feedback" role="status">{publishStatus}</p>}
  </DraftMediaScope>;
}
