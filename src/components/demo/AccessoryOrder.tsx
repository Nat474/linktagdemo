"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { artworkPresets, materials, peso } from "@/data/workspace";
import { createLocalId } from "@/data/drafts";
import { validateDraftImage } from "./draftMedia";
import { useAccessories, type Artwork, type Finish, type KeychainDesign } from "./accessoryState";
import KeychainArtwork from "./KeychainArtwork";
import styles from "./accessories.module.css";

export default function AccessoryOrder({ scope, finish, designId }: { scope: string; finish: Finish; designId?: string }) {
  const library = useAccessories(scope);
  if (!library.ready) return <p role="status">Loading keychain options…</p>;
  if (library.error) return <p role="alert">{library.error}</p>;
  const selected = library.data.designs.find(item => item.id === designId);
  if (designId && designId !== "new" && !selected) {
    return <p>This design is unavailable. <Link className="text-link" href="/dashboard/keychain">See saved designs</Link></p>;
  }
  return <Configure key={designId ?? finish} finish={finish} designMode={Boolean(designId)} design={selected} library={library} />;
}

function Configure({ finish, designMode, design, library }: {
  finish: Finish;
  designMode: boolean;
  design?: KeychainDesign;
  library: ReturnType<typeof useAccessories>;
}) {
  const router = useRouter();
  const [materialId, setMaterialId] = useState(finish);
  const [artworkId, setArtworkId] = useState(design ? "current" : finish === "acrylic" ? "moon" : "orbit");
  const [upload, setUpload] = useState<File>();
  const [name, setName] = useState(design?.name ?? "");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const locked = useRef(false);
  const material = materials.find(item => item.id === materialId) ?? materials[0];
  const saved = library.data.designs.find(item => "design:" + item.id === artworkId);
  const preset = artworkPresets.find(item => item.id === artworkId) ?? artworkPresets[0];
  const art: Artwork = (artworkId === "upload" && upload ? { image: upload } : undefined)
    ?? (artworkId === "current" ? design?.art : saved?.art)
    ?? { preset: preset.id };
  const artworkName = artworkId === "upload" ? upload?.name ?? "Uploaded artwork"
    : artworkId === "current" ? design?.name ?? preset.name : saved?.name ?? preset.name;

  async function pickImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file || locked.current) return;
    locked.current = true;
    setBusy(true);
    setMessage("");
    try {
      await validateDraftImage(file);
      setUpload(file);
      setArtworkId("upload");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Couldn’t open that image.");
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked.current) return;
    const saveDesign = designMode || (event.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "save";
    const label = name.trim();
    if (saveDesign && !label) {
      setMessage("Enter a design name before saving.");
      return;
    }
    locked.current = true;
    setBusy(true);
    setMessage("");
    const id = design?.id ?? createLocalId();
    try {
      if (saveDesign) {
        await library.update(state => ({
          ...state,
          designs: design ? state.designs.map(item => item.id === id ? { id, name: label, art } : item)
            : [...state.designs, { id, name: label, art }],
        }));
        if (designMode) router.push("/dashboard/keychain#saved-designs");
        else setMessage("Design saved to Keychains.");
      } else {
        await library.update(state => ({
          ...state,
          cart: [...state.cart, { id, finish: material.id, art, name: artworkName, quantity: 1, unitPrice: material.price }],
        }));
        router.push("/shop/cart");
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Couldn’t save your selections.");
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }

  return <div className={styles.configurator}>
    <figure className={styles.studio}>
      {designMode ? <KeychainArtwork art={art} finish={material.id} /> : <div className={styles.studioPreviews}>
        <div><KeychainArtwork art={art} finish={material.id} /><span>Front artwork</span></div>
        <div><KeychainArtwork finish={material.id} back /><span>Back · QR placement</span></div>
      </div>}
      <figcaption>{artworkName}{designMode ? "" : " · " + material.name}</figcaption>
      {!designMode && <small>Illustrated QR placement for preview.</small>}
    </figure>
    <form className="demo-panel workspace-panel" onSubmit={submit}>
      {!designMode && <fieldset><legend>Finish</legend>
        {materials.map(item => <label className="order-option" key={item.id}>
          <input type="radio" name="material" value={item.id} checked={materialId === item.id} onChange={() => setMaterialId(item.id)} />
          <span><strong>{item.name}</strong><small>{item.detail}</small></span><strong>{peso(item.price)}</strong>
        </label>)}
      </fieldset>}
      <label>Artwork<select value={artworkId} onChange={event => setArtworkId(event.target.value)}>
        {design && <option value="current">Current artwork</option>}
        {artworkPresets.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        {library.data.designs.map(item => <option key={item.id} value={"design:" + item.id}>Saved: {item.name}</option>)}
        {upload && <option value="upload">Your upload</option>}
      </select></label>
      <label>Upload artwork<input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={pickImage} aria-describedby="keychain-file-note" /></label>
      <small id="keychain-file-note">PNG, JPEG, or WebP up to 5 MB.</small>
      {designMode ? <>
        <label>Design name<input value={name} maxLength={60} required onChange={event => setName(event.target.value)} /></label>
        <button className="demo-button" disabled={busy}>Save design</button>
      </> : <>
        <div className="workspace-row" aria-live="polite"><span>Subtotal</span><strong>{peso(material.price)}</strong></div>
        <button className="demo-button" disabled={busy}>Add to cart</button>
        <details className="cloud-details">
          <summary>Save artwork for later</summary>
          <label>Design name<input value={name} maxLength={60} onChange={event => setName(event.target.value)} /></label>
          <button className="demo-button secondary" value="save" disabled={busy}>Save design</button>
        </details>
      </>}
      {message && <p role="status">{message}</p>}
    </form>
  </div>;
}
