
"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  function toggleTheme() {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle color theme"
      title="Toggle color theme"
      className="
        relative inline-flex size-10 shrink-0
        items-center justify-center rounded-lg
        border border-border bg-background
        text-muted-foreground transition-colors
        hover:bg-accent hover:text-accent-foreground
      "
    >
      <Sun
        aria-hidden="true"
        className="size-5 dark:hidden"
      />

      <Moon
        aria-hidden="true"
        className="hidden size-5 dark:block"
      />
    </button>
  );
}
