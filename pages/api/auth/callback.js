import { sessionCookie } from "../../../lib/session";
import { saveRefreshToken } from "../../../lib/google";

export default async function handler(req, res) {
  const { code, error } = req.query;
  if (error || !code) return res.redirect(302, "/login?error=google_failed");

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return res.redirect(302, "/login?error=google_not_configured");
  }

  const proto = req.headers["x-forwarded-proto"] || "http";
  const redirectUri = `${proto}://${req.headers.host}/api/auth/callback`;

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });
    const tokens = await tokenRes.json();
    if (!tokens.access_token) throw new Error("No access token");

    const userRes = await fetch(
      "https://openidconnect.googleapis.com/v1/userinfo",
      { headers: { Authorization: `Bearer ${tokens.access_token}` } }
    );
    const user = await userRes.json();

    // Store refresh token server-side (DB only) so YouTube Analytics
    // revenue + Gmail deals keep working after this login session.
    if (user.email) {
      try {
        await saveRefreshToken(user.email, user.name, user.picture, tokens.refresh_token);
      } catch (e) {
        console.error("Could not store refresh token (is DATABASE_URL set?)", e);
      }
    }

    const payload = {
      name: user.name || "Creator",
      email: user.email || "",
      picture: user.picture || "",
      provider: "google",
      exp: Date.now() + 7 * 24 * 3600 * 1000,
    };
    res.setHeader("Set-Cookie", sessionCookie(req, payload));
    return res.redirect(302, "/dashboard");
  } catch (e) {
    console.error("Google callback failed", e);
    return res.redirect(302, "/login?error=google_failed");
  }
}
