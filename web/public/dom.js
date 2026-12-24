// Small shared pieces of the page.
import {escapeHtml as esc} from './markdown.js';
export {esc};

const main = document.getElementById('main'), head = document.getElementById('head'), foot = document.getElementById('foot');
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

// tabs: [{id, name}]
export function setHead({title, note = '', base = '', tabs = [], current, path = '', status = ''}) {
  head.className = tabs.length ? '' : 'plain';
  head.innerHTML = `<h1>${esc(title)}<span class="meta">${esc(note)}</span></h1>${tabs.length ? `<nav class="tabs" aria-label="Các phần">${tabs.map(t => `<a href="${base}/${encodeURIComponent(t.id)}"${t.id === current ? ' aria-current="page"' : ''}>${esc(t.name)}</a>`).join('')}</nav>` : ''}`;
  head.querySelector('[aria-current]')?.scrollIntoView({block: 'nearest', inline: 'nearest'});
  foot.innerHTML = `<span>${esc(path)}</span>${status ? `<span>${esc(status)}</span>` : ''}`;
  document.title = `${title} | Xưởng game`;
}

export function setMain(html, full = false) { main.className = full ? 'full' : ''; main.innerHTML = html; main.scrollTop = 0; }

// Second row of tabs inside a tab.
export function pills(base, items, current) {
  return `<nav class="pills" aria-label="Phần nhỏ">${items.map(i => `<a href="${base}/${encodeURIComponent(i.id)}"${i.id === current ? ' aria-current="page"' : ''}>${esc(i.name)}</a>`).join('')}</nav>`;
}

// Cells are ready-made HTML: escape before calling.
export function table(heads, rows) {
  return `<div class="table"><table><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

export function list(items) { return `<ul>${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`; }
export function notYet(text) { return `<p class="empty">${esc(text)} Harness làm theo thứ tự bước, xem bước hiện tại ở tab Tổng quan.</p>`; }
export function link(url) { return /^https?:\/\//.test(url) ? esc(url) : '#'; }
export function openLink(url, name) { return `<a href="${link(url)}" target="_blank" rel="noopener">${esc(name)}</a>`; }
