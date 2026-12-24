// Ember Vale world data: one continuous 2400x2400 vale the player crosses
// on foot — a village in the south-west, a lake in the west, a pine forest
// across the north, and the Shrine of Embers on the north-east hill.
// Everything is generated from a fixed seed so every visit is the same vale.

export const WORLD = { w: 2400, h: 2400 };

export const LANDMARKS = {
  village: { x: 420, y: 1980, name: 'Ember Village' },
  lake: { x: 430, y: 1050, rx: 300, ry: 210, name: 'Mirror Lake' },
  forest: { x: 1200, y: 520, name: 'Pinewood' },
  shrine: { x: 2050, y: 380, name: 'Shrine of Embers' },
  mira: { x: 500, y: 1930, name: 'Elder Mira' },
};

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const dist = (x1, y1, x2, y2) => Math.hypot(x1 - x2, y1 - y2);
const inLake = (x, y) => {
  const l = LANDMARKS.lake;
  return ((x - l.x) / l.rx) ** 2 + ((y - l.y) / l.ry) ** 2 < 1;
};

// The dirt route: village -> lake shore -> forest clearing -> shrine hill.
export const ROUTE = [
  [420, 1980], [560, 1680], [760, 1420], [820, 1120],
  [1020, 880], [1280, 700], [1560, 560], [1830, 460], [2050, 380],
];

export function buildWorld() {
  const rnd = seededRandom(20261224);
  const houses = [
    { x: 300, y: 1900, w: 110, h: 84, roof: '#b5543a' },
    { x: 470, y: 2040, w: 96, h: 76, roof: '#8a5aa0' },
    { x: 610, y: 1900, w: 104, h: 80, roof: '#3a7ca5' },
    { x: 350, y: 2100, w: 88, h: 70, roof: '#c98a2d' },
    { x: 640, y: 2080, w: 92, h: 72, roof: '#5d8a4a' },
  ];
  const trees = [];
  while (trees.length < 300) {
    const x = 60 + rnd() * (WORLD.w - 120);
    const y = 60 + rnd() * (WORLD.h - 120);
    const forestBias = y < 950 || x > 1500; // denser pines in the north-east
    if (!forestBias && rnd() < 0.72) continue;
    if (inLake(x, y)) continue;
    if (dist(x, y, LANDMARKS.village.x, LANDMARKS.village.y) < 300) continue;
    if (dist(x, y, LANDMARKS.shrine.x, LANDMARKS.shrine.y) < 190) continue;
    trees.push({ x, y, r: 16 + rnd() * 16, pine: rnd() < 0.62 });
  }
  const rocks = [];
  while (rocks.length < 46) {
    const x = 70 + rnd() * (WORLD.w - 140);
    const y = 70 + rnd() * (WORLD.h - 140);
    if (inLake(x, y)) continue;
    rocks.push({ x, y, r: 12 + rnd() * 18 });
  }
  const flowers = [];
  while (flowers.length < 260) {
    const x = 40 + rnd() * (WORLD.w - 80);
    const y = 40 + rnd() * (WORLD.h - 80);
    if (inLake(x, y)) continue;
    flowers.push({ x, y, c: ['#ffd166', '#ef476f', '#f8f4ec', '#c77dff'][Math.floor(rnd() * 4)] });
  }
  // Twelve Ember Gems hidden at places worth walking to.
  const gemSpots = [
    [820, 1120], [430, 820], [150, 1050], [1020, 880], [1280, 700], [1560, 560],
    [1830, 460], [2050, 620], [1750, 1050], [1200, 1350], [900, 1750], [1900, 1700],
  ];
  const gems = gemSpots.map(([x, y], i) => ({ x, y, id: i, taken: false }));
  const slimes = [
    { x: 1000, y: 1000 }, { x: 1450, y: 800 }, { x: 800, y: 1500 },
    { x: 1750, y: 900 }, { x: 1250, y: 1600 }, { x: 1950, y: 1300 },
  ].map((s) => ({ ...s, hp: 3, vx: 0, vy: 0, home: { ...s } }));
  return { houses, trees, rocks, flowers, gems, slimes };
}

export function blocked(world, x, y, r) {
  if (x < r + 24 || y < r + 24 || x > WORLD.w - r - 24 || y > WORLD.h - r - 24) return true;
  if (inLake(x, y)) return true;
  for (const h of world.houses) {
    if (x > h.x - r && x < h.x + h.w + r && y > h.y - r && y < h.y + h.h + r) return true;
  }
  for (const rock of world.rocks) if (dist(x, y, rock.x, rock.y) < rock.r + r - 4) return true;
  return false;
}
