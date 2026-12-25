// The frame around the pages: theme, collapsing, mobile menu, search, new game.
import {esc, api, loadFile} from './dom.js';
import {LIST_TABS} from './genre-views.js';
import {TABS as ROLE_TABS} from './role-views.js';

const root = document.documentElement, searchBox = document.getElementById('search'), newGame = document.getElementById('new-game');
const input = searchBox.querySelector('input'), hits = searchBox.querySelector('.hits');
let pages = [], chosen = 0;

export function startShell() {
  const actions = {menu: () => root.classList.toggle('menu'), collapse: toggleCollapsed, search: openSearch, new: () => { root.classList.remove('menu'); newGame.showModal(); }};
  document.addEventListener('click', event => {
    const act = event.target.closest('[data-act]'), theme = event.target.closest('[data-theme-set]');
    if (act) actions[act.dataset.act]();
    if (theme) setTheme(theme.dataset.themeSet);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') root.classList.remove('menu');
    if (event.key !== '/' || event.target.closest('input, textarea, dialog')) return;
    event.preventDefault(); openSearch();
  });
  addEventListener('hashchange', () => root.classList.remove('menu'));
  setTheme(root.dataset.theme, false);
  bindSearch();
  bindNewGame();
}

function setTheme(name, save = true) {
  root.dataset.theme = name;
  if (save) localStorage.setItem('theme', name);
  for (const button of document.querySelectorAll('[data-theme-set]')) button.setAttribute('aria-pressed', button.dataset.themeSet === name);
}

function toggleCollapsed() { localStorage.setItem('collapsed', root.classList.toggle('collapsed') ? '1' : '0'); }

async function openSearch() {
  root.classList.remove('menu');
  input.value = ''; searchBox.showModal();
  hits.innerHTML = '<p>Đang đọc danh sách…</p>';
  try { pages = await listPages(); drawHits(); } catch (error) { hits.innerHTML = `<p>${esc(error.message)}</p>`; }
}

async function listPages() {
  const [worlds, games, profiles, {genres}, {reports}] = await Promise.all([api('worlds'), api('games'), api('genres'), loadFile('/research/step-1/genres.json'), api('reports')]);
  const page = (href, name, where, words = '') => ({href, name, where, key: simplify(`${name} ${where} ${words}`)});
  return [
    ...worlds.flatMap(w => [page(`#/world/${w.slug}`, w.title, 'Thế giới'), ...w.maps.map(m => page(`#/world/${w.slug}/${m.id}`, m.name, w.title, 'map ban do'))]), page('#/objects', 'Kho đồ vật', 'Dùng chung', 'asset'),
    ...games.flatMap(g => [page(`#/game/${g.slug}`, g.title, 'Game'), ...g.tabs.map(t => page(`#/game/${g.slug}/${t.id}`, t.nameVi, g.title))]),
    ...reports.map(r => page(`#/reports/${r.id}`, r.title, 'Báo cáo')), page('#/reports/decisions', 'Quyết định đã chốt', 'Báo cáo'), page('#/reports/working-notes', 'Ghi chép gốc', 'Báo cáo'),
    ...genres.map(g => page(`#/genre/${g.id}`, g.nameVi, profiles.some(p => p.id === g.id) ? 'Thể loại, hồ sơ đầy đủ' : 'Thể loại', `${g.nameEn} ${g.examples.map(e => e.title).join(' ')}`)),
    ...Object.entries(LIST_TABS).map(([id, [name]]) => page(`#/genres/${id}`, name, 'Bản đồ thể loại', id === 'co-op' ? 'co-op coop' : '')),
    ...Object.entries(ROLE_TABS).map(([id, [name]]) => page(`#/roles/${id}`, name, 'Các vai'))
  ];
}

function bindSearch() {
  input.oninput = () => { chosen = 0; drawHits(); };
  input.onkeydown = event => {
    const step = {ArrowDown: 1, ArrowUp: -1}[event.key], links = hits.querySelectorAll('a');
    if (event.key === 'Enter') links[chosen]?.click();
    if (!step || !links.length) return;
    event.preventDefault(); chosen = (chosen + step + links.length) % links.length; markChosen();
  };
  searchBox.onclick = event => { if (event.target === searchBox || event.target.closest('a')) searchBox.close(); };
}

function drawHits() {
  const words = simplify(input.value).split(' ').filter(Boolean);
  // Names that start with the typed text come first.
  const found = pages.filter(p => words.every(w => p.key.includes(w))).sort((a, b) => b.key.startsWith(words.join(' ')) - a.key.startsWith(words.join(' '))).slice(0, 30);
  hits.innerHTML = found.length ? found.map(p => `<a href="${p.href}"><span>${esc(p.name)}</span><small>${esc(p.where)}</small></a>`).join('') : '<p>Không có mục nào khớp.</p>';
  markChosen();
}

function markChosen() {
  hits.querySelectorAll('a').forEach((a, i) => { a.classList.toggle('on', i === chosen); if (i === chosen) a.scrollIntoView({block: 'nearest'}); });
}

function bindNewGame() {
  const form = newGame.querySelector('form'), error = form.querySelector('.error');
  document.getElementById('cancel-new').onclick = () => newGame.close();
  form.onsubmit = async event => {
    event.preventDefault(); error.textContent = '';
    try {
      const {kind, ...idea} = Object.fromEntries(new FormData(form)), {slug} = await api(kind, idea);
      form.reset(); newGame.close(); location.hash = `#/${kind === 'worlds' ? 'world' : 'game'}/${slug}`;
    } catch (problem) { error.textContent = problem.message; }
  };
}

// Search works without typing accents.
function simplify(text) { return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().trim(); }
