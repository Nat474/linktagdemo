import { notFound } from "next/navigation";
import DemoTemplatePage from "@/components/DemoTemplatePage";
import ProfilePage from "@/components/ProfilePage";
import DemoProfileCanvas, { DemoCanvasLink } from "@/components/demo/DemoProfileCanvas";
import GamingIdentity from "@/components/demo/GamingIdentity";
import { SignatureDesignContent } from "@/components/designs/SignatureDesign";
import { seededDemoEdits } from "@/data/demoEdits";
import { isSignatureDesign } from "@/data/designs";
import { directory, getPublicProfile } from "@/data/directory";
import { profile } from "@/data/profile";
import { ownedProfiles } from "@/data/workspace";
import DoomProfilePage from "@/app/p/jamie-doom/DoomProfilePage";
import GlossClubProfilePage from "@/app/p/jamie-gloss-club/GlossClubProfilePage";
import PikachuShelfProfilePage from "@/app/p/jamie-pikachu-shelf/PikachuShelfProfilePage";

const custom = {
  "jamie-after-dark": GamingIdentity,
  "jamie-doom": DoomProfilePage,
  "jamie-gloss-club": GlossClubProfilePage,
  "jamie-pikachu-shelf": PikachuShelfProfilePage,
};

export const metadata = { title: "Demo profile preview · LinkTag", robots: { index: false, follow: false } };
export const dynamicParams = false;

export function generateStaticParams() {
  return [...new Set([...directory, ...ownedProfiles].map(profile => profile.slug))].map(slug => ({ slug }));
}

function SampleProfile({ slug }: { slug: string }) {
  if (Object.hasOwn(custom, slug)) {
    const Page = custom[slug as keyof typeof custom];
    return <Page demo />;
  }

  const template = getPublicProfile(slug)?.template;
  if (!template) notFound();
  const { renderer } = template;
  if (isSignatureDesign(renderer)) return <div className="signature-page" data-design={renderer}><SignatureDesignContent design={renderer} demo /></div>;
  if (renderer === "portfolio") return <ProfilePage profile={profile} mode="public" demo />;
  return <DemoTemplatePage kind={renderer} mode="public" demo />;
}

export default async function DemoCanvasPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const sample = seededDemoEdits(slug);
  if (!sample) notFound();

  return <DemoProfileCanvas initial={sample.edits}>
    <SampleProfile slug={slug} />
    {!sample.edits.linkUrl && <DemoCanvasLink className="demo-preview-link" />}
  </DemoProfileCanvas>;
}
