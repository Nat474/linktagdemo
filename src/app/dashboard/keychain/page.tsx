import Link from "next/link";
import AppShell from "@/components/demo/AppShell";
import KeychainManager from "@/components/demo/KeychainManager";
import { tagProfiles } from "@/lib/profileShare";
import { getSession } from "@/lib/supabase/server";
import { ownerWorkspace } from "@/lib/workspaceServer";

export const metadata = { title: "Keychains · LinkTag", description: "Manage your keychain designs and which profiles your tags open." };

export default async function KeychainPage() {
  const session = await getSession();
  const workspace = session ? await ownerWorkspace(session).catch(() => null) : null;
  return <AppShell>
    <div className="demo-page-heading">
      <div><h1>Keychains</h1><p>Pair your artwork with a tag and choose the page it opens.</p></div>
      <Link className="demo-button secondary" href="/shop">Shop keychains</Link>
    </div>
    <KeychainManager scope={session?.id ?? "guest"} unavailable={Boolean(session && !workspace)} cloud={workspace ? {
      tags: workspace.tags, profiles: tagProfiles(workspace.profiles, workspace.publications),
    } : undefined} />
  </AppShell>;
}
