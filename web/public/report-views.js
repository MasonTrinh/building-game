// Reports for the owner, decisions, and the agents' long working notes.
import {esc, api, setHead, setMain, table, pills} from './dom.js';
import {renderMarkdown} from './markdown.js';

export async function drawReports(tabId, part, isCurrent) {
  const {reports, sources, decisions} = await api('reports');
  if (!isCurrent()) return;
  const tabs = [...reports.map(r => ({id: r.id, name: r.title})), {id: 'decisions', name: 'Quyết định đã chốt'}, {id: 'working-notes', name: 'Ghi chép gốc'}];
  const id = tabs.some(t => t.id === tabId) ? tabId : tabs[0].id, report = reports.find(r => r.id === id), source = sources.find(s => s.id === part) || sources[0];
  setHead({title: 'Báo cáo', note: 'Dự án đang tới đâu, đã làm ra gì và còn chưa chắc điều gì.', base: '#/reports', current: id, parts: tabs, path: report?.path || (id === 'decisions' ? 'decisions.json' : source?.path)});
  if (report) return setMain(`<div class="doc">${renderMarkdown(report.text.replace(/^# .+\n/, ''))}</div>`);
  if (id === 'decisions') return setMain(`<div class="doc"><p>Đã chốt thì không cãi lại, trừ khi có bằng chứng mới.</p>${table(['Ngày', 'Phần', 'Quyết định'], [...decisions].reverse().map(d => [esc(d.date.split('-').reverse().join('/')), esc(d.step), esc(d.decision)]))}</div>`);
  setMain(source ? `<p>Bản dài do các agent viết cho nhau, bằng tiếng Anh. Bản tóm tắt tiếng Việt nằm ở các tab trước.</p>${pills('#/reports/working-notes', sources.map(s => ({id: s.id, name: s.path.split('/').pop()})), source.id)}<div class="doc">${renderMarkdown(source.text)}</div>` : '<p class="empty">Chưa có ghi chép.</p>');
}
