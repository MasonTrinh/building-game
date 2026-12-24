// Breadth-first search over every reachable state: proves a level can be solved, and what it cannot be solved without.
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {Worker, isMainThread, parentPort, workerData} from 'node:worker_threads';
import {LEVELS} from './levels.js';
import {parseLevel, play, isWon, getCombo, PLAYERS} from './rules.js';

const COMMANDS = ['left', 'right', 'up', 'down', 'item', 'friend'];
const LIMIT = 3_000_000;

if (!isMainThread) parentPort.postMessage(checkLevel(LEVELS[workerData]));
else if (process.argv[1] === fileURLToPath(import.meta.url)) await run();

async function run() {
  const levels = await Promise.all(LEVELS.map((_, i) => new Promise((resolve, reject) => new Worker(new URL(import.meta.url), {workerData: i}).on('message', resolve).on('error', reject))));
  for (const l of levels) console.log(JSON.stringify({...l, path: l.path.map(m => m.join(':')).join(' ')}));
  writeFileSync(new URL('./solutions.json', import.meta.url), JSON.stringify(levels, null, 1) + '\n');
}

export function checkLevel(source) {
  const full = solve(source);
  const path = full.path || [];
  return {
    id: source.id, nameVi: source.nameVi, isSolved: Boolean(full.path), moves: path.length, states: full.states,
    movesA: path.filter(([p]) => p === 'a').length, movesB: path.filter(([p]) => p === 'b').length,
    withoutMerge: describe(solve(source, {isAllowed: (state, player, command) => state.inside || command !== 'friend'})),
    withoutInnerPower: describe(solve(source, {isAllowed: (state, player, command) => state.inside !== player || command === 'friend'})),
    withoutItem: Object.fromEntries(['stone', 'mushroom', 'snail'].filter(k => parseLevel(source).state.items.some(i => i.kind === k)).map(k => [k, describe(solve(source, {removed: k}))])),
    onlyOneMoves: describe(solve(source, {isAllowed: (state, player) => player === 'a'})),
    path
  };
}

export function solve(source, {isAllowed = () => true, removed = null} = {}) {
  const {level, state} = parseLevel(source);
  if (removed) state.items = state.items.filter(i => i.kind !== removed);
  const first = {state, from: null, move: null}, seen = new Set([getKey(state)]);
  let edge = [first];
  while (edge.length && seen.size < LIMIT) {
    const next = [];
    for (const node of edge) for (const player of PLAYERS) for (const command of COMMANDS) {
      if (!isAllowed(node.state, player, command)) continue;
      const result = play(level, node.state, player, command);
      if (!result) continue;
      const key = getKey(result.state);
      if (seen.has(key)) continue;
      seen.add(key);
      const child = {state: result.state, from: node, move: [player, command]};
      if (isWon(level, result.state)) return {path: getPath(child), states: seen.size, isComplete: true};
      next.push(child);
    }
    edge = next;
  }
  return {path: null, states: seen.size, isComplete: !edge.length};
}

function describe({path, isComplete}) {
  if (path) return path.length;
  return isComplete ? 'impossible' : 'unknown';
}

function getPath(node) {
  const path = [];
  for (; node.move; node = node.from) path.unshift(getCombo(node.from.state) && node.from.state.inside === node.move[0] ? [...node.move, getCombo(node.from.state)] : node.move);
  return path;
}

function getKey({a, b, inside, items, crates, broken}) {
  const body = s => `${s.x},${s.y},${s.dir},${s.item || ''}`;
  return [body(a), body(b), inside, ...items.map(i => i.kind[0] + (i.kind[1]) + i.x + ',' + i.y), '|', ...crates.map(c => `${c.x},${c.y}`).sort(), '|', ...broken.map(c => `${c.x},${c.y}`).sort()].join(';');
}
