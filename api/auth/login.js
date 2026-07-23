import { getOAuthClient, DRIVE_SCOPES } from "../../lib/googleDrive.js";

export default function handler(req, res) {
  const client = getOAuthClient();
  const url = client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent", // force refresh_token every time, needed since we're single-user
    scope: DRIVE_SCOPES
  });
  res.writeHead(302, { Location: url });
  res.end();
}
