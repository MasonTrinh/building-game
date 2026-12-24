// Small Markdown reader for the documents in games/. Everything is escaped first.
const PICTURE = /^!\[([^\]]*)\]\((assets\/[a-z0-9-]+\.svg)\)$/;
const SCENE = /^!\[([^\]]*)\]\(scene:([a-z0-9-]+)\)$/;

// Pictures and 3D scenes are allowed only from the game's own folder, given as `base`.
export function renderMarkdown(text, base = '') {
  const lines = text.split('\n'), out = [];
  for (let i = 0; i < lines.length;) {
    const line = lines[i];
    const take = test => { const start = i; while (i < lines.length && test(lines[i])) i++; return lines.slice(start, i); };
    if (!line.trim()) i++;
    else if (/^#{1,4} /.test(line)) { const level = line.indexOf(' '); out.push(`<h${level}>${inline(line.slice(level + 1))}</h${level}>`); i++; }
    else if (base && PICTURE.test(line)) { const [, alt, file] = line.match(PICTURE); out.push(`<figure class="shot"><img src="${escapeHtml(base)}/${file}" alt="${escapeHtml(alt)}"><figcaption>${escapeHtml(alt)}</figcaption></figure>`); i++; }
    else if (base && SCENE.test(line)) { const [, alt, scene] = line.match(SCENE); out.push(`<figure class="shot"><iframe loading="lazy" title="${escapeHtml(alt)}" src="${escapeHtml(base)}/scenes/index.html?scene=${scene}"></iframe><figcaption>${escapeHtml(alt)}</figcaption></figure>`); i++; }
    else if (line.startsWith('|')) out.push(renderTable(take(l => l.startsWith('|'))));
    else if (line.startsWith('>')) out.push(`<blockquote>${take(l => l.startsWith('>')).map(l => inline(l.replace(/^> ?/, ''))).join('<br>')}</blockquote>`);
    else if (/^- /.test(line)) out.push(`<ul>${take(l => /^- /.test(l)).map(l => `<li>${inline(l.slice(2))}</li>`).join('')}</ul>`);
    else if (/^\d+\. /.test(line)) out.push(`<ol>${take(l => /^\d+\. /.test(l)).map(l => `<li>${inline(l.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>`);
    else { out.push(`<p>${inline(line)}</p>`); i++; }
  }
  return out.join('\n');
}

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
}

function renderTable(rows) {
  const cells = rows.map(r => r.replace(/^\||\|\s*$/g, '').split('|').map(c => inline(c.trim())));
  const [head, , ...body] = cells;
  return `<div class="table"><table><thead><tr>${head.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${body.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function inline(text) {
  return escapeHtml(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
}
