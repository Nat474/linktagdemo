"use client";

import { createBrowserClient } from "@supabase/ssr";
import { supabasePublishableKey, supabaseUrl } from "./config";

export function browserSupabase() {
  if (!supabaseUrl || !supabasePublishableKey) throw new Error("Cloud storage is unavailable.");
  return createBrowserClient(supabaseUrl, supabasePublishableKey);
}
