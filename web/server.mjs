// Local library: every world is one folder in worlds/, every game one folder in games/. Listens on this machine only.
import {createServer} from 'node:http';
import {readFile, readdir, writeFile, mkdir, stat} from 'node:fs/promises';
import {extname, join, normalize, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildNewGame, buildNewWorld, toSlug} from './new-game.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PORT = Number(process.env.PORT) || 4310;
const PUBLIC_FOLDERS = {worlds: 'worlds', pictures: '.pictures', games: 'games', knowledge: 'knowledge', research: 'research', reports: 'reports', app: join('web', 'public')};
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.md': 'text/plain'};

export function startServer(port = PORT, root = ROOT) {
  const server = createServer((req, res) => handle(req, res, root).catch(error => {
    if (!error.status) console.error(req.method, req.url, error);
    respond(res, error.status || 500, {error: error.status ? error.message : 'Lỗi trên máy, xem cửa sổ đang chạy web.'});
  }));
  return new Promise((resolve, reject) => server.once('error', reject).listen(port, '127.0.0.1', () => resolve(server)));
}

async function handle(req, res, root) {
  if (!isLocalRequest(req)) throw fail(403, 'Chỉ mở được từ máy này.');
  const path = decodePath(req.url), parts = path.split('/').filter(Boolean);
  if (parts[0] === 'api') return handleApi(req, res, root, parts.slice(1));
  if (req.method !== 'GET') throw fail(405, 'Không hỗ trợ.');
  if (!parts.length) return sendFile(res, join(root, 'web', 'public', 'index.html'));
  const folder = PUBLIC_FOLDERS[parts[0]];
  if (!folder) throw fail(404, 'Không có trang này.');
  return sendFile(res, resolveInside(join(root, folder), parts.slice(1).join('/')));
}

async function handleApi(req, res, root, [kind, slug, action]) {
  if (kind === 'genres' && req.method === 'GET') return respond(res, 200, await listProfiles(root));
  if (kind === 'reports' && req.method === 'GET') return respond(res, 200, await readReports(root));
  if (kind === 'worlds') return handleWorlds(req, res, root, slug, action);
  if (kind !== 'games') throw fail(404, 'Không có trang này.');
  if (req.method === 'GET' && !slug) return respond(res, 200, await listGames(root));
  if (req.method === 'POST' && !slug) return respond(res, 201, await createFolder(root, 'games', await readBody(req), buildNewGame));
  const folder = await findGame(root, slug);
  if (req.method === 'GET' && !action) return respond(res, 200, await readGame(folder, slug));
  if (req.method === 'POST' && action === 'notes') return respond(res, 201, await addNote(folder, await readBody(req)));
  throw fail(404, 'Không có trang này.');
}

async function handleWorlds(req, res, root, slug, action) {
  if (req.method === 'GET' && !slug) return respond(res, 200, await listWorlds(root));
  if (req.method === 'POST' && !slug) return respond(res, 201, await createFolder(root, 'worlds', await readBody(req), buildNewWorld));
  if (req.method === 'POST' && action === 'pictures') return respond(res, 201, await savePicture(root, slug, await readBody(req, 1e6)));
  throw fail(404, 'Không có trang này.');
}

// worlds/kit holds the shared code and has no world.json, so it is not listed.
async function listWorlds(root) {
  const entries = await readdir(join(root, 'worlds'), {withFileTypes: true}).catch(() => []);
  const worlds = await Promise.all(entries.filter(e => e.isDirectory()).map(async ({name}) => {
    const world = await readJson(join(root, 'worlds', name, 'world.json'), null);
    return world && {...world, slug: name, maps: await Promise.all(world.maps.map(async m => ({...m, picture: await exists(join(root, '.pictures', name, `${m.id}.jpg`))})))};
  }));
  return worlds.filter(Boolean);
}

// The 3D page sends a picture of itself. Pictures are made again on every opening, so they stay out of git.
async function savePicture(root, slug, {map, image}) {
  const known = slug === 'kit' ? map === 'objects' : (await listWorlds(root)).some(w => w.slug === slug && w.maps.some(m => m.id === map));
  if (!known) throw fail(404, 'Không có nơi này.');
  const data = typeof image === 'string' && image.match(/^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/)?.[1];
  if (!data) throw fail(400, 'Ảnh không đúng dạng.');
  const folder = resolveInside(join(root, '.pictures'), slug);
  await mkdir(folder, {recursive: true});
  await writeFile(resolveInside(folder, `${map}.jpg`), Buffer.from(data, 'base64'));
  return {saved: true};
}

async function listGames(root) {
  const entries = await readdir(join(root, 'games'), {withFileTypes: true});
  const games = await Promise.all(entries.filter(e => e.isDirectory()).map(async ({name}) => {
    const game = await readJson(join(root, 'games', name, 'game.json'), null);
    return game && {slug: name, title: game.title, statusVi: game.statusVi, version: game.version, sample: Boolean(game.sample), oneLineVi: game.oneLineVi, cover: game.cover || null, tabs: (game.tabs || []).map(({id, nameVi}) => ({id, nameVi}))};
  }));
  return games.filter(Boolean);
}

async function listProfiles(root) {
  const folder = join(root, 'knowledge', 'genres');
  const files = (await readdir(folder)).filter(f => f.endsWith('.json')).sort();
  return Promise.all(files.map(f => readJson(join(folder, f))));
}

// Reports are for the owner. Sources are the long working notes the agents wrote.
async function readReports(root) {
  const read = async (folder, file) => {
    const text = await readFile(join(root, folder, file), 'utf8');
    return {id: file.replace(/\.md$/, ''), path: `${folder}/${file}`, title: text.match(/^# (.+)$/m)?.[1] || file, text};
  };
  const list = async folder => (await readdir(join(root, folder)).catch(() => [])).filter(f => f.endsWith('.md')).sort();
  const collect = async folders => (await Promise.all(folders.map(async f => Promise.all((await list(f)).map(file => read(f, file)))))).flat();
  return {
    reports: await collect(['reports']),
    sources: await collect(['research/step-1', 'knowledge/genres']),
    decisions: await readJson(join(root, 'decisions.json'), [])
  };
}

async function readGame(folder, slug) {
  const game = await readJson(join(folder, 'game.json'));
  const docs = {};
  for (const tab of game.tabs) if (tab.file) docs[tab.file] = await readFile(resolveInside(folder, tab.file), 'utf8').catch(() => '');
  const reviewFiles = (await readdir(join(folder, 'reviews')).catch(() => [])).filter(f => f.endsWith('.json')).sort();
  return {
    ...game, slug, docs,
    reviews: await Promise.all(reviewFiles.map(f => readJson(join(folder, 'reviews', f)))),
    notes: await readJson(join(folder, 'notes.json'), []),
    assets: await readJson(join(folder, 'assets', 'assets.json'), null),
    simulation: await readJson(join(folder, 'prototype', 'simulation.json'), null),
    hasPrototype: await exists(join(folder, 'prototype', 'index.html')),
    hasSounds: await exists(join(folder, 'assets', 'sounds.js'))
  };
}

async function createFolder(root, kind, body, buildFiles) {
  const title = cleanText(body.title, 80), idea = cleanText(body.idea, 2000);
  if (!title || !idea) throw fail(400, 'Cần tên và ý tưởng.');
  const slug = toSlug(cleanText(body.folder, 60) || title);
  if (!slug) throw fail(400, 'Tên cần có chữ hoặc số.');
  const folder = join(root, kind, slug);
  if (await exists(folder)) throw fail(409, 'Đã có thư mục trùng tên này.');
  await mkdir(folder, {recursive: true});
  for (const [name, content] of Object.entries(buildFiles(title, idea))) await writeFile(join(folder, name), content, {flag: 'wx'});
  return {slug};
}

let noteQueue = Promise.resolve();
// Notes are written one after another so two quick saves cannot drop one.
function addNote(folder, body) {
  const text = cleanText(body.text, 4000), feeling = ['thích', 'chán', 'rối', 'khác'].includes(body.feeling) ? body.feeling : 'khác';
  if (!text) throw fail(400, 'Nhận xét đang trống.');
  const save = async () => {
    const file = join(folder, 'notes.json'), notes = await readJson(file, []), {version} = await readJson(join(folder, 'game.json'));
    const note = {at: new Date().toISOString(), version, feeling, text};
    await writeFile(file, JSON.stringify([...notes, note], null, 1));
    return note;
  };
  noteQueue = noteQueue.catch(() => {}).then(save);
  return noteQueue;
}

async function findGame(root, slug) {
  const folder = resolveInside(join(root, 'games'), slug);
  if (slug !== toSlug(slug) || !await exists(join(folder, 'game.json'))) throw fail(404, 'Không có game này.');
  return folder;
}

export function resolveInside(base, path) {
  const full = normalize(join(base, path));
  if (!full.startsWith(normalize(base) + sep) || full.split(sep).some(p => p.startsWith('.env'))) throw fail(403, 'Không được mở file này.');
  return full;
}

// Stops other websites open in the browser from reading or writing here.
function isLocalRequest(req) {
  const host = (req.headers.host || '').replace(/:\d+$/, '');
  if (!['localhost', '127.0.0.1'].includes(host)) return false;
  if (req.method === 'GET') return true;
  return req.headers['content-type']?.startsWith('application/json') && (!req.headers.origin || new URL(req.headers.origin).host === req.headers.host);
}

async function sendFile(res, file) {
  const content = await readFile(file).catch(() => { throw fail(404, 'Không có file này.'); });
  res.writeHead(200, {'content-type': `${TYPES[extname(file)] || 'application/octet-stream'}; charset=utf-8`, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff'});
  res.end(content);
}

async function readBody(req, limit = 20000) {
  let text = '';
  for await (const chunk of req) { text += chunk; if (text.length > limit) throw fail(413, 'Dài quá.'); }
  try { return JSON.parse(text) ?? {}; } catch { throw fail(400, 'Dữ liệu gửi lên không đọc được.'); }
}

async function readJson(file, fallback) {
  try { return JSON.parse(await readFile(file, 'utf8')); } catch (error) {
    if (error.code === 'ENOENT' && fallback !== undefined) return fallback;
    throw error;
  }
}

function decodePath(url) { try { return decodeURIComponent(url.split('?')[0]); } catch { throw fail(400, 'Đường dẫn sai.'); } }
function exists(path) { return stat(path).then(() => true, () => false); }
function cleanText(value, max) { return typeof value === 'string' ? value.trim().slice(0, max) : ''; }
function fail(status, message) { return Object.assign(new Error(message), {status}); }
function respond(res, status, body) { res.writeHead(status, {'content-type': 'application/json; charset=utf-8'}); res.end(JSON.stringify(body)); }

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  startServer().then(() => console.log(`Mở http://localhost:${PORT}`), error => {
    console.error(error.code === 'EADDRINUSE' ? `Cổng ${PORT} đang bận. Web có thể đã chạy sẵn, thử mở http://localhost:${PORT}` : error);
    process.exit(1);
  });
}
