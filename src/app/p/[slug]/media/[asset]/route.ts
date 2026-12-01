import { draftAssetIds } from "@/data/draftAssets";
import { backendAdmin } from "@/lib/supabase/server";
import { mediaBucket, uuidPattern } from "@/lib/workspaceContract";
import { noStore, publicPublication } from "@/lib/workspaceServer";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string; asset: string }> }) {
  const { slug, asset } = await params;
  const unavailable = () => new Response(null, { status: 404, headers: noStore });
  if (!uuidPattern.test(asset)) return unavailable();
  const [publication, admin] = await Promise.all([publicPublication(slug), Promise.resolve(backendAdmin())]);
  if (!admin || !publication || !draftAssetIds(publication.draft).includes(asset)) return unavailable();
  const { data } = await admin.from("profile_media").select("object_path").eq("profile_id", publication.profileId)
    .eq("id", asset).eq("owner_id", publication.owner).maybeSingle();
  if (!data) return unavailable();
  const signed = await admin.storage.from(mediaBucket).createSignedUrl(data.object_path, 60);
  return signed.data ? new Response(null, { status: 307, headers: { ...noStore, Location: signed.data.signedUrl, "Referrer-Policy": "no-referrer" } }) : unavailable();
}
