import { hasDB, getSql, ensureSchema, requireUser } from "../../lib/db";
import { getAccessToken } from "../../lib/google";
import { scoreDeal } from "../../lib/deal-engine.mjs";

// Flatten a Gmail message into plain text (capped), preferring
// text/plain parts and stripping HTML tags when only HTML is present.
function extractBody(msg, limit = 1400) {
  if (!msg || !msg.payload) return "";
  let plain = "";
  let html = "";
  const walk = (payload) => {
    const b = payload.body && payload.body.data;
    if (b) {
      let decoded = "";
      try { decoded = Buffer.from(b, "base64").toString("utf8"); } catch { decoded = ""; }
      if (decoded) {
        if (payload.mimeType === "text/html") html += decoded;
        else plain += decoded + " ";
      }
      return;
    }
    for (const part of payload.parts || []) walk(part);
  };
  walk(msg.payload);
  const out = (plain || html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
  return out.slice(0, limit);
}

// Sync potential brand deals from the signed-in user's Gmail.
// Every candidate email is scored by the detection engine; only emails
// with strong deal evidence are saved. Spam/newsletters never become deals.
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const user = requireUser(req, res);
  if (!user) return;

  if (!hasDB()) {
    return res.status(400).json({ ok: false, error: "Inbox sync isn't available right now. Please sign out, sign in with Google® again, then try again." });
  }
  const token = await getAccessToken(user.email);
  if (!token) {
    return res.status(400).json({ ok: false, error: "Your inbox isn't connected yet. Sign out, sign in with Google® again, and allow inbox access — then sync again." });
  }

  const sql = getSql();
  await ensureSchema(sql);

  const q = encodeURIComponent(
    '(sponsor OR sponsorship OR "brand deal" OR "paid partnership" OR "paid promotion" OR "rate card" OR "media kit" OR ambassador OR collab) -unsubscribe'
  );
  const listRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages?q=${q}&maxResults=40`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const list = await listRes.json();
  if (!list.messages) {
    return res.status(502).json({ ok: false, error: "We couldn't reach your inbox just now. Please try again in a few minutes." });
  }

  let inserted = 0;
  let scanned = 0;
  for (const m of list.messages) {
    const msgRes = await fetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=Date&metadataHeaders=Authentication-Results`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const msg = await msgRes.json();
    const headers = (msg.payload && msg.payload.headers) || [];
    const getH = (n) => (headers.find((h) => h.name.toLowerCase() === n.toLowerCase()) || {}).value || "";
    scanned++;

    const fromRaw = getH("From");
    const fromEmailMatch = fromRaw.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i);
    const fromEmail = fromEmailMatch ? fromEmailMatch[0] : "";
    const fromName = fromRaw.replace(/<[^>]+>/g, "").replace(/"/g, "").trim();

    const common = {
      subject: getH("Subject"),
      fromName: fromEmail ? fromName || fromEmail : fromRaw,
      fromEmail,
      authResults: getH("Authentication-Results"),
    };
    let result = scoreDeal({ ...common, snippet: msg.snippet || "" });

    // Near-miss pass: the subject and snippet weren't conclusive, so pull
    // the full body and score again. A real pitch often buries the ask
    // past the first 150 characters.
    if (!result.isDeal && result.score >= 30) {
      const fullRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}?format=full`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const full = await fullRes.json();
      const body = extractBody(full);
      if (body) result = scoreDeal({ ...common, snippet: msg.snippet || "", body });
    }

    if (!result.isDeal) continue; // spam / newsletter / not a deal — never stored

    const id = "gmail-" + m.id;
    const before = await sql.query("SELECT id FROM cos_deals WHERE id=$1", [id]);
    await sql.query(
      `INSERT INTO cos_deals (id,user_email,company,offer_amount,status,deadline,commission_rate,requirements,source,sender_email,subject,match_score,match_reasons)
       VALUES ($1,$2,$3,$4,'pending',$5,0,$6,'gmail',$7,$8,$9,$10)
       ON CONFLICT (id) DO NOTHING`,
      [
        id,
        user.email,
        result.company,
        result.amount,
        result.deadline,
        `${getH("Subject")} — ${(msg.snippet || "").slice(0, 420)}`.slice(0, 500),
        fromEmail,
        getH("Subject").slice(0, 300),
        result.score,
        result.reasons.join("; ").slice(0, 500),
      ]
    );
    if (before.length === 0) inserted++;
  }

  return res.status(200).json({ ok: true, scanned, inserted });
}
