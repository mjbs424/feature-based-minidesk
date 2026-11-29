import { useLayoutEffect } from "react";
import { StoryThemeContext } from "../src/app/StoryThemeContext";

export function ThemePreview({ Story, theme, onThemeChange }) {
  useLayoutEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    return () => document.documentElement.classList.remove("dark");
  }, [theme]);

  return (
    <StoryThemeContext.Provider value={{ theme, toggleTheme: onThemeChange }}>
      <div className={theme === "dark" ? "dark" : ""}>
        <div className="min-h-48 bg-background p-8 text-foreground">
          <Story />
        </div>
      </div>
    </StoryThemeContext.Provider>
  );
}
