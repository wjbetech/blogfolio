"use client";

import { useLayoutEffect, useRef } from "react";
import { useTheme } from "@/lib/theme";
import ThemeDrawer from "./ThemeDrawer";

export default function ThemePicker({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { themeId, setThemeById } = useTheme();
  const content = useRef<HTMLDivElement>(null);

  // Measure inside the lazy boundary so the content exists even on the first open.
  useLayoutEffect(() => {
    const element = content.current;
    if (!open || !element) return;

    const root = document.documentElement;
    const measure = () => root.style.setProperty("--theme-drawer-height", `${element.offsetHeight}px`);
    const updateScroll = () => root.style.setProperty("--theme-drawer-scroll", `${window.scrollY}px`);
    measure();
    updateScroll();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(element);
    window.addEventListener("scroll", updateScroll, { passive: true });

    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", updateScroll);
      root.style.removeProperty("--theme-drawer-height");
      root.style.removeProperty("--theme-drawer-scroll");
    };
  }, [open]);

  return (
    <ThemeDrawer contentRef={content} open={open} onClose={onClose} active={themeId} onSelect={setThemeById} />
  );
}
