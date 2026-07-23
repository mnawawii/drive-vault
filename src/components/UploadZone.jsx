import { useCallback, useRef, useState } from "react";

export default function UploadZone({ onFiles }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragging(false);
      const files = Array.from(e.dataTransfer.files || []);
      if (files.length) onFiles(files);
    },
    [onFiles]
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`relative rounded-xl border-2 border-dashed px-6 py-10 text-center cursor-pointer transition-colors ${
        dragging
          ? "border-vault-brass bg-vault-brass/5"
          : "border-vault-border hover:border-vault-brass/40"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files || []);
          if (files.length) onFiles(files);
          e.target.value = "";
        }}
      />
      <div className="text-vault-brass text-2xl mb-2">⤒</div>
      <p className="text-vault-text text-sm font-medium">
        Tarik file ke sini, atau klik untuk memilih
      </p>
      <p className="text-vault-muted text-xs mt-1">
        Jenis file apa pun, langsung tersimpan ke Drive pribadimu.
      </p>
    </div>
  );
}
