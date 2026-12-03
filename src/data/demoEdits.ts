import { getPublicProfile } from "./directory";
import { ownedProfiles } from "./workspace";

export const demoEditLimits = { headline: 80, intro: 1200, linkLabel: 80, linkUrl: 2048 } as const;
export type DemoEdits = { [Field in keyof typeof demoEditLimits]: string };

export const demoProfileCopy = {
  afterDark: {
    headline: "Jamie After Dark",
    intro: "Here’s what I’m playing after class, what went wrong in co-op, and what I’m drawing one pixel at a time.",
  },
  doom: {
    headline: "Doom Files",
    intro: "Victor von Doom rules Latveria, builds Doombots, studies sorcery, and still finds time to be furious at Reed Richards. I started this notebook with a sketch of his mask. Now the margins are full of reading notes.",
    linkLabel: "Disney’s Doomsday coverage",
    linkUrl: "https://thewaltdisneycompany.com/news/marvel-studios-comic-con-2026/",
  },
  glossClub: {
    headline: "Jamie Park",
    intro: "Good jeans, pink gloss, and everything I carry with me.",
  },
  pikachuShelf: {
    headline: "Pikachu Shelf",
    intro: "It started with one Pikachu plush with a folded ear. Now there’s a binder of prints, a charm on my bag, and an entire shelf of yellow.",
    linkLabel: "Official Pokédex",
    linkUrl: "https://www.pokemon.com/pokedex/",
  },
} as const;

const customCopy: Record<string, Partial<DemoEdits>> = {
  "jamie-after-dark": demoProfileCopy.afterDark,
  "jamie-doom": demoProfileCopy.doom,
  "jamie-gloss-club": demoProfileCopy.glossClub,
  "jamie-pikachu-shelf": demoProfileCopy.pikachuShelf,
};

const headlineByRenderer: Partial<Record<string, string>> = {
  "sunday-cafe": "Sunday Café.",
  momentum: "YOUR PACE. YOUR POWER.",
  "after-hours": "LUNA VALE",
};

export function seededDemoEdits(slug: string) {
  const entry = getPublicProfile(slug);
  const owned = ownedProfiles.find(profile => profile.slug === slug);
  if (!entry && !owned) return;

  const identity = entry?.template.identity;
  const edits: DemoEdits = {
    headline: entry ? headlineByRenderer[entry.template.renderer] ?? entry.template.identity.name : "",
    intro: identity?.bio ?? "",
    linkLabel: "",
    linkUrl: "",
    ...customCopy[slug],
  };
  return { title: owned?.name ?? identity?.name ?? edits.headline, edits };
}

export function demoEditHref(slug: string) {
  return "/dashboard/editor?" + new URLSearchParams({ source: "demo", profile: slug });
}
