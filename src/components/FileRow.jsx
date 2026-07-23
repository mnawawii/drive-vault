function formatSize(bytes) {
  if (!bytes) return "—";
  const n = Number(bytes);
  if (n < 1024) return `${n} B`;
  if (n < 1024 ** 2) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 ** 3) return `${(n / 1024 ** 2).toFixed(1)} MB`;
  return `${(n / 1024 ** 3).toFixed(2)} GB`;
}

function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function iconFor(mimeType) {
  if (!mimeType) return "📄";
  if (mimeType.startsWith("image/")) return "🖼️";
  if (mimeType.startsWith("video/")) return "🎞️";
  if (mimeType.startsWith("audio/")) return "🎵";
  if (mimeType.includes("pdf")) return "📕";
  if (mimeType.includes("zip") || mimeType.includes("compressed")) return "🗜️";
  if (mimeType.includes("spreadsheet") || mimeType.includes("excel")) return "📊";
  if (mimeType.includes("document") || mimeType.includes("word")) return "📝";
  return "📄";
}

export default function FileRow({ file, onDownload, onDelete }) {
  return (
    <div className="ticket-notch relative flex items-center gap-4 px-5 py-3.5 bg-vault-panel border border-vault-border rounded-lg">
      <span className="text-xl shrink-0">{iconFor(file.mimeType)}</span>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-vault-text truncate">{file.name}</p>
        <p className="text-xs text-vault-muted font-mono mt-0.5">
          {formatSize(file.size)} · {formatDate(file.modifiedTime)}
        </p>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={() => onDownload(file)}
          title="Unduh"
          className="w-8 h-8 flex items-center justify-center rounded-md text-vault-muted hover:text-vault-brass hover:bg-vault-panel2 transition-colors"
        >
          ↓
        </button>
        <button
          onClick={() => onDelete(file)}
          title="Hapus"
          className="w-8 h-8 flex items-center justify-center rounded-md text-vault-muted hover:text-vault-bad hover:bg-vault-panel2 transition-colors"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
