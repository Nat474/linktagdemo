"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { createLocalId, draftLimits } from "@/data/drafts";
import { profileShareHref, type TagProfile, type TagRecord } from "@/lib/profileShare";
import QrDownloads from "./QrDownloads";

export default function TagPanels({ tags, profiles, profile, demo, saveTag }: {
  tags: TagRecord[];
  profiles: TagProfile[];
  profile?: TagProfile;
  demo?: boolean;
  saveTag: (tag: TagRecord, creating: boolean) => Promise<void> | void;
}) {
  const [pending, setPending] = useState<string>();
  const [message, setMessage] = useState("");
  const action = useRef(false);
  const createId = useRef<string | null>(null);
  const createPanel = useRef<HTMLDetailsElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const destinations = profiles.filter(item => item.published);
  const byId = new Map(profiles.map(item => [item.id, item]));
  const visible = profile ? tags.filter(tag => tag.profile_id === profile.id) : tags;

  async function save(event: FormEvent<HTMLFormElement>, previous?: TagRecord) {
    event.preventDefault();
    if (action.current || (!previous && !profile?.published)) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const label = String(data.get("name") ?? "").trim();
    const profileId = previous ? String(data.get("profile") ?? "") : profile?.id;
    if (!label || !profileId) {
      setMessage("Enter a tag name and choose a profile.");
      return;
    }
    const id = previous?.id ?? (createId.current ??= createLocalId());
    const tag = { ...previous, id, label, profile_id: profileId, enabled: !previous || data.get("enabled") === "on" };
    action.current = true;
    setPending(previous?.id ?? "create");
    setMessage("");
    try {
      await saveTag(tag, !previous);
      if (!previous) {
        createId.current = null;
        form.reset();
        createPanel.current?.removeAttribute("open");
        createPanel.current?.querySelector("summary")?.focus();
      } else if (previous.profile_id !== profileId) {
        heading.current?.focus();
      }
      const destination = byId.get(profileId)?.name ?? "the selected profile";
      setMessage(!previous ? `${label} is connected to ${destination}.`
        : previous.profile_id !== profileId ? `${label} moved to ${destination}.` : "Tag settings saved.");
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
    {profile?.published && <details className="cloud-details tag-create" ref={createPanel}>
      <summary className="demo-button">Create a tag</summary>
      <form className="cloud-form" onSubmit={event => save(event)}>
        <label>Tag name<input name="name" placeholder="My keychain" maxLength={draftLimits.name} required /></label>
        <button className="demo-button secondary" disabled={pending !== undefined}>{pending === "create" ? "Creating…" : "Create tag"}</button>
      </form>
    </details>}
    {message && <p className="cloud-feedback" role="status">{message}</p>}
    {!visible.length && <p>{profile ? "No tags connected yet." : "No tags yet. Open Share & tags on a published profile to create one."}</p>}
    {visible.length > 0 && <ul className="tag-records">
      {visible.map(tag => {
        const destination = byId.get(tag.profile_id);
        const active = tag.enabled && destination?.published;
        const manageHere = Boolean(profile) || !destination;
        return <li className="tag-record" key={tag.id}>
          <div className="workspace-row">
            <h3>{tag.label}</h3>
            <span className="demo-chip">{!tag.enabled ? "Disabled" : active ? "Active" : "Profile unavailable"}</span>
          </div>
          {!profile && <p>{destination
            ? <>{active ? "Opens" : "Assigned to"} <Link className="text-link" href={profileShareHref(destination.id)}>{destination.name}</Link></>
            : "The assigned profile was removed."}</p>}
          {manageHere && <details className="cloud-details tag-controls">
            <summary className="demo-button secondary" aria-label={`Manage ${tag.label}`}>Manage tag</summary>
            {active && <Link className="text-link tag-scan-link" href={tag.code ? `/t/${tag.code}` : `/p/${destination?.slug}`}>Preview scan ↗</Link>}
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
          </details>}
        </li>;
      })}
    </ul>}
    {profile && !profile.published && <p>Publish this profile to create a tag for it.</p>}
  </section>;
}
