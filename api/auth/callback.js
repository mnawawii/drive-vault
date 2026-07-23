import { google } from "googleapis";
import { getOAuthClient, saveRefreshToken } from "../../lib/googleDrive.js";
import { createSessionCookie } from "../../lib/session.js";

export default async function handler(req, res) {
  const { code, error } = req.query;

  if (error || !code) {
    res.writeHead(302, { Location: "/?error=auth_denied" });
    return res.end();
  }

  try {
    const client = getOAuthClient();
    const { tokens } = await client.getToken(code);
    client.setCredentials(tokens);

    // Get the email of whoever just authorized the app.
    const oauth2 = google.oauth2({ version: "v2", auth: client });
    const { data: profile } = await oauth2.userinfo.get();
    const email = profile.email;

    const allowedEmail = process.env.ALLOWED_EMAIL?.toLowerCase();
    if (!email || email.toLowerCase() !== allowedEmail) {
      res.writeHead(302, { Location: "/?error=not_allowed" });
      return res.end();
    }

    if (!tokens.refresh_token) {
      // Shouldn't happen since we pass prompt=consent, but guard anyway.
      res.writeHead(302, { Location: "/?error=no_refresh_token" });
      return res.end();
    }

    await saveRefreshToken(tokens.refresh_token);

    const cookie = createSessionCookie({ email });
    res.setHeader("Set-Cookie", cookie);
    res.writeHead(302, { Location: "/" });
    res.end();
  } catch (err) {
    console.error(err);
    res.writeHead(302, { Location: "/?error=server_error" });
    res.end();
  }
}
