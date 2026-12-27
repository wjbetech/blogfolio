import { glow, mix, randomSource, type Paint } from "./LandscapeScene";

export const temple = { position: .84, base: -23, pole: 87, flag: -83 };

export function paintTemple(
  ctx: Paint,
  colors: { ink: string; mist: string; gold: string; violet: string },
  ground: number,
  span = 1100,
  bank = 80,
) {
  const random = randomSource(43);
  const shade = mix("#121321", colors.violet, 87);
  const slate = mix("#283650", colors.violet, 79);
  const jade = mix("#12887a", colors.violet, 82);
  const lacquer = mix("#b13623", colors.gold, 91);
  const brass = mix("#ffd483", colors.gold, 77);
  const stone = mix("#77697a", colors.mist, 77);
  const light = "#fff0b5";
  function rect(fill: string | CanvasGradient, x: number, y: number, w: number, h: number) {
    ctx.fillStyle = fill;
    ctx.fillRect(x,y,w,h);
  }
  function shape(fill: string | CanvasGradient, d: string) {
    ctx.fillStyle = fill;
    ctx.fill(new Path2D(d));
  }
  function ramp(y: number, height: number, ...stops: string[]) {
    const g = ctx.createLinearGradient(0,y,0,y+height);
    stops.forEach((color,i) => g.addColorStop(i/(stops.length-1),color));
    return g;
  }
  function lantern(x: number,y: number) {
    rect(shade,x-.5,y-12,1,18);
    glow(ctx,x,y,17,"#ff7321",.73);
    rect(lacquer,x-3,y-5,6,10);
    rect(ramp(y-4,8,"#ff7438",light,"#ff9335"),x-3.6,y-4,7.2,8);
    rect(brass,x-.5,y+5,1,4);
  }

  // Broken granite ledges descend into the wooded valley.
  const rock = mix(slate, stone, 62);
  const moss = mix(shade, jade, 68);
  const shore = bank + 22;
  const inlet = -span * .21;
  const cliff = new Path2D(`M-82 -4 H82 L106 16 122 19 145 43 ${span * .18} 61 V${ground}
    H${-span * .46} Q${-span * .342} ${ground * .85} ${-span * .29} ${shore + (ground - shore) * .55}
    L${inlet * 1.2} ${shore + (ground - shore) * .44} ${inlet} ${shore + 21}
    L${inlet * 1.06} ${shore + 12} ${inlet * .91} ${shore + 6}
    L${inlet * .85} ${shore - 7} -141 82 -132 79 -122 60 -114 51 -98 23 Z`);
  ctx.save();
  ctx.fillStyle = ramp(0,195,slate,shade);
  ctx.fill(cliff);
  ctx.clip(cliff);
  shape(rock,"M-99 23 L-119 28 -137 57 -166 69 -181 96 -206 103 -231 132 -186 118 -151 85 -126 82 -87 47 Z");
  shape(slate,"M-119 28 L-137 57 -166 69 -175 85 -147 68 -132 65 Z M-130 76 L-160 111 -118 93 -77 60 Z");
  shape(shade,"M-181 96 L-151 85 -186 118 -228 143 -203 114 Z M-111 66 L-146 124 -92 94 -46 65 Z");
  shape(mix(rock,colors.gold,80),"M-166 69 L-137 57 -119 28 -134 61 Z M-231 132 L-206 103 -181 96 -202 107 Z");
  shape(moss,"M-305 177 Q-249 134 -210 139 L-165 112 -133 112 -90 79 -38 77 -83 119 -152 146 Z");
  shape(rock,"M78 4 L106 16 122 19 145 43 113 33 128 75 84 48 Z");
  shape(ramp(55,90,slate,shade),"M-98 58 H104 L151 115 75 93 44 108 14 100 -36 108 -75 86 -137 116 Z");
  shape(stone,"M-32 100 L32 100 9 106 -48 113 -72 127 -53 111 Z");
  shape(rock,"M-48 113 L9 106 -32 116 -87 144 -72 127 Z");
  shape(moss,"M-201 134 L-133 80 -107 72 -84 52 -54 60 -28 79 -100 91 -139 128 Z M37 86 L73 41 129 58 154 130 94 102 Z");
  shape(moss,`M${inlet} ${shore} L-127 97 -82 84 -142 117 -152 140 Z`);
  shape(rock,"M-137 108 L-87 85 -78 68 -51 53 -74 86 Z M38 105 L61 82 96 79 63 87 Z");
  // A narrow path winds out of the landing and disappears between the pines.
  shape(mix(slate, stone, 52),"M-31 100 H32 Q-97 131 -89 145 L-68 157 Q-36 175 -156 207 L-85 165 -119 154 Q-158 137 -31 100 Z");
  shape(stone, "M-31 100 H32 Q-25 108 -92 136 L-112 136 Q-98 123 -31 100 Z M-115 150 L-87 149 -67 162 -98 157 Z");
  for (const [x, y] of [[-53,116],[-82,124],[-112,136],[-104,151],[-78,161]]) {
    rect(shade,x-1,y-9,2,10);
    glow(ctx,x,y-9,9,"#ff9836",.5);
    rect(light,x-1.6,y-11,3.2,4);
  }
  ctx.restore();

  // The worn, staggered stones of the retaining wall.
  shape(shade,"M-76 0 H76 L88 52 H-88Z");
  for (let row=0; row<9; row++) {
    const width = 75 + row*1.3;
    for (let x=-width; x<width-7; x+=13) {
      const left = x + row%2*5;
      rect(mix(slate,stone,38+random()*46),left,row*5.7,12.3,5.2);
      rect("#ffc8874d",left,row*5.7,12.3,.75);
    }
  }
  rect(stone,-82,-2,164,5);
  rect(brass,-82,-2,164,.95);
  for (const side of [-1,1]) {
    rect(lacquer,side < 0 ? -81 : 14,-10,67,2);
    rect(brass,side < 0 ? -81 : 14,-10,67,.7);
    for (let i=0;i<=7;i++) {
      const x=side*(15 + i*9.2);
      rect(lacquer,x-1,-10,2,9);
      rect(brass,x-1.5,-12,3,2);
    }
  }
  // The middle doorway spans x = -12 to 12. Keep the landing and
  // widening flight on its axis as the treads approach the foreground.
  const landing = 4;
  const stairWidth = (y: number) => 12 + y * .27;
  rect(stone,-16,0,32,landing);
  rect("#ffe3ac88",-16,landing-1,32,1);
  for (let i=0; i<20; i++) {
    const y = landing + i*3 + i*i*.09;
    const rise = 3 + (2*i+1)*.09;
    const half = stairWidth(y);
    rect(shade,-half,y,half*2,rise+.5);
    rect(stone,-half,y,half*2,rise*.42);
    rect("#ffe3ac88",-half,y,half*1.4,.65);
    for (const side of [-1,1]) {
      const edge = side * (half+2);
      rect(slate,edge-2.5,y,5,rise+.5);
      rect(stone,edge-2.5,y,5,1.5);
      if (i%6===2) lantern(edge,y-5);
    }
  }
  // Painted brackets, vermilion columns and illuminated paper lattice doors.
  function hall(y: number, bays: number) {
    const half = bays*12;
    rect(shade,-half,y-42,half*2,42);
    for (let x=-half;x<=half;x+=24) {
      if (x<half) {
        rect(ramp(y-32,31,"#77312b",brass,light,"#b75a33"),x+3,y-32,18,30);
        for (let k=6;k<21;k+=3) rect("#481d27ad",x+k,y-32,k===12?1.5:.7,30);
        for (let k=5;k<32;k+=5) rect("#481d27ad",x+3,y-k,18,.85);
      }
      rect(lacquer,x-2.5,y-38,5,38);
      rect("#fc926a",x-2,y-35,.9,33);
      rect(stone,x-3,y-3,6,3);
      for (let i=0;i<3;i++) {
        rect(i===1?lacquer:jade,x-4-i*2,y-34-i*3,8+i*4,3);
        rect(brass,x-1,y-34-i*3,2,2);
      }
    }
    rect(jade,-half-5,y-44,half*2+10,4);
    rect(brass,-half-5,y-41,half*2+10,.8);
    rect(stone,-half-6,y-1,half*2+12,2);
  }
  // Raised giwa roof corners. Each tile rib fans out from the shorter ridge.
  function roof(y: number, scale: number) {
    ctx.save();
    ctx.translate(0,y);
    ctx.scale(scale,scale);
    shape(shade,"M-102 -23 Q-73 12 0 8 Q73 12 102 -23 Q50 -5 0 -36 Z");
    shape(jade,"M-98 -19 Q-68 5 0 3 Q68 5 98 -19 Q69 9 0 6 Q-69 9 -98 -19");
    shape(ramp(-36,40,shade,slate,shade),"M-102 -23 Q-63 -16 -38 -36 H38 Q63 -16 102 -23 Q68 1 0 0 Q-68 1 -102 -23");
    const tile = mix(slate, "#b7b4bf", 81);
    for(let i=-32;i<=32;i++) {
      const u=i/32, x=u*97, edge=-19*Math.abs(u)**3;
      shape(tile,`M${u*38} -35 Q${x*.72} -13 ${x} ${edge} h1.15 Q${x*.72+1} -13 ${u*38} -35`);
      rect(i%3===0?brass:jade,x,edge+1,1.8,2);
    }
    shape(brass,"M-103 -24 Q-68 0 0 0 Q68 0 103 -24 Q67 2 0 1 Q-67 2 -103 -24");
    shape(slate,"M-46 -48 Q-39 -36 0 -39 Q39 -36 46 -48 L40 -33 H-40 Z");
    rect(brass,-40,-37,80,1);
    for (const side of [-1,1]) {
      ctx.save();
      ctx.scale(side,1);
      shape(shade,"M35 -35 Q52 -43 45 -50 Q48 -43 38 -42 Z M88 -21 Q104 -20 102 -29 L99 -25 94 -24Z");
      shape(side < 0 ? brass : tile,"M38 -36 Q55 -18 100 -22 Q58 -16 38 -34Z");
      ctx.restore();
    }
    ctx.restore();
  }
  for(const side of [-1,1]) {
    const x=side*temple.pole;
    rect(shade,x-1,temple.flag,2,87);
    rect(brass,x-1,temple.flag-3,2,4);
  }
  hall(-56,3);
  roof(-99,.76);
  hall(0,5);
  roof(-43,1);
  for(const side of [-1,1]) {
    lantern(side*68,-36);
    lantern(side*48,-93);
  }
  glow(ctx,0,-15,41,"#ffae43",.27);
  return cliff;
}
