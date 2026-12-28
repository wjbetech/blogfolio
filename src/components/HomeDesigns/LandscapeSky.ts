import { glow, mix, randomSource, stackedLandscape, wash, type Paint, type Scene } from "./LandscapeScene";

// Each skyline is drawn left to right, in fractions of the panorama and heights
// relative to the valley. Leave a saddle in the middle for the introduction.
const ridges = [
  [[0,-178],[.06,-154],[.097,-166],[.138,-117],[.178,-128],[.23,-93],[.265,-104],
    [.31,-62],[.344,-47],[.394,-12],[.46,4],[.52,26],[.6,-7],[.68,-34],[.712,-78],
    [.755,-94],[.78,-118],[.804,-98],[.835,-93],[.854,-81],[.881,-111],[.91,-134],
    [.932,-186],[.95,-197],[.962,-227],[.973,-205],[1,-179]],
  [[0,-226],[.02,-204],[.05,-162],[.08,-155],[.116,-100],[.17,-74],[.204,-96],
    [.245,-51],[.29,-39],[.315,-17],[.35,-21],[.415,24],[.56,34],[.65,-5],[.69,-1],
    [.729,-54],[.745,-51],[.792,-74],[.83,-48],[.88,-81],[.926,-107],[.945,-138],[1,-214]],
  [[0,-143],[.043,-111],[.077,-121],[.14,-57],[.18,-50],[.225,-19],[.25,-25],
    [.29,-2],[.344,16],[.378,11],[.422,37],[.52,58],[.635,28],[.679,8],[.725,-9],
    [.76,-44],[.823,-54],[.867,-40],[.929,-88],[1,-109]],
  [[0,-120],[.08,-61],[.178,-27],[.237,9],[.306,41],[.333,30],[.45,60],[.55,69],
    [.62,47],[.669,49],[.716,18],[.78,-7],[.843,11],[.94,-45],[1,-82]],
];

// Displace successively smaller sections of the same ridge. The resulting folds
// and their sunlit faces share an edge, even when the canvas changes size.
function ridgeLine(profile: number[][], span: number, random: () => number) {
  const points: [number, number][] = [];
  function segment(x: number, y: number, end: number, height: number) {
    const width = end - x;
    if (width < 2) {
      points.push([x, y]);
      return;
    }
    const mid = (x + end) / 2;
    const elevation = (y + height) / 2 + (random() - .5) * Math.min(18, width * .37);
    segment(x, y, mid, elevation);
    segment(mid, elevation, end, height);
  }
  for (let i = 1; i < profile.length; i++) {
    const [x, y] = profile[i - 1];
    const [end, height] = profile[i];
    segment(x * span, y, end * span, height);
  }
  points.push([span, profile[profile.length - 1][1]]);
  return points;
}

export function paintSky(ctx: Paint, { w, h, unit, horizon, colors }: Scene) {
  const { dark, mist, violet, ink, jade } = colors;
  const span = w / unit;
  const floor = (h - horizon) / unit;
  const mobile = stackedLandscape(w, h);
  const sun = span * (mobile ? .282 : .214);
  const y = mobile ? -132 : -147;
  // Keep the existing ridge contours independent of the cloud drawing.
  const random = randomSource(567557599);
  const twilight = mix(dark ? "#61598c" : "#8db7e0", mist, dark ? 36 : 34);
  const light = dark ? "#ffc588" : "#ffe2aa";
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.translate(0, horizon);
  ctx.scale(unit, unit);

  ctx.fillStyle = wash(ctx, -420, 32, mist + "00", twilight,
    dark ? mix("#d0788d", mist, 58) : mix("#ffa691", mist, 53),
    dark ? "#f6ae81" : "#ffdfa2", light);
  ctx.fillRect(0, -420, span, floor + 420);

  // Clear the sky behind the introduction before painting the sun. Its disc
  // stays opaque even when the landscape is viewed on a narrow screen.
  ctx.save();
  ctx.translate(span * .5, mobile ? -378 : -271);
  ctx.scale(span * (mobile ? .85 : .43), 339);
  const opening = ctx.createRadialGradient(0, 0, .51, 0, 0, 1.1);
  opening.addColorStop(0, "#000");
  opening.addColorStop(.24, "#000f");
  opening.addColorStop(.63, "#0008");
  opening.addColorStop(1, "transparent");
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = opening;
  ctx.fillRect(-1.1, -1.1, 2.2, 2.2);
  ctx.restore();

  const dawn = dark ? "#ea8590" : "#ffbe78";
  ctx.fillStyle = wash(ctx, -94, 39, dawn + "00", dawn + "31", "#ffce89af", "#ffe09c");
  ctx.fillRect(0, -94, span, 140);
  glow(ctx, sun, y, Math.min(span * .16, 211), "#ff7639", dark ? .69 : .6);
  glow(ctx, sun, y, 122, "#ffb34a", .92);
  glow(ctx, sun, y, 83, "#fff2a0", .92);
  glow(ctx, span * .86, -170, 171, "#ffb786", dark ? .35 : .26);
  ctx.fillStyle = wash(ctx, y - 52, y + 52, "#fffff8", "#fff8d1", "#ffdf91");
  ctx.beginPath();
  ctx.arc(sun, y, 52, 0, Math.PI * 2);
  ctx.fill();

  // The big banks frame the type. Lower, smaller clouds catch more of the
  // sunset as they recede towards the mountains.
  const cloudShade = mix(twilight, violet, dark ? 79 : 69);
  const vapor = mix(mist, "#fff4e7", dark ? 67 : 22);
  function cloud(x: number, base: number, width: number, rise: number, opacity: number) {
    ctx.save();
    ctx.translate(span * x, base);
    ctx.scale(span * width / 300, rise / 80);
    ctx.globalAlpha = opacity;
    const bank = new Path2D(`M0 -9 Q9 -22 30 -22 Q42 -43 65 -40
      C68 -54 84 -68 101 -65 C114 -87 156 -86 170 -57
      Q184 -59 193 -43 Q220 -49 232 -27 Q247 -30 254 -18
      Q261 -19 268 -13 Q286 -12 300 -5
      Q266 -6 231 -1 Q187 4 146 0 Q79 6 0 -9Z`);
    ctx.fillStyle = wash(ctx, -80, 3, vapor, cloudShade, "#f4ad99", "#ffe5b3");
    ctx.fill(bank);
    ctx.clip(bank);
    // Scalloped inner shadows leave a thin sunlit edge along the upper lobes.
    ctx.fillStyle = wash(ctx, -78, 2, cloudShade, twilight, "#ffc39b");
    ctx.fill(new Path2D(`M0 -10 L0 -65 Q39 -48 68 -42
      Q77 -64 106 -61 C119 -83 151 -81 163 -53
      Q179 -55 189 -36 Q213 -46 230 -22 Q242 -25 247 -16
      L280 -8 Q214 -18 187 -9 Q118 0 0 -10`));
    ctx.fillStyle = wash(ctx, -47, 0, vapor, cloudShade, "#ffcb9e");
    ctx.fill(new Path2D(`M0 -13 Q34 -40 76 -29 Q96 -57 129 -40
      Q151 -42 165 -21 Q191 -25 204 -12 L241 -8
      Q156 -6 110 -2 L0 -5Z`));
    ctx.restore();
  }

  cloud(-.081, -283, .258, 53, .45);
  cloud(-.057, -245, .302, 65, .83);
  cloud(1.115, -276, -.343, 94, .79);
  cloud(1.038, -251, -.192, 41, .69);

  const wisp = new Path2D("M0 0 Q28 -2 42 -7 Q53 -11 60 -8 Q74 -10 85 -5 L121 -1 Q65 3 0 0");
  for (const [x, base, width] of [[.106,-233,.128], [.732,-179,.135], [mobile ? .33 : .235,y+12,.082]]) {
    ctx.save();
    ctx.translate(span * x, base);
    ctx.scale(span * width / 121, .8);
    ctx.fillStyle = wash(ctx, -10, 1, "#ffd8c000", "#ffcb9d58", "#fff4cb94");
    ctx.fill(wisp);
    ctx.restore();
  }

  const shadow = dark ? mix(mist, "#13182f", 51) : mix(ink, "#10253f", 71);
  const mountain = [
    mix("#ab7891", twilight, dark ? 72 : 49),
    mix("#555784", violet, dark ? 79 : 63),
    mix("#234666", jade, dark ? 71 : 56),
    mix(shadow, jade, 81),
  ];
  ridges.forEach((profile, layer) => {
    const edge = ridgeLine(profile, span, random);
    const ridge = new Path2D();
    for (const [x, height] of edge) ridge.lineTo(x, height);
    const land = new Path2D(ridge);
    land.lineTo(span, floor);
    land.lineTo(0, floor);
    ctx.save();
    ctx.clip(land);
    const rock = mountain[layer];
    const haze = mix(rock, dark ? "#ed96a0" : mist, dark ? 56 : 23);
    ctx.fillStyle = wash(ctx, -212 + layer * 44, 45 + layer * 15, rock, mix(rock, haze, 67), haze);
    ctx.fillRect(0, -300, span, floor + 300);

    // Long broken spurs, with the bright face looking towards the sun.
    for (let i = 0; i + 18 < edge.length; i += 14) {
      const [x, top] = edge[i];
      const [end, bottom] = edge[i + 18];
      const side = Math.sign(x - sun);
      const lit = (bottom - top) * side < 0;
      const run = (22 + random() * 70) * -side;
      ctx.fillStyle = lit ? light : shadow;
      ctx.globalAlpha = Math.min(.15, Math.abs(bottom - top) * .005) * (1 - layer * .17);
      ctx.beginPath();
      ctx.moveTo(x, top - 4);
      ctx.lineTo(end, bottom - 4);
      ctx.lineTo(end + run * .33, bottom + 29);
      ctx.lineTo(x + run, top + 84);
      ctx.lineTo(x + run * .4, top + 37);
      ctx.fill();
    }
    ctx.globalAlpha = .34 - layer * .08;
    ctx.lineWidth = 2;
    ctx.strokeStyle = light;
    ctx.stroke(ridge);
    glow(ctx, sun, y, 262, "#ffb76a", .97 - layer * .19);
    ctx.restore();

    if (layer >= 2) {
      const wood = new Path2D();
      for (const [x, top] of edge) {
        const size = (2 + random() * 5) * (1 + .42 * Math.sin(x * .081));
        wood.moveTo(x - 2, top + 1);
        wood.lineTo(x, top - size);
        wood.lineTo(x + 2, top + 1);
      }
      ctx.globalAlpha = .52;
      ctx.fillStyle = rock;
      ctx.fill(wood);
      ctx.globalAlpha = 1;
    }
  });
  ctx.restore();
}
