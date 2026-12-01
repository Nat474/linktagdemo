import Link from "next/link";
import BrandLogo from "./BrandLogo";
import ProfileBackButton from "./ProfileBackButton";
import ProfileActions from "./ProfileActions";
import ThemeToggle from "./ThemeToggle";
import UseTemplateButton from "./demo/UseTemplateButton";
import { SiteHeader } from "./SiteChrome";
import type { DemoIdentity } from "@/data/templates";

export type ProfilePresentation = "template" | "public";

export default function ProfileHeader({ mode, title, identity, publicPath, fixedPalette = false, templateSlug }: {
  mode: ProfilePresentation;
  title: string;
  identity: DemoIdentity;
  publicPath?: string;
  fixedPalette?: boolean;
  templateSlug?: string;
}) {
  if (mode === "template") {
    return (
      <SiteHeader title={title} showThemeToggle={!fixedPalette}>
        {templateSlug && <UseTemplateButton templateSlug={templateSlug} />}
      </SiteHeader>
    );
  }
  if (!publicPath) throw new Error("Public profiles require a public path");
  return (
    <header className="site-header public-header linktag-action-bar">
      <div className="public-header-brand">
        <ProfileBackButton />
        <Link href="/" className="wordmark" aria-label="LinkTag, open demo"><BrandLogo /></Link>
      </div>
      <div className="header-actions"><ProfileActions path={publicPath} name={identity.name} role={identity.role} />{!fixedPalette && <ThemeToggle />}</div>
    </header>
  );
}
