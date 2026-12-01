import Link from "next/link";
import AppShell from "@/components/demo/AppShell";
import CloudTags from "@/components/demo/CloudTags";
import TagSimulation from "@/components/demo/TagSimulation";
import WorkspaceUnavailable from "@/components/demo/WorkspaceUnavailable";
import { tagProfiles } from "@/lib/profileShare";
import { getSession } from "@/lib/supabase/server";
import { ownerWorkspace } from "@/lib/workspaceServer";

export const metadata = { title: "Keychains · LinkTag", description: "See which profile each tag opens." };

export default async function KeychainPage() {
  const session = await getSession();
  const workspace = session ? await ownerWorkspace(session).catch(() => null) : null;
  return <AppShell>
    <div className="demo-page-heading">
      <div><h1>Keychains</h1><p>See which profile each tag opens.</p></div>
      <Link className="demo-button secondary" href="/dashboard/profile">Go to My Profiles</Link>
    </div>
    <div className="cloud-workspace">
      {session ? workspace
        ? <CloudTags initial={workspace.tags} profiles={tagProfiles(workspace.profiles, workspace.publications)} />
        : <WorkspaceUnavailable />
        : <TagSimulation />}
    </div>
  </AppShell>;
}
