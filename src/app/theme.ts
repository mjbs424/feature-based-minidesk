import { createContext, useEffect, useState } from "react";

type Theme = "light" | "dark";
export type StoryThemeControl = { theme: Theme; toggleTheme: () => void };
export const StoryThemeContext = createContext<StoryThemeControl | null>(null);

const storageKey = "minidesk-theme";
const systemPreference = window.matchMedia("(prefers-color-scheme: dark)");

function storedTheme(): Theme | null {
  try {
    const value = localStorage.getItem(storageKey);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

function systemTheme(): Theme {
  return systemPreference.matches ? "dark" : "light";
}

function currentTheme(): Theme {
  return storedTheme() ?? systemTheme();
}

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.querySelector('meta[name="color-scheme"]')?.setAttribute("content", theme);
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(currentTheme);

  useEffect(() => {
    const syncTheme = () => {
      const next = currentTheme();
      applyTheme(next);
      setTheme(next);
    };
    systemPreference.addEventListener("change", syncTheme);
    window.addEventListener("storage", syncTheme);
    return () => {
      systemPreference.removeEventListener("change", syncTheme);
      window.removeEventListener("storage", syncTheme);
    };
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    try {
      if (next === systemTheme()) localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey, next);
    } catch {
      // The visible theme still changes when storage is unavailable.
    }
    applyTheme(next);
    setTheme(next);
  }

  return { theme, toggleTheme };
}
