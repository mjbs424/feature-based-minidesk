import { useEffect } from "react";

export function ThemePreview({ Story, theme }) {
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    return () => document.documentElement.classList.remove("dark");
  }, [theme]);

  return (
    <div className={theme === "dark" ? "dark" : ""}>
      <div className="min-h-48 bg-background p-8 text-foreground">
        <Story />
      </div>
    </div>
  );
}
