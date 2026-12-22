import { hasDB, getSql, ensureSchema, requireUser } from "../../lib/db";

export const DEMO_DEALS = [
  { id: "deal-1", company: "TechBrand Studios", offerAmount: 5000, status: "pending", deadline: "2026-01-15", commissionRate: 20, requirements: "100k+ views, tech niche, 60s+ integration" },
  { id: "deal-2", company: "FashionForward", offerAmount: 3500, status: "accepted", deadline: "2026-01-10", commissionRate: 15, requirements: "Fashion/lifestyle content" },
  { id: "deal-3", company: "GamingGear Co.", offerAmount: 7500, status: "pending", deadline: "2026-01-20", commissionRate: 25, requirements: "Gaming content, gameplay footage" },
];

function toClient(r) {
  return {
    id: r.id,
    company: r.company || "",
    offerAmount: Number(r.offer_amount || 0),
    status: r.status || "pending",
    deadline: r.deadline || "",
    commissionRate: Number(r.commission_rate || 0),
    requirements: r.requirements || "",
    source: r.source || "",
  };
}

export default async function handler(req, res) {
  const user = requireUser(req, res);
  if (!user) return;
  const userEmail = user.email || "demo@creatoros.local";

  if (!hasDB()) {
    if (req.method === "POST") {
      return res.status(200).json({ persistent: false, ok: true, note: "Demo mode: add DATABASE_URL (Neon free) to save deal decisions." });
    }
    return res.status(200).json({ persistent: false, isMock: true, source: "demo", deals: DEMO_DEALS, pendingDeals: 2 });
  }

  const sql = getSql();
  await ensureSchema(sql);

  if (req.method === "GET") {
    const rows = await sql.query("SELECT * FROM cos_deals WHERE user_email=$1 ORDER BY created_at DESC", [userEmail]);
    const deals = rows.length ? rows.map(toClient) : DEMO_DEALS;
    return res.status(200).json({
      persistent: true,
      isMock: rows.length === 0,
      source: rows.length ? "database/gmail" : "demo (no deals synced yet — use Sync Gmail)",
      deals,
      pendingDeals: deals.filter((d) => d.status === "pending").length,
    });
  }

  if (req.method === "POST") {
    const { id, status, company, offerAmount, deadline, commissionRate, requirements } = req.body || {};
    if (id && status) {
      // Update status; insert the demo deal row first if it is not stored yet.
      await sql.query(
        `INSERT INTO cos_deals (id,user_email,company,offer_amount,status,deadline,commission_rate,requirements,source)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'manual')
         ON CONFLICT (id) DO UPDATE SET status=EXCLUDED.status, user_email=EXCLUDED.user_email`,
        [id, userEmail, company || id, Number(offerAmount || 0), status, deadline || "", Number(commissionRate || 0), requirements || ""]
      );
      return res.status(200).json({ persistent: true, ok: true, id, status });
    }
    return res.status(400).json({ error: "id and status are required" });
  }

  return res.status(405).json({ error: "Method not allowed" });
}
