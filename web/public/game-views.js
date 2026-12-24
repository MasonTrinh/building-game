// One function per tab of a game.
import {esc, link, api, setMain, notYet, table, pills, STATE} from './dom.js';
import {renderMarkdown} from './markdown.js';

const noteDrafts = {};

export function drawGameTab(game, tab, part, reopen) {
  const views = {overview: viewOverview, genre: viewGenre, doc: viewDoc, play: viewPlay, assets: viewAssets, reviews: viewReviews, notes: viewNotes};
  views[tab.kind](game, tab, part, reopen);
}

function viewOverview(game) {
  setMain(`${game.cover ? `<img class="cover" src="/games/${game.slug}/${esc(game.cover)}" alt="">` : ''}<div class="over"><div>${game.sample ? '<blockquote>Đây là game mẫu em tự chọn ý tưởng, để anh xem một thư mục game trông thế nào.</blockquote>' : ''}<p class="lead">${esc(game.oneLineVi)}</p>
  <dl class="facts">${game.facts.map(f => `<dt>${esc(f.nameVi)}</dt><dd>${esc(f.textVi)}</dd>`).join('')}</dl>
  ${game.versions.length ? `<h2 class="sec">Các bản</h2><div class="table"><table><thead><tr><th>Bản</th><th>Đổi gì</th><th>Vì sao</th></tr></thead><tbody>${game.versions.map(v => `<tr><td>${esc(v.version)}<br><small>${esc(v.date)}</small></td><td>${esc(v.whatVi)}</td><td>${esc(v.whyVi)}</td></tr>`).join('')}</tbody></table></div>` : ''}</div>
  <ol class="steps">${game.steps.map(s => `<li class="${esc(s.state)}"><span>${esc(s.nameVi)}</span><span class="tag ${STATE[s.state][1]}">${STATE[s.state][0]}</span>${s.noteVi ? `<small>${esc(s.noteVi)}</small>` : ''}</li>`).join('')}</ol></div>`);
}

function viewGenre(game, tab, part) {
  if (!game.genreMatches.length) return setMain(notYet('Chưa định vị thể loại.'));
  const parts = {match: ['Khớp thể loại nào', genreMatches], similar: ['Game gần giống', similarGames], directions: ['Các hướng đã xét', () => renderMarkdown(game.docs[tab.file] || '')]};
  const id = parts[part] ? part : 'match';
  setMain(`${pills(`#/game/${game.slug}/${tab.id}`, Object.entries(parts).map(([key, [name]]) => ({id: key, name})), id)}<div class="doc">${parts[id][1](game)}</div>`);
}

function genreMatches(game) {
  return `<p>Tỷ lệ = điểm dấu hiệu đạt / tổng điểm kiểm được. Mỗi thể loại chấm riêng, cộng lại không cần đủ 100%.</p>${game.genreMatches.map(m => `<article class="match"><header><strong class="p">${Math.round(m.earned / m.possible * 100)}%</strong><b><a href="#/genre/${esc(m.id)}">${esc(m.nameVi)}</a></b><span class="tag">${esc(m.mainVi)}</span><span>${m.earned}/${m.possible} điểm. ${esc(m.noteVi)}</span></header><ul>${m.signs.map(s => `<li><span class="${s.met ? 'yes' : 'no'}">${s.met ? 'Đạt' : 'Thiếu'}</span><span>${esc(s.textVi)}<br><small>${esc(s.whyVi)}</small></span></li>`).join('')}</ul></article>`).join('')}
  <h2>Các mặt khác</h2>${table(['Mặt', 'Của game này'], game.axes.map(([k, v]) => [`<b>${esc(k)}</b>`, esc(v)]))}`;
}

function similarGames(game) {
  return `<p>Chỉ là những game tìm thấy ở những nơi đã tìm, không phải tất cả.</p>${table(['Game', 'Giống', 'Khác'], game.similar.map(s => [`<a href="${link(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>`, esc(s.sameVi), esc(s.differentVi)]))}`;
}

function viewDoc(game, tab) {
  const text = game.docs[tab.file];
  if (!text?.trim()) return setMain(notYet(`Chưa viết phần ${tab.nameVi.toLowerCase()}.`));
  setMain(`<div class="doc">${renderMarkdown(text, `/games/${game.slug}`)}</div>${tab.extra === 'simulation' && game.simulation ? simulation(game.simulation) : ''}`);
}

function simulation(s) {
  return `<h2 class="sec">Máy chơi thử ${s.games} lượt mỗi cách</h2><p>Phần trăm số lượt qua được cả bốn đêm. ${esc(s.noteVi)}</p><div class="bars">${s.results.map(r => `<div><span>${esc(r.nameVi)}</span><i><b style="width:${Number(r.winPercent)}%"></b></i><span>${Number(r.winPercent)}%</span></div>`).join('')}</div>`;
}

function viewPlay(game, tab, part, reopen) {
  if (!game.hasPrototype) return setMain(notYet('Chưa có bản chơi thử.'));
  setMain(`<div class="play"><iframe title="Bản chơi thử ${esc(game.title)}" src="/games/${game.slug}/prototype/index.html" allow="autoplay"></iframe><aside>${noteForm(game, 'Chơi xong anh thấy sao?')}</aside></div>`, true);
  bindNoteForm(game, reopen);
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

function viewReviews(game, tab, part) {
  if (!game.reviews.length) return setMain(notYet('Chưa vai nào chấm game này.'));
  const all = game.reviews.flatMap(r => r.findings.map(f => ({...f, roleVi: r.roleVi}))), open = all.filter(f => f.stateVi === 'Còn mở');
  const items = [{id: 'open', name: `Còn mở (${open.length})`}, ...game.reviews.map((r, i) => ({id: String(i + 1), name: r.roleVi}))];
  const review = game.reviews[Number(part) - 1], id = review ? part : 'open';
  const body = review
    ? `<p class="lead">${esc(review.verdictVi)}</p><p><span class="tag">Chấm bản ${esc(review.version)}</span></p>${findings(review.findings)}`
    : `<p>${all.length} góp ý từ ${game.reviews.length} lượt chấm, còn ${open.length} chỗ chưa xử lý xong.</p>${open.length ? findings(open, true) : ''}`;
  setMain(`${pills(`#/game/${game.slug}/${tab.id}`, items, id)}<div class="doc wide">${body}</div>`);
}

function findings(items, showRole) {
  return table([...(showRole ? ['Ai chấm'] : []), 'Chỗ nào', 'Ảnh hưởng người chơi', 'Bằng chứng', 'Xử lý'], items.map(f => [
    ...(showRole ? [esc(f.roleVi)] : []), `<b>${esc(f.whereVi)}</b>`, esc(f.effectVi),
    `${esc(f.evidenceVi)}${f.url ? ` <a href="${link(f.url)}" target="_blank" rel="noopener">Mở nguồn</a>` : ''}`,
    `<span class="tag ${f.stateVi === 'Còn mở' ? 'wait' : 'good'}">${esc(f.stateVi)}</span><br>${esc(f.actionVi)}`
  ]));
}

function viewNotes(game, tab, part, reopen) {
  setMain(`<div style="max-width:620px">${noteForm(game, 'Ghi nhận xét')}</div><h2 class="sec">Đã ghi (${game.notes.length})</h2>${game.notes.length ? [...game.notes].reverse().map(n => `<div class="note-item"><b>${esc(n.feeling)}</b> <small>bản ${esc(n.version)}, ${new Date(n.at).toLocaleString('vi-VN')}</small>\n${esc(n.text)}</div>`).join('') : '<p class="empty">Chưa có nhận xét nào.</p>'}`);
  bindNoteForm(game, reopen);
}

function noteForm(game, title) {
  const draft = noteDrafts[game.slug] || {};
  return `<form class="note"><h2 class="sec">${title}</h2><fieldset><legend>Cảm giác chung</legend>${['thích', 'chán', 'rối', 'khác'].map(f => `<label><input type="radio" name="feeling" value="${f}"${draft.feeling === f ? ' checked' : ''} required> ${f[0].toUpperCase() + f.slice(1)}</label>`).join('')}</fieldset><label>Chỗ nào, lúc nào<textarea name="text" rows="5" maxlength="4000" required>${esc(draft.text || '')}</textarea></label><button class="primary">Lưu nhận xét</button><p role="status"></p></form>`;
}

function bindNoteForm(game, reopen) {
  const form = document.querySelector('form.note'), status = form.querySelector('[role=status]'), button = form.querySelector('button');
  form.oninput = () => { noteDrafts[game.slug] = Object.fromEntries(new FormData(form)); };
  form.onsubmit = async event => {
    event.preventDefault();
    button.disabled = true;
    try {
      await api(`games/${game.slug}/notes`, Object.fromEntries(new FormData(form)));
      delete noteDrafts[game.slug]; form.reset();
      status.textContent = 'Đã lưu.';
      if (location.hash.endsWith('/notes')) await reopen();
    } catch (error) { status.textContent = `Chưa lưu được: ${error.message}`; }
    button.disabled = false;
  };
}
