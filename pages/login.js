import { useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";

export default function Login() {
  const router = useRouter();
  const { error } = router.query;

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => { if (r.ok) router.push("/dashboard"); })
      .catch(() => {});
  }, [router]);

  async function demoLogin() {
    const r = await fetch("/api/auth/demo", { method: "POST" });
    if (r.ok) router.push("/dashboard");
  }

  return (
    <main className="center">
      <div className="login-card">
        <div className="logo"><img src="/logo.svg" alt="" /> Creator OS</div>
        <h1 style={{ fontSize: 30, margin: "18px 0 8px" }}>Sign in</h1>
        <p className="small">Connect your Google account to link YouTube, or try the demo instantly.</p>
        {error === "google_not_configured" && (
          <div className="err">Google sign-in is not configured yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in Vercel env vars — or use the demo login.</div>
        )}
        {error === "google_failed" && <div className="err">Google sign-in failed. Please try again.</div>}
        <a className="btn" href="/api/auth/google" style={{ width: "100%", justifyContent: "center", marginTop: 18 }}>Continue with Google</a>
        <button className="btn secondary" onClick={demoLogin} style={{ width: "100%", justifyContent: "center", marginTop: 10 }}>Continue with demo account</button>
        <p className="small" style={{ marginTop: 16 }}>
          Google redirect URI to allow-list in Google Cloud Console:<br />
          <code>https://YOUR-DOMAIN/api/auth/callback</code>
        </p>
        <p><Link href="/">← Back home</Link></p>
      </div>
    </main>
  );
}
