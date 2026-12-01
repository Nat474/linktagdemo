"use server";

import { redirect } from "next/navigation";
import { authOrigin } from "@/lib/authNavigation";
import { getSession, sessionClient } from "@/lib/supabase/server";

function formValue(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value : "";
}

export async function signIn(form: FormData) {
  const client = await sessionClient();
  if (!client) redirect("/sign-in?status=unavailable");
  const email = formValue(form, "email").trim();
  const password = formValue(form, "password");
  if (!email || !password) redirect("/sign-in?status=invalid");
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) redirect("/sign-in?status=invalid");
  redirect("/dashboard/profile");
}

export async function signUp(form: FormData) {
  const client = await sessionClient();
  if (!client) redirect("/sign-up?status=unavailable");
  const email = formValue(form, "email").trim();
  const password = formValue(form, "password");
  const name = formValue(form, "name").trim().slice(0, 60);
  if (!name || !email || password.length < 8) redirect("/sign-up?status=invalid-form");
  const { error, data } = await client.auth.signUp({
    email, password,
    options: { data: { display_name: name }, emailRedirectTo: new URL("/auth/callback", await authOrigin()).href },
  });
  if (error) redirect("/sign-up?status=failed");
  redirect(data.session ? "/dashboard/profile" : "/sign-up?status=verification-sent");
}

export async function requestPasswordReset(form: FormData) {
  const client = await sessionClient();
  if (!client) redirect("/forgot-password?status=unavailable");
  const email = formValue(form, "email").trim();
  if (!email) redirect("/forgot-password?status=invalid-form");
  const callback = new URL("/auth/callback", await authOrigin());
  callback.searchParams.set("next", "/reset-password");
  await client.auth.resetPasswordForEmail(email, { redirectTo: callback.href });
  redirect("/forgot-password?status=recovery-sent");
}

export async function resetPassword(form: FormData) {
  const session = await getSession();
  if (!session) redirect("/forgot-password?status=link-expired");
  const password = formValue(form, "password");
  if (password.length < 8 || password !== formValue(form, "confirmation")) redirect("/reset-password?status=invalid-form");
  const { error } = await session.supabase.auth.updateUser({ password });
  if (error) redirect("/reset-password?status=failed");
  await session.supabase.auth.signOut();
  redirect("/sign-in?status=password-updated");
}

export async function confirmEmailLink(form: FormData) {
  const tokenHash = formValue(form, "token_hash");
  const type = formValue(form, "type");
  const expired = type === "recovery" ? "/forgot-password?status=link-expired" : "/sign-in?status=link-expired";
  if (!/^[a-z0-9_-]{20,160}$/i.test(tokenHash) || (type !== "email" && type !== "recovery")) redirect(expired);
  const client = await sessionClient();
  if (!client) redirect(expired);
  const { error } = await client.auth.verifyOtp({ token_hash: tokenHash, type });
  if (error) redirect(expired);
  redirect(type === "recovery" ? "/reset-password" : "/dashboard/profile");
}

export async function signOut() {
  const client = await sessionClient();
  const { error } = client ? await client.auth.signOut({ scope: "local" }) : { error: null };
  if (error) redirect("/dashboard/profile?status=sign-out-failed");
  redirect("/sign-in");
}
