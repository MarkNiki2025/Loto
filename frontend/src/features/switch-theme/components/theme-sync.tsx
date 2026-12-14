"use client";

import { useEffect } from "react";
import { applyTheme, subscribeToSystemTheme, useThemeStore } from "../model/theme-store";

export function ThemeSync() {
  const theme = useThemeStore((state) => state.theme);

  useEffect(() => {
    applyTheme(theme);
    if (theme !== "system") return;
    return subscribeToSystemTheme(() => applyTheme("system"));
  }, [theme]);

  return null;
}
