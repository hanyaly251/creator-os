import { hasDB, getSql, ensureSchema, requireUser } from "./db";

// Generic per-user CRUD backed by Neon Postgres.
// Falls back to { persistent:false } when DATABASE_URL is not configured,
// in which case the dashboard keeps using browser localStorage.
export async function handleEntity(req, res, cfg) {
  const user = requireUser(req, res);
  if (!user) return;
  const userEmail = user.email || "demo@creatoros.local";

  if (!hasDB()) {
    return res.status(200).json({ persistent: false, items: [] });
  }

  const sql = getSql();
  await ensureSchema(sql);

  if (req.method === "GET") {
    const rows = await sql.query(`SELECT * FROM ${cfg.table} WHERE user_email = $1 ORDER BY created_at DESC`, [userEmail]);
    return res.status(200).json({ persistent: true, items: rows.map((r) => toClient(r, cfg)) });
  }

  if (req.method === "POST") {
    const body = req.body || {};
    const id = cfg.idPrefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    const cols = ["id", "user_email", ...cfg.fields.map((f) => f.col)];
    if (cfg.extraCols) cols.push(...cfg.extraCols.map((f) => f.col));
    const vals = [id, userEmail, ...cfg.fields.map((f) => coerce(body[f.client], f)), ...(cfg.extraCols || []).map((f) => f.value)];
    const placeholders = cols.map((_, i) => `$${i + 1}`).join(", ");
    await sql.query(`INSERT INTO ${cfg.table} (${cols.join(", ")}) VALUES (${placeholders})`, vals);
    const rows = await sql.query(`SELECT * FROM ${cfg.table} WHERE id = $1`, [id]);
    return res.status(201).json({ persistent: true, item: rows[0] ? toClient(rows[0], cfg) : { id } });
  }

  if (req.method === "DELETE") {
    const id = (req.query && req.query.id) || (req.body && req.body.id);
    if (!id) return res.status(400).json({ error: "id is required" });
    await sql.query(`DELETE FROM ${cfg.table} WHERE id = $1 AND user_email = $2`, [id, userEmail]);
    return res.status(200).json({ persistent: true, ok: true });
  }

  if (req.method === "PATCH") {
    const { id, status } = req.body || {};
    if (!id || !status) return res.status(400).json({ error: "id and status are required" });
    await sql.query(`UPDATE ${cfg.table} SET status = $1 WHERE id = $2 AND user_email = $3`, [status, id, userEmail]);
    return res.status(200).json({ persistent: true, ok: true });
  }

  return res.status(405).json({ error: "Method not allowed" });
}

function coerce(v, f) {
  if (v === undefined || v === null || v === "") return f.type === "num" ? 0 : v || "";
  return f.type === "num" ? Number(v) : String(v);
}

function toClient(row, cfg) {
  const out = { id: row.id };
  for (const f of cfg.fields) {
    out[f.client] = f.type === "num" ? Number(row[f.col] || 0) : row[f.col] || "";
  }
  if (cfg.extraCols) for (const f of cfg.extraCols) out[f.client] = row[f.col];
  if (row.status !== undefined) out.status = row.status;
  if (row.created_at) out.createdAt = row.created_at;
  return out;
}
