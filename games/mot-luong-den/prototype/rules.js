// Rules of "Một luồng đèn". Shared by the playable prototype and the simulation.
// Picked by simulate.mjs runs, not by people playing.
// Every number here is a guess ("đoán") until the owner has played it.
export const RULES = {
  width: 960, height: 640,
  lamp: {x: 480, y: 612},
  harbour: {x: 480, y: 588, radius: 34},
  shoreY: 604,
  beam: {halfAngle: 0.06, range: 700, swingRate: 1.0},
  shipTurnRate: 1.5,
  boatRadius: 9,
  bellRange: 130,
  gains: {oil: {halfAngle: 0.06}, mechanic: {swingRate: 1.2}}
};

// fish: boats that count for tonight. oil, mechanic, bell: help the lamp from the next night on.
export const NIGHTS = [
  {fish: 4, tools: ['oil', 'mechanic'], needFish: 2, gap: 1.6, speed: 40, current: 0, rocks: [[300, 330, 34], [640, 300, 38], [480, 200, 26]]},
  {fish: 5, tools: ['bell', 'oil'], needFish: 3, gap: 1.4, speed: 42, current: 5, rocks: [[260, 390, 32], [400, 250, 30], [600, 360, 34], [740, 220, 34]]},
  {fish: 6, tools: ['mechanic', 'bell'], needFish: 3, gap: 1.2, speed: 44, current: -8, rocks: [[230, 300, 34], [370, 420, 26], [500, 260, 34], [640, 420, 28], [760, 300, 36]]},
  {fish: 9, tools: [], needFish: 5, gap: 1.0, speed: 46, current: 10, rocks: [[200, 380, 32], [330, 240, 32], [450, 400, 24], [560, 220, 32], [650, 390, 30], [790, 280, 36]]}
];

export function createGear() {
  return {oil: 0, mechanic: 0, bell: 0};
}

export function createNight(index, seed, gear = createGear()) {
  const night = NIGHTS[index], random = createRandom(seed);
  return {
    index, night, gear: {...gear}, time: 0, over: false, events: [],
    beam: {
      angle: -Math.PI / 2, range: RULES.beam.range,
      halfAngle: RULES.beam.halfAngle + gear.oil * RULES.gains.oil.halfAngle,
      swingRate: RULES.beam.swingRate + gear.mechanic * RULES.gains.mechanic.swingRate
    },
    bells: pickBellRocks(night, gear.bell),
    ships: buildSchedule(night, random)
  };
}

// input: {angle: radians the player points at}
export function step(state, input, dt) {
  if (state.over) return;
  state.time += dt;
  state.events = [];
  swingBeam(state.beam, input, dt);
  for (const ship of state.ships) {
    if (ship.done || state.time < ship.enterAt) continue;
    ship.lit = isLit(state.beam, ship);
    if (ship.lit) turnTo(ship, getSafeHeading(ship, state.night), dt);
    else hearBells(ship, state, dt);
    ship.x += (Math.cos(ship.heading) * ship.speed + state.night.current) * dt;
    ship.y += Math.sin(ship.heading) * ship.speed * dt;
    settle(ship, state);
  }
  state.over = state.ships.every(ship => ship.done);
}

export function getResult(state) {
  const home = state.ships.filter(ship => ship.fate === 'home');
  const fish = home.filter(ship => ship.cargo === 'fish').length;
  const gear = {...state.gear};
  for (const ship of home) if (ship.cargo !== 'fish') gear[ship.cargo]++;
  return {home, lost: state.ships.filter(ship => ship.done && ship.fate !== 'home'), fish, needFish: state.night.needFish, passed: fish >= state.night.needFish, gear};
}

export function isLit(beam, ship) {
  const dx = ship.x - RULES.lamp.x, dy = ship.y - RULES.lamp.y;
  return Math.hypot(dx, dy) <= beam.range && Math.abs(angleDiff(Math.atan2(dy, dx), beam.angle)) <= beam.halfAngle;
}

// True when the ship, left in the dark, would reach the harbour on its own.
export function willArrive(ship, night) {
  let {x, y} = ship;
  for (let t = 0; t < 24; t += 0.4) {
    x += (Math.cos(ship.heading) * ship.speed + night.current) * 0.4;
    y += Math.sin(ship.heading) * ship.speed * 0.4;
    if (isInHarbour(x, y)) return true;
    if (hitsRock(x, y, night) || isOutside(x, y) || y >= RULES.shoreY) return false;
  }
  return false;
}

export function angleDiff(a, b) {
  return Math.atan2(Math.sin(a - b), Math.cos(a - b));
}

function buildSchedule(night, random) {
  const cargo = shuffle([...Array(night.fish).fill('fish'), ...night.tools], random);
  return cargo.map((kind, id) => {
    const x = 90 + random() * (RULES.width - 180), y = -16;
    return {id, cargo: kind, x, y, heading: pickLostHeading(x, y, night, random), speed: night.speed * (0.9 + random() * 0.25), enterAt: 1 + id * night.gap + random() * 1.2, lit: false, done: false, fate: null};
  });
}

function pickBellRocks(night, count) {
  const middle = RULES.width / 2;
  return [...night.rocks].sort((a, b) => Math.abs(a[0] - middle) - Math.abs(b[0] - middle)).slice(0, count);
}

function pickLostHeading(x, y, night, random) {
  for (let i = 0; i < 30; i++) {
    const heading = Math.PI / 2 + (random() - 0.5) * 1.1;
    if (!willArrive({x, y, heading, speed: night.speed}, night)) return heading;
  }
  return Math.PI / 2;
}

function swingBeam(beam, input, dt) {
  const target = Math.min(-0.08, Math.max(-Math.PI + 0.08, input.angle));
  const limit = beam.swingRate * dt;
  beam.angle += Math.max(-limit, Math.min(limit, target - beam.angle));
}

function turnTo(ship, heading, dt) {
  const limit = RULES.shipTurnRate * dt;
  ship.heading += Math.max(-limit, Math.min(limit, angleDiff(heading, ship.heading)));
}

// A bell only pushes a dark ship off its rock. It does not show the way home.
function hearBells(ship, state, dt) {
  for (const [x, y, r] of state.bells) {
    if (Math.hypot(ship.x - x, ship.y - y) > r + RULES.bellRange) continue;
    const toRock = Math.atan2(y - ship.y, x - ship.x), diff = angleDiff(ship.heading, toRock);
    if (Math.abs(diff) < 1.2) turnTo(ship, toRock + (diff < 0 ? -1.3 : 1.3), dt);
  }
}

function getSafeHeading(ship, night) {
  const toHarbour = Math.atan2(RULES.harbour.y - ship.y, RULES.harbour.x - ship.x);
  for (let turn = 0; turn <= 1.6; turn += 0.08) {
    for (const side of [1, -1]) {
      const heading = toHarbour + turn * side;
      if (isClearAhead(ship, heading, night)) return heading;
    }
  }
  return toHarbour;
}

function isClearAhead(ship, heading, night) {
  const reach = Math.min(170, Math.hypot(RULES.harbour.x - ship.x, RULES.harbour.y - ship.y));
  const vx = Math.cos(heading) * ship.speed + night.current, vy = Math.sin(heading) * ship.speed, v = Math.hypot(vx, vy);
  for (let d = 10; d <= reach; d += 10) {
    if (hitsRock(ship.x + vx / v * d, ship.y + vy / v * d, night, 9)) return false;
  }
  return true;
}

function settle(ship, state) {
  if (isInHarbour(ship.x, ship.y)) return finish(ship, state, 'home');
  if (hitsRock(ship.x, ship.y, state.night) || ship.y >= RULES.shoreY) return finish(ship, state, 'wreck');
  if (isOutside(ship.x, ship.y)) finish(ship, state, 'astray');
}

function finish(ship, state, fate) {
  ship.done = true; ship.lit = false; ship.fate = fate;
  state.events.push({type: fate, id: ship.id, x: ship.x, y: ship.y});
}

function isInHarbour(x, y) { return Math.hypot(x - RULES.harbour.x, y - RULES.harbour.y) <= RULES.harbour.radius; }
function isOutside(x, y) { return x < -30 || x > RULES.width + 30 || y < -60; }
function hitsRock(x, y, night, margin = 0) { return night.rocks.some(([rx, ry, r]) => Math.hypot(x - rx, y - ry) < r + RULES.boatRadius + margin); }

function shuffle(list, random) {
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  return list;
}

export function createRandom(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
