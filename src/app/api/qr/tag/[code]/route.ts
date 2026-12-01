import { qrDownload } from "@/lib/qr";
import { getSession } from "@/lib/supabase/server";
import { tagCodePattern } from "@/lib/workspaceContract";
import { noStore } from "@/lib/workspaceServer";

export async function GET(request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const session = await getSession();
  if (!session) return new Response("Sign in to download this tag.", { status: 401, headers: noStore });
  if (!tagCodePattern.test(code)) return new Response("Tag unavailable.", { status: 404, headers: noStore });
  const { data } = await session.supabase.from("tags").select("id").eq("owner_id", session.id).eq("code", code).maybeSingle();
  if (!data) return new Response("Tag unavailable.", { status: 404, headers: noStore });
  return qrDownload(request, `/t/${code}`, `linktag-tag-${code}`);
}
