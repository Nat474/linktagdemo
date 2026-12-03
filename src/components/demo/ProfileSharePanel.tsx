import Image from "next/image";
import Link from "next/link";
import ProfileActions from "@/components/ProfileActions";
import { currentProfile, doomQrAssets, publicProfileUrl, qrAssets } from "@/data/directory";
import { doomProfile } from "@/data/workspace";
import QrDownloads from "./QrDownloads";

export default function ProfileSharePanel({ slug, name, editorHref }: { slug?: string; name: string; editorHref?: string }) {
  const path = slug ? `/p/${slug}` : undefined;
  const assets = slug === currentProfile.slug ? qrAssets : slug === doomProfile.slug ? doomQrAssets : undefined;
  return <section className="demo-panel workspace-panel profile-share-panel" aria-labelledby="profile-qr-heading">
    <h2 id="profile-qr-heading">Profile link & QR</h2>
    {slug && path ? <>
      <p>Your profile QR always opens {name}. A keychain tag QR opens the page assigned to that tag.</p>
      <ProfileActions path={path} name={name} role="" copyOnly />
      <Link className="text-link public-url-link" href={path} prefetch={false}>{publicProfileUrl(path)}</Link>
      <div className="profile-qr-tools" id="profile-qr-downloads">
        <Image className="profile-share-qr" src={assets?.svg ?? `/api/qr/profile/${slug}?format=svg&preview=1`} alt={`QR code for ${name}`} width={148} height={148} loading="eager" unoptimized />
        <div className="profile-qr-downloads">
          <p>Download profile QR</p>
          <QrDownloads type="profile" value={slug} compact assets={assets} />
        </div>
      </div>
    </> : <>
      <p>Publish your profile to get a link and QR.</p>
      {editorHref && <div><Link className="demo-button" href={editorHref}>Open editor to publish</Link></div>}
    </>}
  </section>;
}
