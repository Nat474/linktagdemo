import { redirect } from "next/navigation";
import AuthPreview from "@/components/demo/AuthPreview";
import { getSession } from "@/lib/supabase/server";

export const metadata = { title: "Update your password · LinkTag" };
export default async function ResetPassword({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  if (!(await getSession())) redirect("/forgot-password?status=link-expired");
  return <AuthPreview mode="reset" status={(await searchParams).status} />;
}
