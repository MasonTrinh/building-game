// Small shared pieces of the page.
import {escapeHtml as esc} from './markdown.js';
export {esc};

const side = document.getElementById('side'), main = document.getElementById('main'), head = document.getElementById('head'), foot = document.getElementById('foot');
export const STATE = {done: ['Xong', 'good'], now: ['Đang ở đây', 'good'], draft: ['Nháp', 'wait'], todo: ['Chưa làm', '']};

export async function api(path, body) {
  return read(`/api/${path}`, body && {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(body)});
}

const files = {};
// Research files do not change while the page is open, so each is loaded once.
export function loadFile(path) {
  files[path] ??= read(path).catch(error => { delete files[path]; throw error; });
  return files[path];
}

async function read(url, options) {
  const response = await fetch(url, options).catch(() => { throw new Error('Web đã tắt. Chạy lại npm start rồi tải lại trang.'); });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}

// parts: [{id, name}], listed in the left column under the open item. partsOf names them when the open item is something else.
export function setHead({title, note = '', base = '', parts = [], partsOf = '', current, path = '', status = ''}) {
  head.innerHTML = `<h1>${esc(title)}<span class="meta">${esc(note)}</span></h1>`;
  foot.innerHTML = `<span>${esc(path)}</span>${status ? `<span>${esc(status)}</span>` : ''}`;
  document.title = `${title} | Xưởng game`;
  showParts(base, parts, partsOf, current);
}

function showParts(base, parts, partsOf, current) {
  side.querySelector('.parts')?.remove();
  const item = side.querySelector('a[aria-current]');
  if (!item || !parts.length) return;
  item.insertAdjacentHTML('afterend', `<nav class="parts" aria-label="Các phần">${partsOf ? `<p>${esc(partsOf)}</p>` : ''}${parts.map(p => `<a href="${base}/${encodeURIComponent(p.id)}"${p.id === current ? ' aria-current="page"' : ''}>${esc(p.name)}</a>`).join('')}</nav>`);
  const box = side.getBoundingClientRect(), open = side.querySelector('.parts [aria-current]')?.getBoundingClientRect();
  if (open && (open.top < box.top || open.bottom > box.bottom)) side.scrollTop += open.top - box.top - box.height / 2;
}

export function setMain(html, full = false) { main.className = full ? 'full' : ''; main.innerHTML = html; main.scrollTop = 0; }

// Small choices inside one part.
export function pills(base, items, current) {
  return `<nav class="pills" aria-label="Phần nhỏ">${items.map(i => `<a href="${base}/${encodeURIComponent(i.id)}"${i.id === current ? ' aria-current="page"' : ''}>${esc(i.name)}</a>`).join('')}</nav>`;
}

// Cells are ready-made HTML: escape before calling.
export function table(heads, rows) {
  return `<div class="table"><table><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

export function list(items) { return `<ul>${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`; }
export function notYet(text) { return `<p class="empty">${esc(text)} Harness làm theo thứ tự bước, xem bước hiện tại ở phần Tổng quan.</p>`; }
export function link(url) { return /^https?:\/\//.test(url) ? esc(url) : '#'; }
export function openLink(url, name) { return `<a href="${link(url)}" target="_blank" rel="noopener">${esc(name)}</a>`; }
