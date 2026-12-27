import { mix, randomSource, type Paint } from "./LandscapeScene";

// Korean red pines have a wind-bent trunk and flat, spreading crowns.
export function redPine(ctx: Paint, x: number, y: number, scale: number, side: number, ink: string, rim: string) {
  const random = randomSource(271);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * side, scale);
  ctx.fillStyle = ink;
  ctx.fill(new Path2D(`M-12 3 Q-2 -19 -5 -41 Q-6 -48 13 -66 L9 -87
    Q9 -94 29 -108 L27 -125 L34 -142 L31 -124 L34 -106
    L16 -88 L21 -64 L5 -42 Q4 -26 12 4Z`));
  ctx.fillStyle = rim;
  ctx.fill(new Path2D("M6 -41 L21 -64 L16 -88 L34 -106 L17 -91 L14 -88 L17 -64 Z"));
  const branches = [
    [0,-41,29,-48,61,-70,32], [9,-52,-26,-67,-44,-83,28],
    [17,-67,26,-75,35,-87,27], [13,-82,-13,-96,-18,-107,30],
    [14,-89,52,-93,68,-111,31], [30,-108,5,-115,1,-125,20],
    [30,-114,39,-115,48,-127,26], [29,-119,31,-131,28,-143,27],
  ];
  for (const [bx, by, joint, bend, tip, top, radius] of branches) {
    ctx.fillStyle = ink;
    ctx.fill(new Path2D(`M${bx} ${by} L${joint} ${bend} Q${tip} ${bend - 6} ${tip} ${top}
      Q${tip - 4} ${bend - 9} ${joint} ${bend - 3} L${bx} ${by - 5} Z`));
    for (let i = -2; i <= 2; i++) {
      const cx = tip + radius * i * .38;
      const cy = top + Math.abs(i) * 3 + random() * 6;
      ctx.beginPath();
      ctx.moveTo(joint, bend - 1);
      ctx.quadraticCurveTo((joint + cx) / 2, bend - 6, cx, cy);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = ink;
      ctx.stroke();
      // Overlapping needle clusters, with only their upper surfaces catching light.
      for (const paint of [rim, ink]) {
        ctx.fillStyle = paint;
        ctx.beginPath();
        const count = scale < .7 ? 24 : 52;
        for (let j = 0; j < count; j++) {
          const t = j * Math.PI * 2 / count;
          const r = radius * (.32 + random() * .24);
          ctx.lineTo(cx + Math.cos(t) * r, cy + Math.sin(t) * r * .57 + (paint === ink ? 1.7 : 0));
        }
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

export function woodline(ctx: Paint, span: number, floor: number, bank: number, shade: string, jade: string) {
  const random = randomSource(192);
  const hill = new Path2D();
  const foliage = mix(shade, jade, 67);
  const leaves = mix(foliage, "#ffc885", 74);
  const track = new Path2D();
  const forest = new Path2D();
  const depth = floor - bank;
  const summit = span * .126;
  const crest = (x: number) => {
    const t = (x - summit) / span;
    return -29 + (t < 0 ? t * t * 2050 : (bank + 33) * (t / .197) ** 1.45)
      + 2.3 * Math.sin(x * .076) + 2 * Math.sin(x * .037);
  };
  hill.moveTo(0, floor);
  for (let x = 0; x < span * .322; x += 2) {
    const y = crest(x);
    const height = Math.min(1, Math.abs(x - summit) / 22) * (4 + random() * 10);
    hill.lineTo(x, y);
    forest.moveTo(x - height * .43, y + 3);
    forest.lineTo(x, y - height);
    forest.lineTo(x + height * .43, y + 3);
  }
  hill.quadraticCurveTo(span * .35, bank + 6, span * .361, bank + 10);
  hill.lineTo(span * .25, bank + depth * .16);
  hill.quadraticCurveTo(span * .4, bank + depth * .39, span * .47, floor);
  const slope = ctx.createLinearGradient(0, 0, span * .36, bank);
  slope.addColorStop(0, shade);
  slope.addColorStop(.59, foliage);
  slope.addColorStop(1, leaves);
  ctx.fillStyle = slope;
  ctx.fill(hill);
  ctx.fill(forest);
  ctx.save();
  ctx.clip(hill);

  // Stands of trees recede in bands around the old city wall on Namsan.
  function thicket(row: number) {
    const crowns = new Path2D();
    const rise = 8 + row * 3.5;
    crowns.moveTo(0, floor);
    for (let x = 0; x <= span * .5; x += 2) {
      const y = crest(x) * (1 - row * .095) + row * 16 + 7 * Math.sin(x * .032 + row * 1.8);
      const height = rise * (.46 + random() * .74);
      crowns.lineTo(x - height * .42, y + 3);
      crowns.lineTo(x, y - height);
      crowns.lineTo(x + height * .38, y + 4);
    }
    crowns.lineTo(span * .5, floor);
    ctx.fillStyle = row % 2 ? shade : foliage;
    ctx.globalAlpha = .33 + row * .07;
    ctx.fill(crowns);
    ctx.globalAlpha = 1;
  }
  thicket(1);
  thicket(2);
  track.moveTo(summit, -25);
  track.quadraticCurveTo(span * .141, -10, span * .179, -2);
  track.lineTo(span * .197, 13);
  track.lineTo(span * .223, 19);
  track.lineTo(span * .231, 33);
  track.quadraticCurveTo(span * .282, 43, span * .286, bank - 8);
  track.lineTo(span * .322, bank);
  ctx.strokeStyle = shade;
  ctx.lineWidth = 6;
  ctx.stroke(track);
  ctx.translate(0, -2.2);
  ctx.strokeStyle = leaves;
  ctx.lineWidth = 2;
  ctx.stroke(track);
  ctx.translate(0, 2.2);
  for (const [u, v] of [[.16,-8], [.179,-2], [.197,13], [.211,16], [.223,19], [.231,33], [.255,42]]) {
    ctx.fillStyle = shade;
    ctx.fillRect(u * span - .8, v - 8, 1.6, 8);
    ctx.fillStyle = "#ffd58d";
    ctx.fillRect(u * span - 1, v - 9, 2, 2.6);
  }
  thicket(3);
  thicket(4);
  thicket(5);
  ctx.restore();
  return hill;
}
