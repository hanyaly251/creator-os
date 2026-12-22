import { hasDB, getSql, ensureSchema } from "./db";

// Exchange a stored refresh token for a fresh access token.
// Returns null when Google is not connected for this user.
export async function getAccessToken(userEmail) {
  if (!hasDB() || !process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) return null;
  const sql = getSql();
  await ensureSchema(sql);
  const rows = await sql.query("SELECT refresh_token FROM cos_users WHERE email = $1", [userEmail]);
  const refreshToken = rows[0] && rows[0].refresh_token;
  if (!refreshToken) return null;

  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  });
  const data = await r.json();
  return data.access_token || null;
}

export async function saveRefreshToken(email, name, picture, refreshToken) {
  if (!hasDB() || !refreshToken) return false;
  const sql = getSql();
  await ensureSchema(sql);
  await sql.query(
    `INSERT INTO cos_users (email, name, picture, refresh_token, updated_at)
     VALUES ($1,$2,$3,$4,now())
     ON CONFLICT (email) DO UPDATE SET name=EXCLUDED.name, picture=EXCLUDED.picture, refresh_token=EXCLUDED.refresh_token, updated_at=now()`,
    [email, name || "", picture || "", refreshToken]
  );
  return true;
}
