"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import type { Gift } from "../data/gifts";

export default function GiftCard({ gift }: { gift: Gift }) {
  return (
    <motion.div
      whileHover={{ y: -5, scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="h-full"
    >
      <Link href={`/hediyeler/${gift.id}`} className="block no-underline h-full">
        <div
          className="rounded-2xl p-4 sm:p-6 h-full cursor-pointer"
          style={{
            background: "var(--card-bg)",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(233,30,140,0.15)",
            boxShadow: "0 4px 24px rgba(233,30,140,0.08)",
          }}
        >
          <div className="text-3xl sm:text-4xl mb-3 text-center">{gift.emoji}</div>

          <h3
            className="text-base sm:text-lg font-bold mb-1.5 text-center"
            style={{ color: "var(--text-main)" }}
          >
            {gift.title}
          </h3>

          <p
            className="text-xs sm:text-sm text-center leading-relaxed opacity-75"
            style={{ color: "var(--text-main)" }}
          >
            {gift.description}
          </p>

          <div className="mt-3 text-center">
            <span
              className="inline-block text-xs px-2.5 py-1 rounded-full"
              style={{
                background: "rgba(233,30,140,0.1)",
                color: "var(--accent)",
              }}
            >
              {new Date(gift.date).toLocaleDateString("tr-TR", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>

          <div
            className="mt-3 text-center text-xs sm:text-sm font-medium"
            style={{ color: "var(--accent)" }}
          >
            Aç 💝
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
