import { temple } from "./Temple";
import type { Paint } from "./LandscapeScene";

export function breeze(x: number, time: number) {
  return .19 * Math.sin(x * .012 - time * 1.3) + .08 * Math.cos(x * .027 - time);
}

// Draw the Taegeukgi once at high resolution, then bend narrow strips of cloth.
function koreanFlag(options?: CanvasRenderingContext2DSettings) {
  const cloth = typeof document === "undefined" ? new OffscreenCanvas(216, 144) : document.createElement("canvas");
  cloth.width = 216;
  cloth.height = 144;
  const ctx = cloth.getContext("2d", options)!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, 216, 144);
  ctx.translate(108, 72);
  const tilt = Math.atan2(2, 3);
  ctx.save();
  ctx.rotate(tilt);
  ctx.fillStyle = "#0047a0";
  ctx.beginPath();
  ctx.arc(0, 0, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#cd2e3a";
  ctx.beginPath();
  ctx.arc(0, 0, 36, Math.PI, 2 * Math.PI);
  ctx.arc(18, 0, 18, 0, Math.PI, true);
  ctx.arc(-18, 0, 18, 0, Math.PI);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = "#111";
  for (const [angle, breaks] of [[tilt + Math.PI, 0], [-tilt, 5], [Math.PI - tilt, 2], [tilt, 7]]) {
    ctx.save();
    ctx.rotate(angle);
    for (let i = 0; i < 3; i++) {
      const x = 54 + i * 9;
      if (breaks & (1 << i)) {
        ctx.fillRect(x, -18, 6, 16.5);
        ctx.fillRect(x, 1.5, 6, 16.5);
      } else ctx.fillRect(x, -18, 6, 36);
    }
    ctx.restore();
  }
  return cloth;
}

export function createFlags(width: number, horizon: number, unit: number, red: string, options?: CanvasRenderingContext2DSettings) {
  const flag = koreanFlag(options);
  const tower = width * .126;
  const size = Math.max(23, unit * 42);
  return (ctx: Paint, time: number) => {
    // All strips on a flag share the same wind at its pole.
    const wind = breeze(tower, time) * .32;
    const phase = tower * .012 - time * 3.2;
    ctx.save();
    ctx.translate(tower, horizon - unit * 214);
    for (let i = 0; i < 36; i++) {
      const u = i / 36;
      const y = u * (.08 * Math.sin(u * 7 + phase) + wind) * size;
      const fold = Math.cos(u * 7 + phase);
      ctx.drawImage(flag, i * 6, 0, 6, 144, u * size, y, size / 36 + .55, size * 2 / 3);
      ctx.fillStyle = fold > 0 ? "#fff3bd" : "#20274a";
      ctx.globalAlpha = fold > 0 ? .16 * fold : -.24 * fold;
      ctx.fillRect(u * size, y, size / 36 + .55, size * 2 / 3);
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    for (const side of [-1, 1]) {
      const x = width * temple.position + side * temple.pole * unit;
      const wind = breeze(x, time) * .32;
      const phase = x * .012 - time * 3.2;
      ctx.save();
      ctx.translate(x, horizon + (temple.base + temple.flag) * unit);
      ctx.scale(side * unit, unit);
      for (let i = 0; i < 34; i++) {
        const u = i / 34;
        const wave = Math.sin(7 * u + phase);
        const y = u * (.08 * wave + wind) * 46 + 4 * u;
        const cut = Math.max(0, i - 23) * .72;
        ctx.fillStyle = red;
        ctx.fillRect(i, y, 1.35, 7.5 - cut);
        ctx.fillRect(i, y + 7.5 + cut, 1.35, 7.5 - cut);
        ctx.fillStyle = "#1e0a0a";
        ctx.globalAlpha = .12 + .11 * wave;
        ctx.fillRect(i, y, 1.35, 7.5 - cut);
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    }
  };
}

// A few swifts bank in the updraft above the eastern ridge. Vary both the
// foreshortening and the beat so they don't move in lockstep.
const swifts = [[0,0,1], [23,-14,.74], [36,6,.52], [58,-6,.62], [73,-21,.41]];
export function paintSwifts(ctx: Paint, span: number, time: number, shade: string) {
  ctx.fillStyle = shade;
  for (const [x, y, size] of swifts) {
    const phase = time * .29 + x * .042;
    const wing = -4 + Math.sin(time * 4.2 + x) * (1.9 + 1.8 * Math.cos(phase));
    ctx.save();
    ctx.globalAlpha = .48 + size * .34;
    ctx.translate(span * .802 + x + 12 * Math.sin(phase), -207 + y + 5 * Math.cos(phase));
    ctx.rotate(-.14 + Math.sin(phase) * .28);
    ctx.scale(size, size);
    ctx.beginPath();
    ctx.moveTo(-11, wing);
    ctx.quadraticCurveTo(-4, wing - 1, 0, .2);
    ctx.quadraticCurveTo(4, wing - 2, 12, wing - 3);
    ctx.quadraticCurveTo(5, wing + 1, 1, 2);
    ctx.lineTo(-1, 2);
    ctx.quadraticCurveTo(-4, wing + 1, -11, wing);
    ctx.fill();
    ctx.restore();
  }
}

// Spring petals, summer showers, autumn leaves and winter snow share one particle pool.
export function createWeather(w: number, h: number, ink: string) {
  const month = new Date().getMonth();
  const initial = Math.floor(((month + 10) % 12) / 3);
  const particles = Array.from({ length: Math.min(76, Math.ceil(w / 19)) }, (_, i) => ({
    x: (i * .618034) % 1, y: (i * .3819 + i * i * .023) % 1, speed: .7 + (i % 11) / 14,
  }));
  return (ctx: Paint, time: number) => {
    const phase = (initial + .18 + time / 30) % 4;
    const season = Math.floor(phase);
    const speed = [.052, .42, .073, .043][season];
    const strength = Math.min(1, (1 - phase % 1) * 6, phase % 1 * 6);
    ctx.save();
    ctx.fillStyle = ["#db809a", ink, "#bd6023", "#fff"][season];
    ctx.strokeStyle = ink;
    ctx.lineWidth = .65;
    ctx.beginPath();
    for (const p of particles) {
      const y = ((p.y + time * p.speed * speed) % 1) * h;
      const x = p.x * w + Math.sin(time * .8 + p.y * 20) * 18 + breeze(p.x * w, time) * 26;
      const edge = Math.min(1, Math.max(0, Math.abs(x / w - .5) * 5 - 1.2));
      const clearing = w < 768 ? .62 : .68;
      const below = Math.min(1, Math.max(0, (y / h - clearing) * 10));
      const visibility = Math.max(below, w < 768 ? 0 : edge);
      if (!visibility) continue;
      if (season === 1) {
        if (visibility > .7) {
          ctx.moveTo(x, y);
          ctx.lineTo(x - 3, y + 13 * p.speed);
        }
      } else {
        ctx.globalAlpha = strength * visibility * (.15 + .43 * edge ** 2);
        ctx.beginPath();
        const snow = season === 3;
        ctx.ellipse(x, y, (snow ? 2 : 3.5) * p.speed, 1.6 * p.speed,
          time * p.speed + p.x * 15, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (season === 1) {
      ctx.globalAlpha = .26 * strength;
      ctx.stroke();
    }
    ctx.restore();
  };
}
