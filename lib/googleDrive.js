import { google } from "googleapis";
import { db } from "./firebase.js";
import { encrypt, decrypt } from "./crypto.js";

export const DRIVE_SCOPES = [
  "openid",
  "email",
  "https://www.googleapis.com/auth/drive.file"
];

export function getOAuthClient() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
}

const TOKEN_DOC = db.collection("drive_tokens").doc("main");
const CONFIG_DOC = db.collection("app_config").doc("main");

export async function saveRefreshToken(refreshToken) {
  const encrypted = encrypt(refreshToken);
  await TOKEN_DOC.set({
    refresh_token: encrypted,
    updated_at: new Date().toISOString()
  });
}

async function loadRefreshToken() {
  const snap = await TOKEN_DOC.get();
  if (!snap.exists) return null;
  return decrypt(snap.data().refresh_token);
}

// Returns { accessToken, expiresIn } using the stored refresh token.
export async function getAccessToken() {
  const refreshToken = await loadRefreshToken();
  if (!refreshToken) {
    throw new Error("Belum ada izin akses Drive. Login ulang lewat Google.");
  }
  const client = getOAuthClient();
  client.setCredentials({ refresh_token: refreshToken });
  const { token, res } = await client.getAccessToken();
  if (!token) throw new Error("Gagal memperbarui akses token Drive");
  const expiresIn = res?.data?.expires_in || 3600;
  return { accessToken: token, expiresIn };
}

// Finds (or creates, on first run) the single app folder in the user's
// Drive where all uploads live. The folder id is cached in Firestore so
// we don't search for it on every request.
export async function getOrCreateFolderId(accessToken) {
  const configSnap = await CONFIG_DOC.get();
  const existingFolderId = configSnap.exists
    ? configSnap.data().drive_folder_id
    : null;

  if (existingFolderId) return existingFolderId;

  const searchRes = await fetch(
    "https://www.googleapis.com/drive/v3/files?" +
      new URLSearchParams({
        q: "name = 'WebVault' and mimeType = 'application/vnd.google-apps.folder' and trashed = false",
        fields: "files(id)"
      }),
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  const searchData = await searchRes.json();
  let folderId = searchData.files?.[0]?.id;

  if (!folderId) {
    const createRes = await fetch("https://www.googleapis.com/drive/v3/files", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: "WebVault",
        mimeType: "application/vnd.google-apps.folder"
      })
    });
    const createData = await createRes.json();
    folderId = createData.id;
  }

  await CONFIG_DOC.set({ drive_folder_id: folderId }, { merge: true });

  return folderId;
}
