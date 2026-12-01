"use client";

import Link from "next/link";
import { useState } from "react";
import ThemeToggle from "../ThemeToggle";
import { resetWorkspace } from "./workspaceState";

export default function Settings({ accountEmail }: { accountEmail?: string }) {
  const [confirming, setConfirming] = useState(false);
  const [notice, setNotice] = useState("");
  const [resetting, setResetting] = useState(false);

  async function confirmReset() {
    setResetting(true);
    try {
      const saved = await resetWorkspace();
      setNotice(saved ? "Demo changes reset." : "Browser storage is unavailable. Reset applied for this visit.");
    } catch {
      setNotice("Drafts were reset, but the browser could not clear saved images.");
    } finally {
      setResetting(false);
      setConfirming(false);
    }
  }

  return (
    <div className="workspace-stack">
      <section className="demo-panel workspace-panel"><h2>Account</h2>{accountEmail ? <><dl className="workspace-facts"><div><dt>Email</dt><dd>{accountEmail}</dd></div></dl><Link href="/forgot-password" className="text-link">Reset password</Link></> : <dl className="workspace-facts"><div><dt>Name</dt><dd>Jamie Park</dd></div><div><dt>Email</dt><dd>jamie@jamiepark.example</dd></div><div><dt>Plan</dt><dd>Free</dd></div></dl>}</section>
      <section className="demo-panel workspace-panel"><h2>Appearance</h2><div className="workspace-row"><p>Switch the workspace between light and dark.</p><ThemeToggle /></div></section>
      <section className="demo-panel workspace-panel"><h2>Privacy</h2><dl className="workspace-facts"><div><dt>Published sample identities</dt><dd>Public</dd></div><div><dt>Drafts</dt><dd>{accountEmail ? "Private to your account" : "This browser"}</dd></div><div><dt>Visitor tracking</dt><dd>Off</dd></div></dl></section>
      <section className="demo-panel workspace-panel"><h2>{accountEmail ? "Local demo data" : "Demo reset"}</h2><p>Clear local drafts, images, and added demo tags. Return the sample keychain to Campus Notes.</p>
        {confirming ? <div className="workspace-actions"><button className="demo-button" type="button" disabled={resetting} onClick={confirmReset}>Confirm reset</button><button className="demo-button secondary" type="button" disabled={resetting} onClick={() => setConfirming(false)}>Cancel</button></div> : <button className="demo-button secondary" type="button" onClick={() => { setNotice(""); setConfirming(true); }}>Reset demo</button>}
        <div role="status">{notice}</div>
      </section>
    </div>
  );
}
