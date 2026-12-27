"use client";

import { useEffect, useRef, useState } from "react";
import { IconPlayerPause, IconPlayerPlay } from "@tabler/icons-react";
import styles from "./StudioHomepage.module.css";
import type { Scene, Update } from "./LandscapeRenderer";

// The palette data uses six-digit hex. Judge the background, not the accent hue.
function isDarkBackground(hex: string) {
  const rgb = parseInt(hex.slice(1), 16);
  return .2126 * (rgb >> 16) + .7152 * ((rgb >> 8) & 255) + .0722 * (rgb & 255) < 128;
}

const lags = [.09, .05, .05, .012];

export default function HeroLandscape() {
  const container = useRef<HTMLDivElement>(null);
  const playback = useRef<(paused: boolean) => void>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const host = container.current;
    if (!host || typeof ResizeObserver === "undefined") return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let worker: Worker | undefined;
    let render: ((update: Update) => void) | undefined;
    let scene: Scene | undefined;
    let needsRefresh = false;
    let disposed = false, visible = false, stopped = false, playing = false, moving = false;
    let scroll = 0, frame = 0, last = 0;

    function mount(target: HTMLElement) {
      const canvases = lags.map(() => document.createElement("canvas"));
      target.replaceChildren(...canvases);
      return canvases;
    }
    let layers = mount(host);

    function position() {
      layers.forEach((canvas, i) => {
        canvas.style.transform = "translateY(" + scroll * lags[i] + "px)";
      });
    }
    function follow(now: number) {
      frame = 0;
      if (!playing || !scene) return;
      const delta = Math.min(scene.h, Math.max(0, window.scrollY)) - scroll;
      const fast = Math.abs(delta) > 32;
      if (fast !== moving) {
        moving = fast;
        render?.({ moving });
      }
      const easing = 1 - Math.exp(-Math.min(60, now - last) / 150);
      last = now;
      scroll += Math.abs(delta) < .1 ? delta : delta * easing;
      position();
      if (Math.abs(delta) >= .1) frame = requestAnimationFrame(follow);
    }
    function onScroll() {
      if (playing && !frame) frame = requestAnimationFrame(follow);
    }
    function sync() {
      if (needsRefresh && visible && !document.hidden) refresh();
      playing = visible && !document.hidden && !stopped && !reduced.matches;
      if (reduced.matches) {
        scroll = 0;
        position();
      }
      host?.parentElement?.toggleAttribute("data-playing", playing);
      render?.({ playing });
      onScroll();
    }
    function refresh() {
      if (!host) return;
      // A resize or palette change below the fold can wait until the hero returns.
      needsRefresh = !visible || document.hidden;
      if (needsRefresh) return;
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      const style = getComputedStyle(document.documentElement);
      const token = (name: string) => style.getPropertyValue("--" + name).trim();
      const mist = token("bg-100");
      const colors = { ink: token("headline"), mist, dark: isDarkBackground(mist), jade: token("accent-100"),
        gold: token("accent-200"), violet: token("accent-300") };
      host.toggleAttribute("data-dark", colors.dark);
      const mobile = w < 768;
      const ratio = Math.min(devicePixelRatio, mobile ? 2 : 1.5);
      const unit = Math.min(w / 1120, h / 720, 1.7);
      const horizon = h * (mobile ? .79 : .7);
      // Skip transparent rows above the sun's halo, tower and tallest seed heads.
      // Weather still needs the entire sky. Align each crop to a backing pixel.
      const offsets = [
        horizon - (123 + 265) * unit,
        horizon - 214 * unit,
        0,
        h * (mobile ? .75 : .55) - 10,
      ].map(top => Math.max(0, Math.floor((top - 2) * ratio) / ratio));
      layers.forEach((canvas, i) => {
        canvas.style.top = offsets[i] + "px";
        canvas.style.height = h - offsets[i] + "px";
      });
      scene = { w, h, colors, ratio, unit, horizon, offsets };
      render?.({ scene });
      onScroll();
    }

    async function fallback() {
      worker?.terminate();
      worker = undefined;
      render = undefined;
      const { createRenderer } = await import("./LandscapeRenderer");
      if (disposed || !host) return;
      // A transferred canvas cannot be reclaimed after a worker error.
      layers = mount(host);
      position();
      render = createRenderer(layers);
      refresh();
      render({ moving });
      render({ playing });
    }
    if (typeof Worker !== "undefined" && typeof OffscreenCanvas !== "undefined" && "transferControlToOffscreen" in layers[0]) {
      try {
        worker = new Worker(new URL("./landscape.worker.ts", import.meta.url));
        worker.onerror = fallback;
        const surfaces = layers.map(canvas => canvas.transferControlToOffscreen());
        worker.postMessage({ layers: surfaces }, surfaces);
        render = update => worker?.postMessage(update);
      } catch {
        void fallback();
      }
    } else void fallback();

    playback.current = value => { stopped = value; sync(); };
    const size = new ResizeObserver(refresh);
    const theme = new MutationObserver(refresh);
    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, { rootMargin: "120px 0px" });
    size.observe(host);
    viewport.observe(host);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      disposed = true;
      playback.current = null;
      size.disconnect();
      theme.disconnect();
      viewport.disconnect();
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      render?.({ playing: false });
      worker?.terminate();
      host.replaceChildren();
    };
  }, []);

  useEffect(() => { playback.current?.(paused); }, [paused]);

  return <>
    <div className={styles.scene} aria-hidden="true">
      <div className={styles.clouds} />
      <div className={styles.layers} ref={container} />
    </div>
    <button className={styles.pause} type="button" aria-label={paused ? "Play animation" : "Pause animation"} onClick={() => setPaused(!paused)}>
      {paused ? <IconPlayerPlay size={16}/> : <IconPlayerPause size={16}/>}
    </button>
  </>;
}
