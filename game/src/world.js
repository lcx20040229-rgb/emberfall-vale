// Emberfall Vale world data: one hand-placed valley, 3600 x 2600 paces,
// crossed west-to-east by a river. Every landmark is a place the quest
// route visits, so the map, the roads and the story all agree.

export const WORLD = { w: 3600, h: 2600 };

export const LANDMARKS = [
  { id: 'village',    name: 'Emberwick Village', x: 720,  y: 1520, icon: '🏠' },
  { id: 'windmill',   name: 'Windmill Hill',     x: 980,  y: 620,  icon: '🌾' },
  { id: 'farm',       name: 'Sunpatch Farm',     x: 620,  y: 2150, icon: '🚜' },
  { id: 'forest',     name: 'Whisperwood',       x: 1500, y: 700,  icon: '🌲' },
  { id: 'waterfall',  name: 'Silverfall',        x: 2130, y: 420,  icon: '💧' },
  { id: 'bridge',     name: 'Lantern Bridge',    x: 2140, y: 1520, icon: '🌉' },
  { id: 'harbor',     name: 'Gull Harbor',       x: 3180, y: 1560, icon: '⛵' },
  { id: 'lighthouse', name: 'Ember Lighthouse',  x: 3180, y: 520,  icon: '🗼' },
  { id: 'castle',     name: 'Castle Thornwick',  x: 2760, y: 2050, icon: '🏰' },
  { id: 'stones',     name: 'Standing Stones',   x: 1650, y: 2150, icon: '🗿' },
];

// Roads are waypoint chains; the quest route and the minimap reuse them.
export const ROADS = [
  [[720,1520],[1150,1500],[1600,1520],[2140,1520],[2600,1540],[3180,1560]], // village -> bridge -> harbor
  [[720,1520],[820,1080],[980,620]],                                        // village -> windmill
  [[720,1520],[660,1850],[620,2150]],                                       // village -> farm
  [[980,620],[1350,640],[1750,560],[2130,420]],                             // windmill -> waterfall
  [[2600,1540],[2720,1800],[2760,2050]],                                    // harbor road -> castle
  [[3180,1560],[3280,1050],[3180,520]],                                     // harbor -> lighthouse (coast road)
  [[620,2150],[1150,2180],[1650,2150],[2150,2100],[2760,2050]],             // farm -> stones -> castle
  [[1500,700],[1700,1150],[1600,1520]],                                     // forest path to the bridge road
];

// The river runs north to south; Lantern Bridge is the dry crossing,
// the boat at Gull Harbor and the ford by Silverfall are the wet ones.
export const RIVER = [[2130,0],[2080,420],[2180,900],[2140,1520],[2200,2050],[2120,2600]];
export const LAKE = { x: 3380, y: 1150, rx: 300, ry: 520 }; // the sea inlet by the lighthouse

export const HOUSES = [
  { x: 560, y: 1400, w: 130, h: 100, roof: '#b5502f', wall: '#f2dfba' },
  { x: 820, y: 1380, w: 120, h: 95,  roof: '#8a4a6b', wall: '#f6e7c8' },
  { x: 600, y: 1660, w: 140, h: 105, roof: '#3f6d8e', wall: '#efe0c0' },
  { x: 900, y: 1640, w: 115, h: 90,  roof: '#b5502f', wall: '#f2dfba' },
  { x: 740, y: 1280, w: 110, h: 88,  roof: '#5d7a3a', wall: '#f6e7c8' },
  { x: 430, y: 1560, w: 105, h: 85,  roof: '#8a4a6b', wall: '#efe0c0' },
  { x: 3060, y: 1440, w: 120, h: 92, roof: '#3f6d8e', wall: '#f2dfba' },
  { x: 3060, y: 1700, w: 110, h: 88, roof: '#b5502f', wall: '#f6e7c8' },
  { x: 620, y: 2080, w: 150, h: 105, roof: '#a03a2a', wall: '#c94f38' }, // the farm barn
];

export const STALLS = [
  { x: 700, y: 1470, awning: '#d94f4f' }, { x: 790, y: 1470, awning: '#3f8e6d' },
  { x: 745, y: 1585, awning: '#e0a44a' },
];

export const NPCS = [
  { name: 'Mira',        x: 745,  y: 1525, coat: '#d94f4f', home: [745,1525],  roam: 40,
    line: 'Mira: "Take my ember lantern to Keeper Ansel at the lighthouse — follow the gold route on your map!"' },
  { name: 'Old Bram',    x: 980,  y: 700,  coat: '#5d7a3a', home: [980,700],   roam: 90,
    line: 'Old Bram: "Windmill turns, river sings. Five ember shards fell in the vale — bring them home, child."' },
  { name: 'Keeper Ansel',x: 3115, y: 615,  coat: '#3f6d8e', home: [3115,615],  roam: 35,
    line: 'Keeper Ansel: "The ember! Light the great lamp, then ring Castle Thornwick\'s bell for the festival!"' },
  { name: 'Pip',         x: 3180, y: 1620, coat: '#e0a44a', home: [3180,1620], roam: 110,
    line: 'Pip: "My boat sails the inlet faster than any cart. Press E at the dock — mind the gulls!"' },
  { name: 'Sister Wren', x: 2760, y: 2140, coat: '#8a4a6b', home: [2760,2140], roam: 60,
    line: 'Sister Wren: "The castle bell has waited a year for festival night. Ring it true."' },
  { name: 'Fen',         x: 640,  y: 2200, coat: '#7a5a34', home: [640,2200],  roam: 120,
    line: 'Fen: "Cart\'s by the village well if your feet tire. Horses know the bridge road by heart."' },
];

// Five ember shards, one per region, so collecting them tours the world.
export const SHARDS = [
  { x: 980,  y: 540,  place: 'Windmill Hill' },
  { x: 1520, y: 760,  place: 'Whisperwood' },
  { x: 2130, y: 500,  place: 'Silverfall' },
  { x: 1650, y: 2080, place: 'the Standing Stones' },
  { x: 2920, y: 1180, place: 'the coast road' },
];

// The four-stage quest chain. Each stage names its objective marker.
export const QUESTS = [
  { text: 'Talk to <b>Mira</b> in Emberwick Village (press F).',
    marker: { x: 745, y: 1525 }, done: 'Mira presses the warm ember lantern into your hands.' },
  { text: 'Carry the lantern east: cross <b>Lantern Bridge</b> to the <b>Ember Lighthouse</b> and light the great lamp (F).',
    marker: { x: 3180, y: 520 }, done: 'The great lamp blooms gold over the whole vale!' },
  { text: 'Gather the <b>5 ember shards</b> scattered across the vale (walk over them).',
    marker: null, done: 'Every shard hums in your satchel. The vale is whole again.' },
  { text: 'Ring the <b>festival bell</b> at Castle Thornwick (F), then return to <b>Mira</b>.',
    marker: { x: 2760, y: 2050 }, done: 'The bell rolls over the rooftops — festival night begins!' },
];

export function landmarkById(id) { return LANDMARKS.find(l => l.id === id); }

// Deterministic scatter so every visit grows the same forest.
export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function growForest() {
  const rnd = seededRandom(20261226);
  const trees = [];
  const groves = [
    { x: 1500, y: 700, r: 430, n: 130 }, { x: 350, y: 500, r: 380, n: 90 },
    { x: 2900, y: 800, r: 360, n: 70 },  { x: 1250, y: 2050, r: 330, n: 60 },
    { x: 2600, y: 2350, r: 380, n: 55 }, { x: 420, y: 1050, r: 260, n: 45 },
  ];
  for (const g of groves) {
    for (let i = 0; i < g.n; i++) {
      const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * g.r;
      const x = g.x + Math.cos(a) * d, y = g.y + Math.sin(a) * d * 0.8;
      if (nearRoad(x, y, 70) || nearRiver(x, y, 90)) continue;
      trees.push({ x, y, s: 0.75 + rnd() * 0.8, hue: rnd() });
    }
  }
  return trees;
}

export function scatterFlowers() {
  const rnd = seededRandom(777);
  const out = [];
  for (let i = 0; i < 900; i++) {
    const x = rnd() * WORLD.w, y = rnd() * WORLD.h;
    if (nearRoad(x, y, 46) || nearRiver(x, y, 80)) continue;
    out.push({ x, y, c: ['#ffd98a', '#ff9db0', '#ffffff', '#c9a7eb'][i % 4] });
  }
  return out;
}

function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

export function nearRoad(x, y, pad) {
  for (const road of ROADS)
    for (let i = 0; i + 1 < road.length; i++)
      if (distToSegment(x, y, road[i][0], road[i][1], road[i + 1][0], road[i + 1][1]) < pad) return true;
  return false;
}

export function nearRiver(x, y, pad) {
  for (let i = 0; i + 1 < RIVER.length; i++)
    if (distToSegment(x, y, RIVER[i][0], RIVER[i][1], RIVER[i + 1][0], RIVER[i + 1][1]) < pad) return true;
  const dx = (x - LAKE.x) / (LAKE.rx + pad), dy = (y - LAKE.y) / (LAKE.ry + pad);
  return dx * dx + dy * dy < 1;
}

export function inWater(x, y) {
  if (Math.abs(y - 1520) < 46 && x > 1990 && x < 2290) return false; // the bridge deck
  return nearRiver(x, y, 52);
}
