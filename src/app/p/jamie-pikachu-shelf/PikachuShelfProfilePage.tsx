import type { Metadata } from "next";
import Image from "next/image";
import { demoProfileCopy } from "@/data/demoEdits";
import { SampleProfileText, SampleProfileLink } from "@/components/demo/SampleProfileText";
import ProfileHeader from "@/components/ProfileChrome";
import { SiteFooter } from "@/components/SiteChrome";
import { publicProfileUrl } from "@/data/directory";
import { pikachuShelfProfile } from "@/data/workspace";
import styles from "./page.module.css";

const publicPath = `/p/${pikachuShelfProfile.slug}`;
const identity = {
  name: "Jamie Park",
  initials: "JP",
  role: "Pikachu collector",
  bio: pikachuShelfProfile.description,
  location: "",
  availability: "",
  email: "",
};

const keepsakes = [
  { title: "The floppy-eared plush", type: "Plush", note: "My first Pikachu came out of a thrift bin with one ear folded over. I tried to straighten it once. The fold looked more like mine, so I left it." },
  { title: "The felt bag charm", type: "Handmade", note: "I stitched this while rewatching old Pokémon episodes. The tail took three tries, and the cheeks are still a little crooked." },
  { title: "The blue binder", type: "Fan prints", note: "I keep little Pikachu prints from art fairs in here. I pencil the artist’s name and where I found each one on the back of its sleeve." },
] as const;

export const metadata: Metadata = {
  title: `${pikachuShelfProfile.name} · LinkTag`,
  description: identity.bio,
  alternates: { canonical: publicProfileUrl(publicPath) },
};

export default function PikachuShelfProfilePage({ demo = false }: { demo?: boolean }) {
  return (
    <div className={`linktag-page ${styles.page}`}>
      {!demo && <><a className="skip-link" href="#pikachu-shelf">Skip to profile</a>
      <ProfileHeader mode="public" title={pikachuShelfProfile.name} identity={identity} publicPath={publicPath} fixedPalette /></>}
      <main className={styles.scrapbook} id="pikachu-shelf" tabIndex={-1}>
        <header className={styles.cover}>
          <div className={styles.coverCopy}>
            <p className={styles.byline}>Jamie Park’s Pokémon scrapbook</p>
            <h1><SampleProfileText demo={demo} field="headline">Pikachu <em>Shelf</em></SampleProfileText></h1>
            <p className={styles.intro}><SampleProfileText demo={demo} field="intro">{demoProfileCopy.pikachuShelf.intro}</SampleProfileText></p>
            <nav className={styles.contents} aria-label="In this scrapbook">
              <a href="#on-the-shelf">On the shelf <span aria-hidden="true">↓</span></a>
              <a href="#why-pikachu">Why Pikachu? <span aria-hidden="true">↓</span></a>
            </nav>
          </div>
          <figure className={`${styles.photo} ${styles.coverPhoto}`}>
            <Image src="/images/pikachu-shelf/charm.webp" alt="Hand-stitched Pikachu charm with a red cord resting on a denim bag strap" width={1120} height={840} sizes="(max-width: 690px) 78vw, (max-width: 1200px) 48vw, 530px" preload />
            <figcaption>The charm that goes everywhere <small>AI-generated fan art</small></figcaption>
          </figure>
        </header>

        <section className={styles.collection} id="on-the-shelf" aria-labelledby="shelf-heading">
          <h2 id="shelf-heading">On the <em>shelf</em></h2>
          <div className={styles.collectionGrid}>
            <ul className={styles.keepsakes}>
              {keepsakes.map(item => <li key={item.title}>
                <p className={styles.label}>{item.type}</p>
                <h3>{item.title}</h3>
                <p>{item.note}</p>
              </li>)}
            </ul>
            <figure className={`${styles.photo} ${styles.binderPhoto}`}>
              <Image src="/images/pikachu-shelf/binder.webp" alt="Open cobalt-blue scrapbook with yellow lightning-bolt prints and red stickers" width={1000} height={750} sizes="(max-width: 690px) 78vw, 440px" />
              <figcaption>A page from the blue binder <small>AI-generated fan art</small></figcaption>
            </figure>
          </div>
        </section>

        <section className={styles.notes} id="why-pikachu" aria-labelledby="pikachu-heading">
          <div>
            <h2 id="pikachu-heading">Why <em>Pikachu?</em></h2>
            <p>I like how few details it takes to draw one from memory. Black ear tips, two red circles, and that ridiculous lightning-bolt tail. That’s the test I use when I’m sketching a new charm.</p>
          </div>
          <div className={styles.dex}>
            <h3>Pokédex notes</h3>
            <dl>
              <div><dt>National number</dt><dd>0025</dd></div>
              <div><dt>Type</dt><dd>Electric</dd></div>
              <div><dt>Evolution line</dt><dd>Pichu → Pikachu → Raichu</dd></div>
            </dl>
            <SampleProfileLink demo={demo} href={demoProfileCopy.pikachuShelf.linkUrl}>{demoProfileCopy.pikachuShelf.linkLabel} <span aria-hidden="true">↗</span></SampleProfileLink>
          </div>
        </section>
        <p className={styles.credit}>An unofficial Pokémon fan scrapbook by Jamie Park.</p>
      </main>
      {!demo && <SiteFooter />}
    </div>
  );
}
