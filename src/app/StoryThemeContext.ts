import { createContext } from "react";

export type StoryThemeControl = { theme: "light" | "dark"; toggleTheme: () => void };

export const StoryThemeContext = createContext<StoryThemeControl | null>(null);
