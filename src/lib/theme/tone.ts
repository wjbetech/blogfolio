import type { ColorTheme } from "@/app/types/themes";

// Match the sky in the homepage landscape, even for saturated backgrounds.
export function themeTone(theme: ColorTheme): "light" | "dark" {
  const rgb = parseInt(theme["bg-100"].slice(1), 16);
  const brightness = .2126 * (rgb >> 16) + .7152 * ((rgb >> 8) & 255) + .0722 * (rgb & 255);
  return brightness < 128 ? "dark" : "light";
}
