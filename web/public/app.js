import {esc, api, loadFile, setHead, setMain} from './dom.js';
import {startShell} from './shell.js';
import {drawHome} from './home-view.js';
import {drawGameTab} from './game-views.js';
import {drawGenreList, drawGenre, findGenreImage} from './genre-views.js';
import {drawRoles} from './role-views.js';
import {drawReports} from './report-views.js';

const nav = document.getElementById('nav');
const ICONS = {
  home: 'M2.500 7 8 2.500 13.500 7v6.500h-11zM6.500 13.500V10h3v3.500',
  map: 'M2.500 2.500h4.500V7H2.500zM9 2.500h4.500V7H9zM2.500 9H7v4.500H2.500zM9 9h4.500v4.500H9z',
  people: 'M6 7.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM1.500 13.500c0-2.500 2-4 4.500-4s4.500 1.500 4.500 4M11 3a2.200 2.200 0 0 1 0 4.200M12 9.800c1.700.5 2.600 1.800 2.600 3.700',
  report: 'M2.500 13.500h11M4.500 11V8M8 11V3.500M11.500 11V6'
};
let games = [], profiles = [], thumbs = {}, genreCount = 0, drawId = 0, navHtml = '';

async function start() {
  startShell();
  addEventListener('hashchange', open);
  await open();
}

// Addresses: #/, #/game/<name>/<tab>/<part>, #/genre/<id>/<tab>, #/genres/<tab>, #/roles/<tab>, #/reports/<tab>/<part>
async function open() {
  const id = ++drawId, isCurrent = () => id === drawId;
  const [kind = '', name, tab, part] = location.hash.slice(2).split('/').map(decodeURIComponent);
  try {
    [games, profiles] = await Promise.all([api('games'), api('genres'), loadThumbs()]);
    if (!isCurrent()) return;
    if (kind === 'genres') { drawNav('#/genres'); await drawGenreList(name, profiles, isCurrent); }
    else if (kind === 'genre') { drawNav(profiles.some(p => p.id === name) ? `#/genre/${name}` : '#/genres'); await drawGenre(name, tab, profiles, isCurrent); }
    else if (kind === 'roles') { drawNav('#/roles'); await drawRoles(name, isCurrent); }
    else if (kind === 'reports') { drawNav('#/reports'); await drawReports(name, tab, isCurrent); }
    else if (kind === 'game') await openGame(name, tab, part, isCurrent);
    else { drawNav('#/'); drawHome(games, profiles, thumbs); }
  } catch (error) {
    if (!isCurrent()) return;
    drawNav(''); setHead({title: 'Không mở được'}); setMain(`<p class="empty">${esc(error.message)}</p>`);
  }
}

async function loadThumbs() {
  const [{genres}, images] = await Promise.all([loadFile('/research/step-1/genres.json'), loadFile('/research/step-1/images.json')]);
  genreCount = genres.length;
  thumbs = Object.fromEntries(genres.map(g => [g.id, findGenreImage(g, images)]));
}

async function openGame(slug, tabId, part, isCurrent) {
  drawNav(`#/game/${slug}`);
  const game = await api(`games/${slug}`);
  if (!isCurrent()) return;
  const tab = game.tabs.find(t => t.id === tabId) || game.tabs[0], now = game.steps.findIndex(s => s.state === 'now');
  const file = tab.file || {play: 'prototype/', assets: 'assets/', reviews: 'reviews/', notes: 'notes.json'}[tab.kind] || 'game.json';
  setHead({
    title: game.title, note: `Bản ${game.version}. ${game.statusVi}.`, base: `#/game/${slug}`, current: tab.id,
    parts: game.tabs.map(t => ({id: t.id, name: t.nameVi, count: t.kind === 'notes' ? game.notes.length : 0})),
    path: `games/${slug}/${file}`, status: now >= 0 ? `Bước ${now + 1}/${game.steps.length}: ${game.steps[now].nameVi}` : ''
  });
  drawGameTab(game, tab, part, open);
}

function drawNav(current) {
  const row = (href, picture, name, count = '') => `<a class="item" href="${href}"${href === current ? ' aria-current="true"' : ''}><span class="thumb">${picture}</span><span class="name">${esc(name)}</span><span class="count">${esc(count)}</span></a>`;
  const icon = name => `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;
  const image = src => `<img src="${esc(src)}" alt="" referrerpolicy="no-referrer">`;
  const html = `${row('#/', icon('home'), 'Tất cả game', games.length)}${games.map(g => row(`#/game/${g.slug}`, g.cover ? image(`/games/${g.slug}/${g.cover}`) : `<b>${esc(g.title[0])}</b>`, g.title)).join('')}
  <h2>Theo dõi</h2>${row('#/reports', icon('report'), 'Báo cáo')}
  <h2>Kiến thức</h2>${row('#/genres', icon('map'), 'Bản đồ thể loại', genreCount)}${row('#/roles', icon('people'), 'Các vai')}
  <h2>Hồ sơ đầy đủ</h2>${profiles.map(p => row(`#/genre/${p.id}`, thumbs[p.id] ? image(thumbs[p.id]) : icon('map'), p.nameVi)).join('')}`;
  if (html === navHtml) return; // keep the scroll position and the open parts
  navHtml = html; nav.innerHTML = html;
}

start();
