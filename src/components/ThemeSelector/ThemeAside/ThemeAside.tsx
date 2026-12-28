"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import ColorPaletteIcon from "@/components/Icons/ColorPaletteIcon";

// Keep the picker, selection logic and palette data out of the initial bundle.
const ThemePicker = dynamic(() => import("../ThemeDrawer/ThemePicker"), {
  loading: () => <span className="sr-only" role="status">Loading themes…</span>
});

export default function ThemeAside({ className }: { className?: string }) {
  const [drawer, setDrawer] = useState<"initial" | "open" | "closed">("initial");
  const open = drawer === "open";

  return (<>
    <aside className={className} data-open={open} aria-label="Theme settings">
      <button
        type="button"
        aria-label="Theme settings"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={drawer === "initial" ? undefined : "theme-drawer"}
        onClick={() => setDrawer(open ? "closed" : "open")}
        className="grid size-11 cursor-pointer place-items-center rounded-full text-link hover:text-headline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-link">
        <ColorPaletteIcon className="size-6" />
      </button>
    </aside>
    <div className="theme-drawer-flow">
      {drawer !== "initial" && <ThemePicker open={open} onClose={() => setDrawer("closed")} />}
    </div>
  </>);
}
