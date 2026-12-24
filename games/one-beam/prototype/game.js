import {RULES, SIZES, NIGHTS, TRIALS, TRIAL_GEAR, createGear, createNight, step, getResult, willArrive} from './rules.js';
import {CREATURES, getSerpentLinks} from './creatures.js';
import {CREW} from './crew.js';
import {play} from '../assets/sounds.js';

const canvas = document.getElementById('sea'), ctx = canvas.getContext('2d');
const panel = document.getElementById('panel'), content = document.getElementById('content');
const LOOK = {
  fish: {color: '#d9a441', file: 'fish-boat', unitVi: 'giỏ cá'},
  oil: {color: '#c4553b', file: 'oil-boat', unitVi: 'thùng dầu'},
  mechanic: {color: '#5aa9a0', file: 'mechanic-boat', nameVi: 'Tàu thợ máy', gainVi: 'đèn quay nhanh hơn'}
};
const SIZE_LOOK = {
  small: {ending: '-small', nameVi: 'Tàu nhỏ', size: 30, tellVi: 'chạy nhanh, rẽ gấp'},
  medium: {ending: '', nameVi: 'Tàu vừa', size: 38, tellVi: 'chạy vừa'},
  large: {ending: '-large', nameVi: 'Tàu to', size: 62, tellVi: 'chạy chậm, rẽ chậm, khó né đá'}
};
const BEASTS = {
  shark: {file: 'shark', nameVi: 'Cá mập', tellVi: 'Săn thuyền đang ở trong tối, kể cả thuyền đã có vạch vàng. Soi trúng nó thì nó lặn đi vài giây.'},
  octopus: {file: 'octopus', nameVi: 'Bạch tuộc', tellVi: 'Nấp cạnh đá, đổi chỗ liên tục, tóm thuyền đi ngang. Giữ đèn vào nó chừng hai giây thì nó thả, để hết vòng đỏ là mất thuyền.'},
  serpent: {file: 'serpent-head', nameVi: 'Thủy quái', tellVi: 'Bơi ngang vịnh như một bức tường biết đi, đèn không đuổi được. Soi thuyền để thuyền lái vòng qua nó.'}
};
const images = Object.fromEntries([...Object.values(LOOK).map(l => l.file), ...['fish-boat', 'oil-boat'].flatMap(f => [f + '-small', f + '-large']), ...Object.values(BEASTS).map(b => b.file), 'serpent-body', 'rock', 'lighthouse'].map(f => [f, loadImage(f)]));
const LOST = {wreck: 'đâm đá', aground: 'dạt vào bờ', astray: 'đi lạc', bitten: 'bị cá mập cắn', dragged: 'bị bạch tuộc kéo', rammed: 'bị thủy quái húc'};
const CALLS = {grabbed: 'bị tóm!', freed: 'thoát rồi', scared: 'Cá mập lặn', warned: 'Thủy quái tới'};
const input = {angle: -Math.PI / 2};
let state = null, seed = 0, gear = createGear(), marks = [], last = 0, useArt = true, muted = false, trial = null, keys = {}, names = {};

function main() {
  bindInput();
  showStart();
  requestAnimationFrame(frame);
}

function startNight(index, trialId = null) {
  trial = trialId;
  if (index === 0) { gear = createGear(); names = {}; }
  seed = Math.floor(Math.random() * 1e9);
  state = trial ? createNight(1, seed, TRIAL_GEAR, TRIALS[trial]) : createNight(index, seed, gear);
  nameShips();
  marks = [];
  panel.hidden = true;
}

function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0);
  last = now;
  if (state && panel.hidden) {
    if (keys.ArrowLeft) input.angle = Math.max(-Math.PI, input.angle - 2 * dt);
    if (keys.ArrowRight) input.angle = Math.min(0, input.angle + 2 * dt);
    step(state, input, dt);
    for (const e of state.events) { marks.push({...e, age: 0}); sound(['aground', 'bitten', 'dragged', 'rammed'].includes(e.type) ? 'wreck' : e.type); }
    if (state.over) showResult();
  }
  for (const m of marks) m.age += dt;
  marks = marks.filter(m => m.age < 2.2);
  draw(now / 1000);
  requestAnimationFrame(frame);
}

function draw(t) {
  ctx.fillStyle = '#0e1826'; ctx.fillRect(0, 0, 960, 640);
  drawWaves(t);
  const s = state || {night: NIGHTS[0], beam: {angle: -Math.PI / 2 + Math.sin(t / 2) * .5, halfAngle: .06, range: 700}, ships: [], creatures: [], time: 0};
  drawBeam(s.beam);
  for (const rock of s.night.rocks) drawRock(rock);
  drawShore();
  for (const beast of s.creatures) if (s.time >= beast.at) DRAW[beast.kind](beast, s, t);
  for (const ship of s.ships) if (!ship.done && s.time >= ship.enterAt) drawShip(ship);
  for (const m of marks) drawMark(m);
  drawArrivals();
  if (state) drawStatus(s);
}

function drawWaves(t) {
  ctx.strokeStyle = 'rgba(120,150,180,.13)'; ctx.lineWidth = 2;
  const drift = state ? state.night.current : 0;
  for (let i = 0; i < 70; i++) {
    const x = ((i * 137 + t * (drift * 3 + 2)) % 1000 + 1000) % 1000 - 20, y = (i * 83) % 590;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 9, y - 5, x + 18, y); ctx.stroke();
  }
}

function drawBeam(b) {
  const {x, y} = RULES.lamp, light = ctx.createRadialGradient(x, y, 10, x, y, b.range);
  light.addColorStop(0, 'rgba(255,217,120,.62)'); light.addColorStop(1, 'rgba(255,217,120,.16)');
  ctx.fillStyle = light; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, b.range, b.angle - b.halfAngle, b.angle + b.halfAngle); ctx.fill();
}

function drawRock([x, y, r]) {
  if (useArt) return ctx.drawImage(images['rock'], x - r * 1.15, y - r * 1.15, r * 2.3, r * 2.3);
  ctx.fillStyle = '#4b5a71'; ctx.strokeStyle = '#c9d6df'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
}

function drawShore() {
  const {x, y, radius} = RULES.harbour;
  ctx.fillStyle = '#223044'; ctx.fillRect(0, RULES.shoreY, 960, 40);
  ctx.strokeStyle = '#c9d6df'; ctx.lineWidth = 3; ctx.beginPath();
  for (let sx = 0; sx <= 960; sx += 24) ctx.lineTo(sx, RULES.shoreY + (sx % 48 ? -5 : 3));
  ctx.stroke();
  ctx.fillStyle = '#12304a'; ctx.beginPath(); ctx.arc(x, y, radius, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = '#efe6d2'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, radius, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#efe6d2'; ctx.font = '600 14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('BẾN', x, y - 6);
  if (useArt) ctx.drawImage(images['lighthouse'], x - 15, 592, 32, 48);
  else { ctx.fillStyle = '#ffd978'; ctx.beginPath(); ctx.arc(x, RULES.lamp.y, 8, 0, 7); ctx.fill(); }
}

function drawShip(ship) {
  const look = getLook(ship), half = look.size / 2;
  const safe = willArrive(ship, state.night, state.creatures);
  ctx.strokeStyle = safe ? '#ffd978' : 'rgba(190,205,220,.55)'; ctx.lineWidth = safe ? 2.5 : 1.5; ctx.setLineDash(safe ? [] : [4, 6]);
  ctx.beginPath(); ctx.moveTo(ship.x, ship.y);
  ctx.lineTo(ship.x + (Math.cos(ship.heading) * ship.speed + state.night.current) * 1.6, ship.y + Math.sin(ship.heading) * ship.speed * 1.6); ctx.stroke(); ctx.setLineDash([]);
  ctx.save(); ctx.translate(ship.x, ship.y); ctx.rotate(ship.heading + Math.PI / 2); ctx.globalAlpha = ship.lit ? 1 : .78;
  if (useArt) ctx.drawImage(images[look.file], -half, -half, look.size, look.size);
  else { ctx.scale(look.size / 38, look.size / 38); drawShape(ship.cargo, look.color); }
  ctx.restore();
  if (ship.lit) { ctx.strokeStyle = '#ffd978'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ship.x, ship.y, half + 3, 0, 7); ctx.stroke(); }
}

const DRAW = {shark: drawShark, octopus: drawOctopus, serpent: drawSerpent};

function drawShark(shark, s) {
  if (shark.mood === 'away') return;
  const target = s.ships.find(b => b.id === shark.targetId);
  if (target) {
    ctx.strokeStyle = 'rgba(240,145,124,.7)'; ctx.lineWidth = 2; ctx.setLineDash([3, 7]);
    ctx.beginPath(); ctx.moveTo(shark.x, shark.y); ctx.lineTo(target.x, target.y); ctx.stroke(); ctx.setLineDash([]);
  }
  drawBeast('shark', shark.x, shark.y, 50, shark.heading + Math.PI / 2, '#8fa3b5');
}

function drawOctopus(octopus, s, t) {
  const {reach, holdFor} = CREATURES.octopus;
  ctx.globalAlpha = octopus.mood === 'move' ? .55 : 1;
  if (octopus.mood === 'wait') { ctx.strokeStyle = 'rgba(196,106,168,.45)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.arc(octopus.x, octopus.y, reach, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
  drawBeast('octopus', octopus.x, octopus.y, 78, Math.sin(t * 1.4) * .12, '#c46aa8');
  ctx.globalAlpha = 1;
  const boat = s.ships.find(b => b.id === octopus.holdingId);
  if (!boat) return;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#a4508b'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(octopus.x, octopus.y); ctx.quadraticCurveTo(octopus.x, boat.y, boat.x, boat.y); ctx.stroke();
  ctx.strokeStyle = '#ff6b52'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(boat.x, boat.y, boat.size === 'large' ? 38 : 27, -Math.PI / 2, -Math.PI / 2 + (1 - octopus.clock / holdFor) * Math.PI * 2); ctx.stroke();
  ctx.lineCap = 'butt';
}

function drawSerpent(serpent, s, t) {
  if (serpent.mood === 'warn') {
    ctx.fillStyle = `rgba(240,145,124,${.35 + Math.sin(t * 9) * .25})`; ctx.beginPath(); ctx.arc(serpent.side > 0 ? 0 : 960, serpent.lane, 46, 0, 7); ctx.fill();
  }
  if (serpent.mood !== 'cross') return;
  const links = getSerpentLinks(serpent);
  for (let i = links.length - 1; i >= 0; i--) {
    const ahead = links[i - 1] || {x: links[i].x * 2 - links[i + 1].x, y: links[i].y * 2 - links[i + 1].y};
    drawBeast(i ? 'serpent-body' : 'serpent-head', links[i].x, links[i].y, i ? 46 - i * 3 : 56, Math.atan2(ahead.y - links[i].y, ahead.x - links[i].x) + Math.PI / 2, '#4fa37a');
  }
}

function drawBeast(file, x, y, size, turn, color) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(turn);
  if (useArt) ctx.drawImage(images[file], -size / 2, -size / 2, size, size);
  else { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(0, 0, size * .33, 0, 7); ctx.fill(); }
  ctx.restore();
}

function getLook(ship) {
  if (ship.cargo === 'mechanic') return {...LOOK.mechanic, size: 38};
  const {ending, size} = SIZE_LOOK[ship.size];
  return {...LOOK[ship.cargo], file: LOOK[ship.cargo].file + ending, size};
}

function tellBoat(ship) {
  if (ship.cargo === 'mechanic') return 'tàu thợ máy';
  return `${SIZE_LOOK[ship.size].nameVi.toLowerCase()}, ${SIZES[ship.size].load} ${LOOK[ship.cargo].unitVi}`;
}

function drawShape(cargo, color) {
  ctx.fillStyle = color; ctx.beginPath();
  if (cargo === 'fish') { ctx.moveTo(0, -15); ctx.lineTo(9, 12); ctx.lineTo(-9, 12); }
  if (cargo === 'oil') ctx.rect(-10, -12, 20, 24);
  if (cargo === 'mechanic') for (let i = 0; i < 6; i++) ctx.lineTo(Math.sin(i * Math.PI / 3) * 14, -Math.cos(i * Math.PI / 3) * 14);
  ctx.fill();
}

function drawMark(m) {
  const text = LOST[m.type] || CALLS[m.type], isGood = ['home', 'freed', 'scared'].includes(m.type);
  ctx.globalAlpha = Math.max(0, 1 - m.age / 2.2);
  ctx.strokeStyle = ctx.fillStyle = isGood ? '#ffd978' : '#f0917c'; ctx.lineWidth = 3;
  const x = Math.min(890, Math.max(70, m.x)), y = Math.min(560, Math.max(90, m.y));
  ctx.beginPath(); ctx.arc(x, y, 12 + m.age * 22, 0, 7); ctx.stroke();
  if (m.type === 'home') { ctx.globalAlpha = 1; return; }
  ctx.font = '600 15px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(m.id == null ? text : `${names[m.id]} ${text}`, x, y - 20 - m.age * 12);
  ctx.globalAlpha = 1;
}

// Names of boats that just got home, stacked beside the harbour so they never overlap.
function drawArrivals() {
  ctx.fillStyle = '#ffd978'; ctx.font = '600 15px sans-serif'; ctx.textAlign = 'left';
  marks.filter(m => m.type === 'home').slice(-3).forEach((m, i) => {
    ctx.globalAlpha = Math.max(0, 1 - m.age / 2.2);
    ctx.fillText(`${names[m.id]} về bến`, 530, 592 - i * 20);
  });
  ctx.globalAlpha = 1;
}

function drawStatus(s) {
  const r = getResult(s), left = s.ships.filter(b => !b.done).length;
    ctx.fillStyle = r.passed ? '#ffd978' : '#efe6d2'; ctx.font = '600 16px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(`${trial ? 'Thử riêng' : `Đêm ${s.index + 1}/4`}   Cá: ${r.fish}/${r.needFish} giỏ   Dầu: ${r.oil}/${r.needOil} thùng   Còn ${left} tàu`, 16, 628);
}

function showStart() {
  show(`<h1>Một luồng đèn</h1><p>Bão. Thuyền trong tối cứ đi thẳng. Thuyền nào được đèn soi thì rẽ dần về bến và tránh đá, soi trễ quá thì không kịp. Bạn chỉ có một luồng đèn, và mỗi đêm phải đủ <b>cả cá lẫn dầu</b>. Dầu về càng nhiều, đèn đêm sau càng rộng.</p>
  <div class="key">${Object.entries(SIZE_LOOK).map(([k, look]) => `<span class="pair">${['fish-boat', 'oil-boat'].map(f => `<img src="../assets/${f}${look.ending}.svg" alt="" style="width:${20 + look.size * .4}px;height:${20 + look.size * .4}px">`).join('')}</span><span><b>${look.nameVi}, ${SIZES[k].load} giỏ cá hoặc ${SIZES[k].load} thùng dầu:</b> ${look.tellVi}</span>`).join('')}<span class="pair"><img src="../assets/mechanic-boat.svg" alt=""></span><span><b>Tàu thợ máy:</b> rẽ rất chậm. Cứu được thì từ đêm sau ${LOOK.mechanic.gainVi}</span></div>
  <p>Rê chuột để xoay đèn, hoặc dùng phím trái phải. <b>Giữ đèn tới khi vạch trước mũi thuyền thành vạch vàng liền</b>, lúc đó thuyền tự về được, bạn quay sang chiếc khác. Đâm đá hoặc dạt vào bờ là mất thuyền.</p>`, 'Bắt đầu đêm 1', () => startNight(0), trialButtons('Hoặc thử riêng từng thứ, một đêm, cùng số thuyền:'));
}

function trialButtons(title) {
  return `<p class="small">${title}</p><div class="trials">${[['rocks', 'Chỉ có đá'], ...Object.entries(BEASTS).map(([id, b]) => [id, b.nameVi])].map(([id, name]) => `<button type="button" data-trial="${id}">${name}</button>`).join('')}</div>`;
}

// What is new tonight, told before the night starts.
function meet(night) {
  const kinds = [...new Set((night.creatures || []).map(c => c.kind))];
  return kinds.length ? `<div class="key">${kinds.map(k => `<img src="../assets/${BEASTS[k].file}.svg" alt=""><span><b>${BEASTS[k].nameVi}:</b> ${BEASTS[k].tellVi}</span>`).join('')}</div>` : '';
}

function openTrial(id) {
  if (id === 'rocks') return startNight(0, id);
  show(`<h2>Thử riêng: ${BEASTS[id].nameVi}</h2>${meet(TRIALS[id])}<p>Cần ${TRIALS[id].needFish} giỏ cá và ${TRIALS[id].needOil} thùng dầu về bến.</p>`, 'Bắt đầu', () => startNight(0, id));
}

function showResult() {
  const r = getResult(state), index = state.index, tellHome = `${r.fish} giỏ cá về, cần ${r.needFish}. ${r.oil} thùng dầu về, cần ${r.needOil}.`;
  const verdict = r.passed ? 'đủ cá và dầu' : `thiếu ${[r.fish < r.needFish && 'cá', r.oil < r.needOil && 'dầu'].filter(Boolean).join(' và ')}`;
  sound('nightEnd');
  const row = (s, gone) => `<li class="${gone ? 'gone' : ''}">${names[s.id]} (${tellBoat(s)}): ${gone ? LOST[s.fate] : 'về bến'}</li>`;
  const log = `<ul class="log">${r.home.map(s => row(s)).join('')}${r.lost.map(s => row(s, true)).join('')}</ul>`;
  if (trial) return show(`<h2>${trial === 'rocks' ? 'Chỉ có đá' : BEASTS[trial].nameVi}: ${verdict}</h2><p>${tellHome}</p>${log}`, 'Thử lại', () => startNight(0, trial), `${trialButtons('Thử thứ khác:')}<div class="trials"><button type="button" data-trial="menu">Về màn đầu</button></div>`);
  if (!r.passed) return show(`<h2>Đêm ${index + 1}: ${verdict}</h2><p>${tellHome} Trực lại đêm này, đèn vẫn giữ những gì đã có từ các đêm trước.</p>${log}`, `Trực lại đêm ${index + 1}`, () => startNight(index));
  gear = r.gear;
  if (index === NIGHTS.length - 1) return show(`<h2>Bão tan</h2><p>Bạn đã giữ đèn đủ bốn đêm. Đêm cuối: ${tellHome}</p>${log}`, 'Chơi lại từ đầu', () => startNight(0));
  const gains = [r.oil && 'luồng đèn rộng hơn', r.home.some(s => s.cargo === 'mechanic') && LOOK.mechanic.gainVi].filter(Boolean), gain = `Đêm sau: ${gains.join('; ')}.`;
  show(`<h2>Sổ trực đêm ${index + 1}: qua đêm</h2><p>${tellHome} ${gain}</p>${log}${meet(NIGHTS[index + 1]) && `<h3>Đêm ${index + 2} có thêm</h3>${meet(NIGHTS[index + 1])}`}`, `Sang đêm ${index + 2}`, () => startNight(index + 1));
}

function show(html, label, next, extra = '') {
  content.innerHTML = `${html}<button type="button" class="go">${label}</button>${extra}`;
  panel.hidden = false;
  const button = content.querySelector('.go');
  for (const b of content.querySelectorAll('[data-trial]')) b.onclick = () => b.dataset.trial === 'menu' ? showStart() : openTrial(b.dataset.trial);
  button.onclick = next; button.focus();
}

function nameShips() {
  const pools = Object.fromEntries(Object.entries(CREW).map(([cargo, crew]) => [cargo, [...crew].sort(() => Math.random() - .5)]));
  names = Object.fromEntries(state.ships.map(s => [s.id, pools[s.cargo].pop()]));
}

function bindInput() {
  canvas.addEventListener('pointermove', aim); canvas.addEventListener('pointerdown', aim);
  addEventListener('keydown', e => { if (e.key.startsWith('Arrow')) { keys[e.key] = true; e.preventDefault(); } });
  addEventListener('keyup', e => { keys[e.key] = false; });
  addEventListener('blur', () => { keys = {}; });
  document.getElementById('skin').onclick = e => { useArt = !useArt; e.target.textContent = useArt ? 'Xem hình khối' : 'Xem hình nháp'; e.target.blur(); };
  document.getElementById('mute').onclick = e => { muted = !muted; e.target.textContent = muted ? 'Bật tiếng' : 'Tắt tiếng'; e.target.blur(); };
}

function aim(e) {
  const box = canvas.getBoundingClientRect();
  const x = (e.clientX - box.left) / box.width * 960 - RULES.lamp.x, y = Math.min(-1, (e.clientY - box.top) / box.height * 640 - RULES.lamp.y);
  input.angle = Math.atan2(y, x);
}

function sound(id) { if (!muted) play(id); }
function loadImage(file) { const image = new Image(); image.src = `../assets/${file}.svg`; return image; }

// Read-only view for automated checks.
window.__game = {get state() { return state; }, input};

main();
