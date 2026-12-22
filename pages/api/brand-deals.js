import { hasDB, getSql, ensureSchema, requireUser } from "../../lib/db";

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
  const userEmail = user.email || "";

  if (!hasDB()) {
    if (req.method === "POST") {
      return res.status(200).json({ persistent: false, ok: false, note: "Database not configured. Add DATABASE_URL (Neon) to save deal decisions." });
    }
    return res.status(200).json({ persistent: false, deals: [], pendingDeals: 0, source: "not-connected" });
  }

  const sql = getSql();
  await ensureSchema(sql);

  if (req.method === "GET") {
    const rows = await sql.query("SELECT * FROM cos_deals WHERE user_email=$1 ORDER BY created_at DESC", [userEmail]);
    const deals = rows.map(toClient);
    return res.status(200).json({
      persistent: true,
      source: deals.length ? "database/gmail" : "empty",
      deals,
      pendingDeals: deals.filter((d) => d.status === "pending").length,
    });
  }

  if (req.method === "POST") {
    const { id, status, company, offerAmount, deadline, commissionRate, requirements } = req.body || {};
    if (id && status) {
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
