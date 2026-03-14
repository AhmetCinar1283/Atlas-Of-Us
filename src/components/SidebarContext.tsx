"use client";
import { createContext, useContext, useState, useEffect } from "react";

interface SidebarCtx {
  open: boolean;
  toggle: (isOpen?: boolean) => void;
}

export const SidebarContext = createContext<SidebarCtx>({
  open: true,
  toggle: (isOpen?: boolean) => {},
});

export function useSidebar() {
  return useContext(SidebarContext);
}

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(true);

  // Kullanıcı tercihini localStorage'dan oku
  useEffect(() => {
    try {
      const stored = localStorage.getItem("sidebar-open");
      if (stored !== null) setOpen(stored === "1");
    } catch {}
  }, []);

  const toggle = (isOpen?: boolean) => {
    setOpen((prev) => {
      if (isOpen) {
        return isOpen
      }
      const next = !prev;
      try { localStorage.setItem("sidebar-open", next ? "1" : "0"); } catch {}
      return next;
    });
  };

  return (
    <SidebarContext.Provider value={{ open, toggle }}>
      {children}
    </SidebarContext.Provider>
  );
}
