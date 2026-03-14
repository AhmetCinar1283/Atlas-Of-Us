"use client";
import { useCallback, useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { uploadPhoto, type FileUploadState, type UploadStatus } from "@/lib/upload";

interface Props {
  open: boolean;
  onClose: () => void;
  onUploaded?: () => void; // sync tetiklemek için
}

const STATUS_LABEL: Record<UploadStatus, string> = {
  idle: "Bekliyor",
  reading: "EXIF okunuyor...",
  uploading: "Yükleniyor...",
  saving: "Kaydediliyor...",
  done: "Tamamlandı ✓",
  error: "Hata ✗",
};

export default function UploadZone({ open, onClose, onUploaded }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState<FileUploadState[]>([]);
  const [globalNote, setGlobalNote] = useState("");
  const [uploading, setUploading] = useState(false);

  // Modal kapanınca temizle
  useEffect(() => {
    if (!open) {
      // Küçük gecikme: kapanış animasyonu bitmeden temizleme
      const t = setTimeout(() => {
        setFiles([]);
        setGlobalNote("");
        setDragging(false);
      }, 300);
      return () => clearTimeout(t);
    }
  }, [open]);

  // Dosya seçimi
  const addFiles = useCallback((newFiles: FileList | null) => {
    if (!newFiles) return;
    const imageFiles = Array.from(newFiles).filter((f) =>
      f.type.startsWith("image/"),
    );
    setFiles((prev) => [
      ...prev,
      ...imageFiles.map((f) => ({
        file: f,
        status: "idle" as UploadStatus,
        progress: 0,
        previewUrl: URL.createObjectURL(f),
      })),
    ]);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      addFiles(e.dataTransfer.files);
    },
    [addFiles],
  );

  // Yükleme başlat
  const startUpload = useCallback(async () => {
    const pending = files.filter((f) => f.status === "idle" || f.status === "error");
    if (pending.length === 0) return;

    setUploading(true);

    for (const fileState of pending) {
      const idx = files.findIndex((f) => f.file === fileState.file);

      const updateStatus = (status: UploadStatus) => {
        setFiles((prev) =>
          prev.map((f) => (f.file === fileState.file ? { ...f, status } : f)),
        );
      };

      try {
        await uploadPhoto(
          fileState.file,
          { note: globalNote },
          updateStatus,
        );
      } catch (e) {
        setFiles((prev) =>
          prev.map((f) =>
            f.file === fileState.file
              ? {
                  ...f,
                  status: "error",
                  error: e instanceof Error ? e.message : "Bilinmeyen hata",
                }
              : f,
          ),
        );
      }

      void idx; // suppress unused warning
    }

    setUploading(false);
    onUploaded?.();
  }, [files, globalNote, onUploaded]);

  const pendingCount = files.filter(
    (f) => f.status === "idle" || f.status === "error",
  ).length;
  const doneCount = files.filter((f) => f.status === "done").length;

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[1900] bg-black/40 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 z-[2000] rounded-t-3xl flex flex-col"
            style={{
              maxHeight: "88dvh",
              background: "linear-gradient(160deg, #fff5f7, #fce4ec)",
              boxShadow: "0 -8px 40px rgba(233,30,140,0.18)",
            }}
          >
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div
                className="w-10 h-1 rounded-full"
                style={{ background: "rgba(92,45,74,0.2)" }}
              />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-5 pt-1 pb-3">
              <div>
                <h2 className="font-bold text-base" style={{ color: "var(--text-main)" }}>
                  📤 Anı Ekle
                </h2>
                <p className="text-xs opacity-50" style={{ color: "var(--text-main)" }}>
                  GPS ve tarih otomatik okunur
                </p>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{ background: "rgba(255,255,255,0.7)" }}
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M1 1l10 10M11 1L1 11" stroke="#5c2d4a" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 pb-6 space-y-4">
              {/* Drop zone */}
              <div
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                onClick={() => inputRef.current?.click()}
                className="rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-2 py-8 cursor-pointer transition-all"
                style={{
                  borderColor: dragging ? "var(--accent)" : "rgba(233,30,140,0.3)",
                  background: dragging
                    ? "rgba(233,30,140,0.06)"
                    : "rgba(255,255,255,0.5)",
                }}
              >
                <span className="text-3xl">{dragging ? "💕" : "📷"}</span>
                <p className="text-sm font-medium" style={{ color: "var(--text-main)" }}>
                  {dragging ? "Bırak!" : "Fotoğrafları buraya sürükle"}
                </p>
                <p className="text-xs opacity-50" style={{ color: "var(--text-main)" }}>
                  veya tıkla
                </p>
                <input
                  ref={inputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => addFiles(e.target.files)}
                />
              </div>

              {/* Not alanı */}
              {files.length > 0 && (
                <div>
                  <label
                    className="block text-xs font-semibold mb-1.5 opacity-60"
                    style={{ color: "var(--text-main)" }}
                  >
                    Not (tüm fotoğraflar için)
                  </label>
                  <textarea
                    value={globalNote}
                    onChange={(e) => setGlobalNote(e.target.value)}
                    placeholder="Bu anıya bir not ekle... ✍️"
                    rows={2}
                    className="w-full rounded-xl px-3 py-2 text-sm resize-none outline-none"
                    style={{
                      background: "rgba(255,255,255,0.7)",
                      border: "1px solid rgba(233,30,140,0.15)",
                      color: "var(--text-main)",
                    }}
                  />
                </div>
              )}

              {/* Dosya listesi */}
              {files.length > 0 && (
                <div className="space-y-2">
                  {files.map((fs, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 rounded-xl p-3"
                      style={{
                        background: "rgba(255,255,255,0.6)",
                        border: "1px solid rgba(233,30,140,0.1)",
                      }}
                    >
                      {/* Thumbnail önizleme */}
                      {fs.previewUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={fs.previewUrl}
                          alt=""
                          className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                        />
                      )}

                      {/* Bilgi */}
                      <div className="flex-1 min-w-0">
                        <p
                          className="text-xs font-medium truncate"
                          style={{ color: "var(--text-main)" }}
                        >
                          {fs.file.name}
                        </p>
                        <p
                          className="text-xs mt-0.5"
                          style={{
                            color:
                              fs.status === "done"
                                ? "#22c55e"
                                : fs.status === "error"
                                  ? "#ef4444"
                                  : "var(--accent)",
                          }}
                        >
                          {fs.error ?? STATUS_LABEL[fs.status]}
                        </p>
                      </div>

                      {/* Durum ikonları */}
                      {fs.status === "done" && (
                        <span className="text-green-500 text-lg">✓</span>
                      )}
                      {fs.status === "error" && (
                        <span className="text-red-500 text-lg">✗</span>
                      )}
                      {["reading", "uploading", "saving"].includes(fs.status) && (
                        <svg
                          className="animate-spin"
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                        >
                          <circle
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="rgba(233,30,140,0.3)"
                            strokeWidth="3"
                          />
                          <path
                            d="M12 2a10 10 0 0 1 10 10"
                            stroke="var(--accent)"
                            strokeWidth="3"
                            strokeLinecap="round"
                          />
                        </svg>
                      )}

                      {/* Kaldır butonu (idle / error) */}
                      {(fs.status === "idle" || fs.status === "error") && !uploading && (
                        <button
                          onClick={() => {
                            if (fs.previewUrl) URL.revokeObjectURL(fs.previewUrl);
                            setFiles((prev) => prev.filter((_, j) => j !== i));
                          }}
                          className="text-xs opacity-40 hover:opacity-70 ml-1"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Özet */}
              {doneCount > 0 && (
                <p
                  className="text-xs text-center"
                  style={{ color: "var(--accent)" }}
                >
                  {doneCount} anı başarıyla eklendi 💕
                </p>
              )}
            </div>

            {/* Yükle butonu */}
            {pendingCount > 0 && (
              <div
                className="px-5 pb-8 pt-3"
                style={{ borderTop: "1px solid rgba(233,30,140,0.1)" }}
              >
                <button
                  onClick={startUpload}
                  disabled={uploading}
                  className="w-full py-3.5 rounded-2xl font-semibold text-sm text-white transition-opacity disabled:opacity-60"
                  style={{ background: "var(--accent)" }}
                >
                  {uploading
                    ? "Yükleniyor..."
                    : `${pendingCount} Fotoğrafı Yükle`}
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
