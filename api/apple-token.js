import crypto from "node:crypto";

// Signs the Apple Music developer token (ES256 JWT) on the server, so the private key never reaches the browser.
// Needs APPLE_TEAM_ID, APPLE_KEY_ID and APPLE_PRIVATE_KEY (the full .p8 file contents) in Vercel.
export default function handler(req, res) {
  const team = process.env.APPLE_TEAM_ID;
  const kid = process.env.APPLE_KEY_ID;
  const pem = process.env.APPLE_PRIVATE_KEY;
  if (!team || !kid || !pem) return res.status(500).json({ error: "Apple Music isn't set up yet on the server." });

  const now = Math.floor(Date.now() / 1000);
  const enc = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const data = `${enc({ alg: "ES256", kid })}.${enc({ iss: team, iat: now, exp: now + 60 * 60 * 24 * 30 })}`;
  const sig = crypto.sign("sha256", Buffer.from(data), { key: pem.replace(/\\n/g, "\n"), dsaEncoding: "ieee-p1363" }).toString("base64url");
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({ token: `${data}.${sig}` });
}
