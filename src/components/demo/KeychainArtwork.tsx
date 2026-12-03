"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { QrCodeIcon } from "@phosphor-icons/react/QrCode";
import { artworkPresets } from "@/data/workspace";
import type { Artwork, Finish } from "./accessoryState";
import styles from "./accessories.module.css";

export default function KeychainArtwork({ art, finish, small = false, back = false }: { art?: Artwork; finish?: Finish; small?: boolean; back?: boolean }) {
  const blob = art && "image" in art ? art.image : undefined;
  const [source, setSource] = useState<{ blob: Blob; url: string }>();
  useEffect(() => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    let active = true;
    queueMicrotask(() => { if (active) setSource({ blob, url }); });
    return () => { active = false; URL.revokeObjectURL(url); };
  }, [blob]);

  const preset = art && "preset" in art ? artworkPresets.find(item => item.id === art.preset) : undefined;
  return <div className={`${styles.artwork} ${small ? styles.small : ""} ${finish === "acrylic" ? styles.acrylic : ""} ${back ? styles.back : preset ? `art-${preset.id}` : ""}`} aria-hidden="true">
    {back ? <QrCodeIcon className={styles.printMark} />
      : blob && source?.blob === blob ? <Image src={source.url} alt="" width={240} height={280} unoptimized /> : <span>{preset?.mark ?? "✦"}</span>}
  </div>;
}
