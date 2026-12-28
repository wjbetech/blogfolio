"use client";

import { useRef, useImperativeHandle, useLayoutEffect, useState, forwardRef, type KeyboardEvent } from "react";
import type { ColorTheme } from "@/app/types/themes";
import Palette from "../../Palettes/Palette";
import useCarouselDrag from "@/hooks/useCarouselDrag";
import styles from "./ThemeDrawerCarousel.module.css";

export type VisibleRange = { first: number; last: number };

type Props = {
  themes: ColorTheme[];
  range: VisibleRange;
  active?: string | null;
  onSelect: (id: string) => void;
  onRangeChange: (range: VisibleRange) => void;
};

export type ThemeDrawerCarouselHandle = {
  scrollLeft: () => void;
  scrollRight: () => void;
  scrollToActive: (immediate?: boolean) => void;
};

function scrollBehavior(): ScrollBehavior {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
}

// Use rendered positions so paging and the counter follow the responsive grid.
function measure(track: HTMLElement) {
  const [one, two] = track.children as HTMLCollectionOf<HTMLElement>;
  const step = two && two.offsetLeft - one.offsetLeft;
  if (!step) return { start: 0, count: 1, step: 0 };
  const count = Math.max(1, Math.round(track.clientWidth / step));
  const start = Math.max(0, Math.min(Math.round(track.scrollLeft / step), track.childElementCount - count));
  return { start, count, step };
}

const ThemeDrawerCarousel = forwardRef<ThemeDrawerCarouselHandle, Props>(function ThemeDrawerCarousel(
  { themes, range, active, onSelect, onRangeChange }, ref
) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const drag = useCarouselDrag(scrollerRef);
  const [focusedId, setFocusedId] = useState<string>();

  useLayoutEffect(() => {
    const track = scrollerRef.current;
    if (!track) return;
    let first = 0, last = 0;
    const updateRange = () => {
      const { start, count } = measure(track);
      if (first === start + 1 && last === start + count) return;
      first = start + 1;
      last = start + count;
      onRangeChange({ first, last: Math.min(last, themes.length) });
    };
    updateRange();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(updateRange);
    observer?.observe(track);
    track.addEventListener("scroll", updateRange);
    return () => {
      observer?.disconnect();
      track.removeEventListener("scroll", updateRange);
    };
  }, [themes, onRangeChange]);

  useImperativeHandle(ref, () => {
    function page(direction: number) {
      const track = scrollerRef.current;
      if (!track) return;
      const { count, step } = measure(track);
      track.scrollBy({ left: direction * count * step, behavior: scrollBehavior() });
    }
    return {
      scrollLeft: () => page(-1),
      scrollRight: () => page(1),
      scrollToActive(immediate) {
        const track = scrollerRef.current;
        if (!track) return;
        const { step, count } = measure(track);
        const index = themes.findIndex(theme => theme.id === active);
        const start = Math.max(0, index - Math.floor(count / 2));
        track.scrollTo?.({ left: start * step, behavior: immediate ? "instant" : scrollBehavior() });
      }
    };
  }, [active, themes]);

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    const track = event.currentTarget;
    const index = themes.findIndex(theme => theme.id === (event.target as HTMLElement).dataset.paletteId);
    if (index < 0) return;
    let next: number;
    switch (event.key) {
      case "ArrowLeft": next = Math.max(index - 1, 0); break;
      case "ArrowRight": next = Math.min(index + 1, themes.length - 1); break;
      case "Home": next = 0; break;
      case "End": next = themes.length - 1; break;
      default: return;
    }
    event.preventDefault();
    const target = track.children[next] as HTMLButtonElement;
    target.focus({ preventScroll: true });
    const { start, count, step } = measure(track);
    if (next < start || next >= start + count) {
      track.scrollTo?.({ left: (next < start ? next : next - count + 1) * step, behavior: "instant" });
    }
  }

  // One Tab stop for the whole row. Arrow keys browse without applying a theme.
  const visible = themes.slice(range.first - 1, range.last);
  const tabStop = focusedId ?? visible.find(theme => theme.id === active)?.id ?? visible[0]?.id;
  return (
    <div
      ref={scrollerRef}
      role="group"
      aria-label="Theme palettes"
      className={`${styles.track} no-scrollbar`}
      {...drag}
      onPointerDown={event => {
        if (event.pointerType === "mouse") drag.onPointerDown(event);
      }}
      onClickCapture={event => {
        if (event.detail) drag.onClickCapture(event);
      }}
      onKeyDown={navigate}
      onFocus={event => setFocusedId(event.target.dataset.paletteId)}
      onBlur={() => setFocusedId(undefined)}
    >
      {themes.map(theme => (
        <Palette
          key={theme.id}
          theme={theme}
          tabIndex={tabStop === theme.id ? 0 : -1}
          selected={active === theme.id}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
});

export default ThemeDrawerCarousel;
