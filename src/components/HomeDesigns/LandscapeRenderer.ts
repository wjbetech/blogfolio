import { createFlags, createWeather, paintSwifts } from "./LandscapeDetails";
import { mix, randomSource, type Paint, type Palette, type Scene } from "./LandscapeScene";
import { paintSky } from "./LandscapeSky";
import { redPine, woodline } from "./LandscapeTrees";
import { paintValley } from "./Seoul";
import { temple, paintTemple } from "./Temple";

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

function paintHorizon(sky: Paint, city: Paint, scene: Scene, options?: CanvasRenderingContext2DSettings) {
  const { w, h, colors, unit, horizon } = scene;
  const { dark, ink, mist, jade, gold } = colors;
  const span = w / unit;
  const floor = (h - horizon) / unit;
  const bank = Math.min(floor * .36, 100);
  const shade = dark ? mix(mist, "#080f21", 48) : mix(ink, "#111829", 77);
  const needles = mix(shade, jade, 79);
  const rim = mix(needles, "#ffbe7e", dark ? 72 : 61);
  paintSky(sky, scene);

  city.clearRect(0, 0, w, h);
  city.save();
  city.translate(0, horizon);
  city.scale(unit, unit);
  const lights = paintValley(city, { span, floor, bank, colors });
  city.save();
  city.translate(span * .126, -30);
  paintTower(city, mix(shade, jade, 86), "#ffdb98");
  city.restore();
  const hill = woodline(city, span, floor, bank, shade, jade);

  city.save();
  city.translate(span * temple.position, temple.base);
  redPine(city, -103, 40, .45, -1, needles, rim);
  redPine(city, 87, 24, .42, 1, needles, rim);
  const cliff = paintTemple(city, colors, floor - temple.base, span, bank - temple.base);
  redPine(city, -143, 96, .36, 1, needles, rim);
  redPine(city, -83, 78, .37, -1, shade, rim);
  redPine(city, 109, 83, .55, -1, needles, rim);
  redPine(city, 69, 112, .41, 1, shade, rim);
  city.restore();

  redPine(city, -12, 46, Math.min(1.38, span / 1010), 1, shade, rim);
  redPine(city, span + 12, 69, Math.min(1.1, span / 1060), -1, shade, rim);
  city.restore();

  const flags = createFlags(w, horizon, unit, mix("#c74530", gold, 80), options);
  const openings = new Path2D();
  openings.rect(0, -horizon / unit, span, h / unit);
  openings.addPath(hill);
  openings.addPath(cliff, new DOMMatrix().translate(span * temple.position, temple.base));
  return (ctx: Paint, time: number) => {
    flags(ctx, time);
    ctx.save();
    ctx.translate(0, horizon);
    ctx.scale(unit, unit);
    paintSwifts(ctx, span, time, shade);
    ctx.clip(openings, "evenodd");
    lights(ctx, time);
    ctx.restore();
  };
}

function createGrass(ctx: Paint, w: number, h: number, colors: Palette) {
  const random = randomSource();
  const mobile = w < 768;

  // Dark themes use pale headline ink. Anchor the meadow in shadow instead.
  const { dark, mist, ink, jade, violet } = colors;
  const roots = dark ? mix(mist, "#080d19", 38) : mix(ink, "#10172b", 78);
  const paints = dark
    ? [mix(roots, jade, 72), mix(roots, violet, 81), mix(roots, jade, 92)]
    : [mix(ink, jade, 45), mix(ink, violet, 64), ink];
  // Longer grasses frame the corners, leaving a clear opening across the river.
  const fullness = Math.min(1, w / 1280);
  const bladeCount = Math.floor(w * .82);
  const meadowY = (edge: number) => h * (.941 - .118 * edge ** 2);
  const blades = Array.from({ length: bladeCount }, (_, i) => {
    const x = random() * w;
    const depth = i / bladeCount;
    const edge = Math.abs(2 * x / w - 1);
    const y = meadowY(edge) + h * (depth * .068 - .028) * (.21 + .79 * edge);
    const length = Math.min(h, w, 820) * (.022 + random() ** 2 * .13) * (.2 + edge ** 2) * (.6 + depth * .56);
    const lean = random() * .52 - .12;
    const seed = i % 5 === 0 && length > h * .058;
    // The opaque meadow covers the roots. Test the entire sway of each blade
    // (including the seed head) once, keeping its original paint order and layer.
    const reach = length * (Math.abs(lean) + .27) * 1.2 + 4;
    const ground = meadowY(Math.max(0, edge - 2 * reach / w)) + 2;
    if (y - length - (seed ? 10 : 0) > ground) return null;
    return {
      x, y, base: (.8 + depth * 1.85) * (.65 + fullness * .35) * (.36 + edge * .64),
      sinA: .19 * Math.sin(x * .012), cosA: .19 * Math.cos(x * .012),
      sinB: .08 * Math.sin(x * .027), cosB: .08 * Math.cos(x * .027),
      length, lean, seed, extend: y < ground,
    };
  });
  const meadow = new Path2D();
  meadow.moveTo(0, h);
  for (let x = 0; x <= w + 2; x += 2) {
    meadow.lineTo(x, meadowY(Math.abs(2 * x / w - 1)));
  }
  meadow.lineTo(w, h);
  const gradients = paints.map(paint => {
    const grass = ctx.createLinearGradient(0, h * (mobile ? .74 : .68), 0, h * .94);
    grass.addColorStop(0, mix(paint, "#ffdb92", dark ? 67 : 46));
    grass.addColorStop(.58, paint);
    grass.addColorStop(1, roots);
    return grass;
  });
  const rim = ctx.createLinearGradient(0, 0, w, 0);
  rim.addColorStop(0, "rgba(255,213,141,.2)");
  rim.addColorStop(.23, "rgba(255,228,168,.82)");
  rim.addColorStop(.63, "rgba(255,222,167,.12)");
  rim.addColorStop(1, "rgba(255,225,175,.28)");
  return (time: number) => {
    // Expand breeze(x, time) with the angle difference identities so only
    // four trigonometric calls are needed for the entire meadow each frame.
    const cosWind = Math.cos(time * 1.3), sinWind = Math.sin(time * 1.3);
    const cosTime = Math.cos(time), sinTime = Math.sin(time);
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    for (let layer = 0; layer < 3; layer++) {
      ctx.fillStyle = gradients[layer];
      const tips = new Path2D();
      ctx.beginPath();
      for (let i = Math.floor(blades.length * layer / 3); i < Math.floor(blades.length * (layer + 1) / 3); i++) {
        const blade = blades[i];
        if (!blade) continue;
        const { x, y, length, base, lean, sinA, cosA, sinB, cosB, seed, extend } = blade;
        const gust = sinA * cosWind - cosA * sinWind + cosB * cosTime + sinB * sinTime;
        const bend = length * (lean + gust);
        if (i % 2 === 0 && length > h * .031) {
          const side = x < w * .23 ? 1 : -1;
          tips.moveTo(x + bend, y - length);
          tips.quadraticCurveTo(x + bend * .63 + side * base * .6, y - length * .86,
            x + bend * .36 + side * base * .64, y - length * .65);
        }
        if (seed) {
          // Tapered seed heads follow the moving tip of the same stem.
          const tip = x + bend, top = y - length;
          ctx.moveTo(tip, top + 1);
          ctx.quadraticCurveTo(tip + bend * .08 - 2, top - 4, tip + bend * .2, top - 10);
          ctx.quadraticCurveTo(tip + bend * .08 + 2, top - 4, tip, top + 1);
          tips.moveTo(tip, top + 1);
          tips.quadraticCurveTo(tip + bend * .08 - 2, top - 4, tip + bend * .2, top - 10);
        }
        ctx.moveTo(x - base, y);
        ctx.quadraticCurveTo(x, y - length * .68, x + bend, y - length);
        ctx.quadraticCurveTo(x + base, y - length * .6, x + base, y);
        if (extend) {
          ctx.lineTo(x + base, h);
          ctx.lineTo(x - base, h);
        }
        ctx.closePath();
      }
      ctx.fill();
      ctx.lineWidth = .85;
      ctx.strokeStyle = rim;
      ctx.globalAlpha = dark ? .76 : 1;
      ctx.stroke(tips);
      ctx.globalAlpha = 1;
    }
    // Close the meadow under the roots before the scene fades into the page.
    ctx.fillStyle = roots;
    ctx.fill(meadow);
    ctx.restore();
  };
}

export type Update = { scene: Scene } | { playing: boolean } | { moving: boolean };

// The bottom of the sky is solid mountain shadow in every palette. Check it
// only on a scene rebuild, never during animation or scroll.
export function hasPaintedSky(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx || ctx.isContextLost?.()) return false;
  try {
    const [r, g, b, alpha] = ctx.getImageData(Math.floor(canvas.width / 2), canvas.height - 2, 1, 1).data;
    return alpha > 0 && Math.min(r, g, b) < 250;
  } catch {
    // Some browsers block canvas reads. Keep the still in that case.
    return false;
  }
}

// The worker and the main-thread fallback run exactly the same drawing code.
export function createRenderer(layers: (HTMLCanvasElement | OffscreenCanvas)[]) {
  let time = 0, grassTime = 0, frame = 0, last = 0;
  let moving = false;
  let paint: (() => void) | undefined;
  let options: CanvasRenderingContext2DSettings | undefined;

  function resize(scene: Scene) {
    const { w, h, ratio, colors, offsets } = scene;
    // Small canvases start faster with CPU-backed drawing in the worker.
    // Bound that cost by the largest layer's physical pixel count (Full HD).
    // The backing store is fixed at creation. Keep the flag texture in sync.
    if (!paint && typeof document === "undefined" && w * h * ratio ** 2 <= 1920 * 1080) {
      options = { willReadFrequently: true };
    }
    const [sky, city, air, field] = layers.map((canvas, index) => {
      const width = Math.floor(w * ratio);
      const height = Math.floor((h - offsets[index]) * ratio);
      // Reuse backing buffers on theme changes instead of resetting all four.
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      const ctx = canvas.getContext("2d", options);
      if (!ctx) throw new Error("Landscape canvas unavailable");
      ctx.setTransform(ratio, 0, 0, ratio, 0, -offsets[index] * ratio);
      return ctx;
    });
    const details = paintHorizon(sky, city, scene, options);
    const weather = createWeather(w, h, colors.ink);
    const grass = createGrass(field, w, h, colors);
    grassTime = time;
    grass(grassTime);
    paint = () => {
      air.clearRect(0, 0, w, h);
      details(air, time);
      weather(air, time);
      // Reuse the meadow during fast scrolls, then resume without a wind jump.
      if (!moving && grassTime !== time) {
        grassTime += Math.min(.06, time - grassTime);
        grass(grassTime);
      }
    };
    paint();
  }

  function tick(now: number) {
    const dt = Math.min(now - last, 60);
    if (dt >= 32) {
      last = now;
      time += dt / 1000;
      paint?.();
    }
    frame = requestAnimationFrame(tick);
  }

  return (update: Update) => {
    if ("scene" in update) resize(update.scene);
    else if ("moving" in update) moving = update.moving;
    else if (update.playing && !frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    } else if (!update.playing && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };
}
