"use client";

import { useRef, useEffect, useEffectEvent, type Ref } from "react";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import ThemeDrawerCarousel, { ThemeDrawerCarouselHandle } from "../ThemeCarousel/ThemeDrawerCarousel";
import UpArrowIcon from "../../Icons/UpArrowIcon";
import styles from "./ThemeDrawer.module.css";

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
  const carouselRef = useRef<ThemeDrawerCarouselHandle | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dismiss = useEffectEvent(onClose);

  useEffect(() => {
    if (!open) return;

    const container = containerRef.current;
    closeRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        dismiss();
      }

      if (e.key === "Tab") {
        const focusable = container?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable || focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          last.focus();
          e.preventDefault();
        } else if (!e.shiftKey && document.activeElement === last) {
          first.focus();
          e.preventDefault();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      // return focus to theme toggle button if present
      const toggle = document.querySelector<HTMLElement>("button[aria-label='Theme settings']");
      toggle?.focus();
    };
  }, [open]);

  useEffect(() => {
    if (open && active) carouselRef.current?.scrollToActive();
  }, [open, active]);

  return (
    <div
      ref={containerRef}
      id="theme-drawer"
      role="dialog"
      inert={!open}
      aria-hidden={!open}
      aria-modal="true"
      aria-labelledby="theme-drawer-title"
      style={{ height: "var(--theme-drawer-height, 0px)" }}
      className={`${className} relative shrink-0 overflow-clip bg-bg-200 shadow-[inset_0_-2px_0_var(--accent-300)] transition-opacity duration-[400ms] ease-in-out motion-reduce:transition-none ${
        open ? "opacity-100" : "opacity-0"
      }`}>
      <div ref={contentRef} className={styles.drawerGrid}>
        <div className={styles.carouselControls}>
          <button
            type="button"
            aria-label="Scroll themes left"
            onClick={() => carouselRef.current?.scrollLeft()}
            className="grid size-11 place-items-center cursor-pointer text-link hover:text-headline">
            <IconChevronLeft size={20} aria-hidden />
          </button>
          <h3 id="theme-drawer-title" className="text-xl font-semibold text-headline text-center">
            Themes
          </h3>
          <button
            type="button"
            aria-label="Scroll themes right"
            onClick={() => carouselRef.current?.scrollRight()}
            className="grid size-11 place-items-center cursor-pointer text-link hover:text-headline">
            <IconChevronRight size={20} aria-hidden />
          </button>
        </div>

        <div className={styles.carouselArea}>
          <ThemeDrawerCarousel ref={carouselRef} active={active} onSelect={onSelect} />
        </div>
      </div>

      <button
        type="button"
        ref={closeRef}
        onClick={onClose}
        aria-label="Close theme drawer"
        className={`${styles.closeButton} flex items-center justify-center cursor-pointer text-headline shrink-0`}>
        <UpArrowIcon />
      </button>
    </div>
  );
}
