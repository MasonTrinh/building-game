// Small shared pieces of the page.
import {escapeHtml as esc} from './markdown.js';
export {esc};

const nav = document.getElementById('nav'), main = document.getElementById('main'), head = document.getElementById('head'), foot = document.getElementById('foot');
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

// parts: [{id, name, count, href, group}], listed in the left column under the open item. partsOf names them when the open item is something else.
// The first part carries the item's own name as the page title, the others carry theirs.
export function setHead({title, note = '', base = '', parts = [], partsOf = '', current, path = '', status = ''}) {
  const part = parts.find(p => p.id === current), isFirst = !part || part === parts[0];
  head.className = isFirst ? 'first' : '';
  head.innerHTML = `<div>${isFirst ? '' : `<a class="up" href="${base}">${esc(title)}</a>`}<h1>${esc(isFirst ? title : part.name)}</h1></div>${isFirst && note ? `<p>${esc(note)}</p>` : ''}`;
  foot.innerHTML = `<span>${esc(path)}</span>${status ? `<span>${esc(status)}</span>` : ''}`;
  document.title = `${isFirst ? title : `${part.name}, ${title}`} | Building Game`;
  showParts(base, parts, partsOf, current);
}

function showParts(base, parts, partsOf, current) {
  nav.querySelector('.parts')?.remove();
  const item = nav.querySelector('a[aria-current]');
  if (!item) return;
  if (parts.length) item.insertAdjacentHTML('afterend', `<div class="parts">${partsOf ? `<p>${esc(partsOf)}</p>` : ''}${parts.map(p => `${p.group ? `<p class="group">${esc(p.group)}</p>` : ''}<a href="${p.href || `${base}/${encodeURIComponent(p.id)}`}"${p.id === current ? ' aria-current="page"' : ''}>${esc(p.name)}${p.count ? `<span class="count">${p.count}</span>` : ''}</a>`).join('')}</div>`);
  const box = nav.getBoundingClientRect(), open = (nav.querySelector('.parts [aria-current]') || item).getBoundingClientRect();
  if (open.top < box.top || open.bottom > box.bottom) nav.scrollTop += open.top - box.top - box.height / 2;
}

export function setMain(html, full = false) {
  document.documentElement.classList.toggle('full', full);
  main.innerHTML = html;
  scrollTo(0, 0);
}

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
