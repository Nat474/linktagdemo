import { getSession } from "@/lib/supabase/server";
import { mediaBucket, uuidPattern } from "@/lib/workspaceContract";
import { noStore } from "@/lib/workspaceServer";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const profile = params.get("profile") ?? "";
  const asset = params.get("asset") ?? "";
  const session = await getSession();
  if (!session || !uuidPattern.test(profile) || !uuidPattern.test(asset)) return new Response(null, { status: 404, headers: noStore });
  const { data } = await session.supabase.from("profile_media").select("object_path").eq("profile_id", profile).eq("id", asset).eq("owner_id", session.id).maybeSingle();
  if (!data) return new Response(null, { status: 404, headers: noStore });
  const signed = await session.supabase.storage.from(mediaBucket).createSignedUrl(data.object_path, 60);
  return signed.data
    ? new Response(null, { status: 307, headers: { ...noStore, Location: signed.data.signedUrl } })
    : new Response(null, { status: 404, headers: noStore });
}
