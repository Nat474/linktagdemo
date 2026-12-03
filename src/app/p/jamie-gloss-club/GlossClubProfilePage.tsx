import type { Metadata } from "next";
import Image from "next/image";
import { demoProfileCopy } from "@/data/demoEdits";
import { SampleProfileText } from "@/components/demo/SampleProfileText";
import ProfileHeader from "@/components/ProfileChrome";
import { SiteFooter } from "@/components/SiteChrome";
import { publicProfileUrl } from "@/data/directory";
import { glossClubProfile } from "@/data/workspace";
import styles from "./page.module.css";

const publicPath = `/p/${glossClubProfile.slug}`;
const identity = {
  name: "Jamie Park",
  initials: "JP",
  role: "Editor of Gloss Club",
  bio: glossClubProfile.description,
  location: "",
  availability: "",
  email: "",
};

export const metadata: Metadata = {
  title: `${glossClubProfile.name} · LinkTag`,
  description: identity.bio,
  alternates: { canonical: publicProfileUrl(publicPath) },
};

export default function GlossClubProfilePage({ demo = false }: { demo?: boolean }) {
  return (
    <div className={`linktag-page ${styles.page}`} data-theme="light">
      {!demo && <><a className="skip-link" href="#gloss-club">Skip to profile</a>
      <ProfileHeader mode="public" title={glossClubProfile.name} identity={identity} publicPath={publicPath} fixedPalette /></>}
      <main className={styles.magazine} id="gloss-club" tabIndex={-1}>
        <div className={styles.masthead}>
          <span>Jamie Park’s personal style zine</span>
          <span>Issue No. 01</span>
        </div>
        <section className={styles.cover} aria-labelledby="cover-heading">
          <div className={styles.coverCopy}>
            <p className={styles.logo}>Gloss <em>Club</em><span className={styles.sparkle} aria-hidden="true">✦</span></p>
            <h1 id="cover-heading"><SampleProfileText demo={demo} field="headline">Jamie Park</SampleProfileText></h1>
            <p className={styles.coverLine}><SampleProfileText demo={demo} field="intro">{demoProfileCopy.glossClub.intro}</SampleProfileText></p>
            <nav className={styles.contents} aria-label="In this issue">
              <p>In this issue</p>
              <ul>
                <li><a href="#editors-letter">Editor’s Letter <span aria-hidden="true">↘</span></a></li>
                <li><a href="#outfit-diary">The Outfit Diary <span aria-hidden="true">↘</span></a></li>
                <li><a href="#in-my-bag">What’s in My Bag? <span aria-hidden="true">↘</span></a></li>
              </ul>
            </nav>
          </div>
          <figure className={styles.coverPhoto}>
            <Image src="/images/gloss-club/cover.webp" alt="Jamie wearing pink butterfly clips and silver star earrings against a hot-pink backdrop" width={960} height={1200} sizes="(max-width: 680px) 90vw, (max-width: 1150px) 44vw, 490px" preload />
            <figcaption>Cover look · Butterfly clips &amp; pink gloss</figcaption>
          </figure>
        </section>

        <section className={styles.letter} id="editors-letter" aria-labelledby="letter-heading">
          <h2 id="letter-heading">Editor’s <em>Letter</em></h2>
          <div>
            <p>I used to cut my favorite outfits out of magazines and tape them inside my closet. Gloss Club is where I do that now. First up are the jeans I wear on repeat and the tiny red bag I somehow fit everything into.</p>
            <p className={styles.signature}>Love, Jamie</p>
          </div>
        </section>

        <section className={styles.outfit} id="outfit-diary" aria-labelledby="outfit-heading">
          <div className={styles.outfitCopy}>
            <h2 id="outfit-heading">The Outfit <em>Diary</em></h2>
            <p>Flared jeans and a little pink cardigan are my default. I match the shoes to my bag when I want it to look like I planned ahead.</p>
            <dl className={styles.details}>
              <div><dt>Butterfly clips</dt><dd>One on each side, just above my bangs.</dd></div>
              <div><dt>Dark flares</dt><dd>Wide enough at the hem to skim my shoes.</dd></div>
              <div><dt>Cherry Mary Janes</dt><dd>My favorite thrift find, scuffs included.</dd></div>
            </dl>
          </div>
          <figure className={styles.outfitPhoto}>
            <Image src="/images/gloss-club/outfit.webp" alt="Jamie in a pink cardigan, dark flared jeans, and cherry-red Mary Janes with a matching shoulder bag" width={800} height={1200} sizes="(max-width: 680px) 85vw, 360px" />
          </figure>
        </section>

        <section className={styles.bag} id="in-my-bag" aria-labelledby="bag-heading">
          <h2 id="bag-heading">What’s in <em>My Bag?</em></h2>
          <figure>
            <Image src="/images/gloss-club/bag.webp" alt="A cherry-red bag, pink flip phone with a beaded star charm, lip gloss, and butterfly clips on pink satin" width={1200} height={800} sizes="(max-width: 680px) 90vw, 620px" />
            <figcaption>My flip phone, the star charm I beaded for it, and the lip gloss I keep buying again.</figcaption>
          </figure>
        </section>
        <p className={styles.credit}>AI-generated editorial photography</p>
      </main>
      {!demo && <SiteFooter />}
    </div>
  );
}
