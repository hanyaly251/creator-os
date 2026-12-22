# Creator OS

An open-source (MIT) creator operating system: YouTube analytics, Gmail brand
deals, team management, payroll/commission, contracts, and a video-idea
pipeline — in one Next.js app.

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in your own values (never commit .env.local)
npm run dev                  # http://localhost:3000
```

Sign in with Google (keys below; for local dev allow
`http://localhost:3000/api/auth/callback` in Google Cloud). The app never
invents numbers — unconnected states show honest “connect” prompts instead.

## Free database: Neon (Postgres)

Creator OS persists per-account data (team, payroll, contracts, ideas, deals,
and your Google refresh token) in **Neon** — serverless Postgres with a free
tier, no pause/workarounds needed for a side project:

1. Sign up free at https://neon.tech, create a project.
2. Copy the connection string → set `DATABASE_URL` (locally in `.env.local`,
   and in your host's env vars).
3. That's it — tables are created automatically on first use
   (`cos_users`, `cos_team`, `cos_payroll`, `cos_contracts`, `cos_ideas`,
   `cos_deals`). No migrations to run.

Without `DATABASE_URL` the app still runs, but saves only in the browser
(`localStorage`, per-device fallback mode).

> Alternative: Supabase Postgres works too (same `DATABASE_URL` format), but
> free Supabase projects pause after inactivity — Neon was chosen to avoid that.

## Google setup (YouTube + Gmail)

In [Google Cloud Console](https://console.cloud.google.com/):

1. Create/select a project. **Enable APIs:** YouTube Data API v3,
   YouTube Analytics API, Gmail API.
2. **APIs & Services → Credentials → OAuth 2.0 Client ID (Web application)**.
   Authorized redirect URI: `https://YOUR-DOMAIN/api/auth/callback`
   (for local dev also allow `http://localhost:3000/api/auth/callback`).
3. Put the Client ID + Secret in env vars (see table below).
4. Sign in with Google and allow YouTube + Gmail access. The refresh token is
   stored server-side (Neon) so revenue + Gmail sync keep working.
   - Tight scopes: `youtube.readonly`, `yt-analytics.readonly`,
     `gmail.readonly`, `gmail.send` (acceptance reply emails, sent only when
     the creator presses Accept) may require Google app verification before *other*
     users can consent. Your own/test accounts work before verification.

> **Domain ownership verification — do not remove:**
> `public/googleb7ac264142a8aad2.html` is the Google Search Console HTML-file
> verification file for OAuth branding/homepage ownership. **Never delete or
> rename it** (and keep it deployed at `/googleb7ac264142a8aad2.html`), or
> Search Console ownership — and OAuth branding verification — can be lost.
> For redundancy, also add the HTML-tag method in Search Console
> (Settings → Ownership verification → Add verification method) and set
> `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` to its `content="..."` value on the
> host, then redeploy. The app renders that meta tag when the env var is set.

What you get when connected:

- **YouTube Analytics API** → real estimated revenue (last 28 days), plus
  real subscriber/video/view counts (Data API, via your OAuth token — no
  separate API key needed).
- **Gmail API** → "Sync Gmail deals" imports brand/sponsor emails as deals.

## Which APIs do you still need to provide?

| Env var | Required? | Where to get it |
|---|---|---|
| `DATABASE_URL` (Neon) | **Yes, for real persistence** | Free at neon.tech (2 min) |
| `GOOGLE_CLIENT_ID` + `GOOGLE_CLIENT_SECRET` | Yes, for Google login | Google Cloud Console → Credentials. **Rotate the secret if it was ever shared/pasted anywhere.** |
| `AUTH_SECRET` | Yes (any long random string) | Generate locally, set on host |
| `YOUTUBE_API_KEY` + `YOUTUBE_CHANNEL_ID` | Optional | Only for public counts without OAuth. The `AIza…` key format is created in Google Cloud Console → Credentials → API keys. OAuth connection is preferred and makes this unnecessary. |

Your Google **client secret must never be committed** — especially in an
open-source repo (GitHub secret-scanning flags/revokes leaked Google keys
automatically). Keep it in `.env.local` locally and in host env vars only.

## Deploy on Wasmer

1. Push this repo to GitHub (public is fine — it's MIT, and contains no secrets).
2. Go to https://wasmer.io/new → **connect this GitHub repo**.
3. Framework preset: **Next.js**. Engine: **QuickJS** (Wasmer Edge's current
   Node.js runtime via Edge.js; V8 lane is coming). The builder auto-detects
   npm from `package-lock.json` and runs `npm run build` + `next start`.
   No `wasmer.yaml` is needed for Git-based deploys.
4. Set env vars in Wasmer project settings: `DATABASE_URL`,
   `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `AUTH_SECRET`.
5. Add the Wasmer domain redirect URI in Google Cloud:
   `https://YOUR-APP.wasmer.app/api/auth/callback`, then sign in with Google.
6. Note: Wasmer Edge Node support is beta (Node 24, QuickJS). If a deploy
   fails on Node-API compatibility, Vercel runs the identical repo unchanged.

## Deploy on Vercel (alternative)

Same repo, https://vercel.com/new → import → Next.js preset → same env vars →
same Google redirect URI with your `*.vercel.app` domain.

## Limitations (honest)

- Without a database, data is per-browser only; without a connected channel, analytics show “connect” states (no placeholder numbers).
- Contract PDF upload/parsing is not included — terms + commission % are
  entered manually and drive the payroll calculator.
- Team members are records (name/email/role/commission), not separate logins.
  Per-account data isolation is by signed-in email; invite flows are future work.
- Gmail sync is keyword-based (brand/sponsor/partnership…) with amount
  auto-parsing from the email subject/snippet — review before accepting.

## License

MIT — see `LICENSE`. Contributions welcome.
