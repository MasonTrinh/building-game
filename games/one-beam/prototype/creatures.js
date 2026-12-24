// Creatures that move. Each one breaks a different habit:
// shark: a boat left on a good course is no longer safe. octopus: an emergency with a short clock. serpent: a wall that moves.
// Every number is a guess ("đoán") until the owner has played it.
import {RULES, SIZES} from './rules.js';

export const CREATURES = {
  shark: {speed: 90, biteRadius: 16, scaredFor: 5, fullFor: 4, litRadius: 14},
  octopus: {reach: 70, holdFor: 6, freeAfterLight: 1.6, tiredFor: 2, stayFor: 5, speed: 60},
  serpent: {speed: 46, radius: 17, links: 6, gap: 27, wave: 34, warnFor: 3, every: 11}
};

export function createCreatures(night, random) {
  return (night.creatures || []).map(({kind, at}, id) => ({kind, id, at, random, ...START[kind](night, random, at)}));
}

export function moveCreatures(state, dt, isLit) {
  for (const creature of state.creatures) if (state.time >= creature.at) MOVE[creature.kind](creature, state, dt, isLit);
}

// True when something a boat can plan around will be at this point, `ahead` seconds from now.
export function isCreatureAt(creatures, x, y, ahead, margin = 0) {
  return creatures.some(c => {
    if (c.kind === 'octopus') return c.mood === 'wait' && distance(c, {x, y}) < CREATURES.octopus.reach + margin;
    if (c.kind === 'serpent') return c.mood === 'cross' && getSerpentLinks(c, ahead).some(link => distance(link, {x, y}) < CREATURES.serpent.radius + RULES.boatRadius + margin);
    return false;
  });
}

export function getSerpentLinks(serpent, ahead = 0) {
  const {speed, links, gap, wave} = CREATURES.serpent;
  return Array.from({length: links}, (_, i) => {
    const x = serpent.x + serpent.side * (speed * ahead - i * gap);
    return {x, y: serpent.lane + Math.sin(x / 85) * wave};
  });
}

const START = {
  shark: (night, random) => ({mood: 'hunt', targetId: null, ...pickEdge(random), rest: 0, heading: 0}),
  octopus: (night, random) => { const rock = Math.floor(random() * night.rocks.length); return {mood: 'wait', rock, ...besideRock(night.rocks[rock]), clock: 0, light: 0, holdingId: null}; },
  serpent: () => ({mood: 'away', rest: 0, x: -200, y: 0, lane: 0, side: 1})
};

const MOVE = {shark: moveShark, octopus: moveOctopus, serpent: moveSerpent};

// Swims at the nearest boat that is in the dark. Light on the shark sends it down for a while.
function moveShark(shark, state, dt, isLit) {
  const rule = CREATURES.shark;
  if (shark.mood === 'away') {
    shark.rest -= dt;
    if (shark.rest <= 0) Object.assign(shark, {mood: 'hunt', ...pickEdge(shark.random)});
    return;
  }
  if (isLit(shark, rule.litRadius)) return leave(shark, state, 'scared', rule.scaredFor);
  const target = getBoats(state).filter(b => !b.lit && !b.heldBy).sort((a, b) => distance(shark, a) - distance(shark, b))[0];
  shark.targetId = target?.id ?? null;
  if (!target) return;
  shark.heading = Math.atan2(target.y - shark.y, target.x - shark.x);
  shark.x += Math.cos(shark.heading) * rule.speed * dt; shark.y += Math.sin(shark.heading) * rule.speed * dt;
  if (distance(shark, target) > rule.biteRadius) return;
  state.lose(target, 'bitten');
  leave(shark, state, null, rule.fullFor);
}

function leave(shark, state, event, rest) {
  if (event) state.events.push({type: event, x: shark.x, y: shark.y});
  Object.assign(shark, {mood: 'away', rest, targetId: null});
}

// Waits beside a rock, grabs a passing boat, and lets go when lit. Then moves to another rock.
function moveOctopus(octopus, state, dt, isLit) {
  const rule = CREATURES.octopus;
  octopus.clock += dt;
  if (octopus.mood === 'hold') return holdBoat(octopus, state, dt, isLit);
  if (octopus.mood === 'move') {
    const goal = besideRock(state.night.rocks[octopus.rock]), left = distance(octopus, goal), reach = Math.min(1, rule.speed * dt / (left || 1));
    octopus.x += (goal.x - octopus.x) * reach; octopus.y += (goal.y - octopus.y) * reach;
    if (left < 2 && octopus.clock > rule.tiredFor) Object.assign(octopus, {mood: 'wait', clock: 0});
    return;
  }
  const boat = getBoats(state).find(b => distance(b, octopus) < rule.reach);
  if (boat) {
    boat.heldBy = octopus.id;
    Object.assign(octopus, {mood: 'hold', holdingId: boat.id, clock: 0, light: 0});
    state.events.push({type: 'grabbed', id: boat.id, x: boat.x, y: boat.y});
  } else if (octopus.clock > rule.stayFor) changeRock(octopus, state);
}

function holdBoat(octopus, state, dt, isLit) {
  const rule = CREATURES.octopus, boat = state.ships.find(s => s.id === octopus.holdingId);
  if (isLit(octopus, 12) || isLit(boat, 0)) octopus.light += dt;
  if (octopus.light >= rule.freeAfterLight) {
    boat.heldBy = null;
    state.events.push({type: 'freed', id: boat.id, x: boat.x, y: boat.y});
    return changeRock(octopus, state);
  }
  if (octopus.clock < rule.holdFor) return;
  state.lose(boat, 'dragged');
  changeRock(octopus, state);
}

function changeRock(octopus, state) {
  // Heads for the rock closest to where a boat will be by the time it gets there.
  const boats = getBoats(state).filter(b => b.heldBy == null && b.y < 330), {speed, tiredFor} = CREATURES.octopus;
  const rocks = state.night.rocks.map((rock, id) => {
    const spot = besideRock(rock), wait = Math.max(tiredFor, distance(octopus, spot) / speed);
    const gaps = boats.map(b => distance(spot, {x: b.x + (Math.cos(b.heading) * b.speed + state.night.current) * wait, y: b.y + Math.sin(b.heading) * b.speed * wait}));
    return {id, gap: gaps.length ? Math.min(...gaps) : octopus.random() * 100};
  }).filter(rock => rock.id !== octopus.rock).sort((a, b) => a.gap - b.gap);
  Object.assign(octopus, {mood: 'move', clock: 0, holdingId: null, rock: rocks[0].id});
}

// Crosses the bay in a wave. Its path can be read, so a boat can be steered around it.
function moveSerpent(serpent, state, dt) {
  const rule = CREATURES.serpent;
  if (serpent.mood === 'cross') {
    serpent.x += serpent.side * rule.speed * dt;
    for (const boat of getBoats(state)) if (isCreatureAt([serpent], boat.x, boat.y, 0, SIZES[boat.size].hull - RULES.boatRadius)) state.lose(boat, 'rammed');
    if (getSerpentLinks(serpent).every(link => link.x < -40 || link.x > RULES.width + 40)) {
      if ((serpent.x - RULES.width / 2) * serpent.side > 0) Object.assign(serpent, {mood: 'away', rest: rule.every - rule.warnFor});
    }
    return;
  }
  serpent.rest -= dt;
  if (serpent.mood === 'away' && serpent.rest <= 0) {
    const side = serpent.random() < 0.5 ? 1 : -1;
    Object.assign(serpent, {mood: 'warn', rest: rule.warnFor, side, lane: 170 + serpent.random() * 250, x: side > 0 ? -20 : RULES.width + 20});
    state.events.push({type: 'warned', x: serpent.x, y: serpent.lane});
  } else if (serpent.mood === 'warn' && serpent.rest <= 0) serpent.mood = 'cross';
}

function getBoats(state) { return state.ships.filter(s => !s.done && state.time >= s.enterAt); }
function besideRock([x, y, r]) { return {x: x + (x < RULES.width / 2 ? 1 : -1) * (r + 22), y: y + 10}; }
function pickEdge(random) { return {x: random() < 0.5 ? -20 : RULES.width + 20, y: 120 + random() * 300}; }
function distance(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
