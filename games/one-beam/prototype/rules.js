import {createCreatures, moveCreatures, isCreatureAt} from './creatures.js';

// Rules of "Một luồng đèn". Shared by the playable prototype and the simulation.
// Picked by simulate.mjs runs, not by people playing.
// Every number here is a guess ("đoán") until the owner has played it.
export const RULES = {
  width: 960, height: 640,
  lamp: {x: 480, y: 612},
  harbour: {x: 480, y: 588, radius: 34, reach: 50}, // reach: a boat whose bow touches the harbour is home
  shoreY: 604,
  beam: {halfAngle: 0.06, range: 700, swingRate: 1.0},
  shipTurnRate: 0.7,
  mechanicTurnRate: 0.2,
  boatRadius: 9,
  gains: {oil: {halfAngle: 0.018}, mechanic: {swingRate: 1.2}}
};

// Heavier boats are slower, turn slower, take more room and carry more. load: baskets of fish or barrels of oil.
export const SIZES = {
  small: {speed: 1.25, turn: 1.4, hull: 7, load: 1},
  medium: {speed: 1, turn: 1, hull: 9, load: 2},
  large: {speed: 0.65, turn: 0.55, hull: 14, load: 4}
};

// Boats arrive in waves so that several need the lamp at the same moment.
// fish, oil: [small, medium, large] boats. needFish, needOil: baskets and barrels needed to get through tonight.
// Every barrel and every mechanic also helps the lamp from the next night on. creatures: at = second they show up.
export const NIGHTS = [
  {fish: [1, 1, 1], oil: [1, 1, 0], mechanics: 1, needFish: 4, needOil: 1, wave: 2, waveGap: 8, speed: 40, current: 0, rocks: [[300, 330, 34], [640, 300, 38], [480, 200, 26]]},
  {fish: [2, 2, 1], oil: [1, 1, 1], mechanics: 1, needFish: 6, needOil: 3, wave: 4, waveGap: 8, speed: 42, current: 5, rocks: [[260, 390, 32], [400, 250, 30], [600, 360, 34], [740, 220, 34]], creatures: [{kind: 'shark', at: 6}]},
  {fish: [3, 2, 2], oil: [2, 1, 1], mechanics: 1, needFish: 9, needOil: 4, wave: 5, waveGap: 8, speed: 44, current: -8, rocks: [[230, 300, 34], [370, 420, 26], [500, 260, 34], [640, 420, 28], [760, 300, 36]], creatures: [{kind: 'octopus', at: 0}]},
  {fish: [3, 2, 2], oil: [2, 2, 1], mechanics: 0, needFish: 9, needOil: 6, wave: 5, waveGap: 7, speed: 46, current: 10, rocks: [[200, 380, 32], [330, 240, 32], [450, 400, 24], [560, 220, 32], [650, 390, 30], [790, 280, 36]], creatures: [{kind: 'serpent', at: 4}, {kind: 'shark', at: 14}]}
];

// One night per creature with everything else equal, so they can be compared.
const TRIAL = {fish: [3, 2, 2], oil: [2, 2, 1], mechanics: 0, needFish: 11, needOil: 6, wave: 4, waveGap: 8, speed: 44, current: 5, rocks: NIGHTS[1].rocks};
export const TRIAL_GEAR = {oil: 4, mechanic: 1};
export const TRIALS = {
  rocks: {...TRIAL, creatures: []},
  shark: {...TRIAL, creatures: [{kind: 'shark', at: 4}]},
  octopus: {...TRIAL, creatures: [{kind: 'octopus', at: 0}]},
  serpent: {...TRIAL, creatures: [{kind: 'serpent', at: 3}]}
};

export function createGear() {
  return {oil: 0, mechanic: 0};
}

export function createNight(index, seed, gear = createGear(), night = NIGHTS[index]) {
  const random = createRandom(seed);
  const state = {
    index, night, gear: {...gear}, time: 0, over: false, events: [],
    beam: {
      angle: -Math.PI / 2, range: RULES.beam.range,
      halfAngle: RULES.beam.halfAngle + gear.oil * RULES.gains.oil.halfAngle,
      swingRate: RULES.beam.swingRate + gear.mechanic * RULES.gains.mechanic.swingRate
    },
    ships: buildSchedule(night, random),
    creatures: createCreatures(night, createRandom(seed + 1))
  };
  state.lose = (ship, fate) => finish(ship, state, fate);
  return state;
}

// input: {angle: radians the player points at, off: true only in the simulation}
export function step(state, input, dt) {
  if (state.over) return;
  state.time += dt;
  state.events = [];
  swingBeam(state.beam, input, dt);
  for (const ship of state.ships) {
    if (ship.done || state.time < ship.enterAt) continue;
    ship.lit = !input.off && isLit(state.beam, ship);
    if (ship.heldBy != null) continue;
    if (ship.lit) turnTo(ship, getSafeHeading(ship, state), dt);
    ship.x += (Math.cos(ship.heading) * ship.speed + state.night.current) * dt;
    ship.y += Math.sin(ship.heading) * ship.speed * dt;
    settle(ship, state);
  }
  moveCreatures(state, dt, (thing, extra) => !input.off && isLit(state.beam, thing, extra));
  state.over = state.ships.every(ship => ship.done);
}

export function getResult(state) {
  const home = state.ships.filter(ship => ship.fate === 'home');
  const fish = getLoad(home, 'fish'), oil = getLoad(home, 'oil'), {needFish, needOil} = state.night;
  const gear = {oil: state.gear.oil + oil, mechanic: state.gear.mechanic + home.filter(ship => ship.cargo === 'mechanic').length};
  return {home, lost: state.ships.filter(ship => ship.done && ship.fate !== 'home'), fish, needFish, oil, needOil, passed: fish >= needFish && oil >= needOil, gear};
}

function getLoad(ships, cargo) {
  return ships.filter(ship => ship.cargo === cargo).reduce((sum, ship) => sum + SIZES[ship.size].load, 0);
}

// extra: size of the thing in pixels, for things bigger than a point.
export function isLit(beam, ship, extra = 0) {
  const dx = ship.x - RULES.lamp.x, dy = ship.y - RULES.lamp.y;
  const far = Math.hypot(dx, dy);
  return far <= beam.range && Math.abs(angleDiff(Math.atan2(dy, dx), beam.angle)) <= beam.halfAngle + extra / far;
}

// True when the ship, left in the dark, would reach the harbour on its own.
export function willArrive(ship, night, creatures) {
  return ship.heldBy == null && forecast(ship, night, creatures).fate === 'home';
}

// Where a ship ends up, and in how many seconds, if nobody lights it. Sharks are left out: nobody can plan their path.
export function forecast(ship, night, creatures = []) {
  let {x, y} = ship;
  const extra = SIZES[ship.size].hull - RULES.boatRadius;
  for (let t = 0; t < 45; t += 0.4) {
    x += (Math.cos(ship.heading) * ship.speed + night.current) * 0.4;
    y += Math.sin(ship.heading) * ship.speed * 0.4;
    if (isInHarbour(x, y)) return {fate: 'home', seconds: t};
    if (hitsRock(x, y, night, extra) || isCreatureAt(creatures, x, y, t + 0.4, extra) || isOutside(x, y) || y >= RULES.shoreY) return {fate: 'lost', seconds: t};
  }
  return {fate: 'lost', seconds: 45};
}

export function angleDiff(a, b) {
  return Math.atan2(Math.sin(a - b), Math.cos(a - b));
}

function buildSchedule(night, random) {
  const boats = shuffle([...['fish', 'oil'].flatMap(cargo => Object.keys(SIZES).flatMap((size, i) => Array(night[cargo][i]).fill({cargo, size}))), ...Array(night.mechanics).fill({cargo: 'mechanic', size: 'medium'})], random);
  return boats.map(({cargo, size}, id) => {
    const place = id % night.wave, lane = (RULES.width - 160) / night.wave;
    const x = 80 + lane * (place + 0.15 + random() * 0.7), y = -16;
    const pace = night.speed * SIZES[size].speed;
    return {id, cargo, size, x, y, heading: pickLostHeading({x, y, size, speed: pace}, night, random), speed: pace * (0.95 + random() * 0.15), enterAt: 1 + Math.floor(id / night.wave) * night.waveGap + random() * 1.5, lit: false, done: false, fate: null};
  });
}

function pickLostHeading(ship, night, random) {
  for (let i = 0; i < 30; i++) {
    const heading = Math.PI / 2 + (random() - 0.5) * 1.1;
    if (!willArrive({...ship, heading}, night)) return heading;
  }
  return Math.PI / 2;
}

function swingBeam(beam, input, dt) {
  const target = Math.min(-0.08, Math.max(-Math.PI + 0.08, input.angle));
  const limit = beam.swingRate * dt;
  beam.angle += Math.max(-limit, Math.min(limit, target - beam.angle));
}

function turnTo(ship, heading, dt) {
  const limit = (ship.cargo === 'mechanic' ? RULES.mechanicTurnRate : RULES.shipTurnRate * SIZES[ship.size].turn) * dt;
  ship.heading += Math.max(-limit, Math.min(limit, angleDiff(heading, ship.heading)));
}

function getSafeHeading(ship, state) {
  const toHarbour = Math.atan2(RULES.harbour.y - ship.y, RULES.harbour.x - ship.x);
  for (let turn = 0; turn <= 1.6; turn += 0.08) {
    for (const side of [1, -1]) {
      const heading = toHarbour + turn * side;
      if (isClearAhead(ship, heading, state)) return heading;
    }
  }
  return toHarbour;
}

function isClearAhead(ship, heading, {night, creatures}) {
  const reach = Math.min(170, Math.hypot(RULES.harbour.x - ship.x, RULES.harbour.y - ship.y));
  const vx = Math.cos(heading) * ship.speed + night.current, vy = Math.sin(heading) * ship.speed, v = Math.hypot(vx, vy), room = 9 + SIZES[ship.size].hull - RULES.boatRadius;
  for (let d = 10; d <= reach; d += 10) {
    const x = ship.x + vx / v * d, y = ship.y + vy / v * d;
    if (hitsRock(x, y, night, room) || isCreatureAt(creatures, x, y, d / v, room)) return false;
  }
  return true;
}

function settle(ship, state) {
  if (isInHarbour(ship.x, ship.y)) return finish(ship, state, 'home');
  if (hitsRock(ship.x, ship.y, state.night, SIZES[ship.size].hull - RULES.boatRadius)) return finish(ship, state, 'wreck');
  if (ship.y >= RULES.shoreY) return finish(ship, state, 'aground');
  if (isOutside(ship.x, ship.y)) finish(ship, state, 'astray');
}

function finish(ship, state, fate) {
  ship.done = true; ship.lit = false; ship.fate = fate;
  state.events.push({type: fate, id: ship.id, x: ship.x, y: ship.y});
}

function isInHarbour(x, y) { return Math.hypot(x - RULES.harbour.x, y - RULES.harbour.y) <= RULES.harbour.reach; }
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
