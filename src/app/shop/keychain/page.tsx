import Link from "next/link";
import AppShell from "@/components/demo/AppShell";
import AccessoryOrder from "@/components/demo/AccessoryOrder";
import { getSession } from "@/lib/supabase/server";

export const metadata = { title: "Design a keychain · LinkTag" };

export default async function AccessoryOrderPage({ searchParams }: { searchParams: Promise<{ finish?: string; design?: string }> }) {
  const [{ finish, design }, session] = await Promise.all([searchParams, getSession()]);
  const title = design === "new" ? "New keychain design" : design ? "Edit keychain design" : "Customize your keychain";
  return (
    <AppShell>
      <div className="demo-page-heading"><div><h1>{title}</h1><p>{design ? "Save artwork to use on your keychains." : "Pick a finish and preview your artwork before adding it to the cart."}</p></div><div className="workspace-actions">
        {design ? <Link className="demo-button secondary" href="/dashboard/keychain#saved-designs">Back to Keychains</Link> : <><Link className="demo-button secondary" href="/shop">Back to shop</Link><Link className="demo-button secondary" href="/shop/cart">Cart</Link></>}
      </div></div>
      <AccessoryOrder scope={session?.id ?? "guest"} finish={finish === "acrylic" ? "acrylic" : "laminated"} designId={design} />
    </AppShell>
  );
}
