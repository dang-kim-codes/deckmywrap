// Fetches album cover images from the Cover Art Archive for the browser, so the card image can be saved in exports.
const ALLOWED = (host) => host === "coverartarchive.org" || host.endsWith(".archive.org") || host === "archive.org";

export default async function handler(req, res) {
  const raw = req.query.url;
  let u;
  try { u = new URL(String(raw)); } catch { return res.status(400).json({ error: "Bad address." }); }
  if (u.protocol !== "https:" || !ALLOWED(u.hostname)) return res.status(400).json({ error: "Not allowed." });
  const r = await fetch(u.toString(), { redirect: "follow" });
  if (!r.ok) return res.status(404).json({ error: "Cover not found." });
  const type = r.headers.get("content-type") || "";
  if (!type.startsWith("image/")) return res.status(400).json({ error: "Not an image." });
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.length > 3 * 1024 * 1024) return res.status(413).json({ error: "Image too large." });
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Content-Type", type);
  res.setHeader("Cache-Control", "s-maxage=86400, stale-while-revalidate");
  res.status(200).send(buf);
}
