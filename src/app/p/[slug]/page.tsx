import DraftPage from "@/components/demo/DraftPage";
import DraftMediaScope from "@/components/demo/DraftMediaScope";
import QrDownloads from "@/components/demo/QrDownloads";
import ProfileHeader from "@/components/ProfileChrome";
import { draftPublicIdentity } from "@/data/drafts";
import { getTemplate } from "@/data/templates";
import { publicPublication } from "@/lib/workspaceServer";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProfilePage from "@/components/ProfilePage";
import DemoTemplatePage from "@/components/DemoTemplatePage";
import SignatureProfilePage from "@/components/designs/SignatureDesign";
import { isSignatureDesign } from "@/data/designs";
import { profile } from "@/data/profile";
import { getPublicProfile, publicProfileUrl } from "@/data/directory";

type PageProps = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const entry = getPublicProfile(slug);
  const live = entry ? null : await publicPublication(slug);
  const identity = entry?.template.identity ?? (live ? draftPublicIdentity(live.draft) : undefined);
  if (!identity) return { title: "Profile unavailable · LinkTag", robots: { index: false, follow: false } };
  return {
    title: `${identity.name} · LinkTag`, description: identity.bio,
    alternates: { canonical: publicProfileUrl(`/p/${slug}`) },
    robots: live && !live.listed ? { index: false, follow: true } : undefined,
  };
}

export default async function PublicProfile({ params }: PageProps) {
  const { slug } = await params;
  const entry = getPublicProfile(slug);
  const publicPath = `/p/${slug}`;
  if (!entry) {
    const live = await publicPublication(slug);
    if (!live) notFound();
    const template = getTemplate(live.draft.templateSlug);
    if (!template) notFound();
    return <>
      <ProfileHeader mode="public" title={template.title} identity={draftPublicIdentity(live.draft)} publicPath={publicPath} />
      <main className="cloud-public-page">
        <DraftMediaScope scope={{ slug }}><DraftPage draft={live.draft} renderer={template.renderer} /></DraftMediaScope>
        <div className="cloud-public-qr"><QrDownloads type="profile" value={slug} /></div>
      </main>
    </>;
  }
  const { template } = entry;
  if (isSignatureDesign(template.renderer)) return <SignatureProfilePage template={template} design={template.renderer} mode="public" publicPath={publicPath} />;
  if (template.renderer === "portfolio") return <ProfilePage profile={profile} mode="public" publicPath={publicPath} />;
  return <DemoTemplatePage kind={template.renderer} mode="public" publicPath={publicPath} />;
}
