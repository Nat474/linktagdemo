"use client";

import { useId, useRef, useState, type ChangeEvent } from "react";
import Image from "next/image";
import { useDraftMediaScope } from "./DraftMediaScope";
import { uploadCloudImage } from "./cloudMedia";
import { createLocalId } from "@/data/drafts";
import { removeDraftImage, saveDraftImage, useDraftImage } from "./draftMedia";

export default function DraftImageField({ label, asset, onChange }: {
  label: string;
  asset?: string;
  onChange: (asset: string) => boolean;
}) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);
  const url = useDraftImage(asset);
  const scope = useDraftMediaScope();

  async function chooseImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || pending.current) return;
    pending.current = true;
    setBusy(true);
    setError("");
    const id = createLocalId();
    try {
      if (scope && "owner" in scope) {
        onChange(await uploadCloudImage(scope.owner, scope.profile, file));
      } else {
        await saveDraftImage(id, file);
        if (!onChange(id)) void removeDraftImage(id).catch(() => {});
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : "The image could not be saved.");
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return (
    <div className="draft-field draft-upload">
      <label htmlFor={id}>{label}</label>
      {url && <Image src={url} alt="" unoptimized width={84} height={60} />}
      <input id={id} type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={chooseImage} />
      {asset && <button className="demo-button secondary" type="button" onClick={() => onChange("")} disabled={busy}>Remove image</button>}
      {busy && <p role="status">Saving image…</p>}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
