"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { createLocalId, draftLimits } from "@/data/drafts";
import { profileShareHref, type TagProfile, type TagRecord } from "@/lib/profileShare";
import QrDownloads from "./QrDownloads";
import type { KeychainDesign } from "./accessoryState";
import KeychainArtwork from "./KeychainArtwork";
import styles from "./accessories.module.css";

export type TagDesigns = {
  items: KeychainDesign[];
  pairings: Record<string, string>;
  available: boolean;
  pair: (tagId: string, designId: string) => Promise<void>;
};

export default function TagPanels({ tags, profiles, profile, demo, saveTag, tagDesigns }: {
  tags: TagRecord[];
  profiles: TagProfile[];
  profile?: TagProfile;
  demo?: boolean;
  tagDesigns?: TagDesigns;
  saveTag: (tag: TagRecord, creating: boolean) => Promise<void> | void;
}) {
  const [pending, setPending] = useState<string>();
  const [message, setMessage] = useState("");
  const [movedTagId, setMovedTagId] = useState<string>();
  const action = useRef(false);
  const createId = useRef<string | null>(null);
  const createPanel = useRef<HTMLDetailsElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const destinations = profiles.filter(item => item.published);
  const byId = new Map(profiles.map(item => [item.id, item]));
  const visible = profile ? tags.filter(tag => tag.profile_id === profile.id) : tags;
  const movedTag = tags.find(tag => tag.id === movedTagId && tag.enabled);
  const movedProfile = movedTag && byId.get(movedTag.profile_id);
  const movedScan = movedTag && movedProfile?.published && (movedTag.code ? `/t/${movedTag.code}` : `/p/${movedProfile.slug}`);

  async function save(event: FormEvent<HTMLFormElement>, previous?: TagRecord) {
    event.preventDefault();
    if (action.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const label = String(data.get("name") ?? "").trim();
    const profileId = !previous && profile?.published ? profile.id : String(data.get("profile") ?? "");
    if (!label || !profileId) {
      setMessage("Enter a tag name and choose a profile.");
      return;
    }
    const id = previous?.id ?? (createId.current ??= createLocalId());
    const tag = { ...previous, id, label, profile_id: profileId, enabled: !previous || data.get("enabled") === "on" };
    action.current = true;
    setPending(previous?.id ?? "create");
    setMessage("");
    setMovedTagId(undefined);
    try {
      await saveTag(tag, !previous);
      if (!previous) {
        createId.current = null;
        form.reset();
        createPanel.current?.removeAttribute("open");
        createPanel.current?.querySelector("summary")?.focus();
      } else if (previous.profile_id !== profileId) {
        heading.current?.focus();
        setMovedTagId(id);
      }
      const destination = byId.get(profileId)?.name ?? "the selected profile";
      setMessage(!previous ? `${label} is connected to ${destination}.`
        : previous.profile_id !== profileId ? `${label} is now assigned to ${destination}.` : "Tag settings saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Couldn’t save this tag. Try again.");
    } finally {
      action.current = false;
      setPending(undefined);
    }
  }

  return <section className="demo-panel workspace-panel profile-tag-panel" aria-labelledby="connected-tags-heading">
    <h2 id="connected-tags-heading" tabIndex={-1} ref={heading}>{profile ? "Connected tags" : "Your tags"}</h2>
    {profile && (demo
      ? <p>Try a tag with Preview scan. Demo tags are saved in this browser.</p>
      : <p>Print a tag QR once. You can change which profile it opens later.</p>)}
    {(profile?.published || (tagDesigns && destinations.length > 0)) && <details className="cloud-details tag-create" ref={createPanel}>
      <summary className="demo-button">Create a tag</summary>
      <form className="cloud-form" onSubmit={event => save(event)}>
        <label>Tag name<input name="name" placeholder="My keychain" maxLength={draftLimits.name} required /></label>
        {!profile && <label>Opens profile<select name="profile" required>{destinations.map(destination => <option key={destination.id} value={destination.id}>{destination.name}</option>)}</select></label>}
        <button className="demo-button secondary" disabled={pending !== undefined}>{pending === "create" ? "Creating…" : "Create tag"}</button>
      </form>
    </details>}
    {message && <p className="cloud-feedback" role="status">{message}{movedScan && <> <Link className="text-link" href={movedScan}>Preview the new destination</Link></>}</p>}
    {!visible.length && <p>{profile ? "No tags connected yet." : "No tags yet. Open Share & tags on a published profile to create one."}</p>}
    {visible.length > 0 && <ul className="tag-records">
      {visible.map(tag => {
        const destination = byId.get(tag.profile_id);
        const active = tag.enabled && destination?.published;
        const manageHere = Boolean(profile || tagDesigns) || !destination;
        const design = tagDesigns?.items.find(item => item.id === tagDesigns.pairings[tag.id]);
        const scan = active && <Link className="text-link tag-scan-link" href={tag.code ? `/t/${tag.code}` : `/p/${destination?.slug}`}>Preview scan ↗</Link>;
        return <li className={`tag-record${tagDesigns ? ` ${styles.managedTag}` : ""}`} key={tag.id}>
          {tagDesigns && <KeychainArtwork art={design?.art} small />}
          <div className={tagDesigns ? styles.tagContent : undefined}>
          <div className="workspace-row">
            <h3>{tag.label}</h3>
            <span className="demo-chip">{!tag.enabled ? "Disabled" : active ? "Active" : "Profile unavailable"}</span>
          </div>
          {!profile && <p>{destination
            ? <>{active ? "Opens" : "Assigned to"} <Link className="text-link" href={profileShareHref(destination.id)}>{destination.name}</Link></>
            : "The assigned profile was removed."}</p>}
          {tagDesigns && <p>Artwork · {design?.name ?? "No design paired"}</p>}
          {tagDesigns && scan}
          {manageHere && <details className="cloud-details tag-controls">
            <summary className="demo-button secondary" aria-label={`Manage ${tag.label}`}>Manage tag</summary>
            {!tagDesigns && scan}
            {tag.code && <QrDownloads type="tag" value={tag.code} />}
            <form className="cloud-form" onSubmit={event => save(event, tag)} key={`${tag.label}-${tag.profile_id}-${tag.enabled}`}>
              <label>Tag name<input name="name" defaultValue={tag.label} maxLength={draftLimits.name} required /></label>
              <label>Opens profile<select name="profile" defaultValue={tag.profile_id}>
                {!destination?.published && <option value={tag.profile_id}>{destination?.name ?? "Current profile"} (unavailable)</option>}
                {destinations.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select></label>
              <label className="cloud-checkbox"><input name="enabled" type="checkbox" defaultChecked={tag.enabled} /> Enable this tag</label>
              <button className="demo-button secondary" disabled={pending !== undefined}>{pending === tag.id ? "Saving…" : "Save tag settings"}</button>
            </form>
            {tagDesigns && <ArtworkPairing tagId={tag.id} designId={design?.id} tagDesigns={tagDesigns} />}
          </details>}
          </div>
        </li>;
      })}
    </ul>}
    {profile && !profile.published && <p>Publish this profile to create a tag for it.</p>}
  </section>;
}

function ArtworkPairing({ tagId, designId, tagDesigns }: { tagId: string; designId?: string; tagDesigns: TagDesigns }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [selection, setSelection] = useState<string>();

  async function change(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      await tagDesigns.pair(tagId, selection ?? designId ?? "");
      setMessage("Artwork pairing saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Couldn’t save the artwork pairing.");
    } finally {
      setSelection(undefined);
      setBusy(false);
    }
  }

  return <form className="cloud-form" onSubmit={change}>
    <label>Artwork<select name="artwork" disabled={!tagDesigns.available || busy} value={selection ?? designId ?? ""} onChange={event => setSelection(event.target.value)}>
      <option value="">No design paired</option>
      {tagDesigns.items.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
    </select></label>
    <button className="demo-button secondary" disabled={!tagDesigns.available || busy}>Save artwork pairing</button>
    {message && <p role="status">{message}</p>}
  </form>;
}
