// Pages of one world: its places as cards, one place in 3D, and the yard with every shared object.
import {esc, api, setHead, setMain} from './dom.js';
import {renderMarkdown} from './markdown.js';

export async function drawWorld(world, mapId, isCurrent) {
  if (!world) throw new Error('Không có thế giới này.');
  const game = world.game ? await api(`games/${world.game}`) : null;
  const isStory = Boolean(world.story) && mapId === 'story', story = isStory ? await fetch(`/worlds/${world.slug}/${world.story}`).then(r => r.text()) : '';
  if (!isCurrent()) return;
  const map = world.maps.find(m => m.id === mapId);
  setHead({title: world.title, note: world.statusVi, base: `#/world/${world.slug}`, current: map ? map.id : isStory ? 'story' : 'places', parts: listWorldParts(world, game), path: map ? `worlds/${world.slug}/maps/${map.id}.js` : isStory ? `worlds/${world.slug}/${world.story}` : `worlds/${world.slug}/`});
  if (map) return setMain(`<iframe class="scene3d" src="/worlds/kit/index.html?world=${world.slug}&map=${map.id}&embed" title="${esc(map.name)}"></iframe>`, true);
  if (isStory) return setMain(`<article class="doc">${renderMarkdown(story)}</article>`);
  setMain(`<section class="world"><p>${esc(world.oneLineVi)}</p>${world.maps.length ? mapCards(world) : '<p class="empty">Mới có ý tưởng, chưa dựng nơi nào. Mở Claude Code trong thư mục này và bảo dựng tiếp.</p>'}</section>`);
}

export function drawObjects() {
  setHead({title: 'Kho đồ vật', path: 'worlds/kit/objects.js'});
  setMain('<iframe class="scene3d" src="/worlds/kit/index.html?world=kit&embed" title="Kho đồ vật"></iframe>', true);
}

// The left column shows one group: the places first, then the story and design pages of the game.
export function listWorldParts(world, game) {
  const places = world.maps.map((m, i) => ({id: m.id, name: m.name, group: i ? '' : 'Nơi chốn 3D'}));
  const pages = (game?.tabs || []).map((t, i) => ({id: t.id, name: t.nameVi, href: `#/game/${world.game}/${t.id}`, count: t.kind === 'notes' ? game.notes.length : 0, group: i ? '' : 'Truyện và game'}));
  if (world.story) places.push({id: 'story', name: 'Cốt truyện', group: 'Truyện'});
  return [{id: 'places', name: 'Tất cả nơi chốn', href: `#/world/${world.slug}`}, ...places, ...pages];
}

export function mapCards(world) {
  return `<div class="maps3d">${world.maps.map(m => `<a class="card" href="#/world/${world.slug}/${m.id}">${picture(world.slug, m)}<span class="b"><b>${esc(m.name)}</b><small>${esc(m.labelVi)}</small><span>${esc(m.storyVi)}</span></span></a>`).join('')}</div>`;
}

export const worldPicture = (slug, map) => `/pictures/${slug}/${map.id}.jpg`;
// A place never opened on this machine has no picture yet, so its name stands in.
export function picture(slug, map) { return map.picture === false ? `<span class="noimg">Mở một lần để có ảnh</span>` : `<img src="${worldPicture(slug, map)}" alt="" onerror="this.outerHTML='<span class=noimg>Mở một lần để có ảnh</span>'">`; }
