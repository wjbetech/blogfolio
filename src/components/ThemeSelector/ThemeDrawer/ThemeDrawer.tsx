"use client";

import { useRef, useEffect, useLayoutEffect, useState, useEffectEvent, type Ref } from "react";
import { IconChevronLeft, IconChevronRight, IconMoon, IconSun, IconX } from "@tabler/icons-react";
import { ColorThemes, themeTone } from "@/lib/theme";
import ThemeDrawerCarousel, { type ThemeDrawerCarouselHandle, type VisibleRange } from "../ThemeCarousel/ThemeDrawerCarousel";
import styles from "./ThemeDrawer.module.css";

const filters = {
  All: ColorThemes,
  Light: ColorThemes.filter(theme => themeTone(theme) === "light"),
  Dark: ColorThemes.filter(theme => themeTone(theme) === "dark")
};
type Filter = keyof typeof filters;

export default function ThemeDrawer({
  open,
  onClose,
  onSelect,
  active,
  contentRef,
  className = ""
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (id: string) => void;
  active?: string | null;
  contentRef?: Ref<HTMLDivElement>;
  className?: string;
}) {
  const carouselRef = useRef<ThemeDrawerCarouselHandle>(null);
  const containerRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [filter, setFilter] = useState<Filter>("All");
  const [range, setRange] = useState<VisibleRange>({ first: 1, last: 1 });
  const themes = filters[filter];
  const atStart = range.first <= 1;
  const atEnd = range.last >= themes.length;
  const dismiss = useEffectEvent(onClose);

  useEffect(() => {
    const dialog = containerRef.current;
    if (!open || !dialog) return;
    dialog.showModal();
    closeRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        dismiss();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      dialog.close();
      document.querySelector<HTMLElement>("button[aria-label='Theme settings']")?.focus({ preventScroll: true });
    };
  }, [open]);

  const previous = useRef<Filter | null>(null);
  useLayoutEffect(() => {
    if (open && active) carouselRef.current?.scrollToActive(previous.current !== filter);
    previous.current = open ? filter : null;
  }, [open, active, filter]);

  return (
    <dialog
      ref={containerRef}
      id="theme-drawer"
      inert={!open}
      aria-hidden={!open}
      aria-modal="true"
      aria-labelledby="theme-drawer-title"
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => {
        if (event.target === event.currentTarget && event.clientY >= event.currentTarget.clientHeight) onClose();
      }}
      onClose={() => setFilter("All")}
      style={{ height: "var(--theme-drawer-height, 0px)" }}
      className={`${styles.drawer} ${className} ${open ? "opacity-100" : "opacity-0"}`}
    >
      <div ref={contentRef} className={styles.inner}>
        <div className={styles.toolbar}>
          <h2 id="theme-drawer-title">Themes</h2>
          <div className={styles.filters} role="group" aria-label="Filter themes">
            {(["All", "Light", "Dark"] as const).map(tone => (
              <button
                key={tone}
                type="button"
                aria-label={tone}
                aria-pressed={filter === tone}
                onClick={() => setFilter(tone)}
              >
                {tone === "Light" && <IconSun size={17} aria-hidden />}
                {tone === "Dark" && <IconMoon size={16} aria-hidden />}
                <span>{tone}</span>
              </button>
            ))}
          </div>
          <div className={styles.controls}>
            <span className={styles.range} aria-live="polite" aria-atomic="true">
              {range.first}–{range.last} / {themes.length}
            </span>
            <button
              type="button"
              aria-label="Scroll themes left"
              aria-disabled={atStart}
              onClick={() => !atStart && carouselRef.current?.scrollLeft()}
            >
              <IconChevronLeft size={20} aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Scroll themes right"
              aria-disabled={atEnd}
              onClick={() => !atEnd && carouselRef.current?.scrollRight()}
            >
              <IconChevronRight size={20} aria-hidden />
            </button>
            <button
              type="button"
              ref={closeRef}
              onClick={onClose}
              aria-label="Close theme drawer"
              className={styles.closeButton}
            >
              <IconX size={21} aria-hidden />
            </button>
          </div>
        </div>
        <ThemeDrawerCarousel
          ref={carouselRef}
          themes={themes}
          range={range}
          active={active}
          onSelect={onSelect}
          onRangeChange={setRange}
        />
      </div>
    </dialog>
  );
}
