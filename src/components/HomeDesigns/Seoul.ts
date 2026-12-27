import { glow, mix, randomSource, wash, type Paint, type Palette } from "./LandscapeScene";

type Valley = { span: number; floor: number; bank: number; colors: Palette };

// All coordinates are relative to the horizon, in the same units as the temple.
// The river, bridge and skyline are painted once. Only the lights change per frame.
export function paintValley(ctx: Paint, { span, floor, bank, colors }: Valley) {
  const { ink, jade, mist, violet, dark, gold } = colors;
  const random = randomSource(365);
  const shade = dark ? mix(mist, "#10132b", 47) : mix(ink, "#17263e", 80);
  const amber = mix("#ffca7e", gold, 86);
  const haze = mix(dark ? violet : mist, "#ffcfaf", dark ? 78 : 65);
  const blue = mix(jade, mix("#253259", shade, 57), dark ? 19 : 46);
  const water = mix(blue, haze, dark ? 62 : 40);
  const lights: { x: number; y: number; width: number; phase: number }[] = [];

  ctx.fillStyle = wash(ctx, bank, floor, water, blue, shade);
  ctx.fillRect(0, bank, span, floor - bank);
  const sunset = ctx.createLinearGradient(span * .23, 0, span * .76, 0);
  sunset.addColorStop(0, amber);
  sunset.addColorStop(.33, dark ? "#ffbc7e9c" : "#ffdfbbdb");
  sunset.addColorStop(.68, "#ffcfa24d");
  sunset.addColorStop(1, "#ffcfa200");
  ctx.fillStyle = sunset;
  ctx.fillRect(span * .22, bank, span * .58, floor - bank);

  // A tapered glass spire between the river and the eastern foothills.
  const spire = span * (span < 970 ? .631 : .68);
  ctx.save();
  ctx.translate(spire, bank);
  ctx.fillStyle = mix(blue, haze, 55);
  ctx.fill(new Path2D("M-10 0 Q-9 -87 -2 -137 L2 -141 Q9 -85 10 0Z"));
  ctx.fillStyle = mix(haze, amber, 65);
  ctx.fill(new Path2D("M-10 0 Q-9 -87 -2 -137 L-1 -137 Q-6 -58 -4 0Z"));
  ctx.fillStyle = mix(shade, haze, 60);
  ctx.fill(new Path2D("M6 0 Q6 -91 2 -141 Q9 -85 10 0Z"));
  ctx.fillRect(.2, -141, .9, 98);
  for (let i = 0; i < 3; i++) ctx.fillRect(-6 - i, -88 + i * 18, 12 + 2 * i, 1.1);
  ctx.restore();

  // The distant shoreline is continuous. Taller buildings gather in small groups
  // either side of the central opening. Leave the centre below the contact link.
  for (let row = 0; row < 3; row++) {
    const face = mix(blue, haze, (dark ? 49 : 36) + row * 22);
    const wall = mix(face, shade, 70);
    const sunward = mix(face, amber, 49);
    const pane = mix(face, shade, 37);
    const windowSize = Math.max(1 / ctx.getTransform().a, 1.3);
    for (let x = span * .12; x < span * .84;) {
      const t = x / span;
      const width = (5 + random() * 9) * (1 + row * .31);
      const west = Math.exp(-(((t - .29) / .105) ** 2));
      const east = Math.exp(-(((t - .7) / .086) ** 2));
      const height = (1 - row * .23) * (12 + random() * 26 + (west + east) * (27 + random() * 54));
      const y = bank - height;
      const front = width * .74;
      ctx.fillStyle = wall;
      ctx.fillRect(x, y, width, height);
      ctx.fillRect(x + 2, y - 2, front * .53, 3);
      if (height > 41 && random() < .36) ctx.fillRect(x + width * .4, y - 7, .9, 6);
      ctx.fillStyle = face;
      ctx.fillRect(x, y, front, height);
      ctx.fillStyle = sunward;
      ctx.fillRect(x, y, 1 + width * .08, height);
      ctx.fillRect(x, y, front, 1.2);
      if (row < 2 && width > 9) {
        ctx.fillStyle = pane;
        ctx.globalAlpha = .43;
        if (width > 12) {
          for (let wy = y + 4; wy < bank; wy += 4) ctx.fillRect(x + 2, wy, front - 3, 1.3);
        } else {
          ctx.fillRect(x + front * .65, y + 2, 1.4, height - 3);
        }
        ctx.globalAlpha = 1;
      } else if (row === 2) {
        const step = windowSize * 2.6;
        ctx.fillStyle = pane;
        for (let wy = y + 3; wy < bank - 4; wy += step) {
          for (let wx = x + 2.4; wx < x + front - 1; wx += step) {
            if (random() < .23) continue;
            ctx.fillRect(wx, wy, windowSize, windowSize);
            if (random() < .23) lights.push({ x: wx, y: wy, width: windowSize, phase: random() * 6 });
          }
        }
        // Break the mirrored facades into short strokes of reflected colour.
        for (let i = 0; i < 12; i++) {
          ctx.globalAlpha = .34 * (1 - i / 12);
          ctx.fillStyle = i % 3 ? wall : face;
          ctx.fillRect(x + random() * 5, bank + i * height * .05, width * .87, 2);
        }
        ctx.globalAlpha = 1;
      }
      x += width + (row === 2 ? random() * 5 : -1);
    }
  }

  // Low, warm haze ties the west-facing towers to the sun and the water.
  glow(ctx, span * .27, bank - 70, 151, "#ffc688", .41);
  ctx.fillStyle = shade;
  ctx.fillRect(0, bank - 4, span, 5);
  ctx.fillStyle = amber;
  for (let i = 0; i < 190; i++) {
    const x = span * (.18 + random() * .64);
    ctx.fillRect(x, bank - 3, 1 + random() * 2, .9);
    ctx.globalAlpha = .36;
    for (let j = 0; j < 4; j++) ctx.fillRect(x + random() * 3, bank + j * 3, random() * 4, 1);
    ctx.globalAlpha = 1;
  }

  const bridge = bank + Math.min(43, (floor - bank) * .24);
  const start = span * .23;
  const end = span * .79;
  const arch = (end - start) / 10;
  const deck = (x: number) => bridge - (x - start) * .023;
  ctx.lineWidth = 2;
  ctx.strokeStyle = shade;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const x = start + arch * i, y = deck(x), next = deck(x + arch);
    ctx.moveTo(x, y);
    ctx.lineTo(x + arch, next);
    ctx.moveTo(x, y + 12);
    ctx.quadraticCurveTo(x + arch * .5, y - 7, x + arch, next + 12);
    for (let j = 1; j < 8; j++) {
      const t = j / 8;
      const dx = x + t * arch;
      ctx.fillStyle = shade;
      ctx.fillRect(dx, deck(dx), .8, 2 + 10 * (1 - 2 * t) ** 2);
    }
    ctx.fillStyle = shade;
    ctx.fillRect(x - 2.5, y, 5, 17);
    ctx.fillRect(x - 4.5, y + 14, 9, 4);
    ctx.globalAlpha = .37;
    for (let j = 0; j < 4; j++) ctx.fillRect(x - 3 + random() * 3, y + 18 + j * 3, 5, 2);
    ctx.globalAlpha = 1;
    ctx.fillRect(x, y - 7, 1.1, 7);
    ctx.fillStyle = "#ffe19e";
    ctx.fillRect(x - .6, y - 8, 2.6, 1.8);
    for (let j = 0; j < 5; j++) ctx.fillRect(x + j * arch / 5, deck(x + j * arch / 5) - 2, arch / 6, 1);
  }
  ctx.stroke();

  for (let i = 0; i < 340; i++) {
    const x = span * (.19 + random() * .64);
    const depth = random() ** 1.6;
    const y = bank + depth * (floor - bank);
    const width = (1 + random() * 11) * (.65 + depth * 2);
    if (y > deck(x) - 3 && y < deck(x) + 17) continue;
    ctx.globalAlpha = .16 + random() * .32;
    ctx.fillStyle = i % 4 ? "#ffe0ac" : shade;
    ctx.fillRect(x, y, width, .5 + depth);
    if (i % 5 === 0) lights.push({ x, y, width, phase: random() * 6 });
  }
  ctx.globalAlpha = 1;

  return (air: Paint, time: number) => {
    air.fillStyle = "#ffebad";
    for (const { x, y, width, phase } of lights) {
      const ripple = y > bank;
      const wave = Math.sin(phase + time * (ripple ? 1.7 : .55) * (1 + phase * .1));
      air.globalAlpha = (ripple ? .32 : .64) + .3 * wave;
      air.fillRect(x + (ripple ? wave * 2 : 0), y, width, ripple ? 1 : width);
    }
  };
}
