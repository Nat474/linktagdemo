import AuthPreview from "@/components/demo/AuthPreview";

export const metadata = { title: "Sign in · LinkTag" };
export default async function SignIn({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  return <AuthPreview status={(await searchParams).status} />;
}
