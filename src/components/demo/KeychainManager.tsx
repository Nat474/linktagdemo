"use client";

import Link from "next/link";
import { useState } from "react";
import type { TagProfile } from "@/lib/profileShare";
import type { CloudTag } from "@/lib/workspaceContract";
import CloudTags from "./CloudTags";
import TagSimulation from "./TagSimulation";
import KeychainArtwork from "./KeychainArtwork";
import { useAccessories } from "./accessoryState";
import type { TagDesigns } from "./TagPanels";
import styles from "./accessories.module.css";

export default function KeychainManager({ scope, cloud, unavailable = false }: { scope: string; cloud?: { tags: CloudTag[]; profiles: TagProfile[] }; unavailable?: boolean }) {
  const { data, ready, error, update } = useAccessories(scope);
  const [message, setMessage] = useState("");
  const [pendingDelete, setPendingDelete] = useState<string>();
  const designControls: TagDesigns = {
    items: data.designs,
    pairings: data.pairings,
    available: ready && !error,
    pair: async (tagId, designId) => { await update(state => {
      const pairings = { ...state.pairings };
      if (designId) {
        if (!state.designs.some(design => design.id === designId)) throw new Error("Design unavailable.");
        pairings[tagId] = designId;
      } else delete pairings[tagId];
      return { ...state, pairings };
    }); },
  };

  async function removeDesign(id: string) {
    if (pendingDelete || !window.confirm("Remove this design and clear its artwork pairings?")) return;
    setPendingDelete(id);
    setMessage("");
    try {
      await update(state => ({
        ...state,
        designs: state.designs.filter(item => item.id !== id),
        pairings: Object.fromEntries(Object.entries(state.pairings).filter(([, designId]) => designId !== id)),
      }));
      setMessage("Design removed.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Couldn’t remove the design.");
    } finally {
      setPendingDelete(undefined);
    }
  }

  return <div className={styles.manager}>
    {unavailable ? <p role="status">Your account’s tags are unavailable. Try refreshing.</p> : cloud
      ? <CloudTags initial={cloud.tags} profiles={cloud.profiles} tagDesigns={designControls} />
      : <TagSimulation tagDesigns={designControls} />}
    <section id="saved-designs" className="demo-panel workspace-panel" aria-labelledby="saved-designs-heading">
      <div className="workspace-row"><h2 id="saved-designs-heading">Saved designs</h2><Link className="demo-button secondary" href="/shop/keychain?design=new">New design</Link></div>
      <p>Save artwork here, then pair it with one or more tags. Designs and artwork pairings stay in this browser.</p>
      <Link className="text-link" href="/dashboard/guide#guide-keychains">How do tag QRs work?</Link>
      {error ? <p role="alert">{error}</p> : !ready ? <p role="status">Loading saved designs…</p> : !data.designs.length && <p>No saved designs yet.</p>}
      {message && <p role="status">{message}</p>}
      {data.designs.length > 0 && <ul className={styles.designList}>{data.designs.map(design => <li className={styles.design} key={design.id}>
        <KeychainArtwork art={design.art} small />
        <div><h3>{design.name}</h3><div className="workspace-actions">
          <Link className="demo-button secondary" href={`/shop/keychain?design=${encodeURIComponent(design.id)}`} aria-label={`Edit ${design.name}`}>Edit</Link>
          <button className="demo-button secondary" type="button" disabled={Boolean(pendingDelete)} aria-label={`Remove ${design.name}`} onClick={() => void removeDesign(design.id)}>Remove</button>
        </div></div>
      </li>)}</ul>}
    </section>
  </div>;
}
