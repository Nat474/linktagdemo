import demo from "./demo.json";
import { templates, type TemplateDefinition } from "./templates";
import { ownedProfiles } from "./workspace";

export type DirectoryProfile = {
  slug: string;
  template: TemplateDefinition;
};

const profileSlugs: Record<string, string> = {
  "campus-notes": "jamie-park",
  stack: "noah-chen",
  aperture: "elena-rossi",
  "sunday-cafe": "sunday-cafe",
  momentum: "jordan-brooks",
  "after-hours": "luna-vale",
  portfolio: "mara-ellis",
  student: "alex-morgan",
  business: "goodkind-studio",
};

export const directory: readonly DirectoryProfile[] = templates.filter(template => template.origin === "builtin").map(template => {
  const slug = profileSlugs[template.slug];
  if (!slug) throw new Error(`Missing public profile slug for ${template.slug}`);
  return { slug, template };
});

export function getPublicProfile(slug: string) {
  return directory.find(profile => profile.slug === slug);
}

export function isSeededPublicSlug(slug: string) {
  return ownedProfiles.some(profile => profile.slug === slug) || Boolean(getPublicProfile(slug));
}

const current = getPublicProfile(demo.currentProfileSlug);
if (!current) throw new Error("Demo account is missing from the profile directory");
export const currentProfile = current;
export const otherProfiles = directory.filter(profile => profile.slug !== currentProfile.slug);
export const currentProfilePath = `/p/${currentProfile.slug}`;
export function publicProfileUrl(path: string) {
  return new URL(path, demo.canonicalOrigin).href;
}

function bundledQr(slug: string) {
  return { svg: `/qr/${slug}.svg`, png: `/qr/${slug}.png` };
}

export const qrAssets = bundledQr(demo.currentProfileSlug);
export const doomQrAssets = bundledQr(demo.doomProfileSlug);
