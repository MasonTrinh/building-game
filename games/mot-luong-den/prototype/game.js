import {RULES, NIGHTS, createGear, createNight, step, getResult, willArrive} from './rules.js';
import {CREW} from './crew.js';
import {play} from '../assets/sounds.js';

const canvas = document.getElementById('sea'), ctx = canvas.getContext('2d');
const panel = document.getElementById('panel'), content = document.getElementById('content');
const LOOK = {
  fish: {color: '#d9a441', file: 'thuyen-ca', nameVi: 'Thuyền cá'},
  oil: {color: '#c4553b', file: 'thuyen-dau', nameVi: 'Thuyền dầu', gainVi: 'luồng đèn rộng hơn'},
  mechanic: {color: '#5aa9a0', file: 'thuyen-tho-may', nameVi: 'Thuyền thợ máy', gainVi: 'đèn quay nhanh hơn'}
};
const images = Object.fromEntries([...Object.values(LOOK).map(l => l.file), 'da-ngam', 'hai-dang'].map(f => [f, loadImage(f)]));
const LOST = {wreck: 'đâm đá', aground: 'dạt vào bờ', astray: 'đi lạc'};
const input = {angle: -Math.PI / 2};
let state = null, seed = 0, gear = createGear(), marks = [], last = 0, useArt = true, muted = false, keys = {}, names = {};

function main() {
  bindInput();
  showStart();
  requestAnimationFrame(frame);
}

function startNight(index) {
  if (index === 0) { gear = createGear(); names = {}; }
  seed = Math.floor(Math.random() * 1e9);
  state = createNight(index, seed, gear);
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
    for (const e of state.events) { marks.push({...e, age: 0}); sound(e.type === 'aground' ? 'wreck' : e.type); }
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
  const s = state || {night: NIGHTS[0], beam: {angle: -Math.PI / 2 + Math.sin(t / 2) * .5, halfAngle: .06, range: 700}, ships: [], time: 0};
  drawBeam(s.beam);
  for (const rock of s.night.rocks) drawRock(rock);
  drawShore();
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
  if (useArt) return ctx.drawImage(images['da-ngam'], x - r * 1.15, y - r * 1.15, r * 2.3, r * 2.3);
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
  if (useArt) ctx.drawImage(images['hai-dang'], x - 15, 592, 32, 48);
  else { ctx.fillStyle = '#ffd978'; ctx.beginPath(); ctx.arc(x, RULES.lamp.y, 8, 0, 7); ctx.fill(); }
}

function drawShip(ship) {
  const look = LOOK[ship.cargo];
  const safe = willArrive(ship, state.night);
  ctx.strokeStyle = safe ? '#ffd978' : 'rgba(190,205,220,.55)'; ctx.lineWidth = safe ? 2.5 : 1.5; ctx.setLineDash(safe ? [] : [4, 6]);
  ctx.beginPath(); ctx.moveTo(ship.x, ship.y);
  ctx.lineTo(ship.x + (Math.cos(ship.heading) * ship.speed + state.night.current) * 1.6, ship.y + Math.sin(ship.heading) * ship.speed * 1.6); ctx.stroke(); ctx.setLineDash([]);
  ctx.save(); ctx.translate(ship.x, ship.y); ctx.rotate(ship.heading + Math.PI / 2); ctx.globalAlpha = ship.lit ? 1 : .78;
  if (useArt) ctx.drawImage(images[look.file], -19, -19, 38, 38);
  else drawShape(ship.cargo, look.color);
  ctx.restore();
  if (ship.lit) { ctx.strokeStyle = '#ffd978'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ship.x, ship.y, 21, 0, 7); ctx.stroke(); }
}

function drawShape(cargo, color) {
  ctx.fillStyle = color; ctx.beginPath();
  if (cargo === 'fish') { ctx.moveTo(0, -15); ctx.lineTo(9, 12); ctx.lineTo(-9, 12); }
  if (cargo === 'oil') ctx.rect(-10, -12, 20, 24);
  if (cargo === 'mechanic') for (let i = 0; i < 6; i++) ctx.lineTo(Math.sin(i * Math.PI / 3) * 14, -Math.cos(i * Math.PI / 3) * 14);
  ctx.fill();
}

function drawMark(m) {
  const text = LOST[m.type];
  ctx.globalAlpha = Math.max(0, 1 - m.age / 2.2);
  ctx.strokeStyle = ctx.fillStyle = m.type === 'home' ? '#ffd978' : '#f0917c'; ctx.lineWidth = 3;
  const x = Math.min(890, Math.max(70, m.x)), y = Math.min(560, Math.max(90, m.y));
  ctx.beginPath(); ctx.arc(x, y, 12 + m.age * 22, 0, 7); ctx.stroke();
  if (m.type === 'home') { ctx.globalAlpha = 1; return; }
  ctx.font = '600 15px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(`${names[m.id]} ${text}`, x, y - 20 - m.age * 12);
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
  ctx.fillText(`Đêm ${s.index + 1}/4   Thuyền cá về: ${r.fish}/${r.needFish}   Còn ${left} thuyền`, 16, 628);
}

function showStart() {
  show(`<h1>Một luồng đèn</h1><p>Bão. Thuyền trong tối cứ đi thẳng. Thuyền nào được đèn soi thì rẽ dần về bến và tránh đá, soi trễ quá thì không kịp. Bạn chỉ có một luồng đèn.</p>
  <div class="key">${Object.entries(LOOK).map(([k, l]) => `<img src="../assets/${l.file}.svg" alt=""><span><b>${l.nameVi}:</b> ${k === 'fish' ? 'mỗi đêm phải về đủ số thuyền cá' : 'chở nặng nên rẽ chậm, phải soi lâu hơn. Cứu được thì từ đêm sau ' + l.gainVi}</span>`).join('')}</div>
  <p>Rê chuột để xoay đèn, hoặc dùng phím trái phải. <b>Giữ đèn tới khi vạch trước mũi thuyền thành vạch vàng liền</b>, lúc đó thuyền tự về được, bạn quay sang chiếc khác. Đâm đá hoặc dạt vào bờ là mất thuyền.</p>`, 'Bắt đầu đêm 1', () => startNight(0));
}

function showResult() {
  const r = getResult(state), index = state.index, tools = r.home.filter(s => s.cargo !== 'fish');
  sound('nightEnd');
  const row = (s, gone) => `<li class="${gone ? 'gone' : ''}">${names[s.id]} (${LOOK[s.cargo].nameVi.toLowerCase()}): ${gone ? LOST[s.fate] : 'về bến'}</li>`;
  const log = `<ul class="log">${r.home.map(s => row(s)).join('')}${r.lost.map(s => row(s, true)).join('')}</ul>`;
  if (!r.passed) return show(`<h2>Đêm ${index + 1}: thiếu cá</h2><p>${r.fish} thuyền cá về, xóm cần ${r.needFish}. Trực lại đêm này, đèn vẫn giữ những gì đã có từ các đêm trước.</p>${log}`, `Trực lại đêm ${index + 1}`, () => startNight(index));
  gear = r.gear;
  if (index === NIGHTS.length - 1) return show(`<h2>Bão tan</h2><p>Bạn đã giữ đèn đủ bốn đêm. ${r.fish} thuyền cá về trong đêm cuối.</p>${log}`, 'Chơi lại từ đầu', () => startNight(0));
  const gain = tools.length ? `Đêm sau: ${tools.map(s => LOOK[s.cargo].gainVi).join('; ')}.` : 'Không có đồ nghề nào về, đèn đêm sau vẫn như cũ.';
  show(`<h2>Sổ trực đêm ${index + 1}: qua đêm</h2><p>${r.fish} thuyền cá về, xóm cần ${r.needFish}. ${gain}</p>${log}`, `Sang đêm ${index + 2}`, () => startNight(index + 1));
}

function show(html, label, next) {
  content.innerHTML = `${html}<button type="button">${label}</button>`;
  panel.hidden = false;
  const button = content.querySelector('button');
  button.onclick = next; button.focus();
}

function nameShips() {
  const pool = [...CREW.fish].sort(() => Math.random() - .5);
  names = Object.fromEntries(state.ships.map(s => [s.id, s.cargo === 'fish' ? pool.pop() : CREW[s.cargo][0]]));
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
