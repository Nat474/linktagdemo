import { getTemplate } from "@/data/templates";

export type DraftReturn = { draft: string; template: string };

export function draftReturn(draft: unknown, template: unknown): DraftReturn | undefined {
  if (typeof draft === "string" && /^[A-Za-z0-9_-]{1,120}$/.test(draft) && typeof template === "string" && getTemplate(template)) {
    return { draft, template };
  }
}

export function draftAuthHref(path: "/sign-in" | "/sign-up", continuation?: DraftReturn, status?: string) {
  const query = new URLSearchParams(continuation);
  if (status) query.set("status", status);
  return query.size ? `${path}?${query}` : path;
}

export function draftReturnHref(continuation?: DraftReturn) {
  return continuation ? `/dashboard/editor?${new URLSearchParams(continuation)}` : "/dashboard/profile";
}
