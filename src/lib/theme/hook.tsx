"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { loadSavedThemeId, saveThemeId } from "./storage";
import { setThemeAttribute } from "./dom";
import { ColorThemes } from "./palettes";
import type { ColorTheme } from "@/app/types/themes";

export type UseThemeResult = {
  theme: ColorTheme | null;
  themeId: string | null;
  setThemeById: (id: string) => void;
  setTheme: (theme: ColorTheme) => void;
  clearTheme: () => void;
  themes: ColorTheme[];
};

const DEFAULT_THEME_ID = ColorThemes.length > 0 ? ColorThemes[0].id : null;

function isKnownThemeId(id: string | null): boolean {
  return id !== null && ColorThemes.some((theme) => theme.id === id);
}

export default function useTheme(): UseThemeResult {
  const [selectedId, setThemeId] = useState<string | null>(null);
  const themeId = selectedId ?? DEFAULT_THEME_ID;

  // The pre-paint script has already applied the saved theme. Never write the
  // default over it while the first storage read is still being reconciled.
  useEffect(() => {
    const saved = loadSavedThemeId();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- storage isn't available during SSR
    setThemeId(isKnownThemeId(saved) ? saved : DEFAULT_THEME_ID);
  }, []);

  // derive current theme from id
  const theme = useMemo(() => {
    if (!themeId) return null;
    return ColorThemes.find((t) => t.id === themeId) ?? null;
  }, [themeId]);

  const setThemeById = useCallback((id: string) => {
    if (isKnownThemeId(id)) {
      setThemeId(id);
    }
  }, []);

  const setTheme = useCallback((t: ColorTheme) => {
    setThemeId(t.id);
  }, []);

  // Clearing reverts to the welcome default rather than leaving stale styles
  const clearTheme = useCallback(() => {
    setThemeId(DEFAULT_THEME_ID);
  }, []);

  // Keep the DOM attribute and storage in sync with the selected theme
  useEffect(() => {
    if (!selectedId) return;
    setThemeAttribute(selectedId);
    saveThemeId(selectedId);
  }, [selectedId]);

  return {
    theme,
    themeId,
    setThemeById,
    setTheme,
    clearTheme,
    themes: ColorThemes
  };
}
