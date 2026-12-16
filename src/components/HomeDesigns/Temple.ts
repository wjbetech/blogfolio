export const temple = { position: .865, base: -23, pole: 87, flag: -83 };

export function paintTemple(
  ctx: import("./LandscapeDetails").Paint,
  colors: { ink: string; mist: string; gold: string; violet: string },
  ground: number,
) {
  const mix = (a: string, b: string, n = 70) => `color-mix(in srgb, ${a} ${n}%, ${b})`;
  const shade = mix("#121321", colors.violet, 87);
  const slate = mix("#394154", colors.violet);
  const jade = mix("#277267", colors.violet, 78);
  const lacquer = mix("#902f21", colors.gold, 83);
  const brass = mix("#ffce77", colors.gold);
  const stone = mix("#716471", colors.mist);
  const light = "#fff0b5";
  type Paint = string | CanvasGradient;
  function rect(fill: Paint, x: number, y: number, w: number, h: number) {
    ctx.fillStyle = fill;
    ctx.fillRect(x,y,w,h);
  }
  function shape(fill: Paint, d: string) {
    ctx.fillStyle = fill;
    ctx.fill(new Path2D(d));
  }
  function ramp(y: number, height: number, ...stops: string[]) {
    const g = ctx.createLinearGradient(0,y,0,y+height);
    stops.forEach((color,i) => g.addColorStop(i/(stops.length-1),color));
    return g;
  }
  function glow(x: number,y: number,r: number,color: string) {
    const g = ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);
    g.addColorStop(1,"transparent");
    rect(g,x-r,y-r,2*r,2*r);
  }
  function lantern(x: number,y: number) {
    rect(shade,x-.5,y-12,1,18);
    glow(x,y,18,"#ff923999");
    rect(lacquer,x-3,y-5,6,10);
    rect(ramp(y-4,8,"#ff7438",light,"#ff9335"),x-3.6,y-4,7.2,8);
    rect(brass,x-.5,y+5,1,4);
  }

  // Broken granite ledges descend into the wooded valley.
  const rock = mix(slate, stone, 62);
  const moss = mix(shade, jade, 68);
  shape(ramp(0,185,slate,shade),`M-82 -4 H82 L106 16 122 19 145 43 240 82 V${ground}
    H-970 V380 Q-705 342 -485 238 Q-316 191 -270 144 L-231 132 -206 103 -181 96 -166 69 -137 57 -119 28 -99 23 Z`);
  shape(rock,"M-99 23 L-119 28 -137 57 -166 69 -181 96 -206 103 -231 132 -186 118 -151 85 -126 82 -87 47 Z");
  shape(slate,"M-119 28 L-137 57 -166 69 -175 85 -147 68 -132 65 Z M-130 76 L-160 111 -118 93 -77 60 Z");
  shape(shade,"M-181 96 L-151 85 -186 118 -228 143 -203 114 Z M-111 66 L-146 124 -92 94 -46 65 Z");
  shape(mix(rock,colors.gold,80),"M-166 69 L-137 57 -119 28 -134 61 Z M-231 132 L-206 103 -181 96 -202 107 Z");
  shape(moss,"M-305 177 Q-249 134 -210 139 L-165 112 -133 112 -90 79 -38 77 -83 119 -152 146 Z");
  shape(rock,"M78 4 L106 16 122 19 145 43 113 33 128 75 84 48 Z");
  shape(ramp(55,90,slate,shade),"M-98 58 H104 L151 115 75 93 44 108 14 100 -36 108 -75 86 -137 116 Z");
  shape(stone,"M-32 100 L32 100 9 106 -48 113 -72 127 -53 111 Z");
  shape(rock,"M-48 113 L9 106 -32 116 -87 144 -72 127 Z");

  // The worn, staggered stones of the retaining wall.
  for (let row=0; row<10; row++) {
    const width = 78 + row*3;
    rect(shade,-width,row*6,width*2,6);
    for (let x=-width; x<width-10; x+=14) {
      const left = x + row%2*6;
      rect(ramp(6*row,6,stone,slate,shade),left,row*6,13.4,5.6);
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
    shape(shade,"M-99 -18 Q-75 9 0 7 Q75 9 99 -18 Q50 -5 0 -36 Z");
    shape(ramp(-36,40,shade,slate,shade),"M-99 -18 Q-62 -15 -38 -36 H38 Q62 -15 99 -18 Q68 1 0 0 Q-68 1 -99 -18");
    for(let i=-32;i<=32;i++) {
      const u=i/32, x=u*96, edge=-16*Math.abs(u)**3;
      shape(mix(slate,colors.ink,76),`M${u*38} -35 Q${x*.72} -12 ${x} ${edge} h1.35 Q${x*.72+1} -12 ${u*38} -35`);
      rect(i%3===0?brass:jade,x,edge+1,1.8,2);
    }
    shape(brass,"M-100 -19 Q-71 0 0 0 Q71 0 100 -19 Q72 2 0 1 Q-72 2 -100 -19");
    shape(slate,"M-46 -44 Q-39 -36 0 -39 Q39 -36 46 -44 L40 -33 H-40 Z");
    rect(brass,-41,-37,82,1);
    ctx.restore();
  }
  for(const side of [-1,1]) {
    const x=side*temple.pole;
    rect(shade,x-1,temple.flag,2,87);
    rect(brass,x-1,temple.flag-3,2,4);
  }
  hall(-49,3);
  roof(-92,.72);
  hall(0,5);
  roof(-43,1);
  for(const side of [-1,1]) {
    lantern(side*68,-36);
    lantern(side*48,-86);
  }
  glow(0,-15,41,"#ffae434d");
}
