import { noStore, resolveTag } from "@/lib/workspaceServer";

export async function GET(_request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  try {
    const slug = await resolveTag(code);
    if (slug) return new Response(null, { status: 307, headers: { ...noStore, Location: `/p/${slug}` } });
  } catch {
    return new Response("This tag is temporarily unavailable. Try again shortly.", { status: 503, headers: noStore });
  }
  return new Response("This LinkTag is unavailable.", { status: 404, headers: noStore });
}
