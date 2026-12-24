// Plays whole four-night games with fixed ways of playing and writes simulation.json. Not an AI.
import {writeFileSync} from 'node:fs';
import {Worker, isMainThread, parentPort, workerData} from 'node:worker_threads';
import {CREATURES} from './creatures.js';
import {NIGHTS, TRIALS, RULES, SIZES, createGear, createNight, step, getResult, forecast} from './rules.js';

const GAMES = Number(process.env.GAMES) || 200;
const DT = 1 / 30;
const REACTION_TICKS = 9; // looks for a new target every 0.3 s
// Written before looking at the results.
const isFish = b => b.cargo === 'fish';
const isShort = s => getResult(s).fish < s.night.needFish;
const STYLES = [
  {id: 'none', nameVi: 'Không soi ai', aim: () => null},
  {id: 'sweep', nameVi: 'Quét đèn qua lại liên tục', aim: s => -Math.PI / 2 + Math.sin(s.time * 0.9) * 1.2},
  {id: 'soonest', nameVi: 'Thuyền nào sắp đắm nhất thì soi, không nhìn hàng', aim: s => aimAt(pick(s, () => 0))},
  {id: 'fish', nameVi: 'Luôn ưu tiên thuyền cá', aim: s => aimAt(pick(s, b => isFish(b) ? 0 : 1))},
  {id: 'large', nameVi: 'Luôn ưu tiên tàu to', aim: s => aimAt(pick(s, b => isFish(b) ? -SIZES[b.size].load : 0))},
  {id: 'small', nameVi: 'Luôn ưu tiên tàu nhỏ', aim: s => aimAt(pick(s, b => isFish(b) ? SIZES[b.size].load : 9))},
  {id: 'skipLarge', nameVi: 'Bỏ hẳn tàu to', aim: s => aimAt(pick(s, b => b.size === 'large' ? null : isFish(b) ? 0 : 1))},
  {id: 'fishGuard', nameVi: 'Ưu tiên thuyền cá, cá mập tới gần thì soi cá mập', aim: s => guard(s) ?? aimAt(pick(s, b => isFish(b) ? 0 : 1))},
  {id: 'investGuard', nameVi: 'Đêm 1 lo đồ nghề, sau lo cá, có canh cá mập', aim: s => guard(s) ?? aimAt(pick(s, b => isFish(b) === s.index > 0 ? 0 : 1))},
  {id: 'tools', nameVi: 'Luôn ưu tiên thuyền đồ nghề', aim: s => aimAt(pick(s, b => isFish(b) ? 1 : 0))},
  {id: 'onlyFish', nameVi: 'Chỉ soi thuyền cá, bỏ hẳn đồ nghề', aim: s => aimAt(pick(s, b => isFish(b) ? 0 : null))},
  {id: 'invest', nameVi: 'Đêm 1 lo đồ nghề, các đêm sau lo cá', aim: s => aimAt(pick(s, b => isFish(b) === s.index > 0 ? 0 : 1))},
  {id: 'blend', nameVi: 'Hai đêm đầu lo đủ cá rồi lo đồ nghề, sau đó chỉ lo cá', aim: s => aimAt(pick(s, b => s.index > 1 ? (isFish(b) ? 0 : 1) : isFish(b) === isShort(s) ? 0 : 1))},
  {id: 'enough', nameVi: 'Lo đủ cá trước, dư sức mới cứu đồ nghề', aim: s => aimAt(pick(s, b => isFish(b) === isShort(s) ? 0 : 1))}
];

async function main() {
  const results = await Promise.all(STYLES.map(playInWorker));
  writeFileSync(new URL('simulation.json', import.meta.url), JSON.stringify({games: GAMES, noteVi: 'Thua một đêm là dừng, còn trong game thì được trực lại. Máy ngắm chuẩn hơn người. Các con số luật vẫn là đoán.', results}, null, 1));
  for (const r of results) console.log(r.nameVi.padEnd(54), String(r.winPercent).padStart(3) + '%', '| còn trụ', r.reached.map(n => n + '%').join(' '), '| cá', r.averageFish.join(' '), '| thử riêng', JSON.stringify(r.trials));
}

function playInWorker(style) {
  return new Promise((resolve, reject) => new Worker(new URL(import.meta.url), {workerData: style.id})
    .once('message', result => resolve({id: style.id, nameVi: style.nameVi, ...result})).once('error', reject));
}

function playMany(style) {
  const reached = NIGHTS.map(() => 0), fish = NIGHTS.map(() => 0), played = NIGHTS.map(() => 0), seconds = NIGHTS.map(() => 0);
  for (let seed = 1; seed <= GAMES; seed++) {
    let gear = createGear();
    for (let n = 0; n < NIGHTS.length; n++) {
      const s = createNight(n, seed * 7919 + n, gear), r = playNight(style, s);
      played[n]++; fish[n] += r.fish; seconds[n] += s.time;
      if (!r.passed) break;
      reached[n]++; gear = r.gear;
    }
  }
  const trials = Object.fromEntries(Object.entries(TRIALS).map(([kind, night]) => [kind, playTrial(style, night)]));
  return {trials, winPercent: percent(reached.at(-1)), reached: reached.map(percent), averageFish: fish.map((f, n) => played[n] ? +(f / played[n]).toFixed(1) : 0), averageSeconds: seconds.map((t, n) => played[n] ? Math.round(t / played[n]) : 0)};
}

function playTrial(style, night) {
  let passed = 0, fish = 0, grabbed = 0;
  const lost = {};
  for (let seed = 1; seed <= GAMES; seed++) {
    const r = playNight(style, createNight(1, seed * 7919, {oil: 1, mechanic: 1}, night), events => { grabbed += events.filter(e => e.type === 'grabbed').length; });
    if (r.passed) passed++;
    fish += r.fish;
    for (const ship of r.lost) lost[ship.fate] = (lost[ship.fate] || 0) + 1;
  }
  return {winPercent: percent(passed), averageFish: +(fish / GAMES).toFixed(1), averageGrabbed: +(grabbed / GAMES).toFixed(1), averageLost: Object.fromEntries(Object.entries(lost).map(([fate, n]) => [fate, +(n / GAMES).toFixed(1)]))};
}

function playNight(style, s, onEvents) {
  let angle = -Math.PI / 2;
  for (let tick = 0; !s.over && tick < 30 * 180; tick++) {
    if (tick % REACTION_TICKS === 0 || style.id === 'sweep') angle = style.aim(s) ?? angle;
    step(s, {angle, off: style.id === 'none'}, DT);
    onEvents?.(s.events);
  }
  return getResult(s);
}

// rank returns null to ignore a ship. Lower rank goes first, then the ship that will be lost soonest.
function pick(s, rank) {
  return s.ships.filter(b => !b.done && s.time >= b.enterAt && rank(b) !== null)
    .map(b => ({b, end: getEnd(b, s)})).filter(x => x.end.fate !== 'home')
    .sort((x, y) => rank(x.b) - rank(y.b) || x.end.seconds - y.end.seconds)[0]?.b;
}

// A held boat is lost when the octopus's clock runs out.
function getEnd(boat, s) {
  if (boat.heldBy == null) return forecast(boat, s.night, s.creatures);
  return {fate: 'lost', seconds: CREATURES.octopus.holdFor - s.creatures.find(c => c.id === boat.heldBy).clock};
}

// Lights a shark that is about to reach a boat.
function guard(s) {
  const shark = s.creatures.find(c => c.kind === 'shark' && c.mood === 'hunt' && c.targetId !== null);
  const boat = shark && s.ships.find(b => b.id === shark.targetId);
  return boat && Math.hypot(boat.x - shark.x, boat.y - shark.y) < CREATURES.shark.speed * 2 ? aimAt(shark) : null;
}

function aimAt(ship) { return ship ? Math.atan2(ship.y - RULES.lamp.y, ship.x - RULES.lamp.x) : null; }
function percent(n) { return Math.round(n / GAMES * 100); }

if (isMainThread) await main();
else parentPort.postMessage(playMany(STYLES.find(style => style.id === workerData)));
