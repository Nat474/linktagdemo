import Image from "next/image";
import { demoProfileCopy } from "@/data/demoEdits";
import { SampleProfileText } from "./SampleProfileText";
import styles from "./GamingIdentity.module.css";

const rotation = [
  { game: "Tetris DX", mode: "Solo · Handheld", note: "I keep the right edge free for one long piece, then spend the rest of the round waiting for it." },
  { game: "Stardew Valley", mode: "Co-op · Farm night", note: "I said I’d help water the crops. I came back from the mines with a backpack full of rocks." },
  { game: "Overcooked! 2", mode: "Co-op · Chaos pick", note: "The plan was one cook and one runner. Somehow we both ended up on dish duty." },
];

export default function GamingIdentity({ asPreview = false, demo = false }: { asPreview?: boolean; demo?: boolean }) {
  const Heading = asPreview ? "h2" : "h1";
  const SectionHeading = asPreview ? "h3" : "h2";
  return (
    <article className={styles.journal}>
      <header className={styles.cover}>
        <div>
          <p className={styles.label}>Jamie Park’s gaming journal</p>
          <Heading className={styles.title}><SampleProfileText demo={demo} field="headline">Jamie <span>After Dark</span></SampleProfileText></Heading>
          <p><SampleProfileText demo={demo} field="intro">{demoProfileCopy.afterDark.intro}</SampleProfileText></p>
        </div>
        <Image
          className={styles.handheld}
          src="/images/discovery/after-dark.webp"
          width={800} height={533}
          sizes="(max-width: 720px) 90vw, (max-width: 1200px) 44vw, 510px"
          alt="A translucent green handheld console beside headphones, pixel stickers, and a star charm"
          preload={!asPreview}
        />
      </header>
      <section className={styles.section}>
        <SectionHeading>In Rotation</SectionHeading>
        <ul className={styles.rotation}>
          {rotation.map(item => (
            <li key={item.game}>
              <div><strong>{item.game}</strong><span className={styles.label}>{item.mode}</span></div>
              <p>{item.note}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className={`${styles.section} ${styles.log}`}>
        <SectionHeading>Co-op Log</SectionHeading>
        <div>
          <p className={styles.label}>Overcooked! 2 · Couch session</p>
          <p>We had three orders up when the kitchen split in half. I waved a plate across the gap like that would help. We started calling out who had clean dishes, and finally got one meal out before the timer.</p>
        </div>
      </section>
      <section className={`${styles.section} ${styles.devlog}`}>
        <div>
          <SectionHeading>Night Market Devlog</SectionHeading>
          <p>I’m building a pixel night market one storefront at a time. For the noodle stall, I swapped the blue shadows for violet and saved the brightest amber for the windows. Next I want to see how few pixels it takes to read a reflection in the pavement.</p>
        </div>
        <figure>
          <Image src="/images/jamie-after-dark/night-market.webp" width={1080} height={720} sizes="(max-width: 720px) 90vw, 560px" alt="Pixel art of a noodle stall with an amber window, a green awning, and reflections on violet paving" />
          <figcaption className={styles.label}>Noodle stall · AI-generated concept art</figcaption>
        </figure>
      </section>
    </article>
  );
}
