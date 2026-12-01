import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProfilePage from "@/components/ProfilePage";
import ProfileHeader from "@/components/ProfileChrome";
import DraftPage from "@/components/demo/DraftPage";
import { communitySample } from "@/data/communitySamples";
import DemoTemplatePage from "@/components/DemoTemplatePage";
import SignatureTemplatePage from "@/components/designs/SignatureDesign";
import { isSignatureDesign } from "@/data/designs";
import { profile } from "@/data/profile";
import { templates, getTemplate } from "@/data/templates";

type PageProps = { params: Promise<{ template: string }> };

export function generateStaticParams() {
  return templates.map(({ slug }) => ({ template: slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { template } = await params;
  const selected = getTemplate(template);
  if (!selected) notFound();
  return { title: `${selected.title} template · Linktag`, description: selected.description };
}

export default async function TemplatePage({ params }: PageProps) {
  const { template } = await params;
  const selected = getTemplate(template);
  if (!selected) notFound();
  if (selected.origin === "community-sample") {
    return (
      <div className="linktag-page community-template-page">
        <ProfileHeader mode="template" title={selected.title} identity={selected.identity} templateSlug={selected.slug} />
        <main>
          <p className="community-template-credit">Community sample · Fictional design by {selected.creator}</p>
          <DraftPage draft={communitySample(selected)} renderer={selected.renderer} />
        </main>
      </div>
    );
  }
  if (isSignatureDesign(selected.renderer)) return <SignatureTemplatePage template={selected} design={selected.renderer} />;
  if (selected.renderer === "portfolio") return <ProfilePage profile={profile} />;
  if (selected.renderer === "student" || selected.renderer === "business") return <DemoTemplatePage kind={selected.renderer} />;
  notFound();
}
