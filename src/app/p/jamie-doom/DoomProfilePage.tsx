import type { Metadata } from "next";
import Image from "next/image";
import { demoProfileCopy } from "@/data/demoEdits";
import { SampleProfileText, SampleProfileLink } from "@/components/demo/SampleProfileText";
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
  {
    title: "Books of Doom",
    year: "2005–06",
    creators: "Ed Brubaker & Pablo Raimondi",
    premise: "Victor tells his own origin, from his childhood in Latveria to the man behind the mask.",
    note: "I keep underlining the parts where Victor makes a choice sound like something that was done to him.",
  },
  {
    title: "Triumph and Torment",
    year: "1989",
    creators: "Roger Stern & Mike Mignola",
    premise: "Doom enlists Doctor Strange to help free his mother’s soul from Mephisto.",
    note: "The one I hand to friends who think the armor is the whole thing. Watch what Victor does when he has to ask for help.",
  },
  {
    title: "Secret Wars",
    year: "2015–16",
    creators: "Jonathan Hickman & Esad Ribić",
    premise: "The last incursion gives way to Battleworld, a patchwork reality ruled by God Emperor Doom.",
    note: "I went back for the map and stayed for the Reed scenes. Victor can remake reality and he still can’t let that rivalry go.",
  },
  {
    title: "One World Under Doom",
    year: "2025",
    creators: "Ryan North & R.B. Silva",
    premise: "As Sorcerer Supreme, Doom takes over the world’s broadcasts and declares himself emperor.",
    note: "The part I keep thinking about is how many people are willing to hear him out.",
  },
];

export const metadata: Metadata = {
  title: `${identity.name} · LinkTag`,
  description: identity.bio,
  alternates: { canonical: publicProfileUrl(publicPath) },
  robots: { index: false, follow: false },
};

export default function DoomProfilePage({ demo = false }: { demo?: boolean }) {
  return <div className={`linktag-page ${styles.page}`} data-theme="dark">
    {!demo && <><a className="skip-link" href="#doom-notebook">Skip to profile</a>
    <ProfileHeader mode="public" title={identity.name} identity={identity} publicPath={publicPath} fixedPalette /></>}
    <main className={styles.main} id="doom-notebook" tabIndex={-1}>
      <div className={styles.archiveLine}>
        <span>Jamie Park’s comics notebook</span>
        <span>Marvel Comics · Latveria</span>
      </div>
      <section className={styles.cover} aria-labelledby="doom-title">
        <div className={styles.intro}>
          <h1 id="doom-title"><SampleProfileText demo={demo} field="headline">Doom <span>Files</span></SampleProfileText></h1>
          <p><SampleProfileText demo={demo} field="intro">{demoProfileCopy.doom.intro}</SampleProfileText></p>
        </div>
        <figure className={`${styles.art} ${styles.heroArt}`}>
          <Image src="/images/doom-files/cover.webp" width={1120} height={840} sizes="(max-width: 720px) 90vw, (max-width: 1160px) 54vw, 630px" alt="A riveted silver faceplate displayed beside deep green fabric in a dim stone workshop" preload />
          <figcaption><span>Workshop study · The mask</span><span>AI-generated fan art</span></figcaption>
        </figure>
        <nav className={styles.contents} aria-label="In this archive">
          <a href="#reading-notes">Reading notes <span aria-hidden="true">↓</span></a>
          <a href="#armor-studies">Armor studies <span aria-hidden="true">↓</span></a>
          <a href="#watch-notes">Doomsday watch notes <span aria-hidden="true">↓</span></a>
        </nav>
      </section>

      <section className={styles.spread} id="reading-notes" aria-labelledby="doom-reading">
        <h2 id="doom-reading">Reading notes</h2>
        <ul className={styles.reading}>
          {reading.map(item => <li key={item.title}>
            <div>
              <p className={styles.indexText}>{item.year}</p>
              <h3><cite>{item.title}</cite></h3>
              <p className={styles.creators}>{item.creators}</p>
            </div>
            <div>
              <p>{item.premise}</p>
              <p className={styles.annotation}>{item.note}</p>
            </div>
          </li>)}
        </ul>
      </section>

      <section className={`${styles.spread} ${styles.armor}`} id="armor-studies" aria-labelledby="doom-armor">
        <div>
          <h2 id="doom-armor">Armor studies</h2>
          <p>On my first sketch I shaded every rivet, and the whole thing went flat. Now I start with the heavy brow and narrow eye slits. If I can still read them when I squint, I know the silhouette works.</p>
          <p>I’m saving brushed-metal swatches for the next pass. The dull steel next to the green cloth is the part I want to get right on my keychain.</p>
        </div>
        <figure className={styles.art}>
          <Image src="/images/discovery/jamie-doom-notebook.webp" width={1448} height={1086} sizes="(max-width: 720px) 90vw, 560px" alt="An open sketchbook with pencil studies of riveted steel, beside green paper and metal offcuts" />
          <figcaption>From Jamie’s sketchbook · Rivets and metal finishes</figcaption>
        </figure>
      </section>

      <section className={`${styles.spread} ${styles.watch}`} id="watch-notes" aria-labelledby="doom-watch">
        <div className={styles.watchCopy}>
          <h2 id="doom-watch">Doomsday watch notes</h2>
          <p>Two things I’m looking for in <em>Avengers: Doomsday</em>.</p>
          <ul>
            <li>How much can the mask say when all we can see are his eyes?</li>
            <li>When Doom runs out of room to engineer a way out, does he turn to sorcery?</li>
          </ul>
          <SampleProfileLink demo={demo} href={demoProfileCopy.doom.linkUrl} className={styles.filmLink}>{demoProfileCopy.doom.linkLabel} <span aria-hidden="true">↗</span></SampleProfileLink>
        </div>
        <figure className={styles.art}>
          <Image src="/images/doom-files/latveria.webp" width={1200} height={675} sizes="(max-width: 720px) 90vw, 650px" alt="A stone fortress above a misty mountain village after a rainstorm" />
          <figcaption><span>An imagined Latveria</span><span>AI-generated fan art</span></figcaption>
        </figure>
      </section>

      {!demo && <section className={styles.print} aria-labelledby="doom-qr-heading">
        <div>
          <h2 id="doom-qr-heading">Keychain QR</h2>
          <p>Scan or download the code for this page.</p>
          <div className={styles.downloads}>
            <a href={doomQrAssets.svg} download>Download SVG</a>
            <a href={doomQrAssets.png} download>Download PNG</a>
          </div>
        </div>
        <Image src={doomQrAssets.svg} width={120} height={120} alt="QR code for Doom Files" unoptimized />
      </section>}
    </main>
    {!demo && <footer className={styles.footer}>An unofficial Doctor Doom fan page by Jamie Park.</footer>}
  </div>;
}
