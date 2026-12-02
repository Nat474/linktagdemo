import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import { ImageSquareIcon } from "@phosphor-icons/react/dist/ssr/ImageSquare";
import { KeyIcon } from "@phosphor-icons/react/dist/ssr/Key";
import { LinkSimpleIcon } from "@phosphor-icons/react/dist/ssr/LinkSimple";
import { QrCodeIcon } from "@phosphor-icons/react/dist/ssr/QrCode";
import { TextTIcon } from "@phosphor-icons/react/dist/ssr/TextT";
import AppShell from "@/components/demo/AppShell";
import TemplateThumbnail from "@/components/TemplateThumbnail";
import { currentProfile } from "@/data/directory";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Guide · LinkTag",
  description: "Make a LinkTag page, customize it, and share it with a link or QR code.",
};

export default function GuidePage() {
  return (
    <AppShell>
      <div className={styles.guide}>
        <header className={styles.hero}>
          <div className={styles.intro}>
            <h1>How LinkTag works</h1>
            <p>Make a page for something you’re into. Give it your own look, then share it with a link or QR code.</p>
            <Link className="demo-button" href="/templates">Choose a template <ArrowRightIcon size={18} aria-hidden="true" /></Link>
          </div>
          <figure className={styles.example}>
            <div className={styles.preview}><TemplateThumbnail template={currentProfile.template} /></div>
            <figcaption>Campus Notes <span>by Jamie Park</span></figcaption>
          </figure>
        </header>

        <ol className={styles.steps} aria-label="Getting started">
          <li className={styles.step}>
            <div className={`${styles.art} ${styles.createArt}`} aria-hidden="true">
              <div className={styles.paper}><ImageSquareIcon size={25} weight="fill" /><span /></div>
            </div>
            <div className={styles.stepCopy}>
              <h2>Create a page</h2>
              <p>Pick a design in Templates and select <strong>Use template</strong>. You can make separate pages for your work, hobbies, or whatever you want to share.</p>
            </div>
          </li>
          <li className={styles.step}>
            <div className={`${styles.art} ${styles.editArt}`} aria-hidden="true">
              <div className={styles.tools}><TextTIcon size={18} /><ImageSquareIcon size={18} /><LinkSimpleIcon size={18} /></div>
              <div className={styles.canvas}><span /><span /><span /></div>
            </div>
            <div className={styles.stepCopy}>
              <h2>Make it yours</h2>
              <p>Add text, photos, and links, then select <strong>Preview my page</strong> to see how it looks. Guest drafts are saved in the browser you used to make them.</p>
            </div>
          </li>
          <li className={styles.step}>
            <div className={`${styles.art} ${styles.shareArt}`} aria-hidden="true">
              <div className={styles.linkGraphic}><LinkSimpleIcon size={22} weight="bold" /><span /></div>
              <div className={styles.qrGraphic}><QrCodeIcon size={42} /></div>
            </div>
            <div className={styles.stepCopy}>
              <h2>Publish and share</h2>
              <p>Sign in when you’re ready to publish. If you started as a guest, choose <strong>Copy to account</strong> in <Link className="text-link" href="/dashboard/profile">My Profiles</Link>. Open your draft and select <strong>Publish profile</strong>, then use <strong>Share &amp; tags</strong> to copy the link or download the QR code.</p>
            </div>
          </li>
        </ol>

        <section className={styles.keychains} aria-labelledby="guide-keychains">
          <div className={styles.keyArt} aria-hidden="true"><KeyIcon size={31} weight="duotone" /></div>
          <div>
            <h2 id="guide-keychains">Connect a keychain <span>Optional</span></h2>
            <p>In <Link className="text-link" href="/dashboard/keychain">Keychains</Link>, you can change which published page a printed tag opens. The same tag QR still works. Guests can try <strong>Preview scan</strong> on a demo tag.</p>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
