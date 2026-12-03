import crypto from "node:crypto";

// Exchanges a Last.fm sign-in token for the user's Last.fm username.
// The shared secret stays on the server (set LASTFM_API_KEY and LASTFM_SECRET in Vercel).
export default async function handler(req, res) {
  const token = String((req.query && req.query.token) || "");
  if (!token) return res.status(400).json({ error: "missing token" });

  const apiKey = process.env.LASTFM_API_KEY;
  const secret = process.env.LASTFM_SECRET;
  if (!apiKey || !secret) return res.status(500).json({ error: "Last.fm is not configured" });

  // Last.fm signature: sort params by name, join name+value, append the secret, MD5.
  const params = { method: "auth.getSession", api_key: apiKey, token };
  const base = Object.keys(params).sort().map((k) => k + params[k]).join("");
  const sig = crypto.createHash("md5").update(base + secret, "utf8").digest("hex");

  const url = "https://ws.audioscrobbler.com/2.0/?" +
    new URLSearchParams({ ...params, api_sig: sig, format: "json" });

  try {
    const r = await fetch(url);
    const data = await r.json();
    if (!r.ok || data.error) return res.status(401).json({ error: data.message || "Last.fm sign-in failed" });
    // Only the username goes back to the browser; the session key stays on the server.
    return res.status(200).json({ username: data.session.name });
  } catch (e) {
    return res.status(502).json({ error: "Could not reach Last.fm" });
  }
}
