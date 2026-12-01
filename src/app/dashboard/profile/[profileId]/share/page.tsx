import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { ReactNode } from "react";
import AppShell from "@/components/demo/AppShell";
import CloudTags from "@/components/demo/CloudTags";
import ProfileSharePanel from "@/components/demo/ProfileSharePanel";
import TagSimulation from "@/components/demo/TagSimulation";
import WorkspaceUnavailable from "@/components/demo/WorkspaceUnavailable";
import { ownedProfiles } from "@/data/workspace";
import { tagProfiles } from "@/lib/profileShare";
import { getSession } from "@/lib/supabase/server";
import { cloudEditorHref, uuidPattern } from "@/lib/workspaceContract";
import { ownerWorkspace } from "@/lib/workspaceServer";

export const metadata = { title: "Share & tags · LinkTag" };

function ShareLayout({ name, children }: { name: string; children: ReactNode }) {
  return <AppShell>
    <Link href="/dashboard/profile" className="text-link share-back">← Back to My Profiles</Link>
    <div className="demo-page-heading profile-share-heading"><div><h1>{name}</h1><p>Share & tags</p></div></div>
    <div className="profile-share-layout">{children}</div>
  </AppShell>;
}

export default async function ShareProfile({ params }: { params: Promise<{ profileId: string }> }) {
  const [{ profileId }, session] = await Promise.all([params, getSession()]);
  if (!session) {
    const sample = ownedProfiles.find(item => item.slug === profileId);
    if (!sample) {
      if (uuidPattern.test(profileId)) redirect("/sign-in");
      notFound();
    }
    return <ShareLayout name={sample.name}>
      <ProfileSharePanel slug={sample.slug} name={sample.name} />
      <TagSimulation key={sample.slug} profileId={sample.slug} />
    </ShareLayout>;
  }

  if (!uuidPattern.test(profileId)) notFound();
  const workspace = await ownerWorkspace(session).catch(() => null);
  if (!workspace) return <ShareLayout name="Share & tags"><WorkspaceUnavailable /></ShareLayout>;
  const profiles = tagProfiles(workspace.profiles, workspace.publications);
  const profile = profiles.find(item => item.id === profileId);
  const draft = workspace.profiles.find(item => item.draft.id === profileId)?.draft;
  if (!profile || !draft) notFound();
  return <ShareLayout name={profile.name}>
    <ProfileSharePanel slug={profile.published ? profile.slug : undefined} name={profile.name} editorHref={cloudEditorHref(draft)} />
    <CloudTags key={profile.id} initial={workspace.tags} profiles={profiles} profile={profile} />
  </ShareLayout>;
}
