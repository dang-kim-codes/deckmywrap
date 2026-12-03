// Sends the browser to Last.fm's sign-in page. The API key is read here on the server,
// so it never appears in the site's code.
export default function handler(req, res) {
  const key = process.env.LASTFM_API_KEY;
  if (!key) {
    res.status(500).send("Last.fm sign-in isn't set up yet: add LASTFM_API_KEY in Vercel and redeploy.");
    return;
  }
  const proto = req.headers["x-forwarded-proto"] || "https";
  const cb = `${proto}://${req.headers.host}/?lastfm=1`;
  const url = "https://www.last.fm/api/auth/?" + new URLSearchParams({ api_key: key, cb });
  res.setHeader("Cache-Control", "no-store");
  res.redirect(302, url);
}
