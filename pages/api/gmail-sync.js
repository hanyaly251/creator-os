import { hasDB, getSql, ensureSchema, requireUser } from "../../lib/db";
import { getAccessToken } from "../../lib/google";

// Sync brand-deal emails from the signed-in user's Gmail into cos_deals.
// Requires: DATABASE_URL set + Google login with gmail.readonly scope
// (refresh token stored at callback). Enable Gmail API in Google Cloud.
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const user = requireUser(req, res);
  if (!user) return;

  if (!hasDB()) {
    return res.status(400).json({ ok: false, error: "Database not configured. Add DATABASE_URL (free Neon) in your host env vars (Wasmer/Vercel), then sign in with Google again so a refresh token can be stored." });
  }
  const token = await getAccessToken(user.email);
  if (!token) {
    return res.status(400).json({ ok: false, error: "Gmail not connected. Sign out and sign in with Google again (allow YouTube + Gmail access). Also enable the Gmail API in Google Cloud Console." });
  }

  const sql = getSql();
  await ensureSchema(sql);

  const q = encodeURIComponent('(brand OR sponsor OR sponsorship OR partnership OR collaboration OR "brand deal") -from:youtube');
  const listRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages?q=${q}&maxResults=25`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const list = await listRes.json();
  if (!list.messages) {
    return res.status(502).json({ ok: false, error: "Gmail API error", detail: list.error?.message || "unknown" });
  }

  let inserted = 0;
  for (const m of list.messages) {
    const msgRes = await fetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=Date`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const msg = await msgRes.json();
    const headers = (msg.payload && msg.payload.headers) || [];
    const getH = (n) => (headers.find((h) => h.name === n) || {}).value || "";
    const from = getH("From");
    const subject = getH("Subject");
    const bodyText = `${subject} ${msg.snippet || ""}`;
    const amountMatch = bodyText.replace(/,/g, "").match(/\$\s?(\d+(?:\.\d{2})?)/);
    const offer = amountMatch ? Number(amountMatch[1]) : 0;
    const company = from.replace(/<[^>]+>/, "").trim() || from || "Unknown brand";
    const id = "gmail-" + m.id;

    const before = await sql.query("SELECT id FROM cos_deals WHERE id=$1", [id]);
    await sql.query(
      `INSERT INTO cos_deals (id,user_email,company,offer_amount,status,deadline,commission_rate,requirements,source)
       VALUES ($1,$2,$3,$4,'pending','',0,$5,'gmail')
       ON CONFLICT (id) DO NOTHING`,
      [id, user.email, company.slice(0, 200), offer, (subject + " — " + (msg.snippet || "")).slice(0, 500)]
    );
    if (before.length === 0) inserted++;
  }

  return res.status(200).json({ ok: true, synced: list.messages.length, inserted });
}
