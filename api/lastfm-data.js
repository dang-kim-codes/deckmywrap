// Read-only proxy for Last.fm's public listening data. The API key is added here on the server,
// and only the methods and periods the site uses are allowed.
const METHODS = new Set(["user.gettopartists", "user.gettoptracks", "user.gettopalbums", "artist.gettoptags"]);
const PERIODS = new Set(["overall", "7day", "1month", "3month", "6month", "12month"]);

export default async function handler(req, res) {
  const key = process.env.LASTFM_API_KEY;
  if (!key) return res.status(500).json({ error: "Last.fm isn't set up on the server yet." });
  const { method, user, artist, period, limit } = req.query;
  if (!METHODS.has(method)) return res.status(400).json({ error: "Not allowed." });
  if (method.startsWith("user.") && !user) return res.status(400).json({ error: "Missing Last.fm username." });
  if (period && !PERIODS.has(period)) return res.status(400).json({ error: "Unknown time range." });

  const params = new URLSearchParams({ method, api_key: key, format: "json" });
  if (user) params.set("user", String(user).slice(0, 64));
  if (artist) params.set("artist", String(artist).slice(0, 200));
  if (period) params.set("period", period);
  if (limit) params.set("limit", String(Math.min(50, Number(limit) || 50)));
  if (method === "artist.gettoptags") params.set("autocorrect", "1");

  const r = await fetch("https://ws.audioscrobbler.com/2.0/?" + params.toString());
  const data = await r.json().catch(() => ({}));
  if (data.error) return res.status(400).json({ error: data.message || "Last.fm didn't return data." });
  res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate");
  res.status(200).json(data);
}
