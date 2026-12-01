"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import { artworkPresets, materials, ownedProfiles, peso } from "@/data/workspace";

export default function AccessoryOrder() {
  const [materialId, setMaterialId] = useState<string>(materials[0].id);
  const [profileSlug, setProfileSlug] = useState<string>(ownedProfiles[0].slug);
  const [artworkId, setArtworkId] = useState<string>(artworkPresets[0].id);
  const [upload, setUpload] = useState<{ url: string; name: string } | null>(null);
  const [fileError, setFileError] = useState("");
  const [review, setReview] = useState(false);
  const material = materials.find(item => item.id === materialId) ?? materials[0];
  const profile = ownedProfiles.find(item => item.slug === profileSlug) ?? ownedProfiles[0];
  const artwork = artworkPresets.find(item => item.id === artworkId) ?? artworkPresets[0];
  const customArt = artworkId === "custom" ? upload : null;

  useEffect(() => {
    const url = upload?.url;
    return () => { if (url) URL.revokeObjectURL(url); };
  }, [upload]);

  function pickImage(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setFileError("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setFileError("Choose a PNG, JPEG, or WebP image.");
      input.value = "";
      return;
    }
    setUpload({ url: URL.createObjectURL(file), name: file.name });
    setArtworkId("custom");
  }

  function reviewOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setReview(true);
  }

  return (
    <div className="workspace-grid two order-grid">
      <div className="order-visual">
        <div className={`order-tag ${customArt ? "" : "art-" + artwork.id} ${material.id}`}>
          {customArt ? <Image src={customArt.url} width={240} height={240} unoptimized alt="Custom keychain artwork" /> : <span aria-hidden="true">{artwork.mark}</span>}
        </div>
        <p>{customArt?.name ?? artwork.name} · {material.name}</p>
      </div>
      {review ? (
        <section className="demo-panel workspace-panel" aria-labelledby="review-heading">
          <h2 id="review-heading" tabIndex={-1} ref={element => element?.focus()}>Order preview</h2>
          <dl className="workspace-facts"><div><dt>Material</dt><dd>{material.name}</dd></div><div><dt>Artwork</dt><dd>{customArt?.name ?? artwork.name}</dd></div><div><dt>Linked identity</dt><dd>{profile.name}</dd></div><div><dt>Subtotal</dt><dd><strong>{peso(material.price)}</strong></dd></div></dl>
          <p>Shipping is excluded. This preview does not place an order.</p>
          <button className="demo-button secondary" type="button" onClick={() => setReview(false)}>Edit selections</button>
        </section>
      ) : (
        <form className="demo-panel workspace-panel" onSubmit={reviewOrder}>
          <fieldset><legend>Material</legend>
            {materials.map(item => <label className="order-option" key={item.id}><input type="radio" name="material" value={item.id} checked={materialId === item.id} onChange={() => setMaterialId(item.id)} /><span><strong>{item.name}</strong><small>{item.detail}</small></span><strong>{peso(item.price)}</strong></label>)}
          </fieldset>
          <label>Artwork<select value={artworkId} onChange={event => setArtworkId(event.target.value)}>{artworkPresets.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}{upload && <option value="custom">Your image</option>}</select></label>
          <label>Or preview your own image<input type="file" accept="image/png,image/jpeg,image/webp" onChange={pickImage} aria-describedby="order-file-note" /></label>
          <small id="order-file-note">PNG, JPEG, or WebP. The image stays in this preview.</small>
          <p role="status">{fileError}</p>
          <label>Linked identity<select value={profileSlug} onChange={event => setProfileSlug(event.target.value)}>{ownedProfiles.map(item => <option key={item.slug} value={item.slug}>{item.name}</option>)}</select></label>
          <div className="workspace-row"><span>Subtotal</span><strong>{peso(material.price)}</strong></div>
          <button className="demo-button" type="submit">Review order ↗</button>
        </form>
      )}
    </div>
  );
}
