import { useCallback, useEffect, useState } from "react";

/**
 * Light, dark or follow the system. The choice is kept in localStorage; index.html reads
 * the same key before first paint, so the page never flashes the wrong theme.
 */
export type ThemePreference = "light" | "dark" | "system";

export const THEME_KEY = "v2-theme";
const NIGHT_CLASS = "v2-night";
const order: ThemePreference[] = ["system", "light", "dark"];

function readPreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    // Storage blocked: fall back to the system.
  }
  return "system";
}

const darkQuery = () => window.matchMedia("(prefers-color-scheme: dark)");

function apply(preference: ThemePreference) {
  const night =
    preference === "dark" || (preference === "system" && darkQuery().matches);
  document.documentElement.classList.toggle(NIGHT_CLASS, night);
}

export function useTheme() {
  const [preference, setPreference] = useState<ThemePreference>(readPreference);

  useEffect(() => {
    apply(preference);
    try {
      if (preference === "system") localStorage.removeItem(THEME_KEY);
      else localStorage.setItem(THEME_KEY, preference);
    } catch {
      // Not saved; the choice still holds for this visit.
    }
    if (preference !== "system") return;
    const query = darkQuery();
    const onChange = () => apply("system");
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [preference]);

  /** System → Light → Dark → System. */
  const cycle = useCallback(() => {
    setPreference(
      (current) => order[(order.indexOf(current) + 1) % order.length]!,
    );
  }, []);

  return { preference, cycle };
}
