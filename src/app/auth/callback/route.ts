import { NextResponse, type NextRequest } from "next/server";
import { authReturnPath, finishDraftReturn } from "@/lib/authNavigation";
import { sessionClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const client = await sessionClient();
  const params = request.nextUrl.searchParams;
  const code = params.get("code");
  const next = authReturnPath(params.get("next"));
  if (client && code) {
    const { error } = await client.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next === "/reset-password" ? next : await finishDraftReturn(), request.url));

  }
  return NextResponse.redirect(new URL("/sign-in?status=link-expired", request.url));
}
