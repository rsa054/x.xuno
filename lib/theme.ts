"use client";

import { create } from "zustand";

export type ThemeMode = "light" | "dark" | "system";
export const THEME_KEY = "xuno-theme";

const LIGHT_THEME_COLOR = "#07b675";
const DARK_THEME_COLOR = "#070b09";

function systemDark() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  );
}

function resolve(mode: ThemeMode): "light" | "dark" {
  return mode === "system" ? (systemDark() ? "dark" : "light") : mode;
}

function apply(resolved: "light" | "dark") {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", resolved === "dark");
  const meta = document.querySelector('meta[name="theme-color"]');
  meta?.setAttribute(
    "content",
    resolved === "dark" ? DARK_THEME_COLOR : LIGHT_THEME_COLOR,
  );
}

interface ThemeState {
  mode: ThemeMode;
  resolved: "light" | "dark";
  ready: boolean;
  setMode: (m: ThemeMode) => void;
  init: () => void;
}

export const useTheme = create<ThemeState>((set, get) => ({
  mode: "system",
  resolved: "light",
  ready: false,

  setMode: (mode) => {
    try {
      localStorage.setItem(THEME_KEY, mode);
    } catch {}
    const resolved = resolve(mode);
    apply(resolved);
    set({ mode, resolved });
  },

  init: () => {
    if (typeof window === "undefined") return;
    let stored: ThemeMode = "system";
    try {
      stored = (localStorage.getItem(THEME_KEY) as ThemeMode) || "system";
    } catch {}
    const resolved = resolve(stored);
    apply(resolved);
    set({ mode: stored, resolved, ready: true });

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.onchange = () => {
      if (get().mode === "system") {
        const r = systemDark() ? "dark" : "light";
        apply(r);
        set({ resolved: r });
      }
    };
  },
}));

/** Inline script that sets the theme class before first paint (no FOUC). */
export const themeScript = `(function(){try{var m=localStorage.getItem('${THEME_KEY}')||'system';var d=m==='dark'||(m==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var e=document.documentElement;if(d)e.classList.add('dark');var t=document.querySelector('meta[name="theme-color"]');if(t)t.setAttribute('content',d?'${DARK_THEME_COLOR}':'${LIGHT_THEME_COLOR}');}catch(e){}})();`;
