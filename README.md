# Creator OS

The creator operating system: YouTube analytics, brand deals, team management,
payroll/commission calculation, contracts, and a video-idea pipeline in one
Next.js app.

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in your own values (never commit .env.local)
npm run dev                  # http://localhost:3000
```

Use **Continue with demo account** to explore instantly with no keys.

## Deploy on Vercel (from this GitHub repo)

1. Push this repo to GitHub as a **private** repository.
2. Vercel → **Add New → Project** → import the repo. Framework: Next.js (auto-detected).
3. Project Settings → Environment Variables — add:
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
   - `AUTH_SECRET` (long random string)
   - `YOUTUBE_API_KEY` + `YOUTUBE_CHANNEL_ID` (optional, for real YouTube counts)
4. Deploy.
5. In Google Cloud Console (your OAuth client), add the authorized redirect URI:
   `https://YOUR-VERCEL-DOMAIN/api/auth/callback`
   (for local dev also allow `http://localhost:3000/api/auth/callback`)

## Google / YouTube setup

- Google Cloud Console → create/select project → enable **YouTube Data API v3**.
- APIs & Services → Credentials → OAuth 2.0 Client ID (Web application) →
  redirect URI as above. Copy Client ID + Client Secret into env vars.
- Note: exact channel *revenue* is not exposed by the public Data API — it
  needs YouTube Analytics API access with channel-owner OAuth. Until then the
  dashboard shows subscriber/video/view counts (real, when keys are set) and a
  clearly-labelled revenue **estimate**.

## Honest limitations (v1)

- Team, payroll, contracts and ideas are saved in the browser (`localStorage`)
  for the demo. For real multi-user teams, add a database (Supabase/Postgres)
  and per-user rows before inviting people.
- Brand deals are demo data until Gmail OAuth (`gmail.readonly`) is wired up.
- Contract PDF upload/parsing is not included yet; terms + commission % are
  stored manually and used by the payroll calculator.

## Security

`.env*` files are git-ignored and must never be committed. If a client secret
was ever shared outside your own machines, rotate it in Google Cloud Console.
