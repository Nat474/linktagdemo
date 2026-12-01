"use client";

import type { CSSProperties } from "react";
import Image from "next/image";
import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr/ArrowUpRight";
import { AsteriskSimpleIcon } from "@phosphor-icons/react/dist/ssr/AsteriskSimple";
import { sectionDefinition, type DraftField, type SectionDefinition } from "@/data/draftSections";
import { publicLinkHref, type Decoration, type DemoDraft, type DraftSection } from "@/data/drafts";
import type { TemplateRenderer } from "@/data/templates";
import { useDraftImage } from "./draftMedia";

const paletteBackgrounds: Record<TemplateRenderer, string> = {
  "campus-notes": "#fbf8ef", stack: "#101719", aperture: "#f5f2ed", "sunday-cafe": "#fcf3e5",
  momentum: "#f4f3ed", "after-hours": "#111931", portfolio: "#f6f8f4", student: "#f6f8f4", business: "#f6f8f4",
};

function getLuminance(color: string) {
  const channels = color.slice(1).match(/../g)!.map(value => parseInt(value, 16) / 255);
  const [r, g, b] = channels.map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
  return .2126 * r + .7152 * g + .0722 * b;
}

function readableColor(background: string) {
  return getLuminance(background) > .179 ? "#000000" : "#ffffff";
}

function contrast(first: string, second: string) {
  const a = getLuminance(first);
  const b = getLuminance(second);
  return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
}

export default function DraftPage({ draft, renderer, embedded = false }: {
  draft: DemoDraft;
  renderer: TemplateRenderer;
  embedded?: boolean;
}) {
  const creative = draft.mode === "creative";
  const sections = draft.sections.filter(section => !section.hidden);
  const background = (creative ? draft.design.background : undefined)
    ?? (draft.design.preset === "paper" ? "#fbf6eb" : draft.design.preset === "charcoal" ? "#202124" : undefined);
  const ink = background ? readableColor(background) : undefined;
  const accent = draft.design.accent;
  const classicTheme = renderer === "portfolio" || renderer === "student" || renderer === "business";
  const canUseLinkAccent = Boolean(accent) && (!classicTheme || Boolean(background));
  const safeAccent = canUseLinkAccent && accent && contrast(accent, background ?? paletteBackgrounds[renderer]) >= 4.5 ? accent : undefined;
  const backgroundImage = useDraftImage(creative ? draft.design.backgroundImage : undefined);
  const decorations = creative ? draft.design.decorations : [];
  const style = {
    "--draft-bg": background,
    "--draft-ink": ink,
    "--draft-custom-accent": accent,
    "--draft-link": safeAccent,
  } as CSSProperties;
  const Heading = embedded ? "h2" : "h1";

  return (
    <article className="draft-page" data-design={renderer} data-mode={draft.mode} data-background-image={Boolean(backgroundImage) || undefined} style={style}>
      {backgroundImage && <div className="draft-paper-image" aria-hidden="true" style={{ backgroundImage: `url("${backgroundImage}")` }} />}
      <div className="draft-paper">
        {decorations.some(item => item.position !== "bottom-right") && (
          <div className="draft-ornaments draft-ornaments-top" aria-hidden="true">
            {decorations.filter(item => item.position !== "bottom-right").map(item => <Ornament key={item.id} decoration={item} />)}
          </div>
        )}
        {!sections.some(section => section.slot === "heading") && <Heading className="sr-only">{draft.name}</Heading>}
        <div className="draft-paper-layout">
          {sections.map(section => {
            const definition = sectionDefinition(renderer, section.slot, section.kind);
            return definition && <PageSection key={section.id} section={section} definition={definition} renderer={renderer} embedded={embedded} />;
          })}
        </div>
        {decorations.some(item => item.position === "bottom-right") && (
          <div className="draft-ornaments draft-ornaments-bottom" aria-hidden="true">
            {decorations.filter(item => item.position === "bottom-right").map(item => <Ornament key={item.id} decoration={item} />)}
          </div>
        )}
      </div>
    </article>
  );
}

function Ornament({ decoration }: { decoration: Decoration }) {
  const url = useDraftImage(decoration.kind === "image" ? decoration.asset : undefined);
  return (
    <span className="draft-ornament" data-position={decoration.position}>
      {decoration.kind === "shape"
        ? <span className="draft-shape" data-shape={decoration.shape} style={{ background: decoration.color }} />
        : url && <Image src={url} alt="" unoptimized width={88} height={88} />}
    </span>
  );
}

function PageSection({ section, definition, renderer, embedded }: {
  section: DraftSection;
  definition: SectionDefinition;
  renderer: TemplateRenderer;
  embedded: boolean;
}) {
  const Heading = embedded ? "h2" : "h1";
  const SectionHeading = embedded ? "h3" : "h2";
  const title = section.title.trim();
  const values = section.values;
  const style = section.background ? { background: section.background, color: readableColor(section.background) } : undefined;

  if (section.slot === "heading") {
    const name = values.name?.trim() || "Your name";
    const role = values.role?.trim();
    return (
      <header className="draft-paper-section draft-paper-hero" data-slot="heading" style={style}>
        <div>
          {renderer === "campus-notes" && <p className="draft-notebook-caption">THE NOTEBOOK OF</p>}
          <Heading>{renderer === "campus-notes" ? `Hi, I’m ${name}.` : name}</Heading>
          {role && <p className="draft-paper-subtitle">{role}</p>}
        </div>
        {renderer === "campus-notes" && <span className="draft-campus-mark" aria-hidden="true"><AsteriskSimpleIcon size={34} weight="light" /></span>}
        {renderer === "momentum" && <span className="draft-motion-mark" aria-hidden="true"><ArrowUpRightIcon size={46} /></span>}
        {renderer === "after-hours" && <span className="draft-record-mark" aria-hidden="true" />}
      </header>
    );
  }

  if (section.kind === "links") {
    const links = section.rows.flatMap(row => {
      const href = publicLinkHref(row.values.url ?? "");
      const label = row.values.label?.trim();
      return href && label ? [{ id: row.id, label, href }] : [];
    });
    if (!links.length) return null;
    return (
      <section className="draft-paper-section" data-slot={section.slot} style={style}>
        {title && <SectionHeading>{title}</SectionHeading>}
        <ul className="draft-paper-links">{links.map(link => <li key={link.id}><PageLink href={link.href}>{link.label}</PageLink></li>)}</ul>
      </section>
    );
  }

  const rows = section.kind === "list" ? section.rows.filter(row => hasContent(row.values, definition.fields)) : [];
  if (section.kind === "list" ? !rows.length : !hasContent(values, definition.fields)) return null;
  return (
    <section className="draft-paper-section" data-slot={section.slot} style={style}>
      {title && section.slot !== "bio" && section.slot !== "cover" && <SectionHeading>{title}</SectionHeading>}
      {section.kind === "list"
        ? <div className="draft-paper-rows">{rows.map(row => <div className="draft-paper-item" key={row.id}><PageValues values={row.values} fields={definition.fields} /></div>)}</div>
        : <PageValues values={values} fields={definition.fields} />}
    </section>
  );
}

function hasContent(values: Record<string, string>, fields: readonly DraftField[]) {
  if (fields.some(field => field.kind === "image") && fields.every(field => ["image", "alt", "caption"].includes(field.key))) return Boolean(values.image);
  return fields.some(field => field.kind === "url" ? publicLinkHref(values[field.key] ?? "") : Boolean(values[field.key]?.trim()));
}

function PageValues({ values, fields }: { values: Record<string, string>; fields: readonly DraftField[] }) {
  const image = useDraftImage(values.image);
  return (
    <>
      {image && (
        <figure className="draft-paper-photo">
          <Image src={image} alt={values.alt ?? ""} unoptimized width={900} height={600} />
          {values.caption?.trim() && <figcaption>{values.caption.trim()}</figcaption>}
        </figure>
      )}
      {fields.map((field, index) => {
        const value = values[field.key]?.trim();
        if (!value || ["image", "caption", "alt"].includes(field.key)) return null;
        if (field.kind === "url") {
          const href = publicLinkHref(value);
          return href ? <PageLink key={field.key} href={href}>{field.label}</PageLink> : null;
        }
        if (field.key === "quote") return <blockquote key={field.key}>{value}</blockquote>;
        if (index === 0 && ["name", "title", "days", "date"].includes(field.key)) return <strong key={field.key}>{value}</strong>;
        return <p key={field.key}>{value}</p>;
      })}
    </>
  );
}

function PageLink({ href, children }: { href: string; children: string }) {
  return <a className="draft-paper-link" href={href} target="_blank" rel="noopener noreferrer">{children}<ArrowUpRightIcon size={16} aria-hidden="true" /></a>;
}
