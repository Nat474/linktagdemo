import Link from "next/link";
import Image from "next/image";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import AppShell from "@/components/demo/AppShell";
import { cosmetics, materials, peso } from "@/data/workspace";
import styles from "@/components/demo/accessories.module.css";

export const metadata = { title: "Shop · LinkTag" };

export default function ShopPage() {
  return (
    <AppShell>
      <header className={styles.shopHeader}>
        <div><h1>Keychain shop</h1><p>Pick a finish, add your artwork, and preview a keychain made for your LinkTag page.</p></div>
        <div className="workspace-actions"><Link href="/dashboard/keychain" className="demo-button secondary">My keychains</Link><Link href="/shop/cart" className="demo-button">View cart</Link></div>
      </header>
      <ul className={styles.catalog} aria-label="Keychains by finish">
        {materials.map(item => <li key={item.id}>
          <Link className={styles.product} href={`/shop/keychain?finish=${item.id}`}>
            <Image src={`/images/keychain-shop/${item.id}.webp`} alt={item.id === "laminated" ? "A matte pink tag with a burgundy star and silver split ring" : "A violet tag with a clear acrylic edge and green star"} width={1080} height={810} sizes="(max-width: 660px) 92vw, (max-width: 1320px) 42vw, 520px" />
            <div className={styles.productDetails}>
              <div><h2>{item.name}</h2><p>{item.detail}</p></div>
              <div className={styles.productPrice}><strong>{peso(item.price)}</strong><ArrowRightIcon size={18} aria-hidden="true" /></div>
            </div>
          </Link>
        </li>)}
      </ul>
      <p className={styles.shopNote}>AI product mockups · Demo checkout</p>
      <div className="demo-section-heading shop-heading"><h2>Profile cosmetics</h2><span className="demo-chip">Sample prices</span></div>
      <div className={`workspace-grid ${styles.cosmetics}`}>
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
