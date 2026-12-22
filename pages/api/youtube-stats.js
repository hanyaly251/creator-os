import { getSession } from "../../lib/session";
import { getAccessToken } from "../../lib/google";

const MOCK = {
  isMock: true,
  source: "demo",
  channelTitle: "Demo Channel",
  subscriberCount: 285000,
  videoCount: 142,
  viewCount: 1850000,
  revenueEstimate: 12450.5,
  revenue: null,
  note: "Demo data. Connect your channel with Google (adds YouTube + Analytics scopes) or set YOUTUBE_API_KEY + YOUTUBE_CHANNEL_ID for real counts.",
};

function isoDate(d) {
  return d.toISOString().slice(0, 10);
}

export default async function handler(req, res) {
  const user = getSession(req);
  const email = user && user.email;

  // 1) Best path: channel-owner OAuth (refresh token in DB).
  //    Real estimatedRevenue from the YouTube Analytics API + real counts.
  if (email && user.provider === "google") {
    try {
      const token = await getAccessToken(email);
      if (token) {
        const chRes = await fetch(
          "https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true",
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const ch = await chRes.json();
        const item = ch.items && ch.items[0];

        const end = new Date();
        const start = new Date(Date.now() - 28 * 24 * 3600 * 1000);
        const anUrl =
          "https://youtubeanalytics.googleapis.com/v2/reports?ids=channel==MINE" +
          `&startDate=${isoDate(start)}&endDate=${isoDate(end)}` +
          "&metrics=estimatedRevenue,views,subscribersGained";
        const anRes = await fetch(anUrl, { headers: { Authorization: `Bearer ${token}` } });
        const an = await anRes.json();
        const row = an.rows && an.rows[0];
        const revenue = row ? Number(row[0]) : null;

        if (item) {
          const s = item.statistics || {};
          return res.status(200).json({
            isMock: false,
            source: revenue !== null ? "youtube-analytics-api" : "youtube-data-api-v3 (oauth)",
            channelTitle: item.snippet?.title || "",
            subscriberCount: Number(s.subscriberCount || 0),
            videoCount: Number(s.videoCount || 0),
            viewCount: Number(s.viewCount || 0),
            revenueEstimate: revenue,
            revenue,
            note:
              revenue !== null
                ? "Real estimated revenue, last 28 days (YouTube Analytics API)."
                : "Counts are real; revenue unavailable — check Analytics API is enabled in Google Cloud and you re-consented.",
          });
        }
      }
    } catch (e) {
      console.error("YouTube OAuth stats failed", e);
    }
  }

  // 2) API-key path: real counts only (no revenue, no private data).
  const key = process.env.YOUTUBE_API_KEY;
  const channelId = process.env.YOUTUBE_CHANNEL_ID;
  if (key && channelId) {
    try {
      const r = await fetch(
        `https://www.googleapis.com/youtube/v3/channels?part=statistics,snippet&id=${encodeURIComponent(channelId)}&key=${key}`
      );
      const data = await r.json();
      const item = data.items && data.items[0];
      if (item) {
        const s = item.statistics || {};
        const views = Number(s.viewCount || 0);
        return res.status(200).json({
          isMock: false,
          source: "youtube-data-api-v3 (api key)",
          channelTitle: item.snippet?.title || "",
          subscriberCount: Number(s.subscriberCount || 0),
          videoCount: Number(s.videoCount || 0),
          viewCount: views,
          revenueEstimate: Math.round(views * 0.0015 * 100) / 100,
          revenue: null,
          note: "Counts are real. Revenue is an estimate — connect via Google OAuth for real Analytics revenue.",
        });
      }
    } catch (e) {
      console.error("YouTube API key stats failed", e);
    }
  }

  // 3) Demo fallback (labelled, never passed off as real).
  return res.status(200).json(MOCK);
}
