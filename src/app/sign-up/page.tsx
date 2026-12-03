import AuthPreview from "@/components/demo/AuthPreview";
import { draftReturn } from "@/lib/draftReturn";

export const metadata = { title: "Create an account · LinkTag" };
export default async function SignUp({ searchParams }: { searchParams: Promise<{ status?: string; draft?: string; template?: string }> }) {
  const { status, draft, template } = await searchParams;
  return <AuthPreview mode="sign-up" status={status} continuation={draftReturn(draft, template)} />;
}
