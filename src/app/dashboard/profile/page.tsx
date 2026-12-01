import Link from "next/link";
import { redirect } from "next/navigation";
import AppShell from "@/components/demo/AppShell";
import CloudProfiles from "@/components/demo/CloudProfiles";
import WorkspaceUnavailable from "@/components/demo/WorkspaceUnavailable";
import { getSession } from "@/lib/supabase/server";
import { ownerWorkspace } from "@/lib/workspaceServer";
import Profiles from "@/components/demo/Profiles";
import TemplateThumbnail from "@/components/TemplateThumbnail";
import { currentProfile } from "@/data/directory";
import { getTemplate } from "@/data/templates";

export const metadata = { title: "My profiles · LinkTag" };

export default async function MyProfiles({ searchParams }: { searchParams: Promise<{ template?: string; status?: string }> }) {
  const { template, status } = await searchParams;
  if (template !== undefined) {
    const selected = getTemplate(template);
    redirect(selected ? `/templates/${selected.slug}` : "/templates");
  }

  const session = await getSession();
  const workspace = session ? await ownerWorkspace(session).catch(() => null) : null;

  return (
    <AppShell>
      <div className="demo-page-heading">
        <div>
          <h1>My profiles</h1>
          <p>Make room for all the different things you’re into.</p>
        </div>
        <Link className="demo-button" href="/templates">Add profile</Link>
      </div>
      {session ? workspace
        ? <CloudProfiles publications={workspace.publications} initial={workspace.profiles} tags={workspace.tags} owner={session.id} signOutFailed={status === "sign-out-failed"} />
        : <WorkspaceUnavailable />
        : <Profiles campusPreview={<TemplateThumbnail template={currentProfile.template} />} />}
    </AppShell>
  );
}
