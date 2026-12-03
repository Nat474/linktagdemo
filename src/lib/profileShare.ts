import { ownedProfiles } from "@/data/workspace";
import { workspaceProfileName, type CloudProfile, type CloudTag, type Publication } from "./workspaceContract";

export type TagRecord = Omit<CloudTag, "code"> & { code?: string };
export type TagProfile = { id: string; name: string; slug?: string; published: boolean };

export const demoTagProfiles: TagProfile[] = ownedProfiles.map(item => ({
  id: item.slug, name: item.name, slug: item.slug, published: true,
}));

export function profileShareHref(id: string) {
  return `/dashboard/profile/${encodeURIComponent(id)}/share`;
}

export function tagProfiles(profiles: CloudProfile[], publications: Publication[]): TagProfile[] {
  const byProfile = new Map(publications.map(item => [item.profile_id, item]));
  return profiles.map(({ draft }) => {
    const publication = byProfile.get(draft.id);
    return { id: draft.id, name: workspaceProfileName(draft, publication), slug: publication?.slug, published: publication?.active ?? false };
  });
}
