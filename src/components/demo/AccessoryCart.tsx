"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { materials, peso } from "@/data/workspace";
import { createLocalId } from "@/data/drafts";
import KeychainArtwork from "./KeychainArtwork";
import { useAccessories, type CartItem } from "./accessoryState";
import styles from "./accessories.module.css";

function subtotal(items: CartItem[]) {
  return peso(items.reduce((total, item) => total + item.unitPrice * item.quantity, 0));
}

export default function AccessoryCart({ scope, orderId }: { scope: string; orderId?: string }) {
  const router = useRouter();
  const { data, ready, error, update } = useAccessories(scope);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const pending = useRef(false);
  const order = data.orders.find(item => item.id === orderId);

  async function change(mutation: Parameters<typeof update>[0]) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setMessage("");
    try {
      return await update(mutation);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Couldn’t update your cart.");
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  function adjustQuantity(id: string, delta: number) {
    void change(state => ({
      ...state,
      cart: state.cart.map(item => item.id === id ? { ...item, quantity: Math.max(1, Math.min(99, item.quantity + delta)) } : item),
    }));
  }

  function removeItem(id: string) {
    void change(state => ({ ...state, cart: state.cart.filter(item => item.id !== id) }));
  }

  async function placeOrder() {
    const id = createLocalId();
    const result = await change(state => state.cart.length ? { ...state, cart: [], orders: [{ id, items: state.cart }, ...state.orders] } : state);
    if (result?.orders[0]) router.replace(`/shop/cart?order=${encodeURIComponent(result.orders[0].id)}`);
  }

  if (!ready) return <p role="status">Loading cart…</p>;
  if (error) return <p role="alert">{error}</p>;

  return <div className={styles.cartLayout}>
    {message && <p role="alert">{message}</p>}
    {order ? <section className={`demo-panel workspace-panel ${styles.confirmation}`} aria-labelledby="order-confirmation">
      <h2 id="order-confirmation" role="status">Demo order saved</h2>
      <p>Your order was saved in this browser.</p>
      <ul className={styles.items} aria-label="Demo order items">{order.items.map(item => <li key={item.id} className={styles.receiptItem}>
        <KeychainArtwork art={item.art} finish={item.finish} small />
        <div><strong>{item.name}</strong><p>{materials.find(finish => finish.id === item.finish)?.name} · {peso(item.unitPrice)} each · Quantity {item.quantity}</p></div>
      </li>)}</ul>
      <div className="workspace-row"><span>Subtotal</span><strong>{subtotal(order.items)}</strong></div>
      <Link className="text-link" href="/shop">Continue shopping</Link>
    </section> : data.cart.length ? <>
      <ul className={styles.items} aria-label="Cart items">
        {data.cart.map(item => <li key={item.id} className={styles.cartItem}>
          <KeychainArtwork art={item.art} finish={item.finish} small />
          <div>
            <h2>{item.name}</h2>
            <p>{materials.find(finish => finish.id === item.finish)?.name} · {peso(item.unitPrice)} each</p>
            <div className={styles.lineControls}>
              <div className={styles.quantity} role="group" aria-label={`Quantity for ${item.name}`}>
                <button className="demo-button secondary" disabled={busy || item.quantity === 1} type="button" aria-label={`Decrease quantity for ${item.name}`} onClick={() => adjustQuantity(item.id, -1)}>−</button>
                <span>{item.quantity}</span>
                <button className="demo-button secondary" disabled={busy || item.quantity === 99} type="button" aria-label={`Increase quantity for ${item.name}`} onClick={() => adjustQuantity(item.id, 1)}>+</button>
              </div>
              <button className="demo-button secondary" type="button" disabled={busy} aria-label={`Remove ${item.name}`} onClick={() => removeItem(item.id)}>Remove</button>
            </div>
          </div>
        </li>)}
      </ul>
      <section className="demo-panel workspace-panel" aria-labelledby="cart-summary">
        <h2 id="cart-summary">Order summary</h2>
        <div className="workspace-row" aria-live="polite"><span>Subtotal</span><strong>{subtotal(data.cart)}</strong></div>
        <p>Demo checkout. No payment, shipping details, or active tag is created.</p>
        <button className="demo-button" type="button" disabled={busy} onClick={() => void placeOrder()}>Place demo order</button>
      </section>
    </> : <div className={styles.confirmation}>
      <p>{orderId ? "This demo order is unavailable in this browser." : "Your cart is empty."} <Link className="text-link" href="/shop">Browse keychains</Link></p>
      {data.orders[0] && <Link className="text-link" href={`/shop/cart?order=${encodeURIComponent(data.orders[0].id)}`}>View last demo order</Link>}
    </div>}
  </div>;
}
