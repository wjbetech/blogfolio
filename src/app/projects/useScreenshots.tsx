"use client";

import Image from "next/image";
import { type KeyboardEvent, type PointerEvent, useCallback, useRef, useState } from "react";
import styles from "./Projects.module.css";

// Leave extra resolution for small text in screenshots on 1x desktop displays.
const sizes = [
  "(max-width: 480px) calc(100vw - 40px)",
  "(max-width: 767px) calc(100vw - 56px)",
  "(max-resolution: 1dppx) and (max-width: 1100px) 100vw",
  "(max-resolution: 1dppx) min(70vw, 1200px)",
  "(max-width: 1100px) 68vw",
  "min(50vw, 856px)"
].join(", ");

export function useScreenshots(images: string[], eager: boolean, interactive = true) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(0);
  const [direction, setDirection] = useState(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const dragged = useRef(false);
  const stacked = interactive && images.length > 1;

  const swipeRef = useCallback((node: HTMLElement | null) => {
    if (!node || !stacked) return;
    // A native horizontal fling can swallow the next tap. Only claim a
    // single-finger swipe, leaving vertical scroll and pinch zoom to the browser.
    function handleMove(event: TouchEvent) {
      if (!start.current || !event.cancelable || event.touches.length !== 1) return;
      const { clientX, clientY } = event.touches[0];
      const dx = Math.abs(clientX - start.current.x);
      if (dx > 10 && dx > Math.abs(clientY - start.current.y)) event.preventDefault();
    }
    node.addEventListener("touchmove", handleMove, { passive: false });
    return () => node.removeEventListener("touchmove", handleMove);
  }, [stacked]);

  function select(next: number) {
    setDirection(Math.sign(next - index));
    setIndex(next);
  }

  function turn(step: number) {
    setDirection(step);
    setIndex(current => (current + step + images.length) % images.length);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (!stacked || event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      turn(event.key === "ArrowRight" ? 1 : -1);
    }
  }

  function finishDrag(event: PointerEvent<HTMLElement>) {
    if (!start.current || !event.isPrimary) return;
    const distance = event.clientX - start.current.x;
    start.current = null;
    event.currentTarget.style.removeProperty("--drag");
    if (event.type === "pointercancel") return;
    dragged.current = Math.abs(distance) > 10;
    if (Math.abs(distance) > 40) turn(distance < 0 ? 1 : -1);
  }

  const gestures = {
    "data-stacked": stacked,
    draggable: false,
    onPointerDown(event: PointerEvent<HTMLElement>) {
      dragged.current = false;
      if (!stacked || !event.isPrimary || event.button !== 0) return;
      start.current = { x: event.clientX, y: event.clientY };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      if (!start.current || !event.isPrimary) return;
      const drag = Math.tanh((event.clientX - start.current.x) / 100);
      event.currentTarget.style.setProperty("--drag", String(drag));
    },
    onPointerCancel: finishDrag,
    onPointerUp: finishDrag,
    onClickCapture(event: React.MouseEvent<HTMLElement>) {
      if (dragged.current && event.detail > 0) {
        event.preventDefault();
        event.stopPropagation();
      }
    }
  };

  const image = (
    <span ref={swipeRef} className={styles.print} data-direction={direction}>
      {/* Keep the current shot in place until the requested one has decoded. */}
      {(images.length ? images : ["/images/assets/placeholder.png"]).map((src, i) =>
        i === visible || i === index ? (
          <Image
            key={src}
            src={src}
            alt=""
            fill
            sizes={sizes}
            draggable={false}
            loading={eager || i !== visible ? "eager" : "lazy"}
            fetchPriority={eager || i !== visible ? "high" : "low"}
            className={i === visible ? styles.shot : styles.pending}
            onLoad={i === index && i !== visible ? () => setVisible(i) : undefined}
          />
        ) : null
      )}
    </span>
  );

  return { index, stacked, select, turn, onKeyDown, gestures, swipeRef, image };
}
