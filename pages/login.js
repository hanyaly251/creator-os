import { useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";

const POINTS = [
  "Real YouTube analytics and estimated revenue from your channel",
  "Brand deals synced straight from your Gmail inbox",
  "Team, contracts and automatic commission splits in one place",
];

export default function Login() {
  const router = useRouter();
  const { error } = router.query;

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => { if (r.ok) router.push("/dashboard"); })
      .catch(() => {});
  }, [router]);

  return (
    <main className="center">
      <div className="auth-shell">
        <section className="auth-visual">
          <div>
            <Link className="logo" href="/"><img src="/logo.svg" alt="" /> Creator&nbsp;OS</Link>
            <h2>The operating system<br />for <span className="grad">creators.</span></h2>
            <p className="small" style={{ fontSize: 15 }}>One sign-in connects your channel, inbox, team and payouts.</p>
            <div className="auth-points">
              {POINTS.map((p) => (
                <div key={p}><span className="auth-check">✓</span><span>{p}</span></div>
              ))}
            </div>
          </div>
          <p className="small">Your data is stored per-account in your own database view — never shown to other creators.</p>
        </section>

        <section className="auth-form">
          <h1 style={{ fontSize: 30, margin: "6px 0 8px" }}>Welcome back</h1>
          <p className="small" style={{ fontSize: 15 }}>Sign in to connect YouTube Studio, sync Gmail brand deals, and manage your team.</p>

          {error === "google_not_configured" && (
            <div className="err">Google sign-in is not configured yet. Add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in the host env vars.</div>
          )}
          {error === "google_failed" && <div className="err">Google sign-in failed. Please try again.</div>}

          <a className="btn google" href="/api/auth/google" style={{ width: "100%", marginTop: 22, padding: 15 }}>
            <span className="g-logo">G</span> Continue with Google
          </a>

          <p className="small" style={{ marginTop: 18, lineHeight: 1.6 }}>
            We request read-only YouTube, YouTube Analytics, and Gmail access so we can show your
            analytics and sync deal emails. We never post or send anything on your behalf.
          </p>
          <p className="small" style={{ marginTop: 16 }}>
            Redirect URI to allow-list in Google Cloud Console:<br />
            <code>https://YOUR-DOMAIN/api/auth/callback</code>
          </p>
          <p style={{ marginTop: 18 }}><Link href="/">← Back to home</Link></p>
          <p className="small" style={{ marginTop: 10 }}>
            By continuing you agree to our <Link href="/terms">Terms of Service</Link> and <Link href="/privacy">Privacy Policy</Link>.
          </p>
        </section>
      </div>
    </main>
  );
}
