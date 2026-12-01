import AuthPreview from "@/components/demo/AuthPreview";

export const metadata = { title: "Create an account · LinkTag" };
export default async function SignUp({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  return <AuthPreview mode="sign-up" status={(await searchParams).status} />;
}
