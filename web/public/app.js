import {escapeHtml as esc, renderMarkdown} from './markdown.js';

const side = document.getElementById('side'), head = document.getElementById('head'), main = document.getElementById('main'), foot = document.getElementById('foot');
const newGameDialog = document.getElementById('new-game');
const STATE = {done: ['Xong', 'good'], now: ['Đang ở đây', 'good'], draft: ['Nháp', 'wait'], todo: ['Chưa làm', '']};
const VIEWS = {overview: viewOverview, genre: viewGenre, doc: viewDoc, play: viewPlay, assets: viewAssets, reviews: viewReviews, notes: viewNotes};
let games = [], profiles = [], drawId = 0;
const noteDrafts = {};

async function start() {
  bindNewGame();
  addEventListener('hashchange', open);
  await open();
}

async function open() {
  const id = ++drawId;
  const [kind, slug, tabId] = location.hash.slice(2).split('/').map(decodeURIComponent);
  try {
    [games, profiles] = await Promise.all([api('games'), api('genres')]);
    if (kind === 'game' || !kind) {
      const chosen = kind ? slug : games[0]?.slug;
      const game = chosen && await api(`games/${chosen}`);
      if (id === drawId) game ? drawGame(game, tabId) : drawEmpty();
    } else if (id === drawId) kind === 'genre' ? drawProfile(profiles.find(p => p.id === slug)) : drawStepOne();
  } catch (error) {
    if (id === drawId) drawError(error);
  }
}

function drawGame(game, tabId) {
  const tab = game.tabs.find(t => t.id === tabId) || game.tabs[0];
  drawSide(`#/game/${game.slug}`);
  head.className = '';
  head.innerHTML = `<h1>${esc(game.title)}<span class="meta">bản ${esc(game.version)}, ${esc(game.statusVi)}</span></h1><nav class="tabs" aria-label="Phần của game">${game.tabs.map(t => `<a href="#/game/${game.slug}/${t.id}"${t === tab ? ' aria-current="page"' : ''}>${esc(t.nameVi)}${t.kind === 'notes' && game.notes.length ? ` (${game.notes.length})` : ''}</a>`).join('')}</nav>`;
  head.querySelector('[aria-current]').scrollIntoView({block: 'nearest', inline: 'nearest'});
  VIEWS[tab.kind](game, tab);
  const now = game.steps.findIndex(s => s.state === 'now');
  foot.innerHTML = `<span>games/${esc(game.slug)}/${esc(tab.file || {play: 'prototype/', assets: 'assets/', reviews: 'reviews/', notes: 'notes.json'}[tab.kind] || 'game.json')}</span>${now >= 0 ? `<span>Bước ${now + 1}/${game.steps.length}: ${esc(game.steps[now].nameVi)}</span>` : ''}`;
}

function viewOverview(game) {
  setMain(`<div class="over"><div>${game.sample ? '<blockquote>Đây là game mẫu em tự chọn ý tưởng, để anh xem một thư mục game trông thế nào.</blockquote>' : ''}<p class="lead">${esc(game.oneLineVi)}</p>
  <dl class="facts">${game.facts.map(f => `<dt>${esc(f.nameVi)}</dt><dd>${esc(f.textVi)}</dd>`).join('')}</dl>
  ${game.versions.length ? `<h2 class="sec">Các bản</h2><div class="table"><table><thead><tr><th>Bản</th><th>Đổi gì</th><th>Vì sao</th></tr></thead><tbody>${game.versions.map(v => `<tr><td>${esc(v.version)}<br><small>${esc(v.date)}</small></td><td>${esc(v.whatVi)}</td><td>${esc(v.whyVi)}</td></tr>`).join('')}</tbody></table></div>` : ''}</div>
  <ol class="steps">${game.steps.map(s => `<li class="${esc(s.state)}"><span>${esc(s.nameVi)}</span><span class="tag ${STATE[s.state][1]}">${STATE[s.state][0]}</span>${s.noteVi ? `<small>${esc(s.noteVi)}</small>` : ''}</li>`).join('')}</ol></div>`);
}

function viewGenre(game, tab) {
  if (!game.genreMatches.length) return setMain(notYet('Chưa định vị thể loại.'));
  const matches = game.genreMatches.map(m => `<article class="match"><header><strong class="p">${Math.round(m.earned / m.possible * 100)}%</strong><b>${esc(m.nameVi)}</b><span class="tag">${esc(m.mainVi)}</span><span>${m.earned}/${m.possible} điểm. ${esc(m.noteVi)}</span></header><ul>${m.signs.map(s => `<li><span class="${s.met ? 'yes' : 'no'}">${s.met ? 'Đạt' : 'Thiếu'}</span><span>${esc(s.textVi)}<br><small>${esc(s.whyVi)}</small></span></li>`).join('')}</ul></article>`).join('');
  setMain(`<h2 class="sec">Khớp với thể loại nào</h2><p>Tỷ lệ = điểm dấu hiệu đạt / tổng điểm kiểm được. Mỗi thể loại chấm riêng, cộng lại không cần đủ 100%.</p>${matches}
  <div class="table" style="max-width:860px"><table><tbody>${game.axes.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table></div>
  <h2 class="sec">Game đã có gần giống nhất</h2><div class="table" style="max-width:860px"><table><thead><tr><th>Game</th><th>Giống</th><th>Khác</th></tr></thead><tbody>${game.similar.map(s => `<tr><td><a href="${link(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a></td><td>${esc(s.sameVi)}</td><td>${esc(s.differentVi)}</td></tr>`).join('')}</tbody></table></div><div class="doc" style="margin-top:28px">${renderMarkdown(game.docs[tab.file] || '')}</div>`);
}

function viewDoc(game, tab) {
  const text = game.docs[tab.file];
  if (!text?.trim()) return setMain(notYet(`Chưa viết phần ${tab.nameVi.toLowerCase()}.`));
  setMain(`<div class="doc">${renderMarkdown(text)}</div>${tab.extra === 'simulation' && game.simulation ? simulation(game.simulation) : ''}`);
}

function simulation(s) {
  return `<h2 class="sec">Máy chơi thử ${s.games} lượt mỗi cách</h2><p>Phần trăm số lượt qua được cả bốn đêm. ${esc(s.noteVi)}</p><div class="bars">${s.results.map(r => `<div><span>${esc(r.nameVi)}</span><i><b style="width:${Number(r.winPercent)}%"></b></i><span>${Number(r.winPercent)}%</span></div>`).join('')}</div>`;
}

function viewPlay(game) {
  if (!game.hasPrototype) return setMain(notYet('Chưa có bản chơi thử.'));
  setMain(`<div class="play"><iframe title="Bản chơi thử ${esc(game.title)}" src="/games/${game.slug}/prototype/index.html" allow="autoplay"></iframe><aside>${noteForm(game, 'Chơi xong anh thấy sao?')}</aside></div>`, true);
  bindNoteForm(game);
}

async function viewAssets(game, tab) {
  const a = game.assets, text = game.docs[tab.file];
  if (!a && !text?.trim()) return setMain(notYet('Chưa có hình và tiếng.'));
  setMain(`${a ? `<blockquote>${esc(a.statusVi)}</blockquote><h2 class="sec">Bảng màu</h2><div class="colors">${a.palette.map(c => `<div><span style="background:${/^#[0-9a-f]{6}$/i.test(c.hex) ? c.hex : 'none'}"></span>${esc(c.nameVi)} <code>${esc(c.hex)}</code><small>${esc(c.useVi)}</small></div>`).join('')}</div>
  <h2 class="sec">Hình</h2><p>Ảnh lớn để xem nét, ảnh nhỏ bên cạnh là cỡ thật trong game.</p><div class="sheet">${a.images.map(i => { const src = `/games/${game.slug}/assets/${encodeURIComponent(i.file)}`; return `<figure><div class="pic" style="grid-template-columns:1fr auto;padding:8px"><img src="${src}" alt="${esc(i.nameVi)}"><img class="real" src="${src}" alt=""></div><figcaption>${esc(i.nameVi)}<small>${esc(i.useVi)}</small></figcaption></figure>`; }).join('')}</div>` : ''}
  <div id="sounds"></div><div class="doc">${renderMarkdown(text || '')}</div>`);
  if (!game.hasSounds) return;
  const {SOUNDS, play} = await import(`/games/${game.slug}/assets/sounds.js`), box = document.getElementById('sounds');
  if (!box) return;
  box.innerHTML = `<h2 class="sec">Tiếng, bấm để nghe</h2><div class="sounds">${Object.entries(SOUNDS).map(([id, s]) => `<button data-sound="${esc(id)}">${esc(s.nameVi)}<small>${esc(s.whenVi)}</small></button>`).join('')}</div>`;
  box.onclick = e => { const b = e.target.closest('[data-sound]'); if (b) play(b.dataset.sound); };
}

function viewReviews(game) {
  if (!game.reviews.length) return setMain(notYet('Chưa vai nào chấm game này.'));
  setMain(game.reviews.map(r => `<section class="review"><h2>${esc(r.roleVi)} <span class="tag">bản ${esc(r.version)}</span></h2><p class="verdict">${esc(r.verdictVi)}</p>${r.findings.length ? `<div class="table"><table><thead><tr><th>Chỗ nào</th><th>Ảnh hưởng người chơi</th><th>Bằng chứng</th><th>Xử lý</th></tr></thead><tbody>${r.findings.map(f => `<tr><td>${esc(f.whereVi)}</td><td>${esc(f.effectVi)}</td><td>${esc(f.evidenceVi)}${f.url ? ` <a href="${link(f.url)}" target="_blank" rel="noopener">Mở nguồn</a>` : ''}</td><td><span class="tag ${f.stateVi === 'Còn mở' ? 'wait' : 'good'}">${esc(f.stateVi)}</span><br>${esc(f.actionVi)}</td></tr>`).join('')}</tbody></table></div>` : ''}</section>`).join(''));
}

function viewNotes(game) {
  setMain(`<div style="max-width:620px">${noteForm(game, 'Ghi nhận xét')}</div><h2 class="sec">Đã ghi (${game.notes.length})</h2>${game.notes.length ? [...game.notes].reverse().map(n => `<div class="note-item"><b>${esc(n.feeling)}</b> <small>bản ${esc(n.version)}, ${new Date(n.at).toLocaleString('vi-VN')}</small>\n${esc(n.text)}</div>`).join('') : '<p class="empty">Chưa có nhận xét nào.</p>'}`);
  bindNoteForm(game);
}

function noteForm(game, title) {
  const draft = noteDrafts[game.slug] || {};
  return `<form class="note"><h2 class="sec">${title}</h2><fieldset><legend>Cảm giác chung</legend>${['thích', 'chán', 'rối', 'khác'].map(f => `<label><input type="radio" name="feeling" value="${f}"${draft.feeling === f ? ' checked' : ''} required> ${f[0].toUpperCase() + f.slice(1)}</label>`).join('')}</fieldset><label>Chỗ nào, lúc nào<textarea name="text" rows="5" maxlength="4000" required>${esc(draft.text || '')}</textarea></label><button class="primary">Lưu nhận xét</button><p role="status"></p></form>`;
}

function bindNoteForm(game) {
  const form = main.querySelector('form.note'), status = form.querySelector('[role=status]'), button = form.querySelector('button');
  form.oninput = () => { noteDrafts[game.slug] = Object.fromEntries(new FormData(form)); };
  form.onsubmit = async event => {
    event.preventDefault();
    button.disabled = true;
    try {
      await api(`games/${game.slug}/notes`, Object.fromEntries(new FormData(form)));
      delete noteDrafts[game.slug]; form.reset();
      status.textContent = 'Đã lưu.';
      if (location.hash.endsWith('/ghi-chu')) await open();
    } catch (error) { status.textContent = `Chưa lưu được: ${error.message}`; }
    button.disabled = false;
  };
}

function drawProfile(p) {
  if (!p) throw new Error('Không có hồ sơ này.');
  drawSide(`#/genre/${p.id}`);
  plainHead(p.nameVi, `Hồ sơ thể loại, ${p.nameEn}`, `knowledge/genres/${p.id}.json`);
  const source = id => { const s = p.sources.find(x => x.id === id); return s ? `<a href="${link(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>` : ''; };
  const proof = c => c.sourceIds?.length ? `<br><small>Nguồn: ${c.sourceIds.map(source).filter(Boolean).join('; ')}</small>` : c.status ? `<br><small class="tag wait">${esc(c.status)}</small>` : '';
  const claims = list => `<ul>${list.map(c => `<li>${esc(c.textVi)}${proof(c)}</li>`).join('')}</ul>`;
  const plain = list => `<ul>${list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const table = (heads, rows) => `<div class="table"><table><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  setMain(`<div class="doc"><p class="lead">${esc(p.summaryVi)}</p>
  <h2>Người chơi tìm cảm giác gì</h2>${claims(p.feelings)}
  <h2>Vòng chơi chính</h2><ol>${p.coreLoop.stepsVi.map(s => `<li>${esc(s)}</li>`).join('')}</ol>${claims(p.coreLoop.claims)}
  <h2>Dấu hiệu bắt buộc</h2>${table(['Dấu hiệu', 'Cách kiểm', 'Điểm'], p.mustHaveSigns.map(s => [esc(s.signVi), esc(s.howToCheckVi), `<b>${esc(s.points)}</b><br><small>${esc(s.whyPointsVi)}</small>`]))}
  <h2>Dấu hiệu hay gặp</h2>${table(['Dấu hiệu', 'Điểm'], p.commonSigns.map(s => [esc(s.signVi) + proof(s), `<b>${esc(s.points)}</b><br><small>${esc(s.whyPointsVi)}</small>`]))}
  <h2>Dễ nhầm với</h2>${plain(p.confusedWith.map(c => c.howToTellVi))}
  <h2>Game mẫu và vì sao thành công</h2>${p.goodExamples.map(e => `<h3><a href="${link(e.url)}" target="_blank" rel="noopener">${esc(e.title)}</a> (${esc(e.year)})</h3><p>${esc(e.whatItDoesVi)}</p>${claims(e.whyItWorked)}`).join('')}
  <h2>Game gặp khó và bài học</h2>${p.failedExamples.length ? p.failedExamples.map(e => `<h3><a href="${link(e.url)}" target="_blank" rel="noopener">${esc(e.title)}</a> (${esc(e.year)})</h3><p>${esc(e.whatHappenedVi)}</p><p><b>Bài học:</b> ${esc(e.lessonVi)}${proof(e)}</p>`).join('') : `<p>${esc(p.noFailedReasonVi)}</p>`}
  <h2>UI</h2>${claims(p.ui)}<h2>Cách kể chuyện</h2>${claims(p.storytelling)}<h2>Điều khiển</h2>${claims(p.controls)}
  <h2>Làm khó tới đâu cho một người dùng AI</h2><p>${esc(p.difficultyForAiUser.levelVi)} <span class="tag wait">${esc(p.difficultyForAiUser.status)}</span></p><h3>Phần dễ</h3>${plain(p.difficultyForAiUser.easyPartsVi)}<h3>Phần khó</h3>${plain(p.difficultyForAiUser.hardPartsVi)}
  <h2>Lỗi hay gặp</h2>${table(['Lỗi', 'Người chơi thấy gì', 'Cách phát hiện'], p.commonMistakes.map(m => [esc(m.mistakeVi) + proof(m), esc(m.effectOnPlayerVi), esc(m.howToSpotVi)]))}
  <h2>Bản AI slop trông thế nào</h2><p>${esc(p.aiSlopVersion.descriptionVi)} <span class="tag wait">${esc(p.aiSlopVersion.status)}</span></p><h3>Dấu hiệu nhận ra</h3>${plain(p.aiSlopVersion.tellsVi)}<h3>Nên làm gì thay vào</h3>${plain(p.aiSlopVersion.insteadVi)}
  <h2>Bản thử đầu tiên</h2><p>${esc(p.firstPrototype.questionToAnswerVi)}</p><h3>Làm</h3>${plain(p.firstPrototype.buildVi)}<h3>Để lại sau</h3>${plain(p.firstPrototype.leaveOutVi)}
  <h2>Chưa kiểm</h2>${plain(p.unverified.map(u => typeof u === 'string' ? u : u.textVi || JSON.stringify(u)))}</div>`);
}

function drawStepOne() {
  drawSide('#/buoc-1');
  plainHead('Bản đồ 37 thể loại và các vai', 'Anh đã chốt ngày 24/12/2026', 'research/step-1/index.html');
  setMain('<iframe class="step-frame" title="Bản đồ thể loại và các vai" src="/research/step-1/index.html"></iframe>', true);
}

function drawEmpty() {
  drawSide(''); plainHead('Chưa có game nào', '', 'games/');
  setMain('<p class="empty">Bấm Tạo game mới ở cột trái để có thư mục đầu tiên.</p>');
}

function drawError(error) {
  drawSide(''); plainHead('Không mở được', '', '');
  setMain(`<p class="empty">${esc(error.message)}</p>`);
}

function drawSide(current) {
  const item = (href, name, note) => `<a href="${href}"${href === current ? ' aria-current="page"' : ''}>${esc(name)}${note ? `<small>${esc(note)}</small>` : ''}</a>`;
  side.innerHTML = `<p class="brand">Xưởng game</p><h2>Game</h2>${games.map(g => item(`#/game/${g.slug}`, g.title, g.sample ? `Mẫu, ${g.statusVi}` : g.statusVi)).join('')}<button id="add-game">Tạo game mới</button>
  <h2>Kho kiến thức</h2>${item('#/buoc-1', 'Bản đồ thể loại và vai')}<h2>Hồ sơ thể loại</h2>${profiles.map(p => item(`#/genre/${p.id}`, p.nameVi)).join('')}`;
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

async function api(path, body) {
  const response = await fetch(`/api/${path}`, body && {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(body)}).catch(() => { throw new Error('Web đã tắt. Chạy lại npm start rồi tải lại trang.'); });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}

function plainHead(title, note, path) { head.className = 'plain'; head.innerHTML = `<h1>${esc(title)}<span class="meta">${esc(note)}</span></h1>`; foot.textContent = path; }
function setMain(html, full = false) { main.className = full ? 'full' : ''; main.innerHTML = html; main.scrollTop = 0; }
function notYet(text) { return `<p class="empty">${esc(text)} Harness làm theo thứ tự bước, xem bước hiện tại ở tab Tổng quan.</p>`; }
function link(url) { return /^https?:\/\//.test(url) ? esc(url) : '#'; }

start();
