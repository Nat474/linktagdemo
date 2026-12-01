"use client";

import { createContext, useContext, type ReactNode } from "react";

export type MediaScope = { owner: string; profile: string } | { slug: string };
const DraftMediaContext = createContext<MediaScope | null>(null);

export function useDraftMediaScope() {
  return useContext(DraftMediaContext);
}

export default function DraftMediaScope({ scope, children }: { scope: MediaScope; children: ReactNode }) {
  return <DraftMediaContext.Provider value={scope}>{children}</DraftMediaContext.Provider>;
}
