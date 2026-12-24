import {esc, api, setHead, setMain} from './dom.js';
import {drawGameTab} from './game-views.js';
import {drawGenreList, drawGenre} from './genre-views.js';
import {drawRoles} from './role-views.js';
import {drawReports} from './report-views.js';

const side = document.getElementById('side'), newGameDialog = document.getElementById('new-game');
const ICONS = {
  game: 'M3 6h10a2 2 0 0 1 2 2v3a2 2 0 0 1-3.600 1.200L10.500 11h-5l-.900 1.200A2 2 0 0 1 1 11V8a2 2 0 0 1 2-2zM4.500 7.500v2M3.500 8.500h2M11.500 8.500h.01',
  map: 'M2 3h5v5H2zM9 3h5v5H9zM2 10h5v4H2zM9 10h5v4H9z',
  people: 'M6 7.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM1.500 14c0-2.500 2-4 4.500-4s4.500 1.500 4.500 4M11 3a2.200 2.200 0 0 1 0 4.200M12 10c1.700.500 2.700 1.900 2.700 4',
  file: 'M4 1.500h5.500L13 5v9.500H4zM9 1.500V5h4M6 8h5M6 11h5',
  report: 'M2 14h12M4 12V8M8 12V3M12 12V6'
};
let games = [], profiles = [], drawId = 0, sideHtml = '';

async function start() {
  bindNewGame();
  addEventListener('hashchange', open);
  await open();
}

// Addresses: #/game/<name>/<tab>/<part>, #/genre/<id>/<tab>, #/genres/<tab>, #/roles/<tab>, #/reports/<tab>/<part>
async function open() {
  const id = ++drawId, isCurrent = () => id === drawId;
  const [kind = '', name, tab, part] = location.hash.slice(2).split('/').map(decodeURIComponent);
  try {
    [games, profiles] = await Promise.all([api('games'), api('genres')]);
    if (!isCurrent()) return;
    if (kind === 'genres') { drawSide('#/genres'); await drawGenreList(name, profiles, isCurrent); }
    else if (kind === 'genre') { drawSide(profiles.some(p => p.id === name) ? `#/genre/${name}` : '#/genres'); await drawGenre(name, tab, profiles, isCurrent); }
    else if (kind === 'roles') { drawSide('#/roles'); await drawRoles(name, isCurrent); }
    else if (kind === 'reports') { drawSide('#/reports'); await drawReports(name, tab, isCurrent); }
    else await openGame(name || games[0]?.slug, tab, part, isCurrent);
  } catch (error) {
    if (!isCurrent()) return;
    drawSide(''); setHead({title: 'Không mở được'}); setMain(`<p class="empty">${esc(error.message)}</p>`);
  }
}

async function openGame(slug, tabId, part, isCurrent) {
  drawSide(`#/game/${slug}`);
  if (!slug) { setHead({title: 'Chưa có game nào', path: 'games/'}); return setMain('<p class="empty">Bấm Tạo game mới ở cột trái để có thư mục đầu tiên.</p>'); }
  const game = await api(`games/${slug}`);
  if (!isCurrent()) return;
  const tab = game.tabs.find(t => t.id === tabId) || game.tabs[0], now = game.steps.findIndex(s => s.state === 'now');
  const file = tab.file || {play: 'prototype/', assets: 'assets/', reviews: 'reviews/', notes: 'notes.json'}[tab.kind] || 'game.json';
  setHead({
    title: game.title, note: `bản ${game.version}, ${game.statusVi}`, base: `#/game/${slug}`, current: tab.id,
    parts: game.tabs.map(t => ({id: t.id, name: t.nameVi + (t.kind === 'notes' && game.notes.length ? ` (${game.notes.length})` : '')})),
    path: `games/${slug}/${file}`, status: now >= 0 ? `Bước ${now + 1}/${game.steps.length}: ${game.steps[now].nameVi}` : ''
  });
  drawGameTab(game, tab, part, open);
}

function drawSide(current) {
  const item = (href, icon, name, note) => `<a href="${href}"${href === current ? ' aria-current="true"' : ''}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="${ICONS[icon]}"/></svg><span>${esc(name)}${note ? `<small>${esc(note)}</small>` : ''}</span></a>`;
  const html = `<p class="brand">Xưởng game</p>
  <h2>Game</h2>${games.map(g => item(`#/game/${g.slug}`, 'game', g.title, g.sample ? `Mẫu, ${g.statusVi}` : g.statusVi)).join('')}<button id="add-game">Tạo game mới</button>
  <h2>Báo cáo</h2>${item('#/reports', 'report', 'Tiến độ và kết quả')}
  <h2>Kho kiến thức</h2>${item('#/genres', 'map', 'Bản đồ thể loại')}${item('#/roles', 'people', 'Các vai')}
  <h2>Hồ sơ thể loại đầy đủ</h2>${profiles.map(p => item(`#/genre/${p.id}`, 'file', p.nameVi)).join('')}`;
  if (html === sideHtml) return; // keep the scroll position and the open parts
  sideHtml = side.innerHTML = html;
  document.getElementById('add-game').onclick = () => newGameDialog.showModal();
}

function bindNewGame() {
  const form = newGameDialog.querySelector('form'), error = form.querySelector('.error');
  document.getElementById('cancel-new').onclick = () => newGameDialog.close();
  form.onsubmit = async event => {
    event.preventDefault(); error.textContent = '';
    try {
      const {slug} = await api('games', Object.fromEntries(new FormData(form)));
      form.reset(); newGameDialog.close(); location.hash = `#/game/${slug}`;
    } catch (problem) { error.textContent = problem.message; }
  };
}

start();
