"use client";

import { demoTagProfiles, type TagRecord } from "@/lib/profileShare";
import { updateWorkspace, useWorkspace } from "./workspaceState";
import TagPanels, { type TagDesigns } from "./TagPanels";

export default function TagSimulation({ profileId, tagDesigns }: { profileId?: string; tagDesigns?: TagDesigns }) {
  const { tags } = useWorkspace();
  const profile = demoTagProfiles.find(item => item.id === profileId);

  function saveTag({ id, label, profile_id, enabled }: TagRecord, creating: boolean) {
    updateWorkspace(current => ({
      ...current,
      tags: creating ? [{ id, label, profile_id, enabled }, ...current.tags]
        : current.tags.map(tag => tag.id === id ? { id, label, profile_id, enabled } : tag),
    }));
  }

  return <TagPanels tags={tags} profiles={demoTagProfiles} profile={profile} saveTag={saveTag} tagDesigns={tagDesigns} demo />;
}
