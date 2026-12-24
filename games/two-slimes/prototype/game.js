import {LEVELS} from './levels.js';
import {parseLevel, play, isWon, isSolid, getCombo, getPartner, PLAYERS} from './rules.js';
import {getHints, ITEM_NAMES, COMBO_NAMES} from './hints.js';
import {drawFrame, TILE} from './draw.js';
import {play as playSound} from '../assets/sounds.js';

const KEYS = {
  KeyA: ['a', 'left'], KeyD: ['a', 'right'], KeyW: ['a', 'up'], KeyS: ['a', 'down'], KeyF: ['a', 'item'], KeyG: ['a', 'friend'],
  ArrowLeft: ['b', 'left'], ArrowRight: ['b', 'right'], ArrowUp: ['b', 'up'], ArrowDown: ['b', 'down'], Enter: ['b', 'item'], NumpadEnter: ['b', 'item'], ShiftRight: ['b', 'friend'], Slash: ['b', 'friend']
};
const KEY_NAMES = {a: {walk: 'A D', up: 'W', down: 'S', item: 'F', friend: 'G'}, b: {walk: '← →', up: '↑', down: '↓', item: 'Enter', friend: 'Shift phải'}};
const NAMES = {a: 'Cam', b: 'Lam'};
const TEXTS = {
  'cracked-floor': {
    storyVi: 'Cam và Lam từng là một con slime lớn. Sáng nay tỉnh dậy thì đã thành hai. Cửa về nằm dưới sàn này.',
    hintsVi: ['Một mình đá không dập vỡ được sàn. Một mình nấm thì nhẹ quá.', 'Mỗi đứa nuốt một vật, rồi đứng trên sàn nứt mà nuốt nhau.', 'Dập xong mà không lên được bậc? Đá đang làm hai đứa nặng.']
  },
  'ice-gap': {
    storyVi: 'Cam bảo đi vòng. Lam bảo nhảy. Lần đầu tiên hai đứa muốn hai điều khác nhau.',
    hintsVi: ['Băng xanh trơn, ốc không bám được. Tường tím thì bám được.', 'Muốn có ốc phải lên chỗ cao bên trái. Con nuốt nấm mang được bạn trong bụng.', 'Nấm và ốc trong hai bụng khác nhau thì bắn ngang qua khe được.']
  },
  'stuck-crate': {
    storyVi: 'Khối đá này nằm đây từ hồi hai đứa còn là một. Hồi đó đẩy nhẹ là đi.',
    hintsVi: ['Tường băng cao hơn cú nhảy của nấm đúng một ô.', 'Đá và ốc trong hai bụng khác nhau thì lôi được khối đá đứng sát.', 'Khối đá sát tường băng rồi thì đổi đồ trong bụng: cần nấm và ốc.']
  }
};
const REPEAT_MS = 150, FIRST_REPEAT_MS = 230;
const byId = id => document.getElementById(id), canvas = byId('game'), ctx = canvas.getContext('2d');

let index = 0, level, state, view, history = [], hintCount = 0, isPlaying = false, isMuted = false, demo = null, last = 0;
const held = new Map(), waiting = {a: null, b: null};

start();

function start() {
  byId('levels').innerHTML = LEVELS.map((l, i) => `<button type="button" data-level="${i}">${i + 1}. ${l.nameVi}</button>`).join('');
  byId('levels').onclick = e => { const b = e.target.closest('[data-level]'); if (b) openLevel(Number(b.dataset.level)); };
  byId('undo').onclick = undo;
  byId('restart').onclick = () => openLevel(index, true);
  byId('hint').onclick = showHint;
  byId('show').onclick = showSolution;
  byId('mute').onclick = e => { isMuted = !isMuted; e.target.textContent = isMuted ? 'Bật tiếng' : 'Tắt tiếng'; };
  document.addEventListener('click', e => e.target.closest('button')?.blur());
  addEventListener('keydown', onKeyDown);
  addEventListener('keyup', e => held.delete(e.code));
  addEventListener('blur', () => held.clear());
  openLevel(0);
  requestAnimationFrame(frame);
}

function openLevel(i, skipIntro = false) {
  index = i;
  ({level, state} = parseLevel(LEVELS[i]));
  history = []; hintCount = 0; demo = null; held.clear(); waiting.a = waiting.b = null;
  view = createView();
  canvas.width = level.width * TILE; canvas.height = level.height * TILE;
  document.querySelectorAll('[data-level]').forEach((b, n) => b.setAttribute('aria-current', n === i));
  say('');
  drawCards();
  if (skipIntro) return closePanel();
  const intro = i ? '' : '<p>Trò cho <b>hai người chung một bàn phím</b>. Đưa cả hai con slime tới cửa vàng.</p><ol><li>Nuốt vật thì có tính của vật đó. Bụng chỉ chứa <b>một vật</b>.</li><li>Đứng sát thì <b>nuốt được cả bạn</b>. Con ngoài lo đi, con trong bắn chiêu.</li><li>Phím của từng người luôn hiện ở hai ô bên dưới.</li></ol>';
  openPanel(`<h2>${i + 1}. ${LEVELS[i].nameVi}</h2><p>${TEXTS[LEVELS[i].id].storyVi}</p>${intro}<button class="main" id="go" type="button">Chơi</button>`, closePanel);
}

function onKeyDown(e) {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (!isPlaying) return;
  if (e.code === 'KeyZ') { e.preventDefault(); return undo(); }
  if (e.code === 'KeyR') return openLevel(index, true);
  const key = KEYS[e.code];
  if (!key) return;
  e.preventDefault();
  if (e.repeat || demo) return;
  if (['left', 'right', 'up', 'down'].includes(key[1])) held.set(e.code, performance.now() + FIRST_REPEAT_MS);
  request(...key);
}

// A command pressed during an animation waits for it, one per player.
function request(player, command) {
  if (view.a.path.length || view.b.path.length) waiting[player] = command;
  else run(player, command);
}

function run(player, command) {
  const result = play(level, state, player, command);
  if (!result) return refuse(player, command);
  history.push(state);
  const before = state;
  state = result.state;
  animate(before, player, command, result.events);
  drawCards();
  say(getNews(result.events));
}

function refuse(player, command) {
  const body = view[state.inside === player ? getPartner(player) : player];
  body.squash = .14;
  if (command === 'left' || command === 'right') return;
  sound('no');
  const isInner = state.inside === player;
  if (command === 'friend') say('Phải đứng sát và quay mặt về phía bạn thì mới nuốt được.');
  else if (command === 'item') say(isInner ? 'Đang ở trong bụng bạn thì không nuốt hay nhả vật được.' : 'Trước mặt không có gì để nuốt, hoặc không có chỗ để nhả.');
  else if (command === 'up' && !isInner && (state[player].item === 'stone' || (state.inside && state[state.inside].item === 'stone'))) say('Đang mang đá, nặng quá không nhảy được.');
}

function animate(before, player, command, events) {
  const has = kind => events.find(e => e.kind === kind), mover = before.inside === player ? getPartner(player) : player;
  for (const p of PLAYERS) {
    const from = before[p], to = state[p], body = view[p], path = [];
    if (state.inside === p) { Object.assign(body, {x: to.x, y: to.y, path: []}); continue; }
    if (p === mover && has('slam')) { let up = 0; while (up < 3 && !isSolid(level, before, from.x, from.y - up - 1)) up++; path.push({x: from.x, y: from.y - up}); }
    else if (p === mover && has('shoot') && command === 'up') path.push({x: from.x, y: from.y - has('shoot').steps});
    else if (to.y < from.y) path.push({x: from.x, y: to.y});
    else path.push({x: to.x, y: from.y});
    path.push({x: to.x, y: to.y});
    body.path = path.filter((step, i) => { const prev = i ? path[i - 1] : body; return step.x !== prev.x || step.y !== prev.y; });
    body.speed = p === mover && (has('shoot') || has('slam')) ? 24 : 11;
  }
  if (has('merge')) view[has('merge').outer].gulp = 1;
  if (has('swallow')) view[player].gulp = .6;
  if (has('break')) view.pending = has('break');
  sound(['merge', 'split', 'swallow', 'spit', 'shoot', 'drag'].find(has) || (has('slam') || state[mover].y < before[mover].y ? 'jump' : 'step'));
}

function frame(ms) {
  const now = ms / 1000, dt = Math.min(.05, now - last);
  last = now;
  for (const p of PLAYERS) moveBody(view[p], dt);
  const isMoving = view.a.path.length || view.b.path.length;
  state.crates.forEach((c, i) => approach(view.crates[i], c, dt * 11));
  view.items = state.items.map(item => { const old = view.items.find(v => v.kind === item.kind) || {...item}; approach(old, item, dt * 14); return old; });
  if (!isMoving && view.pending) smash(view.pending);
  view.shake = Math.max(0, view.shake - dt * 28);
  view.chips = view.chips.filter(c => (c.life -= dt * 1.6) > 0);
  for (const c of view.chips) { c.vy += dt * 22; c.x += c.vx * dt; c.y += c.vy * dt; }
  if (!isMoving) step(ms);
  drawFrame(ctx, level, state, view, now);
  requestAnimationFrame(frame);
}

// Runs what is due once nothing is moving: win, solution playback, waiting keys, held keys.
function step(ms) {
  if (!isPlaying) return;
  if (isWon(level, state)) return win();
  if (demo) {
    if (ms < demo.at) return;
    const move = demo.path.shift();
    demo.at = ms + 260;
    if (move) run(move[0], move[1]);
    return;
  }
  for (const p of PLAYERS) if (waiting[p]) { const command = waiting[p]; waiting[p] = null; return run(p, command); }
  for (const [code, at] of held) {
    if (ms < at) continue;
    held.set(code, ms + REPEAT_MS);
    if (play(level, state, ...KEYS[code])) return run(...KEYS[code]);
  }
}

function win() {
  sound('win');
  const steps = history.length, isDemo = Boolean(demo), hasNext = index < LEVELS.length - 1;
  demo = null;
  if (isDemo) return openPanel('<h2>Máy giải xong</h2><p>Đây là một cách ngắn nhất máy tìm được. Có thể còn cách khác.</p><button class="main" id="go" type="button">Tự chơi màn này</button>', () => openLevel(index, true));
  if (hasNext) return openPanel(`<h2>Qua màn!</h2><p>Hai đứa đi ${steps} bước.</p><button class="main" id="go" type="button">Màn tiếp theo</button>`, () => openLevel(index + 1));
  openPanel(`<h2>Hết bản thử</h2><p>Hai đứa đi ${steps} bước ở màn cuối. Ba câu cần hai người trả lời thật:</p><ol><li>Có lúc nào hai người cùng “à, ra rồi” không?</li><li>Có ai chỉ ngồi nghe người kia sai không?</li><li>Lúc ở trong bụng bạn thì vui hay chán?</li></ol><button class="main" id="go" type="button">Chơi lại từ đầu</button>`, () => openLevel(0));
}

function undo() {
  if (demo || !history.length) return;
  state = history.pop();
  waiting.a = waiting.b = null;
  view = createView();
  drawCards();
  say('');
}

function showHint() {
  const {hintsVi} = TEXTS[LEVELS[index].id];
  say(`Gợi ý ${Math.min(hintCount + 1, hintsVi.length)}/${hintsVi.length}: ${hintsVi[Math.min(hintCount, hintsVi.length - 1)]}`);
  hintCount++;
}

async function showSolution() {
  const i = index, solutions = await (await fetch('solutions.json')).json();
  if (i !== index) return;
  openLevel(i, true);
  demo = {path: solutions[i].path.map(m => [...m]), at: performance.now() + 500};
  say('Máy đang giải. Bấm “Làm lại màn” để tự chơi.');
}

function drawCards() {
  for (const p of PLAYERS) {
    const isInner = state.inside === p, combo = getCombo(state), belly = state[p].item ? `trong bụng có ${ITEM_NAMES[state[p].item]}` : 'bụng rỗng';
    const role = isInner ? `đang ở trong bụng ${NAMES[getPartner(p)]}` : state.inside ? `đang bọc ${NAMES[state.inside]}` : '';
    byId(`card-${p}`).innerHTML = `<h2>${NAMES[p]} <span>${[role, belly].filter(Boolean).join(', ')}${isInner && combo ? `. Chiêu: <b>${COMBO_NAMES[combo]}</b>` : ''}</span></h2><ul>${getHints(state, p).map(([key, text]) => `<li><kbd>${KEY_NAMES[p][key]}</kbd><span>${text}</span></li>`).join('')}</ul>`;
  }
}

function getNews(events) {
  const has = kind => events.some(e => e.kind === kind), combo = getCombo(state);
  if (demo) return byId('say').textContent;
  if (has('merge') && combo) return `${NAMES[getPartner(state.inside)]} đi, ${NAMES[state.inside]} bắn chiêu ${COMBO_NAMES[combo]}.`;
  if (has('merge')) return `${NAMES[getPartner(state.inside)]} bọc ${NAMES[state.inside]} mang đi được, nhưng chưa có chiêu.`;
  return hintCount ? byId('say').textContent : '';
}

function createView() {
  const body = p => ({x: state[p].x, y: state[p].y, path: [], speed: 11, squash: 0, gulp: 0});
  return {a: body('a'), b: body('b'), items: structuredClone(state.items), crates: structuredClone(state.crates), chips: [], shake: 0, pending: null};
}

function moveBody(body, dt) {
  let left = body.speed * dt;
  while (body.path.length && left > 0) {
    left = approach(body, body.path[0], left);
    if (left > 0 && body.path.length) { const isLanding = body.path.length === 1; body.path.shift(); if (isLanding) body.squash = .16; }
  }
  body.squash = Math.max(0, body.squash - dt * 1.1);
  body.gulp = Math.max(0, body.gulp - dt * 4);
}

// Moves a point toward a target and returns the unused distance.
function approach(point, target, distance) {
  const dx = target.x - point.x, dy = target.y - point.y, length = Math.hypot(dx, dy);
  if (length <= distance) { point.x = target.x; point.y = target.y; return distance - length; }
  point.x += dx / length * distance; point.y += dy / length * distance;
  return 0;
}

function smash({x, y}) {
  view.pending = null;
  view.shake = 8;
  for (let i = 0; i < 12; i++) view.chips.push({x: x + Math.random(), y: y + Math.random() * .4, vx: (Math.random() - .5) * 7, vy: -Math.random() * 6, life: 1});
  sound('break');
}

function openPanel(html, onGo) {
  isPlaying = false;
  held.clear();
  byId('content').innerHTML = html;
  byId('panel').hidden = false;
  byId('go').onclick = onGo;
  byId('go').focus({preventScroll: true});
}

function closePanel() { byId('panel').hidden = true; isPlaying = true; }

function say(text) { byId('say').textContent = text; }

function sound(id) { if (!isMuted) playSound(id); }
