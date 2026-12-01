import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { supabasePublishableKey, supabaseUrl } from "./config";

export async function sessionClient() {
  if (!supabaseUrl || !supabasePublishableKey) return null;
  const jar = await cookies();
  return createServerClient(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll(values) {
        try {
          for (const { name, value, options } of values) jar.set(name, value, options);
        } catch {
          // Proxy refreshes cookies for requests rendered by Server Components.
        }
      },
    },
    global: { fetch: freshFetch },
  });
}

function freshFetch(input: RequestInfo | URL, init?: RequestInit) {
  return fetch(input, { ...init, cache: "no-store" });
}

export const getSession = cache(async () => {
  const supabase = await sessionClient();
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getClaims();
  if (error || typeof data?.claims.sub !== "string") return null;
  return {
    id: data.claims.sub,
    email: typeof data.claims.email === "string" ? data.claims.email : "",
    supabase,
  };
});

export function backendAdmin() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!supabaseUrl || !key) return null;
  return createClient(supabaseUrl, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: freshFetch },
  });
}
