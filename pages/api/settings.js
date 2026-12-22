import { hasDB, getSql, ensureSchema, requireUser } from "../../lib/db";

// Creator's saved acceptance terms (reused on every deal acceptance email).
export default async function handler(req, res) {
  const user = requireUser(req, res);
  if (!user) return;
  const userEmail = user.email || "";

  if (!hasDB()) {
    return res.status(200).json({ persistent: false, terms: "" });
  }
  const sql = getSql();
  await ensureSchema(sql);

  if (req.method === "GET") {
    const rows = await sql.query("SELECT acceptance_terms FROM cos_settings WHERE user_email=$1", [userEmail]);
    return res.status(200).json({ persistent: true, terms: (rows[0] && rows[0].acceptance_terms) || "" });
  }
  if (req.method === "POST") {
    const terms = String((req.body && req.body.terms) || "").slice(0, 4000);
    await sql.query(
      `INSERT INTO cos_settings (user_email, acceptance_terms, updated_at) VALUES ($1,$2,now())
       ON CONFLICT (user_email) DO UPDATE SET acceptance_terms=EXCLUDED.acceptance_terms, updated_at=now()`,
      [userEmail, terms]
    );
    return res.status(200).json({ persistent: true, ok: true, terms });
  }
  return res.status(405).json({ error: "Method not allowed" });
}
