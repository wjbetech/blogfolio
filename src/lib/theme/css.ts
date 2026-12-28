import { ColorThemes } from "./palettes";
import { themeTone } from "./tone";
import type { ColorTheme } from "@/app/types/themes";

function themeVarLines(theme: ColorTheme): string {
  const variables = Object.entries(theme)
    .filter(([key]) => key !== "id" && key !== "name")
    .map(([key, value]) => `--${key}:${value}`);
  return `color-scheme:${themeTone(theme)};${variables.join(";")}`;
}

/**
 * Deep module implementation: CSS generation hidden behind the theme seam.
 * Single source of truth for every theme as a [data-theme] block.
 * A :root block mirroring the welcome theme acts as fallback default.
 */
export function getThemeCss(): string {
  const welcome = ColorThemes.find((theme) => theme.id === "welcome") ?? ColorThemes[0];
  const blocks = ColorThemes.map((theme) => `[data-theme="${theme.id}"]{${themeVarLines(theme)}}`);
  return `:root{${themeVarLines(welcome)}}${blocks.join("")}`;
}

// Deprecated alias for callers still importing buildThemeCss
export const buildThemeCss = getThemeCss;
