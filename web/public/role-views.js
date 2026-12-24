// Who makes, who judges, and which step calls whom.
import {esc, loadFile, setHead, setMain, table, openLink} from './dom.js';

export const TABS = {'theo-buoc': ['Bước nào gọi vai nào', viewSteps], lam: ['Vai làm', d => viewKind(d, 'làm')], cham: ['Vai chấm', d => viewKind(d, 'chấm')], 'chuong-trinh': ['Chương trình', d => viewKind(d, 'chương trình tự chạy')], luat: ['Luật phản biện', viewRules], 'vai-goc': ['8 vai gốc đổi thế nào', viewOriginal], nguon: ['Nguồn', viewSources]};

export async function drawRoles(tabId, isCurrent) {
  const data = await loadFile('/research/step-1/roles.json');
  if (!isCurrent()) return;
  const id = TABS[tabId] ? tabId : 'theo-buoc';
  setHead({title: 'Các vai', note: 'Ai làm, ai chấm, và bước nào cần gọi ai. Bước 3 sẽ đo lại xem có vai nào thừa.', base: '#/roles', current: id, parts: Object.entries(TABS).map(([key, [name]]) => ({id: key, name})), path: 'research/step-1/roles.json'});
  setMain(`<div class="doc wide">${TABS[id][1](data)}</div>`);
}

function viewSteps(data) {
  const name = id => data.proposedRoles.find(r => r.id === id)?.nameVi || id;
  const rows = [...data.stepMatrix, ...data.knowledgeMatrix].map((s, i) => [
    `<b>${i < data.stepMatrix.length ? `${i + 1}. ` : ''}${esc(s.step === 'Tôi chơi thử' ? 'Anh chơi thử' : s.step)}</b>`,
    s.maker.split(', ').map(m => esc(m.startsWith('chủ dự án') ? 'Anh' : name(m))).join(', '),
    s.critics.map(c => esc(name(c))).join(', ') || 'Không gọi',
    (s.conditionalCritics || []).map(c => `<b>${esc(name(c.role))}:</b> ${toOwner(c.whenVi)}`).join('<br>'),
    s.scripts.map(c => esc(name(c))).join(', ')
  ]);
  return `<p>Mỗi bước chỉ gọi vai cần cho bước đó. Hai dòng cuối là việc viết kho kiến thức, làm riêng ngoài quy trình game.</p>${table(['Bước', 'Ai làm', 'Luôn chấm', 'Chỉ gọi khi', 'Chương trình'], rows)}`;
}

function viewKind(data, kind) {
  return data.proposedRoles.filter(r => r.kind === kind).map(r => `<section class="role"><h2>${esc(r.nameVi)}</h2><p>${toOwner(r.oneLineVi)}</p><div class="two"><div><h3>Hỏi những gì</h3>${ownerList(r.checksVi)}</div><div><h3>Phải đưa bằng chứng gì</h3>${ownerList(r.evidenceVi)}</div></div><p><b>Không được làm:</b> ${toOwner(r.cannotJudgeVi)}</p><blockquote>${toOwner(r.exampleFindingVi)}</blockquote></section>`).join('');
}

function viewRules(data) {
  return `<p>Người chấm luôn là AI khác, không tham gia làm. Tối đa ba vòng. Không vai nào được nói “game vui”.</p>${table(['Luật', 'Vì sao'], data.critiqueProtocol.rules.map(r => [`<b>${toOwner(r.ruleVi)}</b>`, toOwner(r.whyVi)]))}`;
}

function viewOriginal(data) {
  return `${table(['Vai của anh', 'Đổi thành', 'Vì sao'], data.ownerRolesReview.map(r => [`<b>${esc(r.ownerRole)}</b>`, esc(r.verdict), toOwner(r.whyVi)]))}<h2>Vai đã xét nhưng không thêm</h2>${table(['Vai', 'Vì sao', 'Chuyển về đâu'], data.consideredNotAdded.map(r => [`<b>${esc(r.nameVi)}</b>`, toOwner(r.whyVi), toOwner(r.whereItGoesVi)]))}`;
}

function viewSources(data) {
  return `<h2>Chưa kiểm được</h2>${ownerList(data.unverified)}<h2>Nguồn đã mở (${data.sources.length})</h2><ul>${data.sources.map(s => `<li>${openLink(s.url, s.title)}</li>`).join('')}</ul>`;
}

function ownerList(items) { return `<ul>${items.map(i => `<li>${toOwner(i)}</li>`).join('')}</ul>`; }
// The research files call the owner "bạn"; the page says "anh".
function toOwner(text) { return esc(text).replace(/(?<!nhóm |&quot;|“)\b[Bb]ạn(?! bè)/g, m => m[0] === 'B' ? 'Anh' : 'anh'); }
