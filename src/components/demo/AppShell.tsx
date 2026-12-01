import type { ReactNode } from "react";
import Link from "next/link";
import { PlusIcon } from "@phosphor-icons/react/dist/ssr/Plus";
import { currentProfilePath } from "@/data/directory";
import AppNav, { ProfileDropdown } from "./AppNav";
import { getSession } from "@/lib/supabase/server";
import BrandLogo from "../BrandLogo";

export default async function AppShell({ children }: { children: ReactNode }) {
  const accountEmail = (await getSession())?.email;
  return (
    <div className="demo-app">
      <a className="skip-link" href="#app-content">Skip to content</a>
      <aside className="demo-sidebar">
        <Link href="/dashboard" className="workspace-brand" aria-label="LinkTag Home"><BrandLogo /></Link>
        <Link className="sidebar-create" href="/templates"><PlusIcon size={19} aria-hidden="true" /> Create</Link>
        <AppNav />
        <div className="sidebar-art" aria-hidden="true"><span /></div>
        <div className="sidebar-bottom"><ProfileDropdown publicProfilePath={currentProfilePath} accountEmail={accountEmail} /></div>
      </aside>
      <div className="demo-workspace">
        <main id="app-content" className="demo-main" tabIndex={-1}>{children}</main>
        <footer className="demo-footer"><Link href="/dashboard" aria-label="LinkTag Home"><BrandLogo footer /></Link>{!accountEmail && <span>Fictional profiles and sample products</span>}</footer>
      </div>
      <AppNav mobile publicProfilePath={currentProfilePath} accountEmail={accountEmail} />
    </div>
  );
}
