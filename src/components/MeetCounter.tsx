"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { MEET_DATE } from "../config";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function calcFullTime() {
  const now = new Date();
  const diff = now.getTime() - MEET_DATE.getTime();

  const totalSeconds = Math.floor(diff / 1000);
  const totalMinutes = Math.floor(totalSeconds / 60);
  const totalHours = Math.floor(totalMinutes / 60);
  const totalDays = Math.floor(totalHours / 24);

  let years = now.getFullYear() - MEET_DATE.getFullYear();
  let months = now.getMonth() - MEET_DATE.getMonth();
  let days = now.getDate() - MEET_DATE.getDate();

  if (days < 0) {
    months--;
    const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    days += prevMonth.getDate();
  }
  if (months < 0) {
    years--;
    months += 12;
  }

  return {
    years,
    months,
    days,
    hours: now.getHours(),
    minutes: now.getMinutes(),
    seconds: now.getSeconds(),
    totalDays,
  };
}

const units = [
  { key: "years",   label: "Yıl",     emoji: "🗓️" },
  { key: "months",  label: "Ay",      emoji: "🌙" },
  { key: "days",    label: "Gün",     emoji: "☀️" },
  { key: "hours",   label: "Saat",    emoji: "⏰" },
  { key: "minutes", label: "Dakika",  emoji: "⏱️" },
  { key: "seconds", label: "Saniye",  emoji: "💫" },
] as const;

type TimeState = ReturnType<typeof calcFullTime>;

export default function MeetCounter() {
  const [time, setTime] = useState<TimeState>({
    years: 0, months: 0, days: 0,
    hours: 0, minutes: 0, seconds: 0,
    totalDays: 0,
  });

  useEffect(() => {
    const interval = setInterval(() => setTime(calcFullTime()), 1000);
    const t = setTimeout(() => setTime(calcFullTime()), 0);
    return () => {
      clearInterval(interval);
      clearTimeout(t);
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="w-full max-w-lg mx-auto px-3 sm:px-6"
    >
      {/* Başlık */}
      <div className="text-center mb-6 sm:mb-8">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="text-4xl sm:text-5xl mb-2 sm:mb-3"
        >
          💕
        </motion.div>
        <h2
          className="text-xl sm:text-2xl font-bold mb-1"
          style={{ color: "var(--text-main)" }}
        >
          Seni Tanıyalı Tam
        </h2>
        <p className="text-xs sm:text-sm opacity-60" style={{ color: "var(--text-main)" }}>
          {MEET_DATE.toLocaleDateString("tr-TR", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}{" "}
          tarihinden beri ❤️
        </p>
      </div>

      {/* Toplam gün */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3 }}
        className="text-center mb-4 sm:mb-6 py-3 sm:py-4 px-4 sm:px-6 rounded-2xl"
        style={{
          background: "linear-gradient(135deg, rgba(233,30,140,0.1), rgba(233,30,140,0.05))",
          border: "1px solid rgba(233,30,140,0.2)",
        }}
      >
        <span
          className="text-3xl sm:text-4xl font-bold"
          style={{ color: "var(--accent)" }}
        >
          {time.totalDays}
        </span>
        <span
          className="text-base sm:text-lg ml-2 font-medium"
          style={{ color: "var(--text-main)" }}
        >
          toplam gün
        </span>
      </motion.div>

      {/* 6'lı grid — 2 kolon mobil, 3 kolon sm+ */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
        {units.map(({ key, label, emoji }, i) => (
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * i + 0.4 }}
            className="rounded-2xl p-3 sm:p-4 text-center"
            style={{
              background: "var(--card-bg)",
              backdropFilter: "blur(8px)",
              border: "1px solid rgba(233,30,140,0.12)",
              boxShadow: "0 4px 20px rgba(233,30,140,0.06)",
            }}
          >
            <div className="text-lg sm:text-xl mb-1">{emoji}</div>
            <div
              className="text-2xl sm:text-3xl font-bold tabular-nums"
              style={{ color: "var(--accent)" }}
            >
              {pad(time[key])}
            </div>
            <div
              className="text-xs mt-1 font-medium uppercase tracking-wide opacity-70"
              style={{ color: "var(--text-main)" }}
            >
              {label}
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
