"use client";
import { motion } from "framer-motion";
import type { Timestamp } from "firebase/firestore";
import type { PhotoMemory } from "@/types/memory";
import Image from "next/image";

interface Props {
  memory: PhotoMemory;
  onClose: () => void;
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

export default function PhotoDetailModal({ memory, onClose }: Props) {
  return (
    <>
      {/* Backdrop — z-[1400]: YearFilter (z-800) ve MapComponent butonlarının (z-1000) üstünde */}
      <motion.div
        key="backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-[1400] bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Bottom Sheet — z-[1500] */}
      <motion.div
        key="sheet"
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 32, stiffness: 320 }}
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0.05, bottom: 0.6 }}
        onDragEnd={(_, info) => {
          // Mesafe VEYA hız ile kapat
          if (info.offset.y > 100 || info.velocity.y > 500) onClose();
        }}
        className="fixed bottom-0 left-0 right-0 z-[1500] rounded-t-3xl overflow-hidden"
        style={{
          background: "linear-gradient(160deg, #fff5f7, #fce4ec)",
          boxShadow: "0 -8px 40px rgba(233, 30, 140, 0.18)",
          maxHeight: "92dvh",
        }}
      >
        {/* Drag handle — görsel swipe ipucu */}
        <div className="flex justify-center pt-3 pb-1">
          <div
            className="w-12 h-1.5 rounded-full"
            style={{ background: "rgba(92, 45, 74, 0.2)" }}
          />
        </div>

        {/* Kapat butonu */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-opacity active:opacity-60"
          style={{ background: "rgba(255,255,255,0.7)" }}
          aria-label="Kapat"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M1 1l10 10M11 1L1 11" stroke="#5c2d4a" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>

        {/* İçerik — scroll ile kaydırılabilir */}
        <div
          className="overflow-y-auto overscroll-contain"
          style={{ maxHeight: "calc(92dvh - 2.5rem)" }}
        >
          {/* Fotoğraf */}
          <div className="relative w-full" style={{ aspectRatio: "4/3" }}>
            <Image
              src={memory.imageUrl}
              alt={memory.title ?? "Anı fotoğrafı"}
              fill
              className="object-cover"
              sizes="100vw"
              unoptimized
            />
            {/* Alt gradient geçişi */}
            <div
              className="absolute inset-x-0 bottom-0 h-24"
              style={{
                background: "linear-gradient(to top, #fff5f7, transparent)",
              }}
            />
          </div>

          {/* Metin içeriği */}
          <div className="px-5 pb-10 pt-3 space-y-3">
            {/* Başlık + tarih */}
            <div className="flex items-start gap-2">
              <span className="text-xl leading-none mt-0.5">💕</span>
              <div>
                <h2
                  className="text-lg font-bold leading-tight"
                  style={{ color: "var(--text-main)" }}
                >
                  {memory.title ?? "Anı"}
                </h2>
                <p className="text-xs mt-0.5" style={{ color: "var(--accent)" }}>
                  {formatDate(memory.date)}
                </p>
              </div>
            </div>

            {/* Not */}
            {memory.note && (
              <div
                className="rounded-2xl px-4 py-3 text-sm leading-relaxed"
                style={{
                  background: "rgba(255,255,255,0.6)",
                  color: "var(--text-main)",
                  border: "1px solid rgba(233, 30, 140, 0.12)",
                }}
              >
                <span className="mr-1 opacity-60">✍️</span>
                {memory.note}
              </div>
            )}

            {/* Swipe ipucu */}
            <p className="text-center text-xs opacity-30 pt-2" style={{ color: "var(--text-main)" }}>
              Kapatmak için aşağı kaydır
            </p>
          </div>
        </div>
      </motion.div>
    </>
  );
}
