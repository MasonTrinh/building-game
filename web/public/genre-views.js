// The map of 37 genres and the page of one genre.
import {esc, loadFile, setHead, setMain, table, list, openLink} from './dom.js';

const FAMILIES = [
  ['Khéo tay, phản xạ', ['platformer', 'shooter', 'melee-action', 'fighting', 'stealth', 'aim-release', 'rhythm', 'racing', 'vehicle-sim', 'sports', 'arcade-reflex', 'typing', 'photography']],
  ['Nghĩ và tìm ra', ['puzzle', 'tile-matching', 'word', 'quiz', 'hidden-object']],
  ['Chuyện và nhân vật', ['adventure', 'interactive-story', 'rpg', 'life-sim']],
  ['Tính nước, điều quân', ['turn-based-tactics', 'real-time-tactics', 'turn-based-strategy', 'rts', 'tower-defense', 'auto-battler', 'moba', 'card', 'board']],
  ['Quản lý, tích lũy', ['management', 'time-management', 'survival', 'idle']],
  ['Khác', ['gambling', 'social-deduction']]
];
const FIT = {easy: 'Dễ làm bản thử', medium: 'Làm được, cần cắt bớt', hard: 'Khó làm bản thử', 'not-fit': 'Không hợp bản thử một người'};
const AXES = {theme: ['Chủ đề', 'Game lấy bối cảnh và không khí gì.'], visualStyle: ['Hình ảnh', 'Nhìn vào thấy kiểu vẽ nào.'], narrative: ['Kể chuyện', 'Có chuyện không, kể bằng cách nào.'], structure: ['Cấu trúc', 'Màn chơi, cách làm lại, số người và góc nhìn được sắp ra sao.']};
export const LIST_TABS = {'the-loai': ['Thể loại', viewCards], 'phoi-hop': ['Chơi phối hợp', viewCoop], ...Object.fromEntries(Object.entries(AXES).map(([k, [name]]) => [k, [name, (data, images, profiles) => viewAxis(data, k)]])), 'cach-chia': ['Cách chia', viewRule], 'khong-tinh': ['Tên bị loại', viewRejected], 'thu-xep': ['Xếp thử', viewStress], nguon: ['Nguồn', viewSources]};
const GENRE_TABS = {'tom-tat': ['Tóm tắt', tabSummary], 'nhan-biet': ['Dấu hiệu nhận biết', tabSigns], 'game-mau': ['Game mẫu', tabExamples], 'cach-lam': ['UI, chuyện, điều khiển', tabCraft], 'loi-slop': ['Lỗi và AI slop', tabMistakes], 'ban-thu': ['Làm bản thử', tabPrototype], nguon: ['Nguồn', tabSources]};
const SHORT_TABS = ['tom-tat', 'nhan-biet', 'game-mau', 'ban-thu', 'nguon'];

export async function drawGenreList(tabId, profiles, isCurrent) {
  const [data, images, coop] = await Promise.all([...loadResearch(), loadFile('/research/step-1/coop.json')]);
  if (!isCurrent()) return;
  const id = LIST_TABS[tabId] ? tabId : 'the-loai';
  setHead({title: `${data.genres.length} thể loại`, note: 'Mỗi thể loại là một việc người chơi làm đi làm lại, và điều làm việc đó khó.', base: '#/genres', current: id, parts: toTabs(LIST_TABS), path: `research/step-1/${id === 'phoi-hop' ? 'coop' : 'genres'}.json`});
  setMain(`<div class="doc wide">${LIST_TABS[id][1](id === 'phoi-hop' ? {...data, coop} : data, images, profiles)}</div>`);
}

export async function drawGenre(genreId, tabId, profiles, isCurrent) {
  const [data, images] = await Promise.all(loadResearch());
  if (!isCurrent()) return;
  const genre = data.genres.find(g => g.id === genreId), profile = profiles.find(p => p.id === genreId);
  if (!genre) throw new Error('Không có thể loại này.');
  const tabs = toTabs(GENRE_TABS).filter(t => profile || SHORT_TABS.includes(t.id)), id = tabs.some(t => t.id === tabId) ? tabId : 'tom-tat';
  setHead({title: genre.nameVi, note: `${genre.nameEn}. ${profile ? 'Hồ sơ đầy đủ, có nguồn cho từng ý.' : 'Mới có thông tin ngắn, chưa có hồ sơ đầy đủ.'}`, base: `#/genre/${genreId}`, partsOf: profile ? '' : genre.nameVi, current: id, parts: tabs, path: profile ? `knowledge/genres/${genreId}.json` : 'research/step-1/genres.json'});
  setMain(`<div class="doc">${GENRE_TABS[id][1]({genre, profile, data, images})}</div>`);
}

function viewCards(data, images, profiles) {
  const full = new Set(profiles.map(p => p.id));
  return `<p>Bấm vào ảnh để đọc thêm. Mức dễ hay khó là đoán.</p>
  ${FAMILIES.map(([name, ids]) => `<h2>${name}</h2><div class="cards">${ids.map(id => data.genres.find(g => g.id === id)).filter(Boolean).map(g => {
    const best = [...g.examples].sort((a, b) => rankImage(images, a) - rankImage(images, b))[0];
    return `<a class="card" href="#/genre/${g.id}">${picture(images, best)}<span class="b"><b>${esc(g.nameVi)}</b>${full.has(g.id) ? ' <span class="tag good">Có hồ sơ</span>' : ''}<span>${esc(g.oneLineVi)}</span><small>${g.examples.map(e => esc(e.title)).join(', ')}</small><small>${FIT[g.prototypeFit.level]}</small></span></a>`;
  }).join('')}</div>`).join('')}`;
}

function viewCoop({coop, genres}) {
  const genreLink = id => id ? `<a href="#/genre/${id}">${esc(genres.find(g => g.id === id).nameVi)}</a> + phối hợp` : 'Trộn nhiều cách chơi, chưa xếp';
  return `<p class="lead">${esc(coop.introVi)}</p><p>${esc(coop.statusVi)}</p>${coop.kinds.map(k => `<h2>${esc(k.nameVi)}</h2><p>${esc(k.howVi)}</p><div class="cards">${k.games.map(g => `<div class="card">${g.image ? `<img class="art" loading="lazy" referrerpolicy="no-referrer" src="${esc(g.image)}" alt="${esc(g.title)}">` : '<span class="noimg">Không có ảnh</span>'}<span class="b"><b>${openLink(g.url, g.title)}</b><span>${esc(g.whyVi)}</span><small>${esc(g.year || 'Năm: chưa kiểm')}</small><small>${genreLink(g.genreId)}</small></span></div>`).join('')}</div><p><b>Dễ hỏng ở đâu:</b> ${esc(k.riskVi)}</p><p><b>Làm bản thử:</b> ${esc(k.prototypeVi)}</p>`).join('')}<h2>Harness kiểm được gì</h2>${list(coop.limitsVi)}`;
}

function viewAxis(data, key) {
  const items = data.otherAxes[key], groups = [...new Set(items.map(i => i.group || ''))];
  return `<p>${AXES[key][1]}${key === 'structure' ? ' Roguelike và thế giới mở nằm ở đây vì chúng không nói người chơi làm gì: Slay the Spire đánh bài, Hades đánh cận chiến, cả hai đều là roguelike.' : ''}</p>${groups.map(gr => `${gr ? `<h2>${esc(gr[0].toUpperCase() + gr.slice(1))}</h2>` : ''}${table(['Tên', 'Nghĩa là gì', 'Ví dụ'], items.filter(i => (i.group || '') === gr).map(i => [`<b>${esc(i.nameVi)}</b>`, esc(i.oneLineVi), esc(i.exampleGame)]))}`).join('')}`;
}

function viewRule(data) {
  return `<p>${esc(data.inclusionRule.summaryVi)}</p><h2>Năm phép thử để thành một thể loại</h2>${table(['Phép thử', 'Cách thử'], data.inclusionRule.tests.map(t => [`<b>${esc(t.nameVi)}</b>`, esc(t.ruleVi)]))}
  <h2>Các nguồn chia khác nhau ở đâu</h2>${data.disagreements.map(d => `<details><summary>${esc(d.topicVi)}</summary><ul>${d.positions.map(p => `<li>${sourceLink(data.sources, p.sourceId)}: ${esc(p.saysVi)}</li>`).join('')}</ul><p><b>Đã chọn:</b> ${esc(d.ourChoiceVi)} ${esc(d.whyVi)}</p></details>`).join('')}`;
}

function viewRejected(data) {
  return `<p>Những tên hay gặp nhưng không nói người chơi làm gì, hoặc là nhiều thể loại ghép lại.</p>${table(['Tên', 'Vì sao', 'Chuyển về đâu'], data.rejected.map(r => [`<b>${esc(r.nameVi)}</b>`, esc(r.whyVi), esc(r.goesToVi)]))}`;
}

function viewStress(data) {
  const name = id => esc(data.genres.find(g => g.id === id)?.nameVi || id), order = {'không khớp': 0, 'mơ hồ': 1, 'rõ': 2}, t = data.stressTestTotals;
  return `<p>Thử xếp ${t.total} game thật: ${t['rõ']} game vào gọn, ${t['mơ hồ']} game lưng chừng, ${t['không khớp']} game không khớp trọn mục nào.</p>${table(['Game', 'Kết quả', 'Thể loại chính', 'Ghi chú'], [...data.stressTest].sort((a, b) => order[a.result] - order[b.result]).map(s => [esc(s.game), `<span class="tag ${s.result === 'rõ' ? 'good' : 'wait'}">${esc(s.result)}</span>`, s.primary ? name(s.primary) : 'Không có', esc(s.note)]))}
  <h2>Khi không khớp thì harness làm gì</h2><p>${esc(data.noMatch.whenVi)}</p>${list(data.noMatch.tellOwnerVi)}`;
}

function viewSources(data) {
  return `<h2>Chưa kiểm được</h2>${list(data.unverified)}<h2>Nguồn đã mở (${data.sources.length})</h2>${table(['Nguồn', 'Chia thể loại thế nào'], data.sources.map(s => [openLink(s.url, s.title), esc(s.howItDividesVi || '')]))}`;
}

function tabSummary({genre, profile}) {
  if (!profile) return `<p class="lead">${esc(genre.oneLineVi)}</p><h2>Người chơi tìm cảm giác gì</h2><p>${esc(genre.feelingVi)}</p><h2>Vòng chơi chính</h2><p>${esc(genre.loopVi)}</p><h2>Điều làm khó</h2><p>${esc(genre.pressureVi)}</p>`;
  return `<p class="lead">${esc(profile.summaryVi)}</p><h2>Vòng chơi chính</h2><ol>${profile.coreLoop.stepsVi.map(s => `<li>${esc(s)}</li>`).join('')}</ol><p><b>Điều làm khó:</b> ${esc(genre.pressureVi)}</p>${claims(profile, profile.coreLoop.claims)}<h2>Người chơi tìm cảm giác gì</h2>${claims(profile, profile.feelings)}`;
}

function tabSigns({genre, profile, data}) {
  const signs = profile
    ? table(['Dấu hiệu bắt buộc', 'Cách kiểm', 'Điểm'], profile.mustHaveSigns.map(s => [`<b>${esc(s.signVi)}</b>`, esc(s.howToCheckVi), `<b>${esc(s.points)}</b><br><small>${esc(s.whyPointsVi)}</small>`]))
      + `<h2>Dấu hiệu hay gặp</h2>${table(['Dấu hiệu', 'Điểm'], profile.commonSigns.map(s => [esc(s.signVi) + proof(profile, s), `<b>${esc(s.points)}</b><br><small>${esc(s.whyPointsVi)}</small>`]))}`
    : `<h2>Dấu hiệu bắt buộc</h2>${list(genre.mustHaveSignsVi)}`;
  const subtypes = genre.commonSubtypes.map(s => [esc(s.nameVi || s), esc(s.exampleGame || '')]);
  return `${signs}<h2>Dễ nhầm với</h2>${table(['Thể loại', 'Phân biệt bằng gì'], (profile || genre).confusedWith.map(c => [`<a href="#/genre/${esc(c.id)}">${esc(data.genres.find(g => g.id === c.id)?.nameVi || c.id)}</a>`, esc(c.howToTellVi)]))}<h2>Nhánh con</h2>${table(['Nhánh', 'Ví dụ'], subtypes)}`;
}

function tabExamples({genre, profile, images}) {
  const pictures = `<div class="cards">${genre.examples.map(e => `<div class="card">${picture(images, e)}<span class="b"><b>${openLink(e.url, e.title)}</b><span>${esc(e.whyVi)}</span><small>${esc(e.year || 'Năm: chưa kiểm')}</small></span></div>`).join('')}</div>`;
  if (!profile) return pictures;
  return `${pictures}<h2>Vì sao thành công</h2>${profile.goodExamples.map(e => `<details open><summary>${esc(e.title)} (${esc(e.year)})</summary><p>${esc(e.whatItDoesVi)} ${openLink(e.url, 'Mở trang')}</p>${claims(profile, e.whyItWorked)}</details>`).join('')}
  <h2>Game gặp khó và bài học</h2>${profile.failedExamples.length ? profile.failedExamples.map(e => `<details open><summary>${esc(e.title)} (${esc(e.year)})</summary><p>${esc(e.whatHappenedVi)} ${openLink(e.url, 'Mở trang')}</p><p><b>Bài học:</b> ${esc(e.lessonVi)}${proof(profile, e)}</p></details>`).join('') : `<p>${esc(profile.noFailedReasonVi)}</p>`}`;
}

function tabCraft({profile}) {
  return `<h2>UI</h2>${claims(profile, profile.ui)}<h2>Cách kể chuyện</h2>${claims(profile, profile.storytelling)}<h2>Điều khiển</h2>${claims(profile, profile.controls)}`;
}

function tabMistakes({profile}) {
  const slop = profile.aiSlopVersion;
  return `<h2>Bản AI slop trông thế nào</h2><p>${esc(slop.descriptionVi)} ${unchecked(slop.status)}</p><div class="two"><div><h3>Dấu hiệu nhận ra</h3>${list(slop.tellsVi)}</div><div><h3>Nên làm gì thay vào</h3>${list(slop.insteadVi)}</div></div>
  <h2>Lỗi hay gặp</h2>${table(['Lỗi', 'Người chơi thấy gì', 'Cách phát hiện'], profile.commonMistakes.map(m => [esc(m.mistakeVi) + proof(profile, m), esc(m.effectOnPlayerVi), esc(m.howToSpotVi)]))}`;
}

function tabPrototype({genre, profile}) {
  if (!profile) return `<p class="lead">${FIT[genre.prototypeFit.level]}</p><p>${esc(genre.prototypeFit.whyVi)} ${unchecked(genre.prototypeFit.status)}</p>`;
  const level = profile.difficultyForAiUser, first = profile.firstPrototype;
  return `<h2>Câu hỏi bản thử phải trả lời</h2><p class="lead">${esc(first.questionToAnswerVi)}</p><div class="two"><div><h3>Làm</h3>${list(first.buildVi)}</div><div><h3>Để lại sau</h3>${list(first.leaveOutVi)}</div></div>
  <h2>Khó tới đâu cho một người dùng AI</h2><p>${esc(level.levelVi)} ${unchecked(level.status)}</p><div class="two"><div><h3>Phần dễ</h3>${list(level.easyPartsVi)}</div><div><h3>Phần khó</h3>${list(level.hardPartsVi)}</div></div>`;
}

function tabSources({genre, profile, data}) {
  if (!profile) return `<p>Các nguồn có nhắc tới thể loại này. Phần mô tả do AI viết từ hiểu biết chung, chưa có nguồn cho từng câu.</p><ul>${genre.sourceIds.map(id => `<li>${sourceLink(data.sources, id)}</li>`).join('')}</ul>`;
  return `<h2>Chưa kiểm</h2>${list(profile.unverified.map(u => typeof u === 'string' ? u : u.textVi || JSON.stringify(u)))}<h2>Nguồn đã mở (${profile.sources.length})</h2>${table(['Nguồn', 'Nói gì'], profile.sources.map(s => [openLink(s.url, s.title), esc(s.whatItSaysVi)]))}`;
}

function loadResearch() { return [loadFile('/research/step-1/genres.json'), loadFile('/research/step-1/images.json')]; }
function toTabs(tabs) { return Object.entries(tabs).map(([id, [name]]) => ({id, name})); }
function claims(profile, items) { return `<ul class="claims">${items.map(c => `<li>${esc(c.textVi)}${proof(profile, c)}</li>`).join('')}</ul>`; }
function unchecked(status) { return status && status !== 'có nguồn' ? `<span class="tag wait">${esc(status)}</span>` : ''; }
function sourceLink(sources, id) { const s = sources.find(x => x.id === id); return s ? openLink(s.url, s.title) : esc(id); }

function proof(profile, item) {
  const links = (item.sourceIds || []).filter(id => profile.sources.some(s => s.id === id)).map(id => sourceLink(profile.sources, id));
  return `${links.length ? `<small class="proof">Nguồn: ${links.join('; ')}</small>` : ''}${unchecked(item.status) ? ` ${unchecked(item.status)}` : ''}`;
}

function findImage(images, example) { return images[decodeURIComponent(example.url.split('/').pop()).replaceAll('_', ' ')]; }
export function findGenreImage(genre, images) { return genre.examples.map(e => findImage(images, e)).filter(Boolean).sort((a, b) => (a.kindVi === 'ảnh lúc chơi' ? 0 : 1) - (b.kindVi === 'ảnh lúc chơi' ? 0 : 1))[0]?.src || ''; }
function rankImage(images, example) { const i = findImage(images, example); return !i ? 2 : i.kindVi === 'ảnh lúc chơi' ? 0 : 1; }
function picture(images, example) {
  const i = findImage(images, example);
  return i ? `<img${i.kindVi === 'ảnh lúc chơi' ? '' : ' class="art"'} loading="lazy" referrerpolicy="no-referrer" src="${esc(i.src)}" alt="${esc(example.title)}, ${esc(i.kindVi)}">` : '<span class="noimg">Không có ảnh</span>';
}
