"use client";

import { Provider } from "react-redux";
import { Toaster } from "sonner";
import { store } from "@/features/store/store";
import { useEffect, useState } from "react";

export function ThemeToggle({ placement = "nav" }: { placement?: "nav" | "global" }) {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem("busgo-theme");
    } catch {
      // Theme selection still works for this session when storage is unavailable.
    }
    const enabled = saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    setDark(enabled);
    document.documentElement.classList.toggle("dark", enabled);
    const syncTheme = () => setDark(document.documentElement.classList.contains("dark"));
    window.addEventListener("busgo-theme-change", syncTheme);
    return () => window.removeEventListener("busgo-theme-change", syncTheme);
  }, []);

  const toggle = () => {
    const enabled = !dark;
    setDark(enabled);
    document.documentElement.classList.toggle("dark", enabled);
    window.dispatchEvent(new Event("busgo-theme-change"));
    try {
      window.localStorage.setItem("busgo-theme", enabled ? "dark" : "light");
    } catch {
      // Keep the selected mode active for this session.
    }
  };

  return (
    <button type="button" onClick={toggle} aria-label={`Switch to ${dark ? "light" : "dark"} mode`} aria-pressed={dark} className={`theme-toggle ${placement === "global" ? "theme-toggle--global" : "theme-toggle--nav"}`}>
      <svg className="theme-toggle-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {dark ? (
          <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>
        ) : (
          <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />
        )}
      </svg>
      <span className="theme-toggle-label">{dark ? "Light mode" : "Dark mode"}</span>
    </button>
  );
}

export default function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      {children}
      <div className="theme-toggle-global">
        <ThemeToggle placement="global" />
      </div>
      <Toaster position="top-right" richColors closeButton />
    </Provider>
  );
}
