"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSidebar } from "./SidebarContext";

const navItems = [
  { href: "/", emoji: "🏠", label: "Bizim Sayfamız" },
  { href: "/haritalar", emoji: "🗺️", label: "Anı Haritamız" },
  { href: "/hediyeler", emoji: "🎁", label: "Hediyelerimiz" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { open, toggle } = useSidebar();

  return (
    <>
      {/* ── DESKTOP: Sol sidebar (md+) ── */}
      <aside
        className="hidden md:flex fixed left-0 top-0 h-full z-40 flex-col py-6 gap-2 overflow-hidden transition-[width] duration-300"
        style={{
          width: open ? "15rem" : "3.5rem",
          backgroundColor: "var(--sidebar-bg)",
          backdropFilter: "blur(12px)",
          borderRight: "1px solid rgba(233, 30, 140, 0.15)",
          boxShadow: "2px 0 20px rgba(233, 30, 140, 0.08)",
        }}
      >
        {/* Logo alanı */}
        <div
          className={`flex items-center gap-2 mb-4 transition-all duration-300 ${
            open ? "px-4 justify-start" : "px-0 justify-center"
          }`}
        >
          <span className="text-2xl flex-shrink-0">💕</span>
          {open && (
            <span
              className="font-bold text-sm whitespace-nowrap"
              style={{ color: "var(--accent)" }}
            >
              Tatlıcıma Özel
            </span>
          )}
        </div>

        {/* Nav linkleri */}
        <nav className="flex flex-col gap-1 px-1">
          {navItems.map(({ href, emoji, label }) => {
            const isActive =
              pathname === href || (href !== "/" && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                title={!open ? label : undefined}
                className={`flex items-center rounded-xl px-2 py-2.5 transition-all duration-200 ${
                  open ? "gap-3 justify-start" : "gap-0 justify-center"
                }`}
                style={{
                  backgroundColor: isActive
                    ? "rgba(233, 30, 140, 0.12)"
                    : "transparent",
                  color: isActive ? "var(--accent)" : "var(--text-main)",
                }}
              >
                <span className="text-xl flex-shrink-0 w-7 text-center">
                  {emoji}
                </span>
                {open && (
                  <span className="text-sm font-medium whitespace-nowrap overflow-hidden">
                    {label}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Alt bölüm: dekor + toggle butonu */}
        <div className="flex-1" />
        <div
          className={`flex items-center px-2 transition-all duration-300 ${
            open ? "justify-between" : "justify-center"
          }`}
        >
          {open && <span className="text-lg opacity-60 pl-2">🌸</span>}

          {/* Collapse / Expand butonu */}
          <button
            onClick={toggle}
            aria-label={open ? "Sidebar'ı daralt" : "Sidebar'ı genişlet"}
            className="w-8 h-8 rounded-full flex items-center justify-center transition-opacity hover:opacity-80 active:scale-95"
            style={{
              background: "rgba(233, 30, 140, 0.1)",
              color: "var(--text-main)",
            }}
          >
            {/* Ok yönü: açıkken sol (<), kapalıyken sağ (>) */}
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              style={{
                transform: open ? "rotate(0deg)" : "rotate(180deg)",
                transition: "transform 0.3s",
              }}
            >
              <path
                d="M9 2L4 7l5 5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </aside>

      {/* ── MOBİL: Alt tab bar (< md) ── */}
      <nav
        className="flex md:hidden fixed bottom-0 left-0 right-0 z-40 items-stretch"
        style={{
          height: "4rem",
          backgroundColor: "var(--sidebar-bg)",
          backdropFilter: "blur(16px)",
          borderTop: "1px solid rgba(233, 30, 140, 0.15)",
          boxShadow: "0 -2px 20px rgba(233, 30, 140, 0.08)",
        }}
      >
        {navItems.map(({ href, emoji, label }) => {
          const isActive =
            pathname === href || (href !== "/" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className="flex flex-1 flex-col items-center justify-center gap-0.5 transition-all"
              style={{
                color: isActive ? "var(--accent)" : "var(--text-main)",
                opacity: isActive ? 1 : 0.6,
              }}
            >
              <span className="text-xl leading-none">{emoji}</span>
              <span className="text-xs font-medium" style={{ fontSize: "0.65rem" }}>
                {label}
              </span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
