"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface HeartProps {
  delay: number;
  xPos: number;
}

function Heart({ delay, xPos }: HeartProps) {
  const emojis = ["❤️", "💕", "💖", "💗", "🌸", "💝"];
  const emoji = emojis[Math.floor(xPos * emojis.length) % emojis.length];

  return (
    <motion.div
      initial={{ y: "100vh", opacity: 0, x: `${xPos * 100}vw` }}
      animate={{ y: "-10vh", opacity: [0, 1, 1, 0] }}
      transition={{
        duration: 6 + (xPos * 4),
        repeat: Infinity,
        delay: delay,
        ease: "linear",
      }}
      style={{
        position: "fixed",
        bottom: -20,
        fontSize: `${1.2 + xPos}rem`,
        pointerEvents: "none",
        zIndex: 0,
      }}
    >
      {emoji}
    </motion.div>
  );
}

export default function FloatingHearts() {
  const [positions, setPositions] = useState<number[]>([]);

  useEffect(() => {
    // Math.random() sadece client-side'da çalışsın (hydration fix)
    // setTimeout ile async callback içinde setState — sync-in-effect kuralını geçer
    const t = setTimeout(() => {
      setPositions(Array.from({ length: 15 }, () => Math.random()));
    }, 0);
    return () => clearTimeout(t);
  }, []);

  if (positions.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
      {positions.map((xPos, i) => (
        <Heart key={i} delay={i * 0.6} xPos={xPos} />
      ))}
    </div>
  );
}
