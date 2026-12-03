import "server-only";

import { cookies, headers } from "next/headers";
import demo from "@/data/demo.json";
import { draftReturn, draftReturnHref, type DraftReturn } from "./draftReturn";

const returnRoutes = ["/dashboard/profile", "/reset-password"] as const;
export function authReturnPath(value: string | null): string {
  return returnRoutes.find(path => path === value) ?? "/dashboard/profile";
}

const draftCookie = "linktag-draft-after-confirmation";

export async function rememberDraftReturn(value?: DraftReturn) {
  const jar = await cookies();
  if (!value) { jar.delete(draftCookie); return; }
  const origin = await authOrigin();
  jar.set(draftCookie, new URLSearchParams(value).toString(), {
    httpOnly: true, secure: origin.startsWith("https:"), sameSite: "lax", path: "/", maxAge: 86400,
  });
}

export async function finishDraftReturn(explicit?: DraftReturn) {
  const jar = await cookies();
  const saved = new URLSearchParams(jar.get(draftCookie)?.value);
  jar.delete(draftCookie);
  return draftReturnHref(explicit ?? draftReturn(saved.get("draft"), saved.get("template")));
}

export async function authOrigin() {
  if (process.env.LINKTAG_AUTH_ORIGIN) return new URL(process.env.LINKTAG_AUTH_ORIGIN).origin;
  const request = await headers();
  const candidate = request.get("origin") ?? "";
  if (/^http:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?$/.test(candidate)) return candidate;
  return demo.canonicalOrigin;
}
