// First page: every game as a large picture, then the full genre profiles.
import {esc, setHead, setMain} from './dom.js';

export function drawHome(games, profiles, thumbs) {
  setHead({title: 'Game', note: 'Mỗi game là một thư mục: hướng chơi, luật, cốt chuyện, hình, bản chơi thử và lời các vai chấm.', path: 'games/'});
  setMain(`<div class="gallery">${games.map(gameCard).join('')}</div>${games.length ? '' : '<p class="empty">Chưa có game nào. Bấm Tạo game mới ở cột trái.</p>'}
  <h2 class="big">Hồ sơ thể loại</h2><div class="cards three">${profiles.map(p => `<a class="card" href="#/genre/${p.id}">${thumbs[p.id] ? `<img src="${esc(thumbs[p.id])}" alt="" loading="lazy" referrerpolicy="no-referrer">` : '<span class="noimg">Không có ảnh</span>'}<span class="b"><b>${esc(p.nameVi)}</b><span>${esc(p.summaryVi.split('. ')[0].replace(/\.$/, ''))}.</span></span></a>`).join('')}</div>`);
}

function gameCard(game) {
  return `<a class="work" href="#/game/${game.slug}">${game.cover ? `<img src="/games/${game.slug}/${esc(game.cover)}" alt="">` : `<span class="noimg">${esc(game.title)}</span>`}<span class="line"><b>${esc(game.title)}</b><small>${game.sample ? 'Game mẫu, ' : ''}bản ${esc(game.version)}</small></span><span class="desc">${esc(game.oneLineVi)}</span></a>`;
}
