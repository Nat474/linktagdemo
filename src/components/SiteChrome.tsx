import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/ssr/ArrowLeft";
import ThemeToggle from "./ThemeToggle";
import BrandLogo from "./BrandLogo";

export function SiteHeader({ title, showThemeToggle = true, children }: { title: string; showThemeToggle?: boolean; children?: ReactNode }) {
  return (
    <header className="site-header template-preview-header linktag-action-bar" aria-label={`${title} template preview`}>
      <div className="template-preview-brand">
        <Link href="/templates" className="header-template-link">
          <ArrowLeftIcon size={16} aria-hidden="true" /> Back to templates
        </Link>
        <Link href="/dashboard" className="wordmark" aria-label="LinkTag, go to Home">
          <BrandLogo />
        </Link>
      </div>
      <div className="header-actions">
        {showThemeToggle && <ThemeToggle />}
        {children}
      </div>
    </header>
  );
}

export function SiteFooter({ gallery = false }: { gallery?: boolean }) {
  return (
    <footer className="site-footer">
      <p>Connected with <BrandLogo footer /></p>
      <span>{gallery ? "Different stories. A real connection." : "Demo profile · All details are fictional"}</span>
    </footer>
  );
}
