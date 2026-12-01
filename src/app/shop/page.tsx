import Link from "next/link";
import AppShell from "@/components/demo/AppShell";
import { cosmetics, peso } from "@/data/workspace";

export const metadata = { title: "Shop · LinkTag" };

export default function ShopPage() {
  return (
    <AppShell>
      <div className="demo-page-heading"><div><h1>Shop</h1><p>Find a detail that feels like you, on your profile or on your keys.</p></div><Link href="/dashboard/plans" className="demo-button secondary">Compare plans ↗</Link></div>
      <section className="shop-feature"><div><h2>Make it a keychain.</h2><p>Choose a material and give your tag its own artwork.</p><Link href="/shop/keychain" className="demo-button">Design a keychain ↗</Link></div><div className="shop-feature-art" aria-hidden="true"><span>✦</span><span>✿</span></div></section>
      <div className="demo-section-heading shop-heading"><h2>Profile cosmetics</h2><span className="demo-chip">Sample prices</span></div>
      <div className="workspace-grid three">
        {cosmetics.map(item => (
          <article className="demo-panel workspace-panel" key={item.id}>
            <div className={`cosmetic-art art-${item.id}`} aria-hidden="true">{item.mark}</div>
            <div className="workspace-row"><h3>{item.name}</h3><strong>{peso(item.price)}</strong></div>
            <p>{item.type}</p>
            <details className="shop-details"><summary>Item details</summary><p>{item.detail}</p></details>
          </article>
        ))}
      </div>
    </AppShell>
  );
}
