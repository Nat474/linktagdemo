import AuthPreview from "@/components/demo/AuthPreview";

export const metadata = { title: "Recover your account · LinkTag" };
export default async function ForgotPassword({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  return <AuthPreview mode="forgot" status={(await searchParams).status} />;
}
