import Link from "next/link";
import BrandLogo from "../BrandLogo";
import { requestPasswordReset, resetPassword, signIn, signUp } from "@/app/auth/actions";
import { backendConfigured } from "@/lib/supabase/config";
import { draftAuthHref, draftReturnHref, type DraftReturn } from "@/lib/draftReturn";

const forms = {
  "sign-in": { title: "Sign in to LinkTag", button: "Sign in", action: signIn },
  "sign-up": { title: "Create your account", button: "Create account", action: signUp },
  "forgot": { title: "Recover your account", button: "Send reset link", action: requestPasswordReset },
  "reset": { title: "Choose a new password", button: "Update password", action: resetPassword },
};
const notices: Record<string, string> = {
  invalid: "Sign-in failed. Check your email and password and confirm your email before trying again.",
  "invalid-form": "Check the fields and try again. New passwords must match and contain at least 8 characters.",
  "link-expired": "This link has expired or already been used. Request a new link.",
  "verification-sent": "Check your inbox for a link to verify your email address.",
  "recovery-sent": "If the email is registered, a password reset link will arrive shortly.",
  "password-updated": "Your password was updated. You can sign in again.",
  failed: "We couldn’t complete that request. Try again.",
  unavailable: "Account services are temporarily unavailable.",
};

export default function AuthPreview({ mode = "sign-in", status, continuation }: { mode?: keyof typeof forms; status?: string; continuation?: DraftReturn }) {
  const form = forms[mode];
  const notice = status && Object.hasOwn(notices, status) ? notices[status] : undefined;
  const newPassword = mode === "sign-up" || mode === "reset";
  return (
    <main className="auth-preview">
      <section className="auth-art">
        <Link href="/dashboard" className="wordmark" aria-label="LinkTag, go to dashboard"><BrandLogo /></Link>
        <div><h2>Make a page that feels like you.</h2><p>One space for the things you make, the games you play, and the people you meet.</p></div>
      </section>
      <section className="auth-form">
        <h1>{form.title}</h1>
        {continuation && <p>Continue with the same draft after you sign in.</p>}
        {!backendConfigured && <p>Accounts are unavailable in this environment. The demo is open to explore.</p>}
        {notice && <p role="status">{notice}</p>}
        <form action={form.action}>
          {continuation && <><input type="hidden" name="draft" value={continuation.draft} /><input type="hidden" name="template" value={continuation.template} /></>}
          <fieldset disabled={!backendConfigured}>
            {mode === "sign-up" && <label>Name<input name="name" autoComplete="name" maxLength={60} required /></label>}
            {mode !== "reset" && <label>Email<input name="email" type="email" autoComplete="email" required /></label>}
            {mode !== "forgot" && <label>{mode === "reset" ? "New password" : "Password"}<input name="password" type="password" autoComplete={newPassword ? "new-password" : "current-password"} minLength={newPassword ? 8 : undefined} required /></label>}
            {mode === "reset" && <label>Confirm new password<input name="confirmation" type="password" autoComplete="new-password" minLength={8} required /></label>}
            <button className="demo-button" type="submit">{form.button}</button>
          </fieldset>
        </form>
        {mode === "sign-in" && <Link className="text-link" href="/forgot-password">Forgot password?</Link>}
        <Link className="text-link" href={draftAuthHref(mode === "sign-in" ? "/sign-up" : "/sign-in", continuation)}>{mode === "sign-in" ? "New to LinkTag? Create an account" : "Back to sign in"}</Link>
        <Link className="demo-button secondary" href={continuation ? draftReturnHref(continuation) : "/dashboard"}>{continuation ? "Back to draft" : "Continue to demo ↗"}</Link>
      </section>
    </main>
  );
}
