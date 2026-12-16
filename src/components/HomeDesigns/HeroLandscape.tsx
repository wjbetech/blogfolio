"use client";

import { useEffect, useRef, useState } from "react";
import { IconPlayerPause, IconPlayerPlay } from "@tabler/icons-react";
import { breeze, createFlags, createWeather } from "./LandscapeDetails";
import { temple, paintTemple } from "./Temple";
import styles from "./StudioHomepage.module.css";

type Paint = CanvasRenderingContext2D;
type Palette = { ink: string; mist: string; jade: string; gold: string; violet: string; dark: boolean };

// Repeatable terrain and wind phases keep the landscape stable across palette changes.
function randomSource() {
  let seed = 721;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

// Mix opaque paints instead of letting distant silhouettes show through nearer ones.
function mix(a: string, b: string, percent: number) {
  return "color-mix(in srgb, " + a + " " + percent + "%, " + b + ")";
}

// The palette data uses six-digit hex. Judge the background, not the accent hue.
function isDarkBackground(hex: string) {
  const rgb = parseInt(hex.slice(1), 16);
  return .2126 * (rgb >> 16) + .7152 * ((rgb >> 8) & 255) + .0722 * (rgb & 255) < 128;
}

function pine(path: Path2D, x: number, y: number, height: number) {
  path.moveTo(x, y - height);
  path.lineTo(x + height * .17, y - height * .41);
  path.lineTo(x + height * .09, y - height * .44);
  path.lineTo(x + height * .26, y);
  path.lineTo(x - height * .26, y);
  path.lineTo(x - height * .09, y - height * .44);
  path.lineTo(x - height * .17, y - height * .41);
  path.closePath();
}

function paintTower(ctx: Paint, body: string, light: string) {
  const glass = "#263044";
  const column = ctx.createLinearGradient(-4, 0, 4, 0);
  column.addColorStop(0, glass);
  column.addColorStop(.66, body);
  column.addColorStop(1, light);
  ctx.fillStyle = column;
  ctx.fill(new Path2D("M-5 2 L-2.5 -98 H2.5 L5 2 Z"));
  ctx.fillStyle = body;
  ctx.fillRect(-1, -184, 2, 84);
  ctx.fillRect(-2, -152, 4, 50);
  for (const y of [-153, -144, -135, -126]) {
    ctx.fillRect(-3, y, 6, 1.5);
  }
  ctx.fill(new Path2D("M-8 -121 H8 L12 -114 V-103 L6 -97 H-6 L-12 -103 V-114 Z"));
  ctx.fillRect(-7, -85, 14, 3);
  ctx.fillStyle = glass;
  ctx.fillRect(-13, -115, 26, 10);
  ctx.fillRect(-10, -102, 20, 2);
  ctx.fillStyle = light;
  ctx.fillRect(-13, -115, 26, 1);
  ctx.fillRect(-7, -85, 14, .8);
  for (let x = -11; x <= 10; x += 3) {
    ctx.globalAlpha = .25 + (x + 11) / 32;
    ctx.fillRect(x, -112, 2, 4);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#db6040";
  ctx.fillRect(-1.5, -159, 3, 2);
}

function paintHorizon(sky: Paint, city: Paint, w: number, h: number, colors: Palette) {
  const random = randomSource();
  const { ink, mist, jade, gold, violet } = colors;
  const shade = colors.dark ? mix(mist, "#0c1120", 50) : ink;
  const mobile = w < 768;
  const unit = Math.min(w / 1120, h / 720, 1.7);
  const horizon = h * (mobile ? .79 : .7);
  sky.clearRect(0, 0, w, h);
  sky.save();

  // A low sun and its haze sit behind the mountain ridges.
  // Leave room for the centered copy beside the sun on smaller desktops.
  const offset = colors.dark && !mobile ? Math.min(.23, Math.max(.195, .195 + (w - 960) / 8000)) : .23;
  const sunX = w * (mobile ? .265 : offset), sunY = horizon - 123 * unit;
  const sunlight = mix("#ffce85", gold, 81);
  const halo = sky.createRadialGradient(sunX, sunY, 0, sunX, sunY, (colors.dark ? 230 : 265) * unit);
  halo.addColorStop(0, "#fff6cb");
  halo.addColorStop(.21, sunlight);
  halo.addColorStop(.48, "rgba(255,216,157,.36)");
  halo.addColorStop(1, "rgba(255,216,157,0)");
  sky.fillStyle = halo;
  sky.globalAlpha = colors.dark ? .52 : .64;
  sky.fillRect(0, 0, w, h);
  const disc = sky.createLinearGradient(0, sunY - 48 * unit, 0, sunY + 48 * unit);
  disc.addColorStop(0, "#fffef2");
  disc.addColorStop(1, "#ffda95");
  sky.fillStyle = disc;
  sky.globalAlpha = 1;
  sky.beginPath();
  sky.arc(sunX, sunY, 48 * unit, 0, Math.PI * 2);
  sky.fill();

  const texture = randomSource();
  for (let layer = 0; layer < 4; layer++) {
    const color = mix([violet, jade, violet, ink][layer], mist, colors.dark ? 24 + layer * 4 : 22 + layer * 12);
    const ridge = new Path2D();
    const heights: number[] = [];
    for (let x = 0; x <= w + 2; x += 2) {
      const t = x / w;
      const peaks = 24 * Math.sin(t * 17 + layer * 2) + 8 * Math.sin(t * 56 + layer)
        + 3 * Math.cos(t * 131) + random() * 2;
      const y = horizon + unit * (peaks + layer * 40 - 122 * Math.abs(2 * t - 1) - 18);
      heights.push(y);
      ridge.lineTo(x, y);
    }
    const land = new Path2D(ridge);
    land.lineTo(w, h);
    land.lineTo(0, h);
    sky.save();
    sky.clip(land);
    const shade = sky.createLinearGradient(sunX - unit * 150, 0, sunX + unit * 250, 0);
    shade.addColorStop(0, colors.dark ? "rgba(10,12,24,.18)" : "rgba(10,12,24,.04)");
    shade.addColorStop(.48, "rgba(10,12,24,.13)");
    shade.addColorStop(1, "rgba(10,12,24,.35)");
    sky.fillStyle = color;
    sky.fillRect(0, 0, w, h);
    sky.fillStyle = shade;
    sky.fillRect(0, 0, w, h);

    // Project broken rock faces down the slope, lighting the sides facing the sun.
    for (let i = 0; i + 9 < heights.length; i += 4) {
      const x = i * 2;
      const slope = (heights[i + 8] - heights[i]) / 16;
      const lit = slope * (sunX - x) > 0;
      sky.fillStyle = lit ? "#fff0cc" : shade;
      sky.globalAlpha = (.025 + texture() * .10) * Math.min(1, Math.abs(slope) * 2);
      sky.beginPath();
      sky.moveTo(x, heights[i] - 2);
      sky.lineTo(x + 16, heights[i + 8] - 2);
      sky.lineTo(x + (texture() - .5) * 54, heights[i] + unit * (24 + texture() * 80));
      sky.fill();
    }
    const fog = sky.createLinearGradient(0, horizon + unit * (layer * 40 - 126), 0, horizon + unit * (layer * 40 + 18));
    fog.addColorStop(0, mist + "00");
    fog.addColorStop(1, mist);
    sky.globalAlpha = colors.dark ? .12 : .51;
    sky.fillStyle = fog;
    sky.fillRect(0, 0, w, h);
    sky.globalAlpha = (colors.dark ? .44 : .64) - layer * (colors.dark ? .09 : .13);
    sky.fillStyle = halo;
    sky.fillRect(0, 0, w, h);
    sky.strokeStyle = sunlight;
    sky.lineWidth = 1.6;
    sky.globalAlpha = .26;
    sky.stroke(ridge);
    sky.restore();
    if (layer >= 2) {
      const trees = new Path2D();
      for (let i = 0; i < heights.length; i++) {
        const grove = Math.sin(i * .071 + layer) + Math.cos(i * .019);
        if (grove > -.3) pine(trees, i * 2, heights[i] + 1, unit * (2 + grove * 2 + texture() * 4));
      }
      sky.fillStyle = shade;
      sky.fill(trees);
    }
  }
  sky.restore();

  city.clearRect(0, 0, w, h);
  city.save();
  city.translate(0, horizon);
  city.scale(unit, unit);
  const span = w / unit;
  const blocks: { x: number; y: number; width: number }[] = [];
  const windows: { x: number; y: number; phase: number }[] = [];
  // Seoul apartment blocks, rooftop aerials and the observation deck on the hill.
  const compact = unit < .85;
  const buildingCount = compact ? Math.min(88, Math.round(w / 10)) : 88;
  const pixel = 1 / city.getTransform().a;
  const snap = (value: number) => compact ? Math.round(value / pixel) * pixel : value;
  const pane = compact ? snap(Math.max(2.4, pixel)) : 1.8;
  const spacing = compact ? Math.max(5, 2 * pane) : 4;
  for (let i = 0; i < buildingCount; i++) {
    const x = snap((compact ? .16 + random() * .28 : random() * .44) * span);
    const y = snap(60 - random() * 68 - 45 * Math.cos(x / span * 5));
    const width = snap((compact ? 12 : 5) + random() * 15);
    blocks.push({ x, y, width });
  }
  blocks.sort((a, b) => a.y - b.y);
  for (const [index, { x, y, width }] of blocks.entries()) {
    const face = mix(ink, mist, Math.round(colors.dark ? 34 - index * .24 : 44 + index * .38));
    city.fillStyle = face;
    city.fillRect(x, y, width, h / unit);
    city.fillRect(x + 2, y - 3, width * .6, 3);
    if (index % 4 === 0) {
      city.fillRect(x + width * .55, y - 9, .8, 7);
      city.fillRect(x + width * .55 - 1.5, y - 8, 4, .7);
    } else if (index % 3 === 0) {
      city.fillRect(x + width * .25, y - 6, width * .35, 4);
    }
    const sunward = x < sunX / unit;
    city.fillStyle = mix(face, sunlight, 68);
    city.fillRect(sunward ? x + width * .72 : x, y, width * .28, 110);
    city.fillStyle = mix(face, sunlight, 38);
    city.fillRect(x, y, width, 1);
    city.fillStyle = mix(face, shade, 42);
    for (let row = 0; row < 10; row++) {
      if (!compact && width > 13 && row % 3 === 2) city.fillRect(x, y + 2 + row * 4, width, .7);
      for (let col = compact ? pane : 1; col < width - pane; col += compact ? spacing : 3.5) {
        const wx = x + snap(col), wy = y + snap(3 + row * spacing);
        city.fillRect(wx, wy, pane, compact ? pane : 1.9);
        if (random() > .28 || wx < span * .21 || wy > 72) continue;
        // Never light a window through a building in front of it.
        if (blocks.some((b, j) => j > index && b.y - 3 < wy + 2 && wx + 2 > b.x && wx < b.x + b.width)) continue;
        windows.push({ x: wx, y: wy, phase: random() * Math.PI * 2 });
      }
    }
  }
  city.save();
  city.translate(span * .126, -30);
  paintTower(city, mix(ink, mist, 78), sunlight);
  const hillside = city.createLinearGradient(0, -10, 0, 80);
  hillside.addColorStop(0, mix(shade, jade, 78));
  hillside.addColorStop(1, shade);
  city.fillStyle = hillside;
  const hill = new Path2D();
  const forest = new Path2D();
  for (let i = 0; i <= 160; i++) {
    const t = i / 160, x = (t - .5) * span * .32;
    const y = 45 - 206 * t + 245 * t * t + 1.5 * Math.sin(x * .13);
    hill.lineTo(x, y);
    if (Math.abs(x) > 11) pine(forest, x, y + 2, 3 + texture() * 11);
  }
  hill.quadraticCurveTo(span * .22, 155, span * .32, 189);
  hill.lineTo(span * .32, h / unit);
  hill.lineTo(-span * .16, h / unit);
  city.fill(hill);
  city.fill(forest);
  city.clip(hill);
  city.translate(-span * .126, 30);
  city.scale(1 / unit, 1 / unit);
  city.translate(0, -horizon);
  city.globalAlpha = .5;
  city.fillStyle = halo;
  city.fillRect(0, 0, w, h);
  city.restore();

  // A wooded ridge hides the bases of the apartment blocks and joins both hills.
  const valley = new Path2D();
  const woods = new Path2D();
  for (let x = 0; x <= span + 4; x += 4) {
    const t = x / span;
    const y = 132 - 250 * (t - .49) ** 2 + 8 * Math.sin(t * 19) + 3 * Math.sin(t * 66);
    valley.lineTo(x, y);
    pine(woods, x, y + 3, 5 + texture() * 16);
  }
  valley.lineTo(span, h / unit);
  valley.lineTo(0, h / unit);
  city.fillStyle = mix(shade, jade, 76);
  city.fill(valley);
  city.fill(woods);
  city.translate(span * temple.position, temple.base);
  paintTemple(city, colors, h / unit);
  const grove = new Path2D();
  for (const [x, y, height] of [[-212,116,30],[-198,108,22],[-157,72,23],[-146,69,36],
    [-133,63,19],[-110,40,30],[-96,76,23],[-87,81,32],[88,76,21],[103,70,35],[118,73,25],[133,55,28]]) {
    pine(grove, x, y, height);
  }
  city.fillStyle = mix(shade, jade, 82);
  city.fill(grove);
  city.restore();
  const flags = createFlags(w, horizon, unit, mix("#b83625", gold, 72));
  const openings = new Path2D();
  openings.rect(0, -horizon / unit, span, h / unit);
  openings.addPath(hill, new DOMMatrix().translate(span * .126, -30));
  return (ctx: Paint, time: number) => {
    flags(ctx, time);
    ctx.save();
    ctx.translate(0, horizon);
    ctx.scale(unit, unit);
    ctx.clip(openings, "evenodd");
    ctx.fillStyle = "#ffe6a1";
    for (const light of windows) {
      const intensity = Math.min(1, Math.max(0, .5 + 3 * Math.sin(light.phase + time * (.34 + light.phase * .042))));
      if (!intensity) continue;
      ctx.globalAlpha = intensity * .18;
      ctx.fillRect(light.x - 1, light.y - 1, 4, 4);
      ctx.globalAlpha = intensity;
      ctx.fillRect(light.x, light.y, pane, compact ? pane : 1.9);
    }
    ctx.restore();
  };
}

function createGrass(w: number, h: number, colors: Palette) {
  const random = randomSource();
  const mobile = w < 768;

  // Dark themes use pale headline ink. Anchor the meadow in shadow instead.
  const { dark, mist, ink, jade, violet } = colors;
  const roots = dark ? mix(mist, "#080d19", 38) : mix(ink, "#10172b", 78);
  const paints = dark
    ? [mix(roots, jade, 72), mix(roots, violet, 81), mix(roots, jade, 92)]
    : [mix(ink, jade, 45), mix(ink, violet, 64), ink];
  // Keep the meadow in proportion to the width-scaled skyline on tall phones.
  const fullness = Math.min(1, Math.max(0, (w - 900) / 700));
  const bladeCount = Math.floor(w * (.85 + fullness * .55));
  const grassHeight = Math.min(h * (.65 + fullness * .35), w * .85);
  const edgeRise = .055 + fullness * .06;
  const blades = Array.from({ length: bladeCount }, (_, i) => {
    const x = random() * w;
    const depth = i / bladeCount;
    const edge = Math.abs(2 * x / w - 1);
    const y = h * ((mobile ? .9 : .82) + depth * .12 - edge ** 2 * edgeRise);
    return {
      x, y, depth,
      length: grassHeight * (.014 + random() ** 2 * (mobile ? .075 : .115)) * (.4 + depth + edge * .55),
      lean: random() * .45 - .18,
    };
  });
  return (ctx: Paint, time: number) => {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    for (let layer = 0; layer < 3; layer++) {
      const grass = ctx.createLinearGradient(0, h * (mobile ? .72 : .56), 0, h * .89);
      grass.addColorStop(0, mix(paints[layer], "#ffdb92", dark ? 82 : 51));
      grass.addColorStop(.49, paints[layer]);
      grass.addColorStop(1, roots);
      ctx.fillStyle = grass;
      const tips = new Path2D();
      ctx.beginPath();
      for (let i = Math.floor(blades.length * layer / 3); i < Math.floor(blades.length * (layer + 1) / 3); i++) {
        const { x, y, length, depth, lean } = blades[i];
        const gust = breeze(x, time);
        const bend = length * (lean + gust);
        const base = (1 + depth * 2.4) * (.65 + fullness * .35);
        if (i % 3 === 0 && length > h * .036) {
          const side = x < w * .23 ? 1 : -1;
          tips.moveTo(x + bend, y - length);
          tips.quadraticCurveTo(x + bend * .63 + side * base * .6, y - length * .86,
            x + bend * .36 + side * base * .64, y - length * .65);
        }
        if (i % 17 === 0 && length > h * .08) {
          // Tapered seed heads follow the moving tip of the same stem.
          const tip = x + bend, top = y - length;
          ctx.moveTo(tip, top + 1);
          ctx.quadraticCurveTo(tip + bend * .08 - 2, top - 4, tip + bend * .2, top - 10);
          ctx.quadraticCurveTo(tip + bend * .08 + 2, top - 4, tip, top + 1);
        }
        ctx.moveTo(x - base, y);
        ctx.quadraticCurveTo(x, y - length * .68, x + bend, y - length);
        ctx.quadraticCurveTo(x + base, y - length * .6, x + base, y);
        ctx.lineTo(x + base, h);
        ctx.lineTo(x - base, h);
        ctx.closePath();
      }
      ctx.fill();
      const rim = ctx.createLinearGradient(0, 0, w, 0);
      rim.addColorStop(0, "rgba(255,213,141,.2)");
      rim.addColorStop(.23, "rgba(255,228,168,.82)");
      rim.addColorStop(.63, "rgba(255,222,167,.12)");
      rim.addColorStop(1, "rgba(255,225,175,.28)");
      ctx.lineWidth = .85;
      ctx.strokeStyle = rim;
      ctx.globalAlpha = dark ? .38 : 1;
      ctx.stroke(tips);
      ctx.globalAlpha = 1;
    }
    // Close the meadow under the roots before the scene fades into the page.
    ctx.fillStyle = roots;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w + 2; x += 2) {
      ctx.lineTo(x, h * ((mobile ? .945 : .888) - edgeRise * (2 * x / w - 1) ** 2));
    }
    ctx.lineTo(w, h);
    ctx.fill();
    ctx.restore();
  };
}

export default function HeroLandscape() {
  const clouds = useRef<HTMLDivElement>(null);
  const horizon = useRef<HTMLCanvasElement>(null);
  const skyline = useRef<HTMLCanvasElement>(null);
  const effects = useRef<HTMLCanvasElement>(null);
  const wind = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const motion = useRef({ time: 0, scroll: 0 });

  useEffect(() => {
    const back = horizon.current;
    const middle = skyline.current;
    const overlay = effects.current;
    const front = wind.current;
    if (!overlay || !back || !middle || !front || typeof ResizeObserver === "undefined") return;
    const sky = back.getContext("2d");
    const city = middle.getContext("2d");
    const air = overlay.getContext("2d");
    const field = front.getContext("2d");
    if (!air || !sky || !city || !field) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const state = motion.current;
    let visible = false, frame = 0, last = 0, lastMotion = 0;
    let height = 0;
    let paint: ((moving: boolean) => void) | undefined;

    // Distant scenery lags behind the page.
    const layers = [
      { canvas: back, lag: .09 },
      { canvas: middle, lag: .05 },
      { canvas: overlay, lag: .05 },
      { canvas: front, lag: .012 },
    ];
    function draw(moving = false) {
      if (!field || !paint) return;
      if (clouds.current) clouds.current.style.transform = "translateX(" + ((state.time / 125) % 1 * 50 - 50) + "%)";
      paint(moving);
    }
    function positionLayers() {
      for (const { canvas, lag } of layers) {
        canvas.style.transform = "translateY(" + state.scroll * lag + "px)";
      }
    }
    function tick(now: number) {
      const dt = Math.min(now - last, 60);
      const follow = 1 - Math.exp(-Math.min(60, now - lastMotion) / 150);
      lastMotion = now;
      const delta = Math.min(height, Math.max(0, window.scrollY)) - state.scroll;
      if (delta) {
        state.scroll += Math.abs(delta) < .1 ? delta : delta * follow;
        positionLayers();
      }
      if (dt >= 32) {
        last = now;
        state.time += dt / 1000;
        draw(Math.abs(delta) > 32);
      }
      frame = requestAnimationFrame(tick);
    }
    function play() {
      cancelAnimationFrame(frame);
      if (reduced.matches) {
        state.scroll = 0;
        positionLayers();
        draw();
      }
      if (visible && !reduced.matches && !paused) frame = requestAnimationFrame(tick);
    }
    function refresh() {
      if (!overlay || !back || !middle || !front || !air || !sky || !city || !field) return;
      const style = getComputedStyle(document.documentElement);
      const token = (name: string) => style.getPropertyValue("--" + name).trim();
      const mist = token("bg-100");
      const colors = { ink: token("headline"), mist, dark: isDarkBackground(mist), jade: token("accent-100"),
        gold: token("accent-200"), violet: token("accent-300") };
      back.toggleAttribute("data-dark", colors.dark);
      const w = back.clientWidth, h = back.clientHeight;
      if (!w || !h) return;
      height = h;
      positionLayers();
      const ratio = Math.min(devicePixelRatio, w < 768 ? 2 : 1.5);
      for (const { canvas } of layers) {
        canvas.width = w * ratio;
        canvas.height = h * ratio * (canvas === front ? .6 : 1);
      }
      sky.scale(ratio, ratio);
      city.scale(ratio, ratio);
      air.scale(ratio, ratio);
      field.scale(ratio, ratio);
      field.translate(0, -h * .4);
      const details = paintHorizon(sky, city, w, h, colors);
      const weather = createWeather(w, h, colors.ink);
      const grass = createGrass(w, h, colors);
      let grassTime = state.time;
      paint = (moving) => {
        air.clearRect(0, 0, w, h);
        details(air, state.time);
        weather(air, state.time);
        // Reuse the meadow during fast scrolls, then resume without a wind jump.
        if (!moving) {
          grassTime += Math.min(.06, state.time - grassTime);
          grass(field, grassTime);
        }
      };
      draw();
    }
    const size = new ResizeObserver(refresh);
    const theme = new MutationObserver(refresh);
    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !paused && !reduced.matches) {
        state.scroll = Math.min(height, Math.max(0, window.scrollY));
        positionLayers();
      }
      play();
    }, { rootMargin: "120px 0px" });
    size.observe(back);
    viewport.observe(back);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    reduced.addEventListener("change", play);
    return () => {
      size.disconnect();
      theme.disconnect();
      viewport.disconnect();
      cancelAnimationFrame(frame);
      reduced.removeEventListener("change", play);
    };
  }, [paused]);

  return <>
    <div className={styles.scene} aria-hidden="true">
      <div className={styles.clouds} ref={clouds} />
      <canvas ref={horizon} />
      <canvas ref={skyline} />
      <canvas ref={effects} />
      <canvas ref={wind} style={{ top: "40%", height: "60%" }} />
    </div>
    <button className={styles.pause} type="button" aria-label={paused ? "Play animation" : "Pause animation"} onClick={() => setPaused(!paused)}>
      {paused ? <IconPlayerPlay size={16}/> : <IconPlayerPause size={16}/>}
    </button>
  </>;
}
