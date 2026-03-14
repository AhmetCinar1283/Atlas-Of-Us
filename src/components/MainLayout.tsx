"use client";
import Sidebar from "./Sidebar";
import Header from "./Header";
import FloatingHearts from "./FloatingHearts";
import { SidebarProvider, useSidebar } from "./SidebarContext";

function AppShell({ children }: { children: React.ReactNode }) {
  const { open } = useSidebar();

  return (
    <>
      <FloatingHearts />
      <Sidebar />
      <Header />
      {/*
        Sidebar açık  : md:ml-60 (15rem)
        Sidebar kapalı: md:ml-14 (3.5rem)
        Transition: margin değişimini 300ms animasyonla yap
      */}
      <main
        className={`min-h-screen pt-14 pb-16 md:pb-0 transition-[margin-left] duration-300 ${
          open ? "md:ml-60" : "md:ml-14"
        }`}
      >
        <div className="relative z-10 w-full h-full">{children}</div>
      </main>
    </>
  );
}

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <AppShell>{children}</AppShell>
    </SidebarProvider>
  );
}
