// Files of an empty game folder. The harness fills them in step order.
const STEPS = ['Ý tưởng', 'Định vị thể loại', 'Chọn hướng', 'Vòng chơi chính', 'Bản thử hình khối', 'Anh chơi thử', 'Sửa hoặc bỏ', 'Cốt chuyện, UI, hình ảnh', 'Bản thử đầy đủ hơn', 'Lưu'];
const TABS = [
  ['tong-quan', 'Tổng quan', 'overview'], ['the-loai', 'Thể loại', 'genre', '01-huong-choi.md'], ['gameplay', 'Gameplay', 'doc', '02-gameplay.md'],
  ['choi-thu', 'Chơi thử', 'play'], ['cot-chuyen', 'Cốt chuyện', 'doc', '03-cot-chuyen.md'], ['man-hinh', 'Màn hình', 'doc', '04-man-hinh.md'],
  ['hinh-tieng', 'Hình và tiếng', 'assets', '05-hinh-va-tieng.md'], ['cat-bo', 'Cắt bỏ và rủi ro', 'doc', '06-cat-bo-va-rui-ro.md'],
  ['phan-bien', 'Phản biện', 'reviews'], ['ghi-chu', 'Nhận xét của anh', 'notes']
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

export function toSlug(text) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
}
