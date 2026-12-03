"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { TagProfile, TagRecord } from "@/lib/profileShare";
import { workspaceRequest, type CloudTag } from "@/lib/workspaceContract";
import TagPanels, { type TagDesigns } from "./TagPanels";

export default function CloudTags({ initial, profiles, profile, tagDesigns }: { initial: CloudTag[]; profiles: TagProfile[]; profile?: TagProfile; tagDesigns?: TagDesigns }) {
  const router = useRouter();
  const [tags, setTags] = useState(initial);

  async function saveTag(tag: TagRecord, creating: boolean) {
    const { tag: saved } = await workspaceRequest<{ tag: CloudTag }>({
      op: creating ? "tag-create" : "tag-update", id: tag.id,
      name: tag.label, profileId: tag.profile_id, enabled: tag.enabled,
    });
    setTags(list => list.some(item => item.id === saved.id) ? list.map(item => item.id === saved.id ? saved : item) : [saved, ...list]);
    router.refresh();
  }

  return <TagPanels tags={tags} profiles={profiles} profile={profile} saveTag={saveTag} tagDesigns={tagDesigns} />;
}
