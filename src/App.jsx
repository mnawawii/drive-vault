import { useEffect, useState, useCallback } from "react";
import Login from "./components/Login.jsx";
import Header from "./components/Header.jsx";
import UploadZone from "./components/UploadZone.jsx";
import FileRow from "./components/FileRow.jsx";
import {
  getSession,
  logout,
  listFiles,
  uploadFile,
  downloadFile,
  deleteFile
} from "./lib/api.js";

export default function App() {
  const [session, setSession] = useState(undefined); // undefined = loading
  const [files, setFiles] = useState([]);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [uploads, setUploads] = useState([]); // [{id, name, progress, error}]
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    getSession().then(setSession);
  }, []);

  const refresh = useCallback(async () => {
    setLoadingFiles(true);
    setError("");
    try {
      const list = await listFiles();
      setFiles(list);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoadingFiles(false);
    }
  }, []);

  useEffect(() => {
    if (session) refresh();
  }, [session, refresh]);

  function handleFiles(fileList) {
    fileList.forEach((file) => {
      const id = `${file.name}-${Date.now()}-${Math.random()}`;
      setUploads((u) => [...u, { id, name: file.name, progress: 0 }]);
      uploadFile(file, {
        onProgress: (p) =>
          setUploads((u) => u.map((x) => (x.id === id ? { ...x, progress: p } : x)))
      })
        .then(() => {
          setUploads((u) => u.filter((x) => x.id !== id));
          refresh();
        })
        .catch((err) => {
          setUploads((u) =>
            u.map((x) => (x.id === id ? { ...x, error: err.message } : x))
          );
        });
    });
  }

  async function handleDelete(file) {
    if (!confirm(`Hapus "${file.name}" dari Drive?`)) return;
    setFiles((f) => f.filter((x) => x.id !== file.id));
    try {
      await deleteFile(file.id);
    } catch (e) {
      setError(e.message);
      refresh();
    }
  }

  async function handleDownload(file) {
    try {
      await downloadFile(file.id, file.name);
    } catch (e) {
      setError(e.message);
    }
  }

  async function handleLogout() {
    await logout();
    setSession(null);
  }

  if (session === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center text-vault-muted text-sm">
        Memuat…
      </div>
    );
  }

  if (!session) {
    return <Login />;
  }

  const visibleFiles = files.filter((f) =>
    f.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen">
      <Header email={session.email} onLogout={handleLogout} />

      <main className="max-w-3xl mx-auto px-6 md:px-10 py-8">
        <UploadZone onFiles={handleFiles} />

        {uploads.length > 0 && (
          <div className="mt-4 space-y-2">
            {uploads.map((u) => (
              <div
                key={u.id}
                className="flex items-center gap-3 px-4 py-2.5 bg-vault-panel2 border border-vault-border rounded-lg text-xs"
              >
                <span className="text-vault-text truncate flex-1">{u.name}</span>
                {u.error ? (
                  <span className="text-vault-bad">{u.error}</span>
                ) : (
                  <div className="w-24 h-1.5 bg-vault-border rounded-full overflow-hidden">
                    <div
                      className="h-full bg-vault-brass transition-all"
                      style={{ width: `${u.progress}%` }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between mt-8 mb-4">
          <h2 className="font-display text-lg text-vault-text">
            File tersimpan
            <span className="text-vault-muted text-sm font-body ml-2">
              ({files.length})
            </span>
          </h2>
          <input
            type="text"
            placeholder="Cari file…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="text-sm bg-vault-panel border border-vault-border rounded-md px-3 py-1.5 text-vault-text placeholder:text-vault-muted focus:outline-none focus:border-vault-brass/60 w-40 sm:w-56"
          />
        </div>

        {error && (
          <p className="text-vault-bad text-sm mb-4 bg-vault-bad/10 border border-vault-bad/30 rounded-md px-3 py-2">
            {error}
          </p>
        )}

        {loadingFiles ? (
          <p className="text-vault-muted text-sm">Memuat file…</p>
        ) : visibleFiles.length === 0 ? (
          <p className="text-vault-muted text-sm">
            {files.length === 0
              ? "Belum ada file. Unggah file pertamamu di atas."
              : "Tidak ada file yang cocok dengan pencarian."}
          </p>
        ) : (
          <div className="space-y-2.5">
            {visibleFiles.map((f) => (
              <FileRow
                key={f.id}
                file={f}
                onDownload={handleDownload}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
