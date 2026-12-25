// First page: the worlds with their maps, the shared objects, then games and genre profiles.
import {esc, setHead, setMain} from './dom.js';
import {mapCards, picture} from './world-views.js';

export function drawHome(worlds, games, profiles, thumbs) {
  setHead({title: 'Building Game', note: 'Mỗi thế giới gồm các nơi dựng 3D, cốt truyện và game đi kèm. Đồ vật dùng chung để ở một kho riêng.', path: 'worlds/'});
  setMain(`${worlds.map(w => `<section class="world"><h2><a href="#/world/${w.slug}">${esc(w.title)}</a></h2><p>${esc(w.oneLineVi)}</p>${mapCards(w)}</section>`).join('')}
  <a class="yard" href="#/objects">${picture('kit', {id: 'objects', name: 'Kho đồ vật'})}<span><b>Kho đồ vật</b><span>Nhà, cây, cầu, thuyền, đèn, bàn ghế. Xem riêng từng món, xoay được mọi phía.</span></span></a>
  <h2 class="big">Game</h2><div class="gallery">${games.map(gameCard).join('')}</div>${games.length ? '' : '<p class="empty">Chưa có game nào. Bấm Tạo mới ở cột trái.</p>'}
  <h2 class="big">Hồ sơ thể loại</h2><div class="cards three">${profiles.map(p => `<a class="card" href="#/genre/${p.id}">${thumbs[p.id] ? `<img src="${esc(thumbs[p.id])}" alt="" loading="lazy" referrerpolicy="no-referrer">` : '<span class="noimg">Không có ảnh</span>'}<span class="b"><b>${esc(p.nameVi)}</b><span>${esc(p.summaryVi.split('. ')[0].replace(/\.$/, ''))}.</span></span></a>`).join('')}</div>`);
}

function gameCard(game) {
  return `<a class="work" href="#/game/${game.slug}">${game.cover ? `<img src="/games/${game.slug}/${esc(game.cover)}" alt="">` : `<span class="noimg">${esc(game.title)}</span>`}<span class="line"><b>${esc(game.title)}</b><small>${game.sample ? 'Game mẫu, ' : ''}bản ${esc(game.version)}</small></span><span class="desc">${esc(game.oneLineVi)}</span></a>`;
}
