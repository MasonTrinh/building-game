// Plays whole four-night games with fixed ways of playing and writes simulation.json. Not an AI.
import {writeFileSync} from 'node:fs';
import {NIGHTS, RULES, createGear, createNight, step, getResult, willArrive} from './rules.js';

const GAMES = Number(process.env.GAMES) || 200;
const DT = 1 / 30;
const REACTION_TICKS = 9; // looks for a new target every 0.3 s
// Written before looking at the results.
const STYLES = [
  {id: 'none', nameVi: 'Không soi ai', aim: () => -0.08},
  {id: 'sweep', nameVi: 'Quét đèn qua lại liên tục', aim: s => -Math.PI / 2 + Math.sin(s.time * 0.9) * 1.2},
  {id: 'nearest', nameVi: 'Cứ thuyền nào gần bờ nhất thì soi, không nhìn hàng', aim: s => aimAt(pick(s, () => 0))},
  {id: 'fish', nameVi: 'Luôn ưu tiên thuyền cá', aim: s => aimAt(pick(s, b => b.cargo === 'fish' ? 0 : 1))},
  {id: 'tools', nameVi: 'Luôn ưu tiên thuyền đồ nghề', aim: s => aimAt(pick(s, b => b.cargo === 'fish' ? 1 : 0))},
  {id: 'onlyFish', nameVi: 'Chỉ soi thuyền cá, bỏ hẳn đồ nghề', aim: s => aimAt(pick(s, b => b.cargo === 'fish' ? 0 : null))},
  {id: 'invest', nameVi: 'Hai đêm đầu lo đồ nghề, hai đêm sau lo cá', aim: s => aimAt(pick(s, b => (b.cargo === 'fish') === (s.index > 1) ? 0 : 1))},
  {id: 'enough', nameVi: 'Lo đủ cá trước, dư sức mới cứu đồ nghề', aim: s => aimAt(pick(s, b => (b.cargo === 'fish') === (getResult(s).fish < s.night.needFish) ? 0 : 1))}
];

function main() {
  const results = STYLES.map(style => ({id: style.id, nameVi: style.nameVi, ...playMany(style)}));
  writeFileSync(new URL('simulation.json', import.meta.url), JSON.stringify({games: GAMES, noteVi: 'Máy ngắm chuẩn hơn người, nên tỷ lệ của người thật sẽ khác. Các con số luật vẫn là đoán.', results}, null, 1));
  for (const r of results) console.log(r.nameVi.padEnd(54), 'xong cả 4 đêm', String(r.winPercent).padStart(3) + '%', '| còn trụ sau từng đêm', r.reached.map(n => n + '%').join(' '), '| cá', r.averageFish.join(' '), '|', r.averageSeconds.join('s ') + 's');
}

function playMany(style) {
  const reached = NIGHTS.map(() => 0), fish = NIGHTS.map(() => 0), played = NIGHTS.map(() => 0), seconds = NIGHTS.map(() => 0);
  for (let seed = 1; seed <= GAMES; seed++) {
    let gear = createGear();
    for (let n = 0; n < NIGHTS.length; n++) {
      const s = createNight(n, seed * 7919 + n, gear);
      let angle = -Math.PI / 2;
      for (let tick = 0; !s.over && tick < 30 * 180; tick++) {
        if (tick % REACTION_TICKS === 0 || style.id === 'sweep') angle = style.aim(s);
        step(s, {angle}, DT);
      }
      const r = getResult(s);
      played[n]++; fish[n] += r.fish; seconds[n] += s.time;
      if (!r.passed) break;
      reached[n]++; gear = r.gear;
    }
  }
  return {winPercent: percent(reached.at(-1)), reached: reached.map(percent), averageFish: fish.map((f, n) => played[n] ? +(f / played[n]).toFixed(1) : 0), averageSeconds: seconds.map((t, n) => played[n] ? Math.round(t / played[n]) : 0)};
}

// rank returns null to ignore a ship; lower rank goes first, then the ship nearest to shore.
function pick(s, rank) {
  return s.ships.filter(b => !b.done && s.time >= b.enterAt && rank(b) !== null && !willArrive(b, s.night)).sort((a, b) => rank(a) - rank(b) || b.y - a.y)[0];
}

function aimAt(ship) { return ship ? Math.atan2(ship.y - RULES.lamp.y, ship.x - RULES.lamp.x) : -0.08; }
function percent(n) { return Math.round(n / GAMES * 100); }

main();
