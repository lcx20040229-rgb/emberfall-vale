// Emberfall Vale — game state, input, quests and the frame loop.
// Cross a whole valley: walk, sprint, ride the horse-cart, sail the boat,
// follow the gold route on the map and finish the four-stage lantern quest.
import { WORLD, LANDMARKS, HOUSES, STALLS, NPCS, SHARDS, QUESTS, inWater, landmarkById } from './world.js';
import {
  trees, paintGround, drawWaterSparkle, drawTree, drawHouse, drawStall, drawWindmill,
  drawLighthouse, drawCastle, drawBridge, drawWaterfall, drawMountains, drawStones,
  drawBoat, drawCart, drawPerson, drawShard, drawObjectiveMarker, drawLandmarkLabels,
  drawRoute, paintMap,
} from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const minimap = document.getElementById('minimap').getContext('2d');
const bigmapCanvas = document.getElementById('bigmapCanvas').getContext('2d');
const ground = paintGround();

const state = {
  t: 0, started: false, stage: 0, shards: 0, lit: false, bellRung: false, won: false,
  dayPhase: 0.32,               // 0 dawn … 0.5 noon … 1 night
  player: { x: 660, y: 1590, face: 1, angle: 0, moving: false, coat: '#3f6d8e', hasLantern: false, phase: 0 },
  cart: { x: 880, y: 1575, angle: 0, wheel: 0, moving: false },
  boat: { x: 3270, y: 1540, angle: -1.2, moving: false },
  riding: null,                 // null | 'cart' | 'boat'
  stamina: 1, clickTarget: null, toastUntil: 0, fireworks: [],
  shardsLeft: SHARDS.map(s => ({ ...s })),
  npcs: NPCS.map(n => ({ ...n, face: 1, moving: false, phase: Math.random() * 6, tx: n.x, ty: n.y, wait: Math.random() * 3 })),
  route: [], marker: QUESTS[0].marker, markerLabel: 'Mira',
};
const keys = {};
const cam = { x: 0, y: 0 };

const ROUTES = {
  lighthouse: [[720,1520],[1150,1500],[1600,1520],[2140,1520],[2600,1540],[3180,1560],[3280,1050],[3180,620]],
  castle: [[3180,620],[3280,1050],[3180,1560],[2720,1800],[2760,1980]],
  mira: [[2760,2050],[2150,2100],[1650,2150],[1150,2180],[620,2150],[720,1560]],
};

function toast(msg, seconds = 4.5) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.style.opacity = 1;
  state.toastUntil = state.t + seconds;
}

function setObjective() {
  const q = QUESTS[state.stage];
  document.getElementById('objective').innerHTML = state.won
    ? '🎆 <b>Festival night!</b> The vale glows end to end — you crossed it all. Free-roam as long as you like.'
    : q.text;
  document.getElementById('progress').textContent =
    `Quest ${Math.min(state.stage + 1, 4)} of 4 · Ember shards ${state.shards}/5` +
    (state.lit ? ' · Lighthouse lit 🗼' : '') + (state.bellRung ? ' · Bell rung 🔔' : '');
}

function advanceStage() {
  toast(QUESTS[state.stage].done, 6);
  state.stage++;
  if (state.stage === 1) state.player.hasLantern = true;
  if (state.stage >= QUESTS.length) { state.won = true; launchFireworks(); }
  refreshMarker();
  setObjective();
}

function refreshMarker() {
  if (state.won) { state.marker = null; state.route = []; return; }
  if (state.stage === 2) {
    const s = state.shardsLeft[0];
    state.marker = s ? { x: s.x, y: s.y } : null;
    state.markerLabel = s ? `Ember shard · ${s.place}` : '';
  } else if (state.stage === 3 && state.bellRung) {
    state.marker = { x: 745, y: 1525 }; state.markerLabel = 'Mira';
  } else {
    state.marker = QUESTS[state.stage].marker;
    state.markerLabel = ['Mira', 'Ember Lighthouse', '', 'Castle bell'][state.stage];
  }
}

function refreshRoute() {
  const p = state.player;
  if (!state.marker) { state.route = []; return; }
  let pts;
  if (state.stage === 1) pts = ROUTES.lighthouse;
  else if (state.stage === 3 && !state.bellRung) pts = ROUTES.castle;
  else if (state.stage === 3) pts = ROUTES.mira;
  else pts = [[state.marker.x, state.marker.y]];
  // drop waypoints already passed (behind us and far from the goal)
  const goal = pts[pts.length - 1];
  pts = pts.filter(([x, y]) => Math.hypot(x - p.x, y - p.y) > 130 || Math.hypot(x - goal[0], y - goal[1]) < 60);
  state.route = [[p.x, p.y], ...pts];
}

const BLOCKERS = [
  ...HOUSES.map(h => ({ x: h.x + h.w / 2, y: h.y + h.h - 18, r: h.w * 0.42 })),
  { x: 980, y: 620, r: 66 }, { x: 3180, y: 520, r: 58 }, { x: 2760, y: 2010, r: 205 },
  { x: 2130, y: 430, r: 120 },
];

function blocked(x, y, vehicle) {
  if (x < 50 || y < 50 || x > WORLD.w - 50 || y > WORLD.h - 40) return true;
  const water = inWater(x, y);
  if (vehicle === 'boat') return !water;
  if (water) return true;
  for (const b of BLOCKERS) if (Math.hypot(x - b.x, y - b.y) < b.r) return true;
  return false;
}

function movePlayer(dt) {
  const p = state.player;
  let dx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
  let dy = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
  if (!dx && !dy && state.clickTarget) {
    const tx = state.clickTarget.x - p.x, ty = state.clickTarget.y - p.y;
    if (Math.hypot(tx, ty) < 18) state.clickTarget = null;
    else { dx = tx; dy = ty; }
  }
  const len = Math.hypot(dx, dy);
  p.moving = len > 0;
  if (!len) { if (state.riding) state[state.riding].moving = false; return; }
  dx /= len; dy /= len;
  const sprint = keys.shift && state.stamina > 0.02 && !state.riding;
  state.stamina = Math.max(0, Math.min(1, state.stamina + (sprint ? -dt * 0.32 : dt * 0.22)));
  const speed = state.riding === 'cart' ? 430 : state.riding === 'boat' ? 390 : sprint ? 335 : 225;
  const nx = p.x + dx * speed * dt, ny = p.y + dy * speed * dt;
  if (!blocked(nx, p.y, state.riding)) p.x = nx;
  if (!blocked(p.x, ny, state.riding)) p.y = ny;
  p.face = dx < -0.1 ? -1 : dx > 0.1 ? 1 : p.face;
  p.angle = Math.atan2(dy, dx);
  if (state.riding) {
    const v = state[state.riding];
    v.x = p.x; v.y = p.y; v.moving = true;
    const turn = ((p.angle - v.angle + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    v.angle += turn * Math.min(1, dt * 5);
    if (state.riding === 'cart') v.wheel += speed * dt / 24;
  }
}

function updateNpcs(dt) {
  for (const n of state.npcs) {
    n.wait -= dt;
    const d = Math.hypot(n.tx - n.x, n.ty - n.y);
    if (d < 12) {
      n.moving = false;
      if (n.wait <= 0) {
        n.tx = n.home[0] + (Math.random() - 0.5) * 2 * n.roam;
        n.ty = n.home[1] + (Math.random() - 0.5) * 2 * n.roam * 0.7;
        n.wait = 2 + Math.random() * 4;
      }
    } else {
      n.moving = true;
      n.x += (n.tx - n.x) / d * 52 * dt;
      n.y += (n.ty - n.y) / d * 52 * dt;
      n.face = n.tx < n.x ? -1 : 1;
    }
  }
}

function collectShards() {
  const p = state.player;
  state.shardsLeft = state.shardsLeft.filter(s => {
    if (Math.hypot(s.x - p.x, s.y - p.y) < 58) {
      state.shards++;
      toast(`🔥 Ember shard ${state.shards}/5 — found at ${s.place}!`);
      if (state.stage === 2 && state.shards >= 5) advanceStage();
      else { refreshMarker(); setObjective(); }
      return false;
    }
    return true;
  });
}

function nearestInteractable() {
  const p = state.player;
  if (state.stage === 1 && Math.hypot(p.x - 3180, p.y - 600) < 190) return 'lighthouse';
  if (state.stage === 3 && !state.bellRung && Math.hypot(p.x - 2760, p.y - 2120) < 240) return 'bell';
  for (const n of state.npcs) if (Math.hypot(n.x - p.x, n.y - p.y) < 105) return n;
  return null;
}

function interact() {
  const it = nearestInteractable();
  if (!it) { toast('Nothing to do here — follow the gold route on the map.'); return; }
  if (it === 'lighthouse') { state.lit = true; advanceStage(); return; }
  if (it === 'bell') {
    state.bellRung = true;
    toast('🔔 The festival bell rolls over the vale! Now return to Mira in Emberwick Village.', 6);
    refreshMarker(); setObjective(); launchFireworks();
    return;
  }
  toast(it.line, 6);
  if (it.name === 'Mira' && state.stage === 0) advanceStage();
  else if (it.name === 'Mira' && state.stage === 3 && state.bellRung) advanceStage();
}

function toggleVehicle() {
  const p = state.player;
  if (state.riding) {
    const v = state[state.riding];
    state.riding = null;
    p.x = v.x + 70; p.y = v.y + 46;
    if (blocked(p.x, p.y, null)) { p.x = v.x - 70; p.y = v.y + 46; }
    toast('You hop down. The vale is yours on foot again.');
    return;
  }
  for (const kind of ['cart', 'boat']) {
    const v = state[kind];
    if (Math.hypot(v.x - p.x, v.y - p.y) < 150) {
      state.riding = kind; p.x = v.x; p.y = v.y;
      toast(kind === 'cart' ? '🐴 Horse-cart! Roads are fast — cross Lantern Bridge in style.'
                            : '⛵ Sailing! The inlet and river are yours; dock with E.');
      return;
    }
  }
  toast('No vehicle nearby — the cart waits in Emberwick Village, the boat at Gull Harbor.');
}

function launchFireworks() {
  for (let i = 0; i < 9; i++) {
    state.fireworks.push({
      x: state.player.x + (Math.random() - 0.5) * 900,
      y: state.player.y - 260 - Math.random() * 260,
      born: state.t + i * 0.45,
      color: ['#ffd98a', '#ff9db0', '#9fd8ff', '#b8f0a0', '#e0a44a'][i % 5],
    });
  }
}

function drawFireworks() {
  for (const f of state.fireworks) {
    const age = state.t - f.born;
    if (age < 0 || age > 1.6) continue;
    ctx.fillStyle = f.color;
    for (let i = 0; i < 26; i++) {
      const a = i / 26 * Math.PI * 2, r = age * 150;
      ctx.globalAlpha = 1 - age / 1.6;
      ctx.beginPath();
      ctx.arc(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r + age * age * 60, 4.5, 0, 7);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  state.fireworks = state.fireworks.filter(f => state.t - f.born < 1.7);
}

function skyTint() {
  const ph = state.dayPhase;
  if (ph < 0.42) return 'rgba(255,190,120,0.10)';        // morning gold
  if (ph < 0.68) return 'rgba(255,255,240,0.0)';         // noon
  if (ph < 0.86) return 'rgba(255,120,70,0.20)';         // sunset
  return 'rgba(18,24,64,0.38)';                          // night
}

function clockLabel() {
  const ph = state.dayPhase;
  return ph < 0.42 ? '🌅 Morning' : ph < 0.68 ? '☀ Midday' : ph < 0.86 ? '🌇 Sunset' : '🌙 Night';
}

function drawScene() {
  const p = state.player;
  cam.x = Math.max(0, Math.min(WORLD.w - 1280, p.x - 640));
  cam.y = Math.max(0, Math.min(WORLD.h - 720, p.y - 390 + (state.camBiasY || 0)));
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  ctx.drawImage(ground, 0, 0);
  drawMountains(ctx);
  drawWaterSparkle(ctx, cam, state.t);
  drawBridge(ctx);
  drawRoute(ctx, state.route, state.t);

  // depth-sorted world objects
  const items = [];
  for (const tr of trees) if (tr.x > cam.x - 90 && tr.x < cam.x + 1370 && tr.y > cam.y - 160 && tr.y < cam.y + 820)
    items.push({ y: tr.y, draw: () => drawTree(ctx, tr, state.t) });
  for (const h of HOUSES) items.push({ y: h.y + h.h, draw: () => drawHouse(ctx, h, state.t) });
  for (const s of STALLS) items.push({ y: s.y + 44, draw: () => drawStall(ctx, s) });
  items.push({ y: 620, draw: () => drawWindmill(ctx, 980, 620, state.t) });
  items.push({ y: 520, draw: () => drawLighthouse(ctx, 3180, 520, state.t, state.lit) });
  items.push({ y: 2050, draw: () => drawCastle(ctx, 2760, 2050, state.t) });
  items.push({ y: 500, draw: () => drawWaterfall(ctx, 2130, 430, state.t) });
  items.push({ y: 2190, draw: () => drawStones(ctx, 1650, 2150) });
  if (state.riding !== 'boat') items.push({ y: state.boat.y + 20, draw: () => drawBoat(ctx, state.boat, state.t) });
  if (state.riding !== 'cart') items.push({ y: state.cart.y + 30, draw: () => drawCart(ctx, state.cart, state.t) });
  for (const n of state.npcs) items.push({ y: n.y + 22, draw: () => drawPerson(ctx, n, state.t, false) });
  for (const s of state.shardsLeft) items.push({ y: s.y + 26, draw: () => drawShard(ctx, s, state.t) });
  if (state.riding === 'cart') items.push({ y: p.y + 34, draw: () => drawCart(ctx, state.cart, state.t) });
  if (state.riding === 'boat') items.push({ y: p.y + 26, draw: () => drawBoat(ctx, state.boat, state.t) });
  if (!state.riding) items.push({ y: p.y + 24, draw: () => drawPerson(ctx, p, state.t, true) });
  items.sort((a, b) => a.y - b.y);
  for (const it of items) it.draw();

  if (state.marker) drawObjectiveMarker(ctx, state.marker.x, state.marker.y - 30, state.t, state.markerLabel);
  drawLandmarkLabels(ctx, cam);
  drawFireworks();
  ctx.restore();

  ctx.fillStyle = skyTint();
  ctx.fillRect(0, 0, 1280, 720);
  // soft vignette
  const vg = ctx.createRadialGradient(640, 360, 420, 640, 360, 860);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,10,20,.34)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, 1280, 720);
}

let hudTick = 0;
function drawHud() {
  paintMap(minimap, 248, 180, state, false);
  if (document.getElementById('bigmap').style.display === 'block')
    paintMap(bigmapCanvas, 1100, 620, state, true);
  if (true) {
    document.getElementById('clock').textContent = clockLabel();
    const bars = Math.round(state.stamina * 8);
    document.getElementById('stamina').textContent =
      'Stamina ' + '▰'.repeat(bars) + '▱'.repeat(8 - bars) +
      (state.riding ? (state.riding === 'cart' ? ' · 🐴 cart' : ' · ⛵ boat') : '');
  }
  if (state.t > state.toastUntil) document.getElementById('toast').style.opacity = 0;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.t += dt;
  if (state.started) {
    state.dayPhase = Math.min(0.97, state.dayPhase + dt / 900);
    movePlayer(dt);
    updateNpcs(dt);
    collectShards();
    refreshRoute();
  }
  drawScene();
  drawHud();
  requestAnimationFrame(frame);
}

addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  keys[k] = true;
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (!state.started) return;
  if (k === 'f') interact();
  if (k === 'e') toggleVehicle();
  if (k === 'm') {
    const el = document.getElementById('bigmap');
    el.style.display = el.style.display === 'block' ? 'none' : 'block';
  }
});
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
canvas.addEventListener('click', e => {
  if (!state.started) return;
  const r = canvas.getBoundingClientRect();
  state.clickTarget = {
    x: cam.x + (e.clientX - r.left) / r.width * 1280,
    y: cam.y + (e.clientY - r.top) / r.height * 720,
  };
});
document.getElementById('startBtn').addEventListener('click', () => {
  state.started = true;
  document.getElementById('title').style.display = 'none';
  toast('🏮 Talk to Mira by the market stalls — press F.', 6);
});

// Screenshot poses (?shot=1..4): real renders of the game at four story beats.
function applyShot(n) {
  const p = state.player;
  state.started = true;
  document.getElementById('title').style.display = 'none';
  if (n === 1) {           // village morning, quest begins
    p.x = 628; p.y = 1605; state.dayPhase = 0.34;
    toast('🏮 Mira: "Carry my ember to the lighthouse — follow the gold route!"', 99);
  } else if (n === 2) {    // horse-cart crossing Lantern Bridge at noon
    state.stage = 1; p.hasLantern = true; state.dayPhase = 0.55;
    state.riding = 'cart'; p.x = state.cart.x = 2075; p.y = state.cart.y = 1520;
    state.cart.angle = 0; p.angle = 0;
    toast('🐴 Crossing Lantern Bridge — the lighthouse is east, past Gull Harbor.', 99);
  } else if (n === 3) {    // lighthouse lit at sunset
    state.stage = 2; p.hasLantern = true; state.lit = true; state.shards = 2;
    state.shardsLeft = state.shardsLeft.slice(2); state.dayPhase = 0.8;
    p.x = 3090; p.y = 715; state.camBiasY = -210;
    toast('🗼 The great lamp blooms gold over the whole vale!', 99);
  } else if (n === 4) {    // castle festival at dusk, full map open
    state.stage = 3; p.hasLantern = true; state.lit = true; state.shards = 5;
    state.shardsLeft = []; state.bellRung = true; state.dayPhase = 0.9;
    p.x = 2480; p.y = 2220;
    document.getElementById('bigmap').style.display = 'block';
    toast('🔔 Festival night at Castle Thornwick!', 99);
    launchFireworks();
  }
  refreshMarker(); setObjective(); refreshRoute();
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(Number(shot));
else { refreshMarker(); setObjective(); refreshRoute(); }
requestAnimationFrame(frame);
