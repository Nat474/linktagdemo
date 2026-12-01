"use client";

import { useEffect, useState } from "react";
import { uuidPattern } from "@/lib/workspaceContract";
import { useDraftMediaScope } from "./DraftMediaScope";

const databaseName = "linktagdemo-media";
const storeName = "images";
const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

async function imageRequest<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>) {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("The browser’s image storage is busy."));
  });
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = db.transaction(storeName, mode);
      const request = run(transaction.objectStore(storeName));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error);
      transaction.onerror = () => reject(transaction.error);
    });
  } finally {
    db.close();
  }
}

export async function validateDraftImage(file: Blob) {
  if (!allowedTypes.includes(file.type) || file.size === 0 || file.size > 5 * 1024 * 1024) {
    throw new Error("Choose a JPG, PNG, or WebP image up to 5 MB.");
  }
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
  } catch {
    throw new Error("This file could not be opened as an image.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function saveDraftImage(id: string, file: File) {
  await validateDraftImage(file);
  try {
    await imageRequest("readwrite", store => store.put(file, id));
  } catch {
    throw new Error("This browser could not save the image. Your previous image is still available.");
  }
}

export function removeDraftImage(id: string) {
  return imageRequest("readwrite", store => store.delete(id));
}

export function clearDraftImages() {
  return imageRequest("readwrite", store => store.clear());
}

export function readDraftImage(id: string) {
  return imageRequest<Blob | undefined>("readonly", store => store.get(id));
}

export function useDraftImage(id: string | undefined) {
  const scope = useDraftMediaScope();
  const isCloud = scope !== null;
  const [loaded, setLoaded] = useState<{ id: string; url: string }>();
  useEffect(() => {
    if (!id || isCloud) return;
    let active = true;
    let url: string | undefined;
    readDraftImage(id).then(file => {
      if (!active || !file) return;
      url = URL.createObjectURL(file);
      setLoaded({ id, url });
    }).catch(() => {});
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [id, isCloud]);
  if (scope) {
    if (!id || !uuidPattern.test(id)) return;
    return "slug" in scope ? `/p/${scope.slug}/media/${id}` : `/api/workspace/media?profile=${scope.profile}&asset=${id}`;
  }
  return id && loaded?.id === id ? loaded.url : undefined;
}
