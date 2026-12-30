import { useCallback, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import { useColorScheme } from "react-native";

import { ThemeContext, type ThemePreference } from "./context";
import { elevationByScheme, fontFamily } from "./metrics";
import { palettes } from "./palette";

// Same key the old server-rendered pages used, so a saved choice carries over.
const KEY = "theme";

function stored(): ThemePreference | null {
  const v = localStorage.getItem(KEY);
  return v === "light" || v === "dark" ? v : null;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme() === "dark" ? "dark" : "light";
  // Light or dark. Until the user picks one with the theme button, the app starts in the system's scheme.
  const [picked, setPicked] = useState<ThemePreference | null>(stored);
  const scheme = picked ?? system;
  const preference = scheme;
  const colors = palettes[scheme];

  // Page background and native controls (scrollbars, date pickers) follow the scheme. A layout effect, so the
  // theme wipe's snapshot of the new theme already has them.
  useLayoutEffect(() => {
    document.body.style.backgroundColor = colors.canvas;
    document.body.style.fontFamily = fontFamily;
    document.documentElement.style.colorScheme = scheme;
  }, [scheme, colors]);

  const setPreference = useCallback((next: ThemePreference) => {
    setPicked(next);
    localStorage.setItem(KEY, next);
  }, []);

  const value = useMemo(
    () => ({ scheme, colors, preference, setPreference, shadow: (l: keyof typeof elevationByScheme.light) => ({ boxShadow: elevationByScheme[scheme][l] }) }),
    [scheme, colors, preference, setPreference],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
