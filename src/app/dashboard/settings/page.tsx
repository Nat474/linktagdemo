import AppShell from "@/components/demo/AppShell";
import { getSession } from "@/lib/supabase/server";
import Settings from "@/components/demo/Settings";

export const metadata = { title: "Settings · LinkTag" };

export default async function SettingsPage() {
  const accountEmail = (await getSession())?.email;
  return <AppShell><div className="demo-page-heading"><div><h1>Settings</h1><p>{accountEmail ? "Manage your account and appearance." : "Manage the appearance and local data of your demo workspace."}</p></div></div><Settings accountEmail={accountEmail} /></AppShell>;
}
