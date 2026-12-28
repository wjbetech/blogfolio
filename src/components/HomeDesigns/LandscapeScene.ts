export type Paint = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
export type Palette = { ink: string; mist: string; jade: string; gold: string; violet: string; dark: boolean };
export type Scene = ReturnType<typeof landscapeLayout> & { colors: Palette };

export function stackedLandscape(w: number, h: number) {
  return w < 768 && h > w * .86;
}

export function landscapeLayout(w: number, h: number, ratio: number) {
  // A phone gets a closer view of the landmarks. Scale them together with their
  // flags and foothills, keeping both outside the text column.
  const stacked = stackedLandscape(w, h);
  const unit = Math.min(w / (stacked ? 820 : 1040), h / 660, 1.85);
  const horizon = h * (stacked ? .755 : .705);
  // Crop transparent rows above the sky wash, mast and nearest grasses. The air
  // layer carries weather across the full height of the scene.
  const offsets = [horizon - 420 * unit, horizon - 214 * unit, 0, h * .6]
    .map(top => Math.max(0, Math.floor((top - 2) * ratio) / ratio));
  return { w, h, ratio, unit, horizon, offsets };
}

export function randomSource(seed = 721) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

export function mix(a: string, b: string, percent: number) {
  return `color-mix(in srgb, ${a} ${percent}%, ${b})`;
}

export function wash(ctx: Paint, top: number, bottom: number, ...colors: string[]) {
  const gradient = ctx.createLinearGradient(0, top, 0, bottom);
  colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
  return gradient;
}

export function glow(ctx: Paint, x: number, y: number, r: number, color: string, opacity: number) {
  const halo = ctx.createRadialGradient(x, y, 0, x, y, r);
  halo.addColorStop(0, color);
  // Canvas interpolates the colour channels even at zero alpha. Fade the same
  // six-digit paint to clear to avoid a black fringe in the daylight palettes.
  halo.addColorStop(1, color + "00");
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.fillStyle = halo;
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  ctx.restore();
}
