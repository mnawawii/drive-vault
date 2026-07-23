import { requireSession } from "../../lib/session.js";
import { getAccessToken, getOrCreateFolderId } from "../../lib/googleDrive.js";

export default async function handler(req, res) {
  const session = requireSession(req, res);
  if (!session) return;

  try {
    const { accessToken, expiresIn } = await getAccessToken();
    const folderId = await getOrCreateFolderId(accessToken);
    res.status(200).json({ accessToken, expiresIn, folderId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Gagal mengambil token Drive" });
  }
}
