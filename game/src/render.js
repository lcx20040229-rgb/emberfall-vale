// Emberfall Vale renderer: a painted valley. Static ground is pre-rendered
// once onto an offscreen canvas; everything alive is drawn each frame,
// sorted by depth so the character walks behind roofs and tree crowns.
import { WORLD, LANDMARKS, ROADS, RIVER, LAKE, HOUSES, STALLS, growForest, scatterFlowers, seededRandom } from './world.js';

export const trees = growForest();
const flowers = scatterFlowers();

function pathThrough(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i + 1 < pts.length; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
}

export function paintGround() {
  const c = document.createElement('canvas');
  c.width = WORLD.w; c.height = WORLD.h;
  const g = c.getContext('2d');
  const rnd = seededRandom(4242);

  const base = g.createLinearGradient(0, 0, WORLD.w, WORLD.h);
  base.addColorStop(0, '#7fae56'); base.addColorStop(0.5, '#93bd5e'); base.addColorStop(1, '#7aa653');
  g.fillStyle = base; g.fillRect(0, 0, WORLD.w, WORLD.h);

  // meadow patches in shifting greens
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(${90 + rnd() * 60 | 0},${140 + rnd() * 55 | 0},${60 + rnd() * 35 | 0},0.35)`;
    g.beginPath();
    g.ellipse(rnd() * WORLD.w, rnd() * WORLD.h, 90 + rnd() * 260, 55 + rnd() * 150, rnd() * 3, 0, 7);
    g.fill();
  }
  // farm fields, striped crops
  const fields = [[380, 1980, 300, 190, '#d9b45c'], [700, 2240, 320, 180, '#a8c256'],
                  [1080, 700, 260, 170, '#d9b45c'], [2380, 1900, 280, 180, '#b7c95e']];
  for (const [x, y, w, h, col] of fields) {
    g.fillStyle = col; g.fillRect(x, y, w, h);
    g.strokeStyle = 'rgba(90,64,30,.45)'; g.lineWidth = 3;
    for (let i = 14; i < w; i += 26) { g.beginPath(); g.moveTo(x + i, y); g.lineTo(x + i, y + h); g.stroke(); }
    g.strokeStyle = '#6d4c26'; g.lineWidth = 6; g.strokeRect(x, y, w, h);
  }
  // village + harbor plazas
  for (const [x, y, r] of [[745, 1520, 215], [3180, 1560, 175], [2760, 2080, 190]]) {
    g.fillStyle = '#cbb489'; g.beginPath(); g.ellipse(x, y, r, r * 0.72, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(120,92,52,.5)'; g.lineWidth = 4;
    for (let i = 1; i < 4; i++) { g.beginPath(); g.ellipse(x, y, r * i / 4, r * 0.72 * i / 4, 0, 0, 7); g.stroke(); }
  }
  // roads: dark edge, pale dust, wheel ruts
  for (const road of ROADS) {
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = '#9a7c4e'; g.lineWidth = 52; pathThrough(g, road); g.stroke();
    g.strokeStyle = '#d9bd8a'; g.lineWidth = 42; pathThrough(g, road); g.stroke();
    g.strokeStyle = 'rgba(150,116,70,.55)'; g.lineWidth = 5; g.setLineDash([26, 30]);
    pathThrough(g, road); g.stroke(); g.setLineDash([]);
  }
  // the sea inlet and its beach
  g.fillStyle = '#e8d29a';
  g.beginPath(); g.ellipse(LAKE.x - 26, LAKE.y, LAKE.rx + 46, LAKE.ry + 46, 0, 0, 7); g.fill();
  const sea = g.createLinearGradient(LAKE.x - LAKE.rx, 0, WORLD.w, 0);
  sea.addColorStop(0, '#4f9db8'); sea.addColorStop(1, '#2e6f96');
  g.fillStyle = sea;
  g.beginPath(); g.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, 0, 0, 7); g.fill();
  // the river
  g.lineCap = 'round';
  g.strokeStyle = '#e8d29a'; g.lineWidth = 138; pathThrough(g, RIVER); g.stroke();
  const riv = g.createLinearGradient(2000, 0, 2300, 0);
  riv.addColorStop(0, '#5fb2c9'); riv.addColorStop(0.5, '#7cc6d9'); riv.addColorStop(1, '#4f9db8');
  g.strokeStyle = riv; g.lineWidth = 112; pathThrough(g, RIVER); g.stroke();
  // flowers
  for (const f of flowers) { g.fillStyle = f.c; g.beginPath(); g.arc(f.x, f.y, 4.5, 0, 7); g.fill(); }
  return c;
}

export function drawWaterSparkle(ctx, cam, t) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const seed = i * 137.5;
    const onRiver = i < 30;
    const x = onRiver ? 2140 + Math.sin(seed) * 38 : 3220 + (seed % 300);
    const y = onRiver ? ((seed * 7 + t * 46) % WORLD.h) : 700 + ((seed * 3 + t * 22) % 950);
    if (x < cam.x - 60 || x > cam.x + 1340 || y < cam.y - 40 || y > cam.y + 760) continue;
    const w = 16 + (i % 4) * 7;
    ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x, y - 6, x + w, y); ctx.stroke();
  }
  ctx.restore();
}

function shadow(ctx, x, y, rx, ry) {
  ctx.fillStyle = 'rgba(30,45,25,.32)';
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill();
}

export function drawTree(ctx, tr, t) {
  const s = tr.s, sway = Math.sin(t * 1.3 + tr.x * 0.01) * 3 * s;
  shadow(ctx, tr.x + 14 * s, tr.y + 6, 34 * s, 12 * s);
  ctx.fillStyle = '#6d4c26';
  ctx.fillRect(tr.x - 6 * s, tr.y - 34 * s, 12 * s, 38 * s);
  const greens = tr.hue < 0.18 ? ['#c96a35', '#e08a3c', '#eda94f']   // ember-orange autumn trees
               : tr.hue < 0.3 ? ['#2f6d4f', '#3c8560', '#4f9d72']   // pines
               : ['#3e7d3a', '#529a46', '#6db657'];
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = greens[i];
    ctx.beginPath();
    ctx.arc(tr.x + sway * i * 0.5 + (i - 1) * 17 * s, tr.y - (52 + i * 24) * s, (40 - i * 8) * s, 0, 7);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,240,190,.5)';
  ctx.beginPath(); ctx.arc(tr.x - 12 * s + sway, tr.y - 96 * s, 11 * s, 0, 7); ctx.fill();
}

export function drawHouse(ctx, h, t) {
  shadow(ctx, h.x + h.w / 2 + 16, h.y + h.h + 8, h.w * 0.62, 16);
  ctx.fillStyle = h.wall; ctx.fillRect(h.x, h.y, h.w, h.h);
  ctx.strokeStyle = 'rgba(90,64,30,.5)'; ctx.lineWidth = 3; ctx.strokeRect(h.x, h.y, h.w, h.h);
  // roof with ridge and shingles
  ctx.fillStyle = h.roof;
  ctx.beginPath();
  ctx.moveTo(h.x - 14, h.y + 6); ctx.lineTo(h.x + h.w / 2, h.y - h.h * 0.52); ctx.lineTo(h.x + h.w + 14, h.y + 6);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.22)'; ctx.lineWidth = 3;
  for (let i = 1; i < 4; i++) {
    const yy = h.y + 6 - (h.h * 0.52 + 6) * i / 4, inset = (h.w / 2 + 14) * i / 4;
    ctx.beginPath(); ctx.moveTo(h.x - 14 + inset, yy); ctx.lineTo(h.x + h.w + 14 - inset, yy); ctx.stroke();
  }
  // chimney with drifting smoke
  ctx.fillStyle = '#8a7a68'; ctx.fillRect(h.x + h.w * 0.72, h.y - h.h * 0.42, 18, 34);
  ctx.fillStyle = 'rgba(255,255,255,.65)';
  for (let i = 0; i < 3; i++) {
    const ph = (t * 0.35 + i / 3 + h.x * 0.001) % 1;
    ctx.beginPath(); ctx.arc(h.x + h.w * 0.72 + 9 + ph * 26, h.y - h.h * 0.42 - ph * 52, 7 + ph * 11, 0, 7); ctx.fill();
  }
  // door and glowing windows
  ctx.fillStyle = '#6d4c26'; ctx.fillRect(h.x + h.w / 2 - 15, h.y + h.h - 52, 30, 52);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(h.x + 16, h.y + 26, 24, 24); ctx.fillRect(h.x + h.w - 40, h.y + 26, 24, 24);
  ctx.strokeStyle = '#6d4c26'; ctx.lineWidth = 3;
  ctx.strokeRect(h.x + 16, h.y + 26, 24, 24); ctx.strokeRect(h.x + h.w - 40, h.y + 26, 24, 24);
}

export function drawStall(ctx, s) {
  shadow(ctx, s.x + 8, s.y + 44, 52, 12);
  ctx.fillStyle = '#8a6238'; ctx.fillRect(s.x - 46, s.y, 92, 42);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? '#fff4dc' : s.awning;
    ctx.beginPath();
    ctx.moveTo(s.x - 56 + i * 19, s.y - 6); ctx.lineTo(s.x - 37 + i * 19, s.y - 6);
    ctx.lineTo(s.x - 30 + i * 19, s.y - 38); ctx.lineTo(s.x - 49 + i * 19, s.y - 38);
    ctx.closePath(); ctx.fill();
  }
  const goods = ['#d94f4f', '#e0a44a', '#7ab648', '#8a4a6b', '#ffd98a'];
  goods.forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(s.x - 32 + i * 16, s.y + 16, 8, 0, 7); ctx.fill(); });
}

export function drawWindmill(ctx, x, y, t) {
  shadow(ctx, x + 30, y + 12, 90, 20);
  ctx.fillStyle = '#f2dfba';
  ctx.beginPath(); ctx.moveTo(x - 58, y); ctx.lineTo(x - 34, y - 210); ctx.lineTo(x + 34, y - 210); ctx.lineTo(x + 58, y);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,64,30,.5)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#b5502f';
  ctx.beginPath(); ctx.moveTo(x - 48, y - 205); ctx.lineTo(x, y - 272); ctx.lineTo(x + 48, y - 205); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6d4c26'; ctx.fillRect(x - 17, y - 62, 34, 62);
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(x - 13, y - 150, 26, 30);
  // four sails, turning
  ctx.save(); ctx.translate(x, y - 218); ctx.rotate(t * 0.55);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#fff4dc'; ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(16, -128); ctx.lineTo(52, -118); ctx.lineTo(10, -8);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = '#6d4c26'; ctx.beginPath(); ctx.arc(0, 0, 13, 0, 7); ctx.fill();
  ctx.restore();
}

export function drawLighthouse(ctx, x, y, t, lit) {
  shadow(ctx, x + 26, y + 14, 84, 20);
  for (let i = 0; i < 5; i++) {
    const wBot = 96 - i * 11, wTop = 96 - (i + 1) * 11, yy = y - i * 62;
    ctx.fillStyle = i % 2 ? '#d94f4f' : '#fff4dc';
    ctx.beginPath();
    ctx.moveTo(x - wBot / 2, yy); ctx.lineTo(x - wTop / 2, yy - 62);
    ctx.lineTo(x + wTop / 2, yy - 62); ctx.lineTo(x + wBot / 2, yy);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#37414d'; ctx.fillRect(x - 34, y - 348, 68, 16);
  ctx.fillStyle = lit ? '#ffe9a8' : '#9fb6c4'; ctx.fillRect(x - 24, y - 392, 48, 44);
  ctx.strokeStyle = '#37414d'; ctx.lineWidth = 4; ctx.strokeRect(x - 24, y - 392, 48, 44);
  ctx.fillStyle = '#b5502f';
  ctx.beginPath(); ctx.moveTo(x - 36, y - 392); ctx.lineTo(x, y - 438); ctx.lineTo(x + 36, y - 392); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6d4c26'; ctx.fillRect(x - 15, y - 54, 30, 54);
  if (lit) {
    const a = t * 0.7;
    for (const s of [0, Math.PI]) {
      const grad = ctx.createLinearGradient(x, y - 370, x + Math.cos(a + s) * 620, y - 370 + Math.sin(a + s) * 190);
      grad.addColorStop(0, 'rgba(255,233,168,.55)'); grad.addColorStop(1, 'rgba(255,233,168,0)');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.moveTo(x, y - 370);
      ctx.lineTo(x + Math.cos(a + s) * 620, y - 370 + Math.sin(a + s) * 190 - 66);
      ctx.lineTo(x + Math.cos(a + s) * 620, y - 370 + Math.sin(a + s) * 190 + 66);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,240,190,.9)';
    ctx.beginPath(); ctx.arc(x, y - 370, 17 + Math.sin(t * 4) * 3, 0, 7); ctx.fill();
  }
}

export function drawCastle(ctx, x, y, t) {
  shadow(ctx, x + 40, y + 20, 240, 34);
  ctx.fillStyle = '#a8adb5'; ctx.fillRect(x - 190, y - 190, 380, 190);
  ctx.strokeStyle = 'rgba(40,45,55,.4)'; ctx.lineWidth = 3;
  for (let r = 0; r < 5; r++) { ctx.beginPath(); ctx.moveTo(x - 190, y - 38 * r); ctx.lineTo(x + 190, y - 38 * r); ctx.stroke(); }
  for (const tx of [x - 215, x + 145]) {           // twin towers
    ctx.fillStyle = '#b7bcc4'; ctx.fillRect(tx, y - 300, 70, 300);
    ctx.fillStyle = '#3f6d8e';
    ctx.beginPath(); ctx.moveTo(tx - 12, y - 296); ctx.lineTo(tx + 35, y - 392); ctx.lineTo(tx + 82, y - 296); ctx.closePath(); ctx.fill();
    const wave = Math.sin(t * 5 + tx) * 5;
    ctx.fillStyle = '#d94f4f';
    ctx.beginPath(); ctx.moveTo(tx + 35, y - 392); ctx.lineTo(tx + 92, y - 378 + wave); ctx.lineTo(tx + 35, y - 362); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd98a'; ctx.fillRect(tx + 22, y - 250, 26, 36);
  }
  for (let i = 0; i < 9; i++) {                     // battlements
    ctx.fillStyle = '#98a0aa'; ctx.fillRect(x - 190 + i * 44, y - 218, 28, 30);
  }
  ctx.fillStyle = '#5a4632';                        // gate arch
  ctx.beginPath(); ctx.moveTo(x - 42, y); ctx.lineTo(x - 42, y - 84);
  ctx.quadraticCurveTo(x, y - 132, x + 42, y - 84); ctx.lineTo(x + 42, y); ctx.closePath(); ctx.fill();
  // the festival bell in its belfry
  ctx.fillStyle = '#8a6238'; ctx.fillRect(x - 40, y - 300, 80, 14);
  ctx.fillRect(x - 40, y - 300, 10, 86); ctx.fillRect(x + 30, y - 300, 10, 86);
  const swing = Math.sin(t * 2.2) * 0.16;
  ctx.save(); ctx.translate(x, y - 288); ctx.rotate(swing);
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath(); ctx.moveTo(-24, 52); ctx.quadraticCurveTo(-20, 4, 0, 0);
  ctx.quadraticCurveTo(20, 4, 24, 52); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 58, 8, 0, 7); ctx.fill();
  ctx.restore();
}

export function drawBridge(ctx) {
  const x = 2140, y = 1520;
  ctx.fillStyle = 'rgba(30,60,70,.35)'; ctx.fillRect(x - 170, y + 26, 340, 26);
  ctx.fillStyle = '#a97c50'; ctx.fillRect(x - 175, y - 40, 350, 80);
  ctx.strokeStyle = 'rgba(90,64,30,.6)'; ctx.lineWidth = 3;
  for (let i = -160; i <= 160; i += 32) { ctx.beginPath(); ctx.moveTo(x + i, y - 40); ctx.lineTo(x + i, y + 40); ctx.stroke(); }
  ctx.fillStyle = '#7a5a34';
  ctx.fillRect(x - 175, y - 52, 350, 12); ctx.fillRect(x - 175, y + 40, 350, 12);
  for (const px of [x - 165, x - 55, x + 55, x + 165]) {
    ctx.fillRect(px - 6, y - 66, 12, 26); ctx.fillRect(px - 6, y + 40, 12, 26);
    ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(px, y - 72, 9, 0, 7); ctx.fill();
    ctx.fillStyle = '#7a5a34';
  }
}

export function drawWaterfall(ctx, x, y, t) {
  ctx.fillStyle = '#8d949c';
  ctx.beginPath(); ctx.moveTo(x - 150, y + 60); ctx.lineTo(x - 90, y - 190); ctx.lineTo(x + 90, y - 190);
  ctx.lineTo(x + 150, y + 60); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a8adb5';
  ctx.beginPath(); ctx.moveTo(x - 90, y - 190); ctx.lineTo(x, y - 250); ctx.lineTo(x + 90, y - 190); ctx.closePath(); ctx.fill();
  const grad = ctx.createLinearGradient(0, y - 185, 0, y + 70);
  grad.addColorStop(0, '#cfeef7'); grad.addColorStop(1, '#6db8d4');
  ctx.fillStyle = grad; ctx.fillRect(x - 34, y - 185, 68, 252);
  ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 4;
  for (let i = 0; i < 5; i++) {
    const off = (t * 260 + i * 52) % 252;
    ctx.beginPath(); ctx.moveTo(x - 26 + i * 13, y - 185 + off); ctx.lineTo(x - 26 + i * 13, y - 150 + off); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,.75)';
  for (let i = 0; i < 7; i++) {
    ctx.beginPath(); ctx.arc(x - 52 + i * 17, y + 72 + Math.sin(t * 6 + i) * 5, 13, 0, 7); ctx.fill();
  }
}

export function drawMountains(ctx) {
  const peaks = [[300, 210, 300], [750, 150, 380], [1250, 190, 330], [1750, 140, 400],
                 [2550, 170, 350], [3050, 210, 300], [3450, 260, 280]];
  for (const [x, y, h] of peaks) {
    ctx.fillStyle = '#7e8a99';
    ctx.beginPath(); ctx.moveTo(x - h * 0.85, y + h * 0.55); ctx.lineTo(x, y - h * 0.55); ctx.lineTo(x + h * 0.85, y + h * 0.55); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#93a2b3';
    ctx.beginPath(); ctx.moveTo(x, y - h * 0.55); ctx.lineTo(x + h * 0.85, y + h * 0.55); ctx.lineTo(x + h * 0.18, y + h * 0.55); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(x - h * 0.2, y - h * 0.3); ctx.lineTo(x, y - h * 0.55); ctx.lineTo(x + h * 0.2, y - h * 0.3);
    ctx.lineTo(x + h * 0.07, y - h * 0.36); ctx.lineTo(x - h * 0.05, y - h * 0.27); ctx.closePath(); ctx.fill();
  }
}

export function drawStones(ctx, x, y) {
  shadow(ctx, x + 16, y + 40, 150, 22);
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2, sx = x + Math.cos(a) * 105, sy = y + Math.sin(a) * 52;
    const h = 74 + (i % 3) * 26;
    ctx.fillStyle = i % 2 ? '#9aa1a9' : '#868e98';
    ctx.beginPath();
    ctx.moveTo(sx - 20, sy + 26); ctx.lineTo(sx - 14, sy - h); ctx.lineTo(sx + 16, sy - h + 12); ctx.lineTo(sx + 22, sy + 26);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,217,138,.85)';
    ctx.font = 'bold 20px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('✦', sx, sy - h / 2);
  }
}

export function drawBoat(ctx, b, t) {
  const bob = Math.sin(t * 2 + b.x * 0.01) * 4;
  ctx.save(); ctx.translate(b.x, b.y + bob); ctx.rotate(b.angle);
  shadow(ctx, 6, 26, 74, 16);
  ctx.fillStyle = '#8a5a34';
  ctx.beginPath(); ctx.moveTo(-78, 0); ctx.quadraticCurveTo(0, 44, 86, 0);
  ctx.quadraticCurveTo(40, -16, -40, -16); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a97c50'; ctx.fillRect(-52, -14, 104, 12);
  ctx.strokeStyle = '#6d4c26'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, -118); ctx.stroke();
  ctx.fillStyle = '#fff4dc';
  ctx.beginPath(); ctx.moveTo(4, -114); ctx.quadraticCurveTo(58, -70, 6, -22); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d94f4f';
  ctx.beginPath(); ctx.moveTo(0, -118); ctx.lineTo(34, -108); ctx.lineTo(0, -98); ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawCart(ctx, v, t) {
  ctx.save(); ctx.translate(v.x, v.y); ctx.rotate(v.angle);
  shadow(ctx, 8, 30, 96, 20);
  // horse
  const trot = v.moving ? Math.sin(t * 11) * 7 : 0;
  ctx.fillStyle = '#7a4a2a';
  ctx.beginPath(); ctx.ellipse(72, 0, 40, 21, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(112, -14, 20, 13, -0.5, 0, 7); ctx.fill();
  ctx.fillRect(96, -30, 26, 16);
  ctx.fillStyle = '#4a2e18';
  for (const [lx, ph] of [[48, 0], [62, 3], [88, 3], [100, 0]])
    ctx.fillRect(lx, 12 + Math.sin(t * 11 + ph) * (v.moving ? 5 : 0), 8, 30);
  ctx.beginPath(); ctx.moveTo(34, -8); ctx.quadraticCurveTo(14, 6, 26, 30); ctx.lineTo(40, 12); ctx.closePath(); ctx.fill();
  // shafts + cart bed with lanterns and sacks
  ctx.strokeStyle = '#6d4c26'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(38, -14); ctx.lineTo(-6, -18); ctx.moveTo(38, 14); ctx.lineTo(-6, 18); ctx.stroke();
  ctx.fillStyle = '#a97c50'; ctx.fillRect(-86, -34, 84, 68);
  ctx.strokeStyle = '#6d4c26'; ctx.lineWidth = 4; ctx.strokeRect(-86, -34, 84, 68);
  ctx.fillStyle = '#d9c49a';
  ctx.beginPath(); ctx.ellipse(-58, -12, 24, 16, 0.4, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-30, 12, 22, 15, -0.3, 0, 7); ctx.fill();
  ctx.fillStyle = '#c96a35'; ctx.beginPath(); ctx.ellipse(-62, 16, 18, 13, 0, 0, 7); ctx.fill();
  for (const wy of [-42, 42]) {
    ctx.save(); ctx.translate(-44, wy); ctx.rotate(v.wheel);
    ctx.strokeStyle = '#5a3d20'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(0, 0, 24, 0, 7); ctx.stroke();
    for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(24, 0); ctx.stroke(); }
    ctx.restore();
  }
  ctx.restore();
}

export function drawPerson(ctx, p, t, isPlayer) {
  const bob = p.moving ? Math.abs(Math.sin(t * 10 + (p.phase || 0))) * 5 : Math.sin(t * 2 + (p.phase || 0)) * 1.5;
  shadow(ctx, p.x + 6, p.y + 22, 24, 9);
  ctx.save(); ctx.translate(p.x, p.y - bob);
  ctx.scale(p.face < 0 ? -1 : 1, 1);
  // cloak
  ctx.fillStyle = p.coat;
  ctx.beginPath();
  ctx.moveTo(-17, 22); ctx.quadraticCurveTo(-20, -16, 0, -26);
  ctx.quadraticCurveTo(20, -16, 17, 22); ctx.quadraticCurveTo(0, 30, -17, 22);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(-17, 8, 34, 6);
  // head + hood / hair
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(0, -34, 14, 0, 7); ctx.fill();
  ctx.fillStyle = isPlayer ? '#3f6d8e' : p.coat;
  ctx.beginPath(); ctx.arc(0, -39, 15, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.fillRect(-15, -42, 30, 7);
  ctx.fillStyle = '#2a2018';
  ctx.beginPath(); ctx.arc(6, -33, 2.4, 0, 7); ctx.fill();
  // scarf
  ctx.fillStyle = isPlayer ? '#e0a44a' : '#fff4dc';
  ctx.fillRect(-11, -24, 22, 8);
  if (isPlayer && p.hasLantern) {
    const sway = Math.sin(t * 3.2) * 5;
    ctx.strokeStyle = '#6d4c26'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(15, -6); ctx.lineTo(30, 8 + sway * 0.4); ctx.stroke();
    const glow = ctx.createRadialGradient(32, 20 + sway * 0.4, 2, 32, 20 + sway * 0.4, 74);
    glow.addColorStop(0, 'rgba(255,205,110,.85)'); glow.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(32, 20 + sway * 0.4, 74, 0, 7); ctx.fill();
    ctx.fillStyle = '#37414d'; ctx.fillRect(24, 8 + sway * 0.4, 16, 24);
    ctx.fillStyle = '#ffd98a'; ctx.fillRect(27, 12 + sway * 0.4, 10, 16);
  }
  ctx.restore();
  if (p.name) {
    ctx.font = 'bold 17px Georgia'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(24,18,12,.72)';
    const w = ctx.measureText(p.name).width + 18;
    ctx.beginPath(); ctx.roundRect(p.x - w / 2, p.y - 82, w, 26, 8); ctx.fill();
    ctx.fillStyle = '#ffe9c4'; ctx.fillText(p.name, p.x, p.y - 63);
  }
}

export function drawShard(ctx, s, t) {
  const bob = Math.sin(t * 3 + s.x) * 7;
  const glow = ctx.createRadialGradient(s.x, s.y + bob, 2, s.x, s.y + bob, 56);
  glow.addColorStop(0, 'rgba(255,170,70,.9)'); glow.addColorStop(1, 'rgba(255,170,70,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(s.x, s.y + bob, 56, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(s.x, s.y + bob); ctx.rotate(Math.sin(t * 2 + s.x) * 0.25);
  ctx.fillStyle = '#ff9d3c';
  ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(15, 0); ctx.lineTo(0, 26); ctx.lineTo(-15, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(15, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawObjectiveMarker(ctx, x, y, t, label) {
  const bob = Math.sin(t * 4) * 9;
  ctx.fillStyle = 'rgba(255,184,77,.28)';
  ctx.beginPath(); ctx.ellipse(x, y + 16, 46 + Math.sin(t * 4) * 8, 17, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffb84d'; ctx.strokeStyle = '#7a4a12'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y - 58 + bob); ctx.lineTo(x - 21, y - 96 + bob); ctx.lineTo(x + 21, y - 96 + bob);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.font = 'bold 19px Georgia'; ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(24,18,12,.8)';
  const w = ctx.measureText(label).width + 22;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 138 + bob, w, 30, 9); ctx.fill();
  ctx.fillStyle = '#ffd98a'; ctx.fillText(label, x, y - 116 + bob);
}

export function drawLandmarkLabels(ctx, cam) {
  ctx.font = 'bold 21px Georgia'; ctx.textAlign = 'center';
  for (const l of LANDMARKS) {
    if (l.x < cam.x - 200 || l.x > cam.x + 1480 || l.y < cam.y - 160 || l.y > cam.y + 880) continue;
    const label = `${l.icon} ${l.name}`;
    const w = ctx.measureText(label).width + 24;
    const ly = l.y + (l.id === 'lighthouse' ? 66 : l.id === 'castle' ? 64 : 118);
    ctx.fillStyle = 'rgba(24,18,12,.66)';
    ctx.beginPath(); ctx.roundRect(l.x - w / 2, ly - 24, w, 34, 10); ctx.fill();
    ctx.fillStyle = '#ffe9c4'; ctx.fillText(label, l.x, ly);
  }
}

export function drawRoute(ctx, points, t) {
  if (points.length < 2) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,184,77,.92)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.setLineDash([4, 26]); ctx.lineDashOffset = -t * 90;
  ctx.beginPath(); ctx.moveTo(points[0][0], points[0][1]);
  for (const p of points.slice(1)) ctx.lineTo(p[0], p[1]);
  ctx.stroke();
  ctx.restore();
}

// Minimap + full map share one painter: terrain blocks, river, roads,
// landmark icons with names, the gold route and the player arrow.
export function paintMap(ctx, w, h, state, big) {
  const sx = w / WORLD.w, sy = h / WORLD.h;
  ctx.fillStyle = '#87b45c'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#4f9db8';
  ctx.beginPath(); ctx.ellipse(LAKE.x * sx, LAKE.y * sy, LAKE.rx * sx, LAKE.ry * sy, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#5fb2c9'; ctx.lineWidth = Math.max(5, 104 * sx); ctx.lineCap = 'round';
  ctx.beginPath();
  RIVER.forEach(([x, y], i) => i ? ctx.lineTo(x * sx, y * sy) : ctx.moveTo(x * sx, y * sy));
  ctx.stroke();
  ctx.strokeStyle = '#e6cf9e'; ctx.lineWidth = big ? 7 : 3.5;
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([x, y], i) => i ? ctx.lineTo(x * sx, y * sy) : ctx.moveTo(x * sx, y * sy));
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(62,125,58,.75)';
  for (const tr of trees) if ((tr.x + tr.y) % 3 < 1) { ctx.beginPath(); ctx.arc(tr.x * sx, tr.y * sy, big ? 5 : 2.6, 0, 7); ctx.fill(); }
  // gold route to the objective
  if (state.route.length > 1) {
    ctx.strokeStyle = '#ffb84d'; ctx.lineWidth = big ? 6 : 3.5; ctx.setLineDash([2, big ? 14 : 8]);
    ctx.beginPath();
    state.route.forEach(([x, y], i) => i ? ctx.lineTo(x * sx, y * sy) : ctx.moveTo(x * sx, y * sy));
    ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.textAlign = 'center';
  for (const l of LANDMARKS) {
    ctx.font = `${big ? 26 : 15}px Georgia`;
    ctx.fillText(l.icon, l.x * sx, l.y * sy + 5);
    if (big) {
      ctx.font = 'bold 17px Georgia';
      ctx.fillStyle = 'rgba(24,18,12,.78)';
      const tw = ctx.measureText(l.name).width + 14;
      ctx.beginPath(); ctx.roundRect(l.x * sx - tw / 2, l.y * sy + 12, tw, 24, 7); ctx.fill();
      ctx.fillStyle = '#ffe9c4'; ctx.fillText(l.name, l.x * sx, l.y * sy + 29);
      ctx.fillStyle = '#000';
    }
  }
  for (const s of state.shardsLeft) {
    ctx.fillStyle = '#ff9d3c';
    ctx.beginPath(); ctx.arc(s.x * sx, s.y * sy, big ? 8 : 4.5, 0, 7); ctx.fill();
  }
  if (state.marker) {
    const pulse = 1 + Math.sin(state.t * 5) * 0.25;
    ctx.strokeStyle = '#ffb84d'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(state.marker.x * sx, state.marker.y * sy, (big ? 20 : 11) * pulse, 0, 7); ctx.stroke();
  }
  // player arrow
  ctx.save();
  ctx.translate(state.player.x * sx, state.player.y * sy);
  ctx.rotate(state.player.angle || 0);
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#7a4a12'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(big ? 15 : 9, 0); ctx.lineTo(big ? -10 : -6, big ? 9 : 5.5); ctx.lineTo(big ? -10 : -6, big ? -9 : -5.5);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}
