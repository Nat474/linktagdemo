import demo from "./demo.json";

export const doomProfile = {
  slug: demo.doomProfileSlug,
  name: "Jamie Park’s Doom Files",
  templateSlug: null,
  description: "Jamie’s Doctor Doom reading notes, armor studies, and questions for Doomsday.",
  art: "/images/doom-files/cover-card.webp",
  unlisted: true,
} as const;

export const glossClubProfile = {
  slug: "jamie-gloss-club",
  name: "Jamie Park’s Gloss Club",
  templateSlug: null,
  description: "Jamie’s 2000s style zine with outfit notes, butterfly clips, and a flip phone full of charms.",
  art: "/images/gloss-club/cover-card.webp",
  unlisted: false,
} as const;

export const pikachuShelfProfile = {
  slug: "jamie-pikachu-shelf",
  name: "Jamie Park’s Pikachu Shelf",
  templateSlug: null,
  description: "Jamie’s scrapbook of Pikachu plushies, handmade charms, and favorite Pokédex details.",
  art: "/images/pikachu-shelf/cover-card.webp",
  unlisted: false,
} as const;

export const campusProfile = { slug: demo.currentProfileSlug, name: "Campus Notes", templateSlug: "campus-notes", description: "Jamie’s design projects, studio experiments, and notes from the first draft.", art: "/images/campus-notes/table-card.webp", unlisted: false } as const;
export const afterDarkProfile = { slug: "jamie-after-dark", name: "Jamie After Dark", templateSlug: "after-hours", description: "Co-op nights, cozy games, and a growing collection of pixel art.", art: "/images/discovery/after-dark.webp", unlisted: false } as const;

export const ownedProfiles = [
  campusProfile,
  afterDarkProfile,
  doomProfile,
  glossClubProfile,
  pikachuShelfProfile,
] as const;

export const materials = [
  { id: "laminated", name: "Laminated", price: 79, detail: "Lightweight with a matte finish" },
  { id: "acrylic", name: "Acrylic", price: 229, detail: "Clear edges and a glossy finish" },
] as const;

export const artworkPresets = [
  { id: "orbit", name: "Pink Orbit", mark: "✦" },
  { id: "pixel", name: "Pixel Meadow", mark: "✿" },
  { id: "moon", name: "Midnight Loop", mark: "☾" },
] as const;

export const cosmetics = [
  { id: "orbit", name: "Pink Orbit", type: "Profile border", price: 49, mark: "✦", detail: "A soft pink frame with a ring of tiny stars." },
  { id: "pixel", name: "Pixel Meadow", type: "Background", price: 79, mark: "✿", detail: "A lime and evergreen palette for a pixel-art profile." },
  { id: "moon", name: "Midnight Loop", type: "Profile effect", price: 129, mark: "☾", detail: "A midnight-blue accent with moons and a violet glow." },
] as const;

export const plans = [
  { name: "Free", price: 0, features: ["Core design tools", "Starter templates", "Profile links and QR sharing"] },
  { name: "Lite", price: 49, features: ["More room for identities", "Additional media storage"] },
  { name: "Pro", price: 99, features: ["Advanced effects", "Profile music and visitor insights"] },
  { name: "Plus", price: 199, features: ["Higher profile and media limits", "Advanced publishing options"] },
] as const;

export function peso(amount: number) {
  return new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", maximumFractionDigits: 0 }).format(amount);
}
