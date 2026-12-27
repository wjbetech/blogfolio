"use client";

import { useRef, useImperativeHandle, forwardRef } from "react";
import PaletteItem, { PALETTE_CARD_WIDTH } from "../../Palettes/Palette";
import { ColorThemes } from "@/lib/theme";
import { themeToPalette } from "@/lib/themePalette";
import useCarouselDrag from "@/hooks/useCarouselDrag";

type Props = {
  active?: string | null;
  onSelect: (id: string) => void;
};

export type ThemeDrawerCarouselHandle = {
  scrollLeft: () => void;
  scrollRight: () => void;
  scrollToActive: () => void;
};

const palettes = ColorThemes.map(themeToPalette);
const scrollDistance = PALETTE_CARD_WIDTH + 16; // gap-4

function scrollBehavior(): ScrollBehavior {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
}

const ThemeDrawerCarousel = forwardRef<ThemeDrawerCarouselHandle, Props>(({ active, onSelect }, ref) => {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const dragHandlers = useCarouselDrag(scrollerRef);

  useImperativeHandle(ref, () => ({
    scrollLeft: () => scrollerRef.current?.scrollBy({ left: -scrollDistance, behavior: scrollBehavior() }),
    scrollRight: () => scrollerRef.current?.scrollBy({ left: scrollDistance, behavior: scrollBehavior() }),
    scrollToActive() {
      const container = scrollerRef.current;
      const target = container?.querySelector<HTMLElement>(`[data-palette-id="${active}"]`);
      if (!container || !target) return;

      // Only scroll horizontally, even while the drawer is expanding.
      const left = target.offsetLeft + (target.offsetWidth - container.clientWidth) / 2;
      container.scrollTo?.({ left, behavior: scrollBehavior() });
    }
  }), [active]);

  return (
    <div>
      <div
        ref={scrollerRef}
        {...dragHandlers}
        className="relative flex gap-4 overflow-x-auto themed-scrollbar pt-1.5 pb-4 px-6 cursor-grab active:cursor-grabbing select-none"
        style={{
          WebkitOverflowScrolling: "touch",
          scrollSnapType: "x mandatory",
          touchAction: "pan-y"
        }}>
        {palettes.map((palette) => (
          <div key={palette.id} className="flex-none" data-palette-id={palette.id} style={{ scrollSnapAlign: "center" }}>
            <PaletteItem palette={palette} onSelect={onSelect} selected={active === palette.id} />
          </div>
        ))}
      </div>
    </div>
  );
});

ThemeDrawerCarousel.displayName = "ThemeDrawerCarousel";

export default ThemeDrawerCarousel;
