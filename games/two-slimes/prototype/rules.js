// Rules of two-slimes. Pure functions, shared by the game and by the solver.
export const JUMP = {heavy: 0, plain: 1, mushroom: 3};
export const BREAK_FALL = 3;
export const PLAYERS = ['a', 'b'];
const ITEM_OF = {s: 'stone', m: 'mushroom', n: 'snail'};

export function parseLevel(level) {
  const state = {a: null, b: null, inside: null, items: [], crates: [], broken: []};
  const tiles = level.map.map((row, y) => [...row].map((c, x) => {
    if (c === 'A' || c === 'B') state[c.toLowerCase()] = {x, y, dir: c === 'A' ? 1 : -1, item: null};
    if (ITEM_OF[c]) state.items.push({kind: ITEM_OF[c], x, y});
    if (c === 'C') state.crates.push({x, y});
    return '#I%PGX'.includes(c) ? c : '.';
  }));
  return {level: {...level, tiles, width: tiles[0].length, height: tiles.length}, state: settle({tiles}, state)};
}

// Returns {state, events} or null when the command does nothing.
export function play(level, before, player, command) {
  const state = structuredClone(before), events = [];
  const isInner = state.inside === player;
  const done = isInner ? playInner(level, state, player, command, events) : playOuter(level, state, player, command, events);
  if (!done) return null;
  settle(level, state, events);
  return {state, events};
}

export function isWon(level, state) {
  return PLAYERS.every(p => level.tiles[state[p].y][state[p].x] === 'X');
}

// What the body controlled by the outer slime can do. Merged slimes share both bellies.
export function getPowers(state, player) {
  const kinds = [state[player].item, state.inside && state[state.inside].item];
  return {stone: kinds.includes('stone'), mushroom: kinds.includes('mushroom'), snail: kinds.includes('snail')};
}

export function getCombo(state) {
  if (!state.inside) return null;
  const {stone, mushroom, snail} = getPowers(state, getPartner(state.inside));
  if (stone && mushroom) return 'slam';
  if (mushroom && snail) return 'shoot';
  if (stone && snail) return 'drag';
  return null;
}

export function getPartner(player) {
  return player === 'a' ? 'b' : 'a';
}

export function isGateOpen(level, state) {
  const heavy = [...state.items.filter(i => i.kind === 'stone'), ...state.crates, ...getBodies(state).filter(p => getPowers(state, p).stone).map(p => state[p])];
  return heavy.some(h => level.tiles[h.y][h.x] === 'P');
}

export function isSolid(level, state, x, y) {
  const tile = level.tiles[y]?.[x];
  if (!tile || tile === '#' || tile === 'I') return true;
  if (tile === '%') return !state.broken.some(b => b.x === x && b.y === y);
  if (tile === 'G' && !isGateOpen(level, state)) return true;
  return hasCrate(state, x, y);
}

function playOuter(level, state, player, command, events) {
  const me = state[player], powers = getPowers(state, player);
  if (command === 'left' || command === 'right') return walk(level, state, me, command === 'left' ? -1 : 1);
  if (command === 'up') return climb(level, state, me, powers) || jump(level, state, me, powers, events);
  if (command === 'down') {
    if (!powers.snail || powers.stone || isSolid(level, state, me.x, me.y + 1)) return false;
    me.y += 1;
    return true;
  }
  if (command === 'item') return me.item ? spitItem(level, state, me, events) : swallowItem(level, state, me, events);
  if (command === 'friend') return state.inside ? leave(level, state, state.inside, events) : swallowFriend(state, player, events);
  return false;
}

function playInner(level, state, player, command, events) {
  if (command === 'friend') return leave(level, state, player, events);
  const combo = getCombo(state), me = state[getPartner(player)];
  if (combo === 'slam' && (command === 'up' || command === 'down')) return slam(level, state, me, events);
  if (combo === 'shoot' && command !== 'down' && command !== 'item') return shoot(level, state, me, command, events);
  if (combo === 'drag' && (command === 'left' || command === 'right')) return drag(level, state, me, command === 'left' ? -1 : 1, events);
  return false;
}

function walk(level, state, me, dir) {
  const free = !isSolid(level, state, me.x + dir, me.y);
  if (!free && me.dir === dir) return false;
  me.dir = dir;
  if (free) me.x += dir;
  return true;
}

function climb(level, state, me, powers) {
  if (!powers.snail || powers.stone || isSolid(level, state, me.x, me.y - 1)) return false;
  const dir = [me.dir, -me.dir].find(d => canCling(level, state, me.x + d, me.y));
  if (!dir) return false;
  me.dir = dir;
  me.y -= 1;
  if (!isSolid(level, state, me.x + dir, me.y)) me.x += dir;
  return true;
}

function jump(level, state, me, powers) {
  const height = powers.stone ? JUMP.heavy : powers.mushroom ? JUMP.mushroom : JUMP.plain;
  for (let h = 1; h <= height && !isSolid(level, state, me.x, me.y - h); h++) {
    if (isSolid(level, state, me.x + me.dir, me.y - h) || !isSolid(level, state, me.x + me.dir, me.y - h + 1)) continue;
    me.x += me.dir;
    me.y -= h;
    return true;
  }
  return false;
}

function slam(level, state, me, events) {
  events.push({kind: 'slam', x: me.x, y: me.y});
  return breakBelow(level, state, me, events);
}

function shoot(level, state, me, command, events) {
  const [dx, dy] = {left: [-1, 0], right: [1, 0], up: [0, -1]}[command];
  let steps = 0;
  while (!isSolid(level, state, me.x + dx, me.y + dy)) { me.x += dx; me.y += dy; steps++; }
  if (!steps) return false;
  if (dx) me.dir = dx;
  events.push({kind: 'shoot', steps});
  return true;
}

function drag(level, state, me, dir, events) {
  const crate = [1, -1].map(d => state.crates.find(c => c.y === me.y && c.x === me.x + d * dir)).find(Boolean);
  if (!crate) return false;
  const front = crate.x === me.x + dir ? crate : me;
  if (isSolid(level, state, front.x + dir, me.y) || state.items.some(i => i.y === me.y && i.x === crate.x + dir)) return false;
  crate.x += dir;
  me.x += dir;
  events.push({kind: 'drag'});
  return true;
}

function swallowItem(level, state, me, events) {
  const index = findSpot(me, spot => state.items.findIndex(i => i.x === spot.x && i.y === spot.y), found => found >= 0);
  if (index === null) return false;
  me.item = state.items.splice(index, 1)[0].kind;
  events.push({kind: 'swallow', item: me.item});
  return true;
}

function spitItem(level, state, me, events) {
  const spot = findSpot(me, s => !isSolid(level, state, s.x, s.y) && !state.items.some(i => i.x === s.x && i.y === s.y) && s, Boolean);
  if (!spot) return false;
  state.items.push({kind: me.item, x: spot.x, y: spot.y});
  events.push({kind: 'spit', item: me.item});
  me.item = null;
  return true;
}

function swallowFriend(state, player, events) {
  const me = state[player], friend = state[getPartner(player)];
  if (friend.y !== me.y || (friend.x !== me.x && friend.x !== me.x + me.dir)) return false;
  state.inside = getPartner(player);
  Object.assign(friend, {x: me.x, y: me.y});
  events.push({kind: 'merge', outer: player});
  return true;
}

function leave(level, state, inner, events) {
  const outer = state[getPartner(inner)], me = state[inner];
  const spot = [1, 0].map(d => ({x: outer.x + d * outer.dir, y: outer.y})).find(s => !isSolid(level, state, s.x, s.y));
  Object.assign(me, spot, {dir: outer.dir});
  state.inside = null;
  events.push({kind: 'split'});
  return true;
}

// Everything falls until it rests on something.
function settle(level, state, events = []) {
  for (let moved = true; moved;) {
    syncInner(state);
    moved = false;
    for (const crate of state.crates) {
      while (canCrateFall(level, state, crate)) { crate.y += 1; moved = true; }
    }
    for (const item of state.items) {
      while (!isSolid(level, state, item.x, item.y + 1) && !state.items.some(i => i !== item && i.x === item.x && i.y === item.y + 1)) { item.y += 1; moved = true; }
    }
    for (const p of getBodies(state)) {
      let fall = 0;
      while (!isHeld(level, state, p)) { state[p].y += 1; fall++; }
      if (!fall) continue;
      moved = true;
      events.push({kind: 'land', fall, player: p});
      if (fall >= BREAK_FALL && getPowers(state, p).stone) breakBelow(level, state, state[p], events);
    }
  }
  state.items.sort((i, j) => i.kind.localeCompare(j.kind) || i.x - j.x || i.y - j.y);
  return state;
}

function isHeld(level, state, player) {
  const {x, y} = state[player], powers = getPowers(state, player);
  if (isSolid(level, state, x, y + 1)) return true;
  return powers.snail && !powers.stone && [1, -1].some(d => canCling(level, state, x + d, y));
}

// Slimes cannot hold on to ice or to a gate.
function canCling(level, state, x, y) {
  return isSolid(level, state, x, y) && !['I', 'G'].includes(level.tiles[y]?.[x]);
}

function canCrateFall(level, state, crate) {
  const y = crate.y + 1, isHere = thing => thing.x === crate.x && thing.y === y;
  return !isSolid(level, state, crate.x, y) && !state.items.some(isHere) && !isHere(state.a) && !isHere(state.b);
}

function breakBelow(level, state, me, events) {
  let count = 0;
  for (let y = me.y + 1; level.tiles[y]?.[me.x] === '%' && !state.broken.some(b => b.x === me.x && b.y === y); y++) {
    state.broken.push({x: me.x, y});
    count++;
  }
  if (count) events.push({kind: 'break', count, x: me.x, y: me.y + 1});
  return true;
}

function findSpot(me, read, isFound) {
  const found = [{x: me.x + me.dir, y: me.y}, {x: me.x, y: me.y}].map(read).find(isFound);
  return found === undefined ? null : found;
}

function getBodies(state) {
  return PLAYERS.filter(p => p !== state.inside);
}

function hasCrate(state, x, y) {
  return state.crates.some(c => c.x === x && c.y === y);
}

function syncInner(state) {
  if (!state.inside) return;
  const {x, y, dir} = state[getPartner(state.inside)];
  Object.assign(state[state.inside], {x, y, dir});
}
