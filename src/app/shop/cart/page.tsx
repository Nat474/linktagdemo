import Link from "next/link";
import AccessoryCart from "@/components/demo/AccessoryCart";
import AppShell from "@/components/demo/AppShell";
import { getSession } from "@/lib/supabase/server";

export const metadata = { title: "Cart · LinkTag" };

export default async function CartPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const [{ order }, session] = await Promise.all([searchParams, getSession()]);
  return <AppShell>
    <div className="demo-page-heading"><h1>Cart</h1><Link className="demo-button secondary" href="/shop">Back to shop</Link></div>
    <AccessoryCart scope={session?.id ?? "guest"} orderId={order} />
  </AppShell>;
}
