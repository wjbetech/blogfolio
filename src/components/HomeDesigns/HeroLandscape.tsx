"use client";

import { useEffect, useRef, useState } from "react";
import { IconPlayerPause, IconPlayerPlay } from "@tabler/icons-react";
import styles from "./StudioHomepage.module.css";
import { landscapeLayout, type Scene } from "./LandscapeScene";
import type { Update } from "./LandscapeRenderer";

const lags = [.09, .05, .05, .012];

export default function HeroLandscape() {
  const container = useRef<HTMLDivElement>(null);
  const playback = useRef<(paused: boolean) => void>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const host = container.current;
    if (!host || typeof ResizeObserver === "undefined") return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const layerEvents = new AbortController();
    let worker: Worker | undefined;
    let render: ((update: Update) => void) | undefined;
    let scene: Scene | undefined;
    let needsRefresh = false;
    let disposed = false, visible = false, stopped = false, playing = false, moving = false;
    let scroll = 0, frame = 0, last = 0;

    const createLayers = () => lags.map(() => document.createElement("canvas"));
    let layers = createLayers();

    // Keep the preview until the renderer has actually drawn the first scene.
    // Transferred canvases can otherwise expose blank surfaces on mobile.
    function reveal() {
      if (disposed || !host || host.firstChild === layers[0]) return;
      host.replaceChildren(...layers);
    }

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
      const colors = { ink: token("headline"), mist, dark: style.colorScheme === "dark", jade: token("accent-100"),
        gold: token("accent-200"), violet: token("accent-300") };
      host.dataset.tone = colors.dark ? "dark" : "light";
      const layout = landscapeLayout(w, h, Math.min(devicePixelRatio, w < 768 ? 2 : 1.5));
      layers.forEach((canvas, i) => {
        canvas.style.top = layout.offsets[i] + "px";
        canvas.style.height = h - layout.offsets[i] + "px";
      });
      scene = { ...layout, colors };
      render?.({ scene });
      onScroll();
    }

    // On phones a transferred surface can stay white even after a successful
    // worker paint. Use ordinary 2D canvases in both phone orientations.
    const phone = matchMedia("(max-width: 767px), (pointer: coarse) and (max-height: 767px)").matches;
    async function renderInPage() {
      if (worker) worker.onmessage = null;
      worker?.terminate();
      worker = undefined;
      render = undefined;
      const { createRenderer, hasPaintedSky } = await import("./LandscapeRenderer");
      if (disposed || !host) return;
      // A transferred canvas cannot be reclaimed after a worker error.
      if (!phone) layers = createLayers();
      position();
      const draw = createRenderer(layers);
      let ready = false;
      function showPreview() {
        ready = false;
        draw({ playing: false });
        host?.replaceChildren();
      }
      for (const layer of layers) {
        layer.addEventListener("contextlost", showPreview, { signal: layerEvents.signal });
        layer.addEventListener("contextrestored", refresh, { signal: layerEvents.signal });
      }
      render = update => {
        if ("scene" in update) {
          if (layers.some(layer => {
            const ctx = layer.getContext("2d");
            return !ctx || ctx.isContextLost?.();
          })) {
            showPreview();
            return;
          }
          draw(update);
          if (phone && !hasPaintedSky(layers[0])) {
            showPreview();
            return;
          }
          ready = true;
          reveal();
          draw({ playing });
        } else if (ready) draw(update);
      };
      refresh();
      render({ moving });
    }
    if (!phone && typeof Worker !== "undefined" && typeof OffscreenCanvas !== "undefined" && "transferControlToOffscreen" in layers[0]) {
      try {
        worker = new Worker(new URL("./landscape.worker.ts", import.meta.url));
        worker.onmessage = ({ data }) => {
          if (data === "painted") reveal();
        };
        worker.onerror = renderInPage;
        const surfaces = layers.map(canvas => canvas.transferControlToOffscreen());
        worker.postMessage({ layers: surfaces }, surfaces);
        render = update => worker?.postMessage(update);
      } catch {
        void renderInPage();
      }
    } else void renderInPage();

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
      layerEvents.abort();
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
