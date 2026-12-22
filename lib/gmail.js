import { getAccessToken } from "./google";

// Send email AS the signed-in user, via their Gmail account.
// Requires the gmail.send scope (granted at Google sign-in).
// Returns { ok:true } or { ok:false, reason } — never throws.
export async function sendGmailMessage(userEmail, { to, subject, body }) {
  try {
    const token = await getAccessToken(userEmail);
    if (!token) return { ok: false, reason: "no-connection" };
    if (!to || !/.+@.+\..+/.test(to)) return { ok: false, reason: "no-recipient" };

    const rawText =
      `To: ${to}\r\n` +
      `Subject: ${subject}\r\n` +
      `Content-Type: text/plain; charset=UTF-8\r\n\r\n` +
      body;
    const raw = Buffer.from(rawText, "utf8").toString("base64url");

    const res = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ raw }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      const msg = (data.error && data.error.message) || "";
      console.error("Gmail send failed:", res.status, msg);
      return { ok: false, reason: /insufficient|permission|scope/i.test(msg) ? "scope" : "send-failed" };
    }
    return { ok: true };
  } catch (e) {
    console.error("Gmail send threw:", e && e.message);
    return { ok: false, reason: "send-failed" };
  }
}
