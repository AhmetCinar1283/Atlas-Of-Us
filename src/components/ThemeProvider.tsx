"use client";
import { createContext, useContext } from "react";

interface ThemeContextType {
  accent: string;
  accentLight: string;
  accentDark: string;
  textMain: string;
  bgStart: string;
  bgMid: string;
  bgEnd: string;
  cardBg: string;
  sidebarBg: string;
  headerBg: string;
}

const defaultTheme: ThemeContextType = {
  accent: "#e91e8c",
  accentLight: "#f48fb1",
  accentDark: "#c2185b",
  textMain: "#5c2d4a",
  bgStart: "#fff5f7",
  bgMid: "#fce4ec",
  bgEnd: "#f3e5f5",
  cardBg: "rgba(255, 255, 255, 0.75)",
  sidebarBg: "rgba(255, 240, 245, 0.95)",
  headerBg: "rgba(255, 245, 247, 0.92)",
};

const ThemeContext = createContext<ThemeContextType>(defaultTheme);

export function useTheme() {
  return useContext(ThemeContext);
}

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <ThemeContext.Provider value={defaultTheme}>
      {children}
    </ThemeContext.Provider>
  );
}
