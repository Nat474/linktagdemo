import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/supabase/server";
import { ownerProfile, publicationFields } from "@/lib/workspaceServer";
import { uuidPattern } from "@/lib/workspaceContract";
import CloudDraftEditor from "@/components/demo/CloudDraftEditor";
import WorkspaceUnavailable from "@/components/demo/WorkspaceUnavailable";
import AppShell from "@/components/demo/AppShell";
import DemoProfileEditor from "@/components/demo/DemoProfileEditor";
import { seededDemoEdits } from "@/data/demoEdits";
import EditorPreview from "@/components/demo/EditorPreview";
import GamingIdentity from "@/components/demo/GamingIdentity";
import TemplateThumbnail from "@/components/TemplateThumbnail";
import { SignatureDesignContent } from "@/components/designs/SignatureDesign";
import { isSignatureDesign } from "@/data/designs";
import { getTemplate } from "@/data/templates";
import { ownedProfiles } from "@/data/workspace";

export const metadata = { title: "Profile editor · LinkTag" };

type Props = { searchParams: Promise<{ template?: string; profile?: string; draft?: string; view?: string; source?: string }> };

export default async function EditorPage({ searchParams }: Props) {
  const query = await searchParams;
  if (query.source === "demo") {
    const slug = query.profile;
    const sample = slug && seededDemoEdits(slug);
    if (!slug || !sample) notFound();
    return <AppShell><DemoProfileEditor key={slug} slug={slug} title={sample.title} initial={sample.edits} /></AppShell>;
  }
  if (query.source === "cloud") {
    const session = await getSession();
    if (!session) redirect("/sign-in");
    if (!query.draft || !uuidPattern.test(query.draft)) notFound();
    const id = query.draft;
    const loaded = await Promise.all([
      ownerProfile(session, id),
      session.supabase.from("published_profiles").select(publicationFields).eq("owner_id", session.id).eq("profile_id", id).maybeSingle(),
    ]).catch(() => null);
    if (!loaded || loaded[1].error) return <AppShell><WorkspaceUnavailable /></AppShell>;
    const [profile, publication] = loaded;
    if (!profile || profile.importPending) notFound();
    const selected = getTemplate(profile.draft.templateSlug);
    if (!selected) notFound();
    return <AppShell><CloudDraftEditor key={id} initial={{ ...profile, publication: publication.data }} template={selected} owner={session.id} initialPreview={query.view === "preview"} /></AppShell>;
  }
  const template = getTemplate(query.template ?? "campus-notes");
  if (!template) notFound();
  const identity = ownedProfiles.find(profile => profile.slug === query.profile && profile.templateSlug === template.slug);
  const gaming = identity?.slug === "jamie-after-dark";
  const owner = query.draft ? (await getSession())?.id : undefined;

  return (
    <AppShell>
      <EditorPreview draftId={query.draft} owner={owner} showLocalPreview={query.view === "preview"} templateSlug={template.slug} title={identity?.name ?? template.title} templateName={template.title}>
        {gaming ? <GamingIdentity asPreview /> : isSignatureDesign(template.renderer) ? <SignatureDesignContent design={template.renderer} /> : <TemplateThumbnail template={template} />}
      </EditorPreview>
    </AppShell>
  );
}
