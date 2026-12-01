import Link from "next/link";
import { redirect } from "next/navigation";
import { confirmEmailLink } from "../actions";

export const metadata = { title: "Verify your email · LinkTag", robots: { index: false, follow: false } };

export default async function VerifyEmail({ searchParams }: { searchParams: Promise<{ token_hash?: string; type?: string }> }) {
  const { token_hash: tokenHash, type } = await searchParams;
  const recovery = type === "recovery";
  if (!tokenHash || !/^[a-z0-9_-]{20,160}$/i.test(tokenHash) || (type !== "email" && !recovery)) {
    redirect(recovery ? "/forgot-password?status=link-expired" : "/sign-in?status=link-expired");
  }
  return <main className="auth-form">
    <h1>{recovery ? "Reset your password" : "Verify your email"}</h1>
    <p>{recovery ? "Continue to choose a new password for your LinkTag account." : "Confirm your email address to open your account."}</p>
    <form action={confirmEmailLink}>
      <input type="hidden" name="token_hash" value={tokenHash} />
      <input type="hidden" name="type" value={type} />
      <button className="demo-button">{recovery ? "Continue" : "Confirm email"}</button>
    </form>
    <Link href="/sign-in" className="text-link">Back to sign in</Link>
  </main>;
}
