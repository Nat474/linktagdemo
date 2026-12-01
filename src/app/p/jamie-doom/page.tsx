import type { Metadata } from "next";
import Image from "next/image";
import ProfileHeader from "@/components/ProfileChrome";
import { doomQrAssets, publicProfileUrl } from "@/data/directory";
import { doomProfile } from "@/data/workspace";
import type { DemoIdentity } from "@/data/templates";
import styles from "./page.module.css";

const publicPath = `/p/${doomProfile.slug}`;

const identity: DemoIdentity = {
  name: doomProfile.name,
  initials: "JP",
  role: "Jamie Park’s Doctor Doom fan notebook",
  bio: doomProfile.description,
  email: "",
  location: "",
  availability: "",
};

const reading = [
  { title: "Books of Doom", note: "I’m rereading this one first. Doom telling his own origin story is exactly as dramatic as I want it to be." },
  { title: "Secret Wars (2015)", note: "Back on the nightstand. I know how it ends and I still can’t put it down." },
];

export const metadata: Metadata = {
  title: `${identity.name} · LinkTag`,
  description: identity.bio,
  alternates: { canonical: publicProfileUrl(publicPath) },
  robots: { index: false, follow: false },
};

export default function JamieDoom() {
  return <div className={`linktag-page ${styles.page}`} data-theme="dark">
    <a className="skip-link" href="#doom-notebook">Skip to profile</a>
    <ProfileHeader mode="public" title={identity.name} identity={identity} publicPath={publicPath} fixedPalette />
    <main className={styles.main} id="doom-notebook" tabIndex={-1}>
      <section className={styles.cover} aria-labelledby="doom-title">
        <div className={styles.intro}>
          <p className={styles.byline}>Jamie Park’s Doctor Doom fan notebook</p>
          <h1 id="doom-title">Doom <span>Files</span></h1>
          <p>I drew Doom’s mask in the margin of a studio notebook. Now I’m rereading the comics, saving metal swatches, and counting down to <em>Avengers: Doomsday</em>.</p>
        </div>
        <figure className={styles.art}>
          <Image
            src={doomProfile.art}
            width={1448}
            height={1086}
            sizes="(max-width: 720px) calc(100vw - 32px), (max-width: 1160px) 56vw, 620px"
            alt="An open sketchbook with pencil studies of riveted steel, beside green paper and metal offcuts"
            preload
          />
          <figcaption>From my sketchbook · Armor texture studies</figcaption>
        </figure>
      </section>

      <div className={styles.notes}>
        <section className={styles.reading} aria-labelledby="doom-reading">
          <h2 id="doom-reading">On my reread pile</h2>
          <ul>
            {reading.map(item => <li key={item.title}><h3>{item.title}</h3><p>{item.note}</p></li>)}
          </ul>
        </section>
        <section className={styles.plans} aria-labelledby="doom-plans">
          <h2 id="doom-plans">Before opening night</h2>
          <p>I’m making a green-and-silver keychain with this page on the back. If you got here by scanning it, the experiment worked.</p>
          <a className={styles.filmLink} href="https://thewaltdisneycompany.com/news/marvel-studios-comic-con-2026/">Doomsday film news <span aria-hidden="true">↗</span></a>
        </section>
      </div>

      <section className={styles.print} aria-labelledby="doom-qr-heading">
        <div>
          <h2 id="doom-qr-heading">Keychain QR</h2>
          <p>Scan or download the code for this page.</p>
          <div className={styles.downloads}>
            <a href={doomQrAssets.svg} download>Download SVG</a>
            <a href={doomQrAssets.png} download>Download PNG</a>
          </div>
        </div>
        <Image src={doomQrAssets.svg} width={120} height={120} alt="QR code for Doom Files" unoptimized />
      </section>
    </main>
    <footer className={styles.footer}>An unofficial Doctor Doom fan page by Jamie Park.</footer>
  </div>;
}
