import AuthPreview from "@/components/demo/AuthPreview";
import { draftReturn } from "@/lib/draftReturn";

export const metadata = { title: "Sign in · LinkTag" };
export default async function SignIn({ searchParams }: { searchParams: Promise<{ status?: string; draft?: string; template?: string }> }) {
  const { status, draft, template } = await searchParams;
  return <AuthPreview status={status} continuation={draftReturn(draft, template)} />;
}
