const MOCK = {
  isMock: true,
  source: "demo",
  channelTitle: "Demo Channel",
  subscriberCount: 285000,
  videoCount: 142,
  viewCount: 1850000,
  revenueEstimate: 12450.5,
  note: "Set YOUTUBE_API_KEY + YOUTUBE_CHANNEL_ID in Vercel env vars for real counts. Revenue needs YouTube Analytics OAuth and is estimated here.",
};

export default async function handler(req, res) {
  const key = process.env.YOUTUBE_API_KEY;
  const channelId = process.env.YOUTUBE_CHANNEL_ID;
  if (!key || !channelId) return res.status(200).json(MOCK);

  try {
    const url = `https://www.googleapis.com/youtube/v3/channels?part=statistics,snippet&id=${encodeURIComponent(
      channelId
    )}&key=${key}`;
    const r = await fetch(url);
    const data = await r.json();
    const item = data.items && data.items[0];
    if (!item) return res.status(200).json({ ...MOCK, isMock: true, note: "Channel not found with that ID — showing demo data." });

    const s = item.statistics || {};
    const views = Number(s.viewCount || 0);
    return res.status(200).json({
      isMock: false,
      source: "youtube-data-api-v3",
      channelTitle: item.snippet?.title || "",
      subscriberCount: Number(s.subscriberCount || 0),
      videoCount: Number(s.videoCount || 0),
      viewCount: views,
      revenueEstimate: Math.round(views * 0.0015 * 100) / 100,
      note: "Revenue is an estimate. Exact revenue requires the YouTube Analytics API with channel-owner OAuth.",
    });
  } catch (e) {
    return res.status(200).json({ ...MOCK, note: "YouTube API call failed — showing demo data." });
  }
}
