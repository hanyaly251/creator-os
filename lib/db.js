import { neon } from "@neondatabase/serverless";
import { getSession } from "./session";

export function hasDB() {
  return Boolean(process.env.DATABASE_URL);
}

export function getSql() {
  if (!hasDB()) return null;
  if (!globalThis.__cosSql) globalThis.__cosSql = neon(process.env.DATABASE_URL);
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
