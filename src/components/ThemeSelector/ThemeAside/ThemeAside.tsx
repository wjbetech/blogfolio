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
        title="Change theme"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={drawer === "initial" ? undefined : "theme-drawer"}
        onClick={() => setDrawer(open ? "closed" : "open")}
        className="group grid size-11 cursor-pointer place-items-center rounded-full text-link transition-colors hover:bg-bg-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link motion-reduce:transition-none max-md:border max-md:border-paragraph/20 max-md:bg-bg-200">
        <ColorPaletteIcon className="size-7 motion-safe:transition-transform motion-safe:group-hover:-rotate-12" aria-hidden />
      </button>
    </aside>
    <div className="theme-drawer-flow">
      {drawer !== "initial" && <ThemePicker open={open} onClose={() => setDrawer("closed")} />}
    </div>
  </>);
}
