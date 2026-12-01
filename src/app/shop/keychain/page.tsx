import Link from "next/link";
import AppShell from "@/components/demo/AppShell";
import AccessoryOrder from "@/components/demo/AccessoryOrder";

export const metadata = { title: "Design a keychain · LinkTag" };

export default function AccessoryOrderPage() {
  return (
    <AppShell>
      <div className="demo-page-heading"><div><h1>Design a keychain</h1><p>Pick a finish, add artwork, and choose which profile you’d connect.</p></div><Link className="demo-button secondary" href="/shop">Back to shop</Link></div>
      <AccessoryOrder />
    </AppShell>
  );
}
