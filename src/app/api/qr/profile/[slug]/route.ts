import { isSeededPublicSlug } from "@/data/directory";
import { qrDownload } from "@/lib/qr";
import { noStore, publicPublication } from "@/lib/workspaceServer";

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!isSeededPublicSlug(slug) && !(await publicPublication(slug))) return new Response("Profile unavailable.", { status: 404, headers: noStore });
  const preview = new URL(request.url).searchParams.get("preview") === "1";
  return qrDownload(request, `/p/${slug}`, `linktag-${slug}`, preview);
}
