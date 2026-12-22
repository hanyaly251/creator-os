import { getSession } from "./session";

// Minimal Neon Serverless HTTP client (fetch-only, no driver package).
// The official @neondatabase/serverless entry crashes at import time under
// some edge runtimes (e.g. Wasmer Edge/QuickJS), taking every DB route down
// with HTTP 500. This client speaks the same Neon HTTP API with plain fetch,
// so it runs identically on Node, Vercel Edge, and Wasmer/QuickJS.
export function hasDB() {
  return Boolean(process.env.DATABASE_URL);
}

function neonHttpClient(connectionString) {
  const host = new URL(connectionString).hostname;
  const endpoint = `https://${host}/sql`;
  return {
    async query(text, params = []) {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Neon-Connection-String": connectionString,
        },
        body: JSON.stringify({ query: text, params }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || data.error || `Neon HTTP ${res.status}`);
      }
      return data.rows || [];
    },
  };
}

export function getSql() {
  if (!hasDB()) return null;
  if (!globalThis.__cosSql) globalThis.__cosSql = neonHttpClient(process.env.DATABASE_URL);
  return globalThis.__cosSql;
}

let schemaPromise = null;
export function ensureSchema(sql) {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await sql.query(`CREATE TABLE IF NOT EXISTS cos_users (email TEXT PRIMARY KEY, name TEXT, picture TEXT, refresh_token TEXT, updated_at TIMESTAMPTZ DEFAULT now())`);
      await sql.query(`CREATE TABLE IF NOT EXISTS cos_team (id TEXT PRIMARY KEY, user_email TEXT, name TEXT, email TEXT, role TEXT, commission_rate INT DEFAULT 0, created_at TIMESTAMPTZ DEFAULT now())`);
      await sql.query(`CREATE TABLE IF NOT EXISTS cos_payroll (id TEXT PRIMARY KEY, user_email TEXT, video_title TEXT, member_name TEXT, total_revenue NUMERIC DEFAULT 0, commission_rate INT DEFAULT 0, status TEXT DEFAULT 'pending', created_at TIMESTAMPTZ DEFAULT now())`);
      await sql.query(`CREATE TABLE IF NOT EXISTS cos_contracts (id TEXT PRIMARY KEY, user_email TEXT, title TEXT, party_b TEXT, terms TEXT, commission_rate INT DEFAULT 0, created_at TIMESTAMPTZ DEFAULT now())`);
      await sql.query(`CREATE TABLE IF NOT EXISTS cos_ideas (id TEXT PRIMARY KEY, user_email TEXT, title TEXT, niche TEXT, score INT DEFAULT 5, created_at TIMESTAMPTZ DEFAULT now())`);
      await sql.query(`CREATE TABLE IF NOT EXISTS cos_deals (id TEXT PRIMARY KEY, user_email TEXT, company TEXT, offer_amount NUMERIC DEFAULT 0, status TEXT DEFAULT 'pending', deadline TEXT, commission_rate INT DEFAULT 0, requirements TEXT, source TEXT, created_at TIMESTAMPTZ DEFAULT now())`);
      await sql.query(`ALTER TABLE cos_deals ADD COLUMN IF NOT EXISTS sender_email TEXT`);
      await sql.query(`ALTER TABLE cos_deals ADD COLUMN IF NOT EXISTS subject TEXT`);
      await sql.query(`ALTER TABLE cos_deals ADD COLUMN IF NOT EXISTS match_score INT DEFAULT 0`);
      await sql.query(`ALTER TABLE cos_deals ADD COLUMN IF NOT EXISTS match_reasons TEXT`);
      await sql.query(`ALTER TABLE cos_deals ADD COLUMN IF NOT EXISTS accepted_terms TEXT`);
      await sql.query(`ALTER TABLE cos_deals ADD COLUMN IF NOT EXISTS acceptance_emailed BOOLEAN DEFAULT false`);
      await sql.query(`CREATE TABLE IF NOT EXISTS cos_settings (user_email TEXT PRIMARY KEY, acceptance_terms TEXT DEFAULT '', updated_at TIMESTAMPTZ DEFAULT now())`);
    })().catch((e) => { schemaPromise = null; throw e; });
  }
  return schemaPromise;
}

// Returns the signed-in user, or sends 401 and returns null.
export function requireUser(req, res) {
  const user = getSession(req);
  if (!user || (user.exp && user.exp < Date.now())) {
    res.status(401).json({ error: "Not signed in", persistent: hasDB() });
    return null;
  }
  return user;
}
