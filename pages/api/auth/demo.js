import { sessionCookie } from "../../../lib/session";

// Demo login so the app works before Google env vars are configured.
export default function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const payload = {
    name: "Demo Creator",
    email: "demo@creatoros.local",
    picture: "",
    provider: "demo",
    exp: Date.now() + 7 * 24 * 3600 * 1000,
  };
  res.setHeader("Set-Cookie", sessionCookie(req, payload));
  return res.status(200).json({ ok: true, user: payload });
}
