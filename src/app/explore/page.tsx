import type { Metadata } from "next";
import AppShell from "@/components/demo/AppShell";
import ExploreGrid from "@/components/demo/ExploreGrid";
import ProjectPreview from "@/components/ProjectPreview";
import TemplateThumbnail from "@/components/TemplateThumbnail";
import type { ReactNode } from "react";
import styles from "@/components/demo/ExploreGrid.module.css";
import { draftPublicIdentity } from "@/data/drafts";
import { getTemplate } from "@/data/templates";
import { listedPublications } from "@/lib/workspaceServer";
import { otherProfiles } from "@/data/directory";
import { afterDarkProfile, campusProfile } from "@/data/workspace";

export const metadata: Metadata = {
  title: "Explore · LinkTag",
  description: "Discover creator profiles, portfolios, and small businesses on LinkTag.",
};

const profileArt: Partial<Record<string, string>> = {
  "elena-rossi": "/images/templates/aperture-coast.png",
  "sunday-cafe": "/images/templates/sunday-cafe.png",
  "luna-vale": "/images/discovery/luna-studio.webp",
};

const jamiePages = [
  { profile: campusProfile, category: "Student", role: "Jamie Park · Design sketchbook", tags: ["Campus", "Design projects", "Student"] },
  { profile: afterDarkProfile, category: "Creator", role: "Jamie Park · Retro gaming journal", tags: ["Gaming", "Co-op", "Pixel art"] },
] as const;

const profileCovers: Partial<Record<string, ReactNode>> = {
  "noah-chen": <div className={styles.noahCover}><div className={styles.terminal}><i /><i /><i /><b>build<span>()</span></b></div></div>,
  "jordan-brooks": <div className={styles.jordanCover}><strong>Momentum</strong><i /><i /></div>,
  "mara-ellis": <ProjectPreview kind="fieldwork" />,
  "alex-morgan": <div className={styles.alexCover}><div><span>Study</span><strong>Space</strong></div></div>,
  "goodkind-studio": <div className={styles.goodkindCover}><span>Goodkind.</span><i /><i /></div>,
};

export default async function Explore({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q : "";
  const live = (await listedPublications()).flatMap(({ slug, draft }) => {
    const template = getTemplate(draft.templateSlug);
    if (!template) return [];
    const identity = draftPublicIdentity(draft);
    return [{
      slug, identity, category: template.category, tags: template.audienceTags, design: template.title,
      preview: <div className="cloud-discovery-preview" data-design={template.renderer}><span>{template.title}</span><strong>{identity.name}</strong><p>{identity.role}</p></div>,
    }];
  });
  const items = otherProfiles.map(({ slug, template }) => {
    const image = profileArt[slug];

    return {
      slug,
      identity: template.identity,
      category: template.category,
      tags: template.audienceTags,
      design: template.title,
      image,
      preview: image ? undefined : profileCovers[slug] ?? <TemplateThumbnail template={template} />,
    };
  });

  return (
    <AppShell>
      <ExploreGrid key={query} items={[...live, ...jamiePages.map(({ profile, category, role, tags }) => ({
        slug: profile.slug, identity: { name: profile.name, role, bio: profile.description }, category, tags, design: profile.name, image: profile.art,
      })), ...items]} initialQuery={query} />
    </AppShell>
  );
}
