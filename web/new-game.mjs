// Files of an empty game or world folder. The harness fills them in step order.
const STEPS = ['Ý tưởng', 'Định vị thể loại', 'Chọn hướng', 'Vòng chơi chính', 'Bản thử hình khối', 'Anh chơi thử', 'Sửa hoặc bỏ', 'Cốt chuyện, UI, hình ảnh', 'Bản thử đầy đủ hơn', 'Lưu'];
const TABS = [
  ['overview', 'Tổng quan', 'overview'], ['genre', 'Thể loại', 'genre', '01-direction.md'], ['gameplay', 'Gameplay', 'doc', '02-gameplay.md'],
  ['play', 'Chơi thử', 'play'], ['story', 'Cốt chuyện', 'doc', '03-story.md'], ['screens', 'Màn hình', 'doc', '04-screens.md'],
  ['art', 'Hình và tiếng', 'assets', '05-art-and-sound.md'], ['cuts', 'Cắt bỏ và rủi ro', 'doc', '06-cuts-and-risks.md'],
  ['reviews', 'Phản biện', 'reviews'], ['notes', 'Nhận xét của anh', 'notes']
];

export function buildNewGame(title, idea) {
  const tabs = TABS.map(([id, nameVi, kind, file]) => ({id, nameVi, kind, ...(file && {file})}));
  const game = {
    title, version: '0.0', statusVi: 'Mới có ý tưởng', oneLineVi: idea, facts: [],
    steps: STEPS.map((nameVi, i) => ({nameVi, state: i ? 'todo' : 'now'})),
    tabs, genreMatches: [], axes: [], similar: [], versions: []
  };
  return {'game.json': JSON.stringify(game, null, 1), 'notes.json': '[]', ...Object.fromEntries(tabs.filter(t => t.file).map(t => [t.file, '']))};
}

export function buildNewWorld(title, idea) {
  return {'world.json': JSON.stringify({title, statusVi: 'Mới có ý tưởng', oneLineVi: idea, maps: []}, null, 1)};
}

export function toSlug(text) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
}
