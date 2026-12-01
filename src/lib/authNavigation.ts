import "server-only";

import { headers } from "next/headers";
import demo from "@/data/demo.json";

const returnRoutes = ["/dashboard/profile", "/reset-password"] as const;
export function authReturnPath(value: string | null): string {
  return returnRoutes.find(path => path === value) ?? "/dashboard/profile";
}

export async function authOrigin() {
  if (process.env.LINKTAG_AUTH_ORIGIN) return new URL(process.env.LINKTAG_AUTH_ORIGIN).origin;
  const request = await headers();
  const candidate = request.get("origin") ?? "";
  if (/^http:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?$/.test(candidate)) return candidate;
  return demo.canonicalOrigin;
}
