"use client";
import { motion } from "framer-motion";
import Image from "next/image";
import type { Timestamp } from "firebase/firestore";
import type { PhotoMemory } from "@/types/memory";

interface Props {
  memories: PhotoMemory[];
  onClose: () => void;
  onSelect: (m: PhotoMemory) => void;
}

function formatDate(ts: Timestamp): string {
  try {
    return ts.toDate().toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

export default function LocationlessDrawer({ memories, onClose, onSelect }: Props) {
  return (
    <>
      {/* Backdrop — z-[1400] */}
      <motion.div
        key="drawer-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-[1400] bg-black/30 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Drawer Panel — z-[1500], sağdan kayar */}
      <motion.div
        key="drawer-panel"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 32, stiffness: 300 }}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={{ left: 0.05, right: 0.6 }}
        onDragEnd={(_, info) => {
          // Sağa sürükle veya hızlıca fırlat → kapat
          if (info.offset.x > 80 || info.velocity.x > 400) onClose();
        }}
        className="fixed top-0 right-0 bottom-0 z-[1500] flex flex-col"
        style={{
          width: "min(85vw, 22rem)",
          background: "linear-gradient(160deg, #fff5f7 0%, #fce4ec 60%, #f3e5f5 100%)",
          boxShadow: "-8px 0 40px rgba(233, 30, 140, 0.15)",
          borderLeft: "1px solid rgba(233, 30, 140, 0.12)",
          touchAction: "pan-y", // dikey scroll'u etkileme
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 pt-12 pb-4"
          style={{ borderBottom: "1px solid rgba(233, 30, 140, 0.1)" }}
        >
          <div>
            <h2 className="font-bold text-base" style={{ color: "var(--text-main)" }}>
              📷 Konumsuz Anılar
            </h2>
            <p className="text-xs mt-0.5 opacity-60" style={{ color: "var(--text-main)" }}>
              {memories.length} anı · sağa kaydır veya ✕
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center transition-opacity active:opacity-60"
            style={{ background: "rgba(255,255,255,0.7)" }}
            aria-label="Kapat"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M1 1l10 10M11 1L1 11" stroke="#5c2d4a" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Liste */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 overscroll-contain">
          {memories.length === 0 && (
            <p className="text-sm text-center py-8 opacity-50" style={{ color: "var(--text-main)" }}>
              Henüz konumsuz anı yok 🌸
            </p>
          )}
          {memories.map((memory) => (
            <button
              key={memory.id}
              onClick={() => onSelect(memory)}
              className="w-full text-left rounded-2xl overflow-hidden transition-transform active:scale-95"
              style={{
                background: "rgba(255,255,255,0.65)",
                border: "1px solid rgba(233, 30, 140, 0.1)",
                boxShadow: "0 2px 12px rgba(233, 30, 140, 0.06)",
              }}
            >
              <div className="flex gap-3 p-3 items-center">
                <div
                  className="relative flex-shrink-0 rounded-xl overflow-hidden"
                  style={{ width: 64, height: 64 }}
                >
                  <Image
                    src={memory.thumbnailUrl}
                    alt={memory.title ?? "Anı"}
                    fill
                    className="object-cover"
                    sizes="64px"
                    unoptimized
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate" style={{ color: "var(--text-main)" }}>
                    {memory.title ?? "Anı"}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: "var(--accent)" }}>
                    {formatDate(memory.date)}
                  </p>
                  {memory.note && (
                    <p
                      className="text-xs mt-1 line-clamp-2 opacity-60 leading-relaxed"
                      style={{ color: "var(--text-main)" }}
                    >
                      {memory.note}
                    </p>
                  )}
                </div>
                <svg className="flex-shrink-0 opacity-30" width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M6 3l5 5-5 5" stroke="#5c2d4a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </button>
          ))}
        </div>

        <div
          className="px-5 py-4 text-center"
          style={{ borderTop: "1px solid rgba(233, 30, 140, 0.08)" }}
        >
          <p className="text-xs opacity-40" style={{ color: "var(--text-main)" }}>
            🌸 Her an kıymetli
          </p>
        </div>
      </motion.div>
    </>
  );
}
