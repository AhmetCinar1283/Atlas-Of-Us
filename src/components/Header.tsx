"use client";
import { useEffect, useState } from "react";
import { MEET_DATE } from "../config";
import { useSidebar } from "./SidebarContext";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function calcTime() {
  const now = new Date();
  const diff = now.getTime() - MEET_DATE.getTime();
  const totalSeconds = Math.floor(diff / 1000);
  const totalMinutes = Math.floor(totalSeconds / 60);
  const totalHours = Math.floor(totalMinutes / 60);
  const totalDays = Math.floor(totalHours / 24);
  return {
    totalDays,
    hours: totalHours % 24,
    minutes: totalMinutes % 60,
    seconds: totalSeconds % 60,
  };
}

export default function Header() {
  const [time, setTime] = useState({ totalDays: 0, hours: 0, minutes: 0, seconds: 0 });
  const { open } = useSidebar();

  useEffect(() => {
    const interval = setInterval(() => setTime(calcTime()), 1000);
    const t = setTimeout(() => setTime(calcTime()), 0);
    return () => { clearInterval(interval); clearTimeout(t); };
  }, []);

  return (
    <header
      // left offset sidebar genişliğini takip eder (300ms transition)
      className={`fixed top-0 right-0 z-30 flex items-center justify-between px-3 sm:px-5 transition-[left] duration-300 ${
        open ? "left-0 md:left-60" : "left-0 md:left-14"
      }`}
      style={{
        height: "3.5rem",
        backgroundColor: "var(--header-bg)",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid rgba(233, 30, 140, 0.12)",
        boxShadow: "0 2px 20px rgba(233, 30, 140, 0.06)",
      }}
    >
      <h1
        className="font-semibold text-sm sm:text-base truncate"
        style={{ color: "var(--text-main)" }}
      >
        <span className="hidden sm:inline">💕 Tatlıcıma Özel</span>
        <span className="sm:hidden">💕</span>
      </h1>

      <div
        className="flex items-center gap-1.5 sm:gap-2 font-mono text-xs sm:text-sm ml-auto"
        style={{ color: "var(--accent)" }}
      >
        <span className="font-semibold" style={{ color: "var(--text-main)" }}>
          {time.totalDays} gün
        </span>
        <span className="opacity-40">|</span>
        <span>
          {pad(time.hours)}:{pad(time.minutes)}:{pad(time.seconds)}
        </span>
      </div>
    </header>
  );
}
