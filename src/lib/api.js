// Wrapper around our own /api endpoints and direct Google Drive REST calls.
// The browser talks to Google Drive directly using a short-lived access
// token issued by our backend (/api/drive/token). The backend never hands
// out the long-lived refresh token, only the app's session cookie gates
// who can request an access token in the first place.

const DRIVE_FILES_URL = "https://www.googleapis.com/drive/v3/files";
const DRIVE_UPLOAD_URL = "https://www.googleapis.com/upload/drive/v3/files";

export async function getSession() {
  const res = await fetch("/api/auth/me", { credentials: "include" });
  if (!res.ok) return null;
  return res.json();
}

export function logout() {
  return fetch("/api/auth/logout", { method: "POST", credentials: "include" });
}

// --- Drive token management -------------------------------------------

let cached = { accessToken: null, expiresAt: 0, folderId: null };

async function getAccessToken() {
  const now = Date.now();
  if (cached.accessToken && now < cached.expiresAt - 60_000) {
    return cached;
  }
  const res = await fetch("/api/drive/token", { credentials: "include" });
  if (res.status === 401) {
    throw new Error("UNAUTHORIZED");
  }
  if (!res.ok) throw new Error("Gagal mengambil akses Drive");
  const data = await res.json();
  cached = {
    accessToken: data.accessToken,
    expiresAt: now + data.expiresIn * 1000,
    folderId: data.folderId
  };
  return cached;
}

// --- File operations ----------------------------------------------------

export async function listFiles() {
  const { accessToken, folderId } = await getAccessToken();
  const params = new URLSearchParams({
    q: `'${folderId}' in parents and trashed = false`,
    fields: "files(id,name,mimeType,size,modifiedTime,iconLink,webViewLink,thumbnailLink)",
    orderBy: "modifiedTime desc",
    pageSize: "200"
  });
  const res = await fetch(`${DRIVE_FILES_URL}?${params}`, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  if (!res.ok) throw new Error("Gagal memuat daftar file");
  const data = await res.json();
  return data.files || [];
}

export function uploadFile(file, { onProgress } = {}) {
  return new Promise(async (resolve, reject) => {
    try {
      const { accessToken, folderId } = await getAccessToken();

      // Step 1: start a resumable upload session
      const initRes = await fetch(
        `${DRIVE_UPLOAD_URL}?uploadType=resumable`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json; charset=UTF-8",
            "X-Upload-Content-Type": file.type || "application/octet-stream"
          },
          body: JSON.stringify({ name: file.name, parents: [folderId] })
        }
      );
      if (!initRes.ok) {
        throw new Error("Gagal memulai sesi upload");
      }
      const sessionUrl = initRes.headers.get("Location");

      // Step 2: PUT the bytes with progress via XHR
      const xhr = new XMLHttpRequest();
      xhr.open("PUT", sessionUrl, true);
      xhr.setRequestHeader(
        "Content-Type",
        file.type || "application/octet-stream"
      );
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable && onProgress) {
          onProgress(Math.round((e.loaded / e.total) * 100));
        }
      };
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(JSON.parse(xhr.responseText));
        } else {
          reject(new Error(`Upload gagal (${xhr.status})`));
        }
      };
      xhr.onerror = () => reject(new Error("Upload gagal — koneksi terputus"));
      xhr.send(file);
    } catch (err) {
      reject(err);
    }
  });
}

export async function downloadFile(fileId, fileName) {
  const { accessToken } = await getAccessToken();
  const res = await fetch(`${DRIVE_FILES_URL}/${fileId}?alt=media`, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  if (!res.ok) throw new Error("Gagal mengunduh file");
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export async function deleteFile(fileId) {
  const { accessToken } = await getAccessToken();
  const res = await fetch(`${DRIVE_FILES_URL}/${fileId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  if (!res.ok && res.status !== 204) throw new Error("Gagal menghapus file");
}
