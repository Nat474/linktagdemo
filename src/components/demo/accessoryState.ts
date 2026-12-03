"use client";

import { useCallback, useEffect, useState } from "react";
import type { artworkPresets, materials } from "@/data/workspace";

export type Finish = typeof materials[number]["id"];
export type Artwork = { preset: typeof artworkPresets[number]["id"] } | { image: Blob };
export type KeychainDesign = { id: string; name: string; art: Artwork };
export type CartItem = { id: string; finish: Finish; name: string; art: Artwork; quantity: number; unitPrice: number };
export type DemoOrder = { id: string; items: CartItem[] };
type AccessoryState = { designs: KeychainDesign[]; pairings: Record<string, string>; cart: CartItem[]; orders: DemoOrder[] };

const empty: AccessoryState = { designs: [], pairings: {}, cart: [], orders: [] };
const changed = "linktag-accessories-updated";
const storageError = "Couldn’t save in this browser. Your previous selections are still available.";

async function access(scope: string, change?: (state: AccessoryState) => AccessoryState) {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("linktag-accessories", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("workspaces");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("Storage is busy."));
  });

  try {
    return await new Promise<AccessoryState>((resolve, reject) => {
      const transaction = db.transaction("workspaces", change ? "readwrite" : "readonly");
      const store = transaction.objectStore("workspaces");
      const request = store.get(scope);
      let next = empty;
      request.onsuccess = () => {
        try {
          const current = (request.result as AccessoryState | undefined) ?? empty;
          next = change ? change(current) : current;
          if (change && next !== current) store.put(next, scope);
        } catch (error) {
          reject(error);
          transaction.abort();
        }
      };
      transaction.oncomplete = () => resolve(next);
      transaction.onabort = () => reject(transaction.error);
      transaction.onerror = () => reject(transaction.error);
    });
  } finally {
    db.close();
  }
}

export function useAccessories(scope: string) {
  const [snapshot, setSnapshot] = useState<{ scope: string; data: AccessoryState; error?: string }>();

  useEffect(() => {
    let active = true;
    let latest = 0;
    function refresh() {
      const request = ++latest;
      void access(scope).then(data => {
        if (active && request === latest) setSnapshot({ scope, data });
      }).catch(() => {
        if (active && request === latest) setSnapshot(previous => ({ scope, data: previous?.scope === scope ? previous.data : empty, error: "Saved designs and cart are unavailable in this browser." }));
      });
    }
    refresh();
    window.addEventListener(changed, refresh);
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      window.removeEventListener(changed, refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [scope]);

  const update = useCallback(async (change: (state: AccessoryState) => AccessoryState) => {
    try {
      const data = await access(scope, change);
      setSnapshot({ scope, data });
      window.dispatchEvent(new Event(changed));
      return data;
    } catch {
      throw new Error(storageError);
    }
  }, [scope]);

  const current = snapshot?.scope === scope ? snapshot : undefined;
  return { data: current?.data ?? empty, ready: Boolean(current), error: current?.error, update };
}
