type Paint = CanvasRenderingContext2D;
type Pigment = string | CanvasGradient;

export const fort = { position: .865, base: -23, pole: 51, flag: -138 };

function blend(front: string, back: string, amount: number) {
  return "color-mix(in srgb, " + front + " " + amount + "%, " + back + ")";
}

// Local coordinates are relative to the gate threshold. Paint once per size or palette.
export function paintStronghold(
  ctx: Paint,
  colors: { ink: string; mist: string; gold: string; violet: string },
  ground: number,
) {
  const { ink, mist, gold, violet } = colors;
  const shadow = blend(ink, "#161421", 15);
  const stone = blend(ink, "#514955", 50);
  const wood = blend(ink, "#69412e", 48);
  const steel = blend(violet, "#36303a", 45);
  const sun = blend("#ffdaa0", gold, 82);
  const bone = blend("#f6deb0", mist, 80);
  const red = blend("#b53523", gold, 78);
  const glint = "rgba(255,225,174,.49)";
  const shade = "rgba(15,9,23,.42)";
  // Stable flecks of wear at full resolution, omitted when they would alias.
  const fine = ctx.getTransform().a >= .8;
  let seed = 438;
  function grain() {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  }

  function shape(color: Pigment, ...points: number[]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
    ctx.closePath();
    ctx.fill();
  }
  function rect(color: Pigment, x: number, y: number, w: number, h: number) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function ramp(x1: number, y1: number, x2: number, y2: number, ...stops: string[]) {
    const gradient = ctx.createLinearGradient(x1, y1, x2, y2);
    stops.forEach((color, i) => gradient.addColorStop(i / (stops.length - 1), color));
    return gradient;
  }

  // Mirror the geometry, but keep the light coming from the left.
  function pair(draw: (side: number) => void) {
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      draw(side);
      ctx.restore();
    }
  }

  function palisade(side: number) {
    const logs = ramp(0, -55, 0, 32, wood, shadow, wood);
    for (let i = 0; i < 13; i++) {
      const x = 66 + i * 8;
      const y = -50 + i * 3;
      const tip = y - 10 - (i * 7 % 5) - (i % 4 === 0 ? 6 : 0);
      shape(logs, x, y, x + 5, tip, x + 8.3, y, x + 8.3, 70, x, 70);
      shape(side < 0 ? glint : shade, x, y, x + 5, tip, x + 3, y + 2);
      shape(side > 0 ? glint : shade, x + 3, y + 2, x + 5, tip, x + 8, y);
      rect("rgba(255,214,152,.22)", x + (side < 0 ? 5 : 1), y + 1, 1.4, 40);
      rect(shadow, x + 7, y, 1, 52);
      rect(shade, x + 3, y + i % 7, .8, 20 + i % 3 * 4);
      if (fine) {
        for (let k = 0; k < 6; k++) {
          const start = x + 1 + grain() * 6, top = y + grain() * 34;
          shape(k % 2 ? shade : glint, start, top, start + .52, top + 2, start - .4, top + 4 + grain() * 12);
        }
      }
    }
    // Bolted cross rails recede with the wall.
    for (const y of [-43, -21]) {
      shape(shadow, 66, y, 170, y + 39, 170, y + 45, 66, y + 6);
      shape(steel, 66, y, 170, y + 39, 170, y + 43, 66, y + 4);
      shape(glint, 66, y, 170, y + 39, 170, y + 40, 66, y + 1);
      for (let i = 0; i < 13; i++) rect(sun, 69 + i * 8, y + 3 + i * 3, 1.1, 1.1);
    }
    for (let i = 0; i < 3; i++) {
      const x = 74 + i * 32, y = -47 + i * 12;
      shape(wood, x, y, x + 7, y + 2, x + 14, 48, x, 48);
      shape(shade, x + 5, y + 2, x + 8, y, x + 16, 48, x + 11, 48);
      rect(shadow, x, y + 2, 8, 4);
      rect(glint, x, y + 2, 8, 1);
    }
  }

  function watchtower(side: number) {
    const shaft = new Path2D("M32 -77 H70 L79 26 H26 Z");
    ctx.fillStyle = shadow;
    ctx.fill(shaft);
    ctx.save();
    ctx.clip(shaft);
    const blocks = [stone, blend(stone, shadow, 75), blend(stone, sun, 90)];
    for (let row = 0; row < 14; row++) {
      for (let col = 0; col < 6; col++) {
        const x = 19 + col * 11 + (row % 2) * 5, y = -74 + row * 6.5;
        rect(blocks[(col * 7 + row * row) % 3], x, y, 10.5, 6);
        rect("rgba(255,229,183,.22)", x, y, 9, .7);
        shape(shade, x + 8, y + 6, x + 11, y + 3, x + 11, y + 6);
        if (fine) {
          rect(shade, x + grain() * 8, y + grain() * 4, 1 + grain(), .8);
          rect(glint, x + grain() * 9, y + grain() * 4, .7, .6);
        }
      }
    }
    shape(side < 0 ? glint : shade, 63, -76, 73, -76, 84, 20, 65, 20);
    shape(shade, 24, -76, 75, -76, 75, -65, 30, -55);
    ctx.restore();

    // Timber corbels support a projecting iron-bound lookout.
    for (const x of [29, 64]) shape(wood, x, -77, x + 10, -77, x + 8, -58, x + 3, -62);
    rect(shadow, 26, -92, 50, 17);
    for (let i = 0; i < 5; i++) {
      const x = 27 + i * 10;
      const tip = -106 - (i % 2 ? 1 : 7);
      shape(side < 0 ? bone : steel, x + 4, -91, x + 3 * i - 2, tip, x + 8, -91);
      shape(side > 0 ? bone : shadow, x, -91, x + 3 * i - 2, tip, x + 4, -91);
      rect(wood, x + 1, -91, 7, 13);
      rect(sun, x + 3, -86, 2.5, 5);
    }
    for (const y of [-94, -80]) {
      rect(steel, 25, y, 52, 5);
      rect(glint, 25, y, 52, 1);
      rect(shadow, 25, y + 4, 52, 1.4);
      for (let x = 28; x < 77; x += 8) rect(sun, x, y + 2, 1, 1);
    }
    rect(shadow, fort.pole - 1.2, fort.flag - 3, 2.4, 48);
    rect(sun, fort.pole - side, fort.flag - 3, .7, 44);
    shape(sun, 49, -141, 51, -146, 53, -141, 51, -139);

    // Folded cloth, hem and an embroidered double chevron.
    const cloth = ramp(39, 0, 63, 0, shadow, red, "#70201c", red, "#68191b");
    shape(cloth, 39, -76, 63, -76, 61, -43, 51, -34, 41, -43);
    shape(sun, 41, -46, 51, -38, 61, -46, 61, -44, 51, -36, 41, -44);
    for (const y of [-66, -59]) shape(bone, 45, y, 51, y + 4, 57, y, 51, y + 8);
    rect(wood, 37, -77, 28, 3);
    rect(glint, 37, -77, 28, 1);
  }

  function gatehouse() {
    rect(shadow, -36, -102, 72, 105);
    const roof = ramp(0, -121, 0, -94, "#ec8550", red, "#591f20");
    shape(roof, -45, -95, -14, -119, 14, -119, 45, -95);
    shape(shade, 10, -119, 14, -119, 45, -95, 23, -95);
    for (let i = 1; i <= 3; i++) {
      const y = -119 + i * 6, half = 14 + i * 7.6;
      rect("rgba(60,14,14,.33)", -half, y, half * 2, 1);
      rect("rgba(255,194,128,.26)", -half, y + 1, half * 2, .6);
    }
    for (let i = -2; i <= 2; i++) {
      shape(shade, i * 6, -119, i * 18, -95, i * 18 + 2, -95);
      shape(glint, i * 6, -119, i * 18 - 1, -95, i * 18, -95);
    }
    rect(steel, -16, -121, 32, 4);
    rect(sun, -16, -121, 32, 1);
    rect(wood, -42, -96, 84, 5);
    rect(glint, -42, -96, 84, 1);
    for (let i = -3; i <= 3; i++) {
      rect(wood, i * 8 - 3, -91, 6, 14);
      rect(sun, i * 8 - 1.5, -87, 3, 8);
    }
    rect(steel, -36, -77, 72, 6);
    rect(glint, -36, -77, 72, 1);
    shape(stone, -36, -70, 36, -70, 43, 2, -43, 2);
    rect(ramp(0, -70, 0, -53, shade, "rgba(15,9,23,0)"), -33, -70, 66, 17);
    for (const y of [-65, -59, -53, -47]) {
      rect("rgba(15,9,23,.25)", -31, y, 62, .85);
      for (let x = -27 + (y % 12); x < 32; x += 12) rect(shade, x, y - 5, .6, 5);
    }
    shape(shadow, -27, 0, -24, -46, 0, -65, 24, -46, 27, 0);
    shape(ramp(0, -57, 0, 0, shadow, "#793e26", "#f7ac51"),
      -18, 0, -17, -42, 0, -54, 17, -42, 18, 0);
    for (let x = -15; x <= 15; x += 5) {
      const y = -54 + Math.abs(x) * .72;
      rect(shadow, x - 1, y, 2.2, -y);
      rect(glint, x - 1, y, .55, -y);
    }
    for (const y of [-33, -16]) {
      rect(steel, -18, y, 36, 3);
      rect(sun, -18, y, 36, .7);
    }
    pair(side => {
      shape(steel, 0, -67, 29, -47, 27, -41, 0, -61);
      shape(glint, 0, -67, 29, -47, 29, -45, 0, -65);
      for (let i = 1; i < 4; i++) {
        const x = 7 * i, y = -67 + 5 * i;
        shape(shadow, x, y, x + 1, y + .6, x - 2, y + 5, x - 3, y + 4);
        rect(sun, x + 1.5, y + 3.5, 1.1, 1.1);
      }
      shape(side < 0 ? wood : shadow, 19, -41, 24, -44, 24, -1, 18, -1);
    });
    shape(shadow, 0, -74, 9, -65, 0, -55, -9, -65);
    shape(sun, 0, -71, 5, -65, 0, -59, -5, -65);
    shape(red, 0, -68, 2, -65, 0, -62, -2, -65);
  }

  function tusk(side: number) {
    const curve = new Path2D("M20 -4 Q16 -41 43 -61 Q29 -37 35 -4 Z");
    const ivory = ramp(19, 0, 37, 0, bone, "#fff1c9", "#b68e64", wood);
    ctx.fillStyle = ivory;
    ctx.fill(curve);
    ctx.save();
    ctx.clip(curve);
    shape(side < 0 ? glint : shade, 44, -64, 28, -27, 29, 0, 39, 0);
    for (let i = 0; i < 4; i++) {
      const y = -15 - i * 6;
      shape(shade, 20, y, 26, y + 2, 20, y + 1);
    }
    ctx.restore();
    rect(steel, 18, -11, 19, 10);
    rect(sun, 18, -11, 19, 1.5);
    rect(shadow, 16, -5, 23, 5);
    for (const x of [21, 32]) rect(glint, x, -8, 2, 2);
  }

  pair(palisade);
  gatehouse();
  pair(watchtower);
  pair(tusk);

  // A broken stone shelf and worn approach tie the threshold into the hillside.
  const rock = ramp(0, -4, 0, 68, wood, stone, shadow);
  shape(rock, -210, ground, -210, 92, -150, 32, -105, 19, -70, 11, -45, -3,
    44, -3, 76, 8, 115, -2, 200, 30, 200, ground);
  ctx.save();
  ctx.clip();
  // Vary the fracture angles instead of repeating the wall's regular rhythm.
  for (const [x, y, width, depth] of [
    [-158, 33, 23, 28], [-137, 27, 33, 52], [-110, 17, 21, 36],
    [-93, 18, 31, 35], [-68, 9, 18, 26], [-52, 2, 26, 14],
    [28, 2, 27, 28], [53, 5, 19, 34], [67, 11, 39, 23], [99, 1, 28, 45],
  ]) {
    shape(shade, x, y, x + width, y - 3, x + width * .65, y + depth, x + 3, y + depth * .6);
    shape("rgba(255,225,174,.25)", x, y, x + width, y - 3, x + width * .3, y + 4);
    shape(shade, x + 2, y + 2, x + width * .3, y + 4, x + width * .65, y + depth);
  }
  const path = ramp(0, 0, 0, 68, blend(sun, wood, 70), wood, "rgba(94,60,38,0)");
  shape(path, -17, -2, 17, -2, 12, 14, -33, 65, -116, 65, -27, 14);
  for (let i = 0; i < 5; i++) {
    const x = -17 - i * 2, y = i * 3, width = 33 + i;
    rect(shade, x, y, width, 2);
    rect(glint, x, y - .5, width, .65);
  }
  ctx.restore();
}
