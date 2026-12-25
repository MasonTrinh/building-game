import {test, before, after} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, mkdir, writeFile, readFile, rm} from 'node:fs/promises';
import {request} from 'node:http';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {startServer} from './server.mjs';
import {toSlug} from './new-game.mjs';
import {renderMarkdown} from './public/markdown.js';

let root, server, base;

before(async () => {
  root = await mkdtemp(join(tmpdir(), 'game-web-'));
  await mkdir(join(root, 'games')); await mkdir(join(root, 'knowledge', 'genres'), {recursive: true});
  await writeFile(join(root, '.env'), 'SECRET=1'); await writeFile(join(root, 'games', '.env'), 'SECRET=1');
  server = await startServer(0, root);
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => { server.close(); await rm(root, {recursive: true}); });

const post = (path, body, headers = {}) => fetch(base + path, {method: 'POST', headers: {'content-type': 'application/json', ...headers}, body: JSON.stringify(body)});
const raw = (path, headers = {}) => new Promise(done => request({host: '127.0.0.1', port: server.address().port, path, headers}, res => { res.resume(); done(res.statusCode); }).end());

test('creates a game folder, reads it back and refuses a duplicate', async () => {
  const made = await post('/api/games', {title: 'Đèn & Biển', idea: 'Soi thuyền'});
  assert.equal(made.status, 201); assert.deepEqual(await made.json(), {slug: 'den-bien'});
  const game = await (await fetch(`${base}/api/games/den-bien`)).json();
  assert.equal(game.oneLineVi, 'Soi thuyền'); assert.equal(game.tabs.length, 10);
  assert.equal((await post('/api/games', {title: 'Đèn biển', idea: 'x'})).status, 409);
  assert.deepEqual(await (await post('/api/games', {title: 'Đèn biển', folder: 'Sea Lamp', idea: 'x'})).json(), {slug: 'sea-lamp'});
});

test('keeps every note when several are saved at once', async () => {
  await post('/api/games', {title: 'Ghi chú', idea: 'x'});
  await Promise.all([1, 2, 3, 4, 5].map(n => post('/api/games/ghi-chu/notes', {feeling: 'chán', text: `câu ${n}`})));
  assert.equal(JSON.parse(await readFile(join(root, 'games/ghi-chu/notes.json'), 'utf8')).length, 5);
});

test('lists reports with their titles, and works when there are none', async () => {
  assert.deepEqual(await (await fetch(`${base}/api/reports`)).json(), {reports: [], sources: [], decisions: []});
  await mkdir(join(root, 'reports')); await writeFile(join(root, 'reports', '01-a.md'), '# Tiến độ\n\nXong');
  const {reports} = await (await fetch(`${base}/api/reports`)).json();
  assert.equal(reports[0].title, 'Tiến độ'); assert.equal(reports[0].id, '01-a');
});

test('does not serve files outside the public folders', async () => {
  for (const path of ['/games/../.env', '/games/%2e%2e/.env', '/games/.env', '/games/..%2f..%2f.env', '/.env', '/web/server.mjs']) assert.notEqual(await raw(path), 200, path);
});

test('saves a world idea, lists it, and keeps a picture only for a place that exists', async () => {
  assert.deepEqual(await (await fetch(`${base}/api/worlds`)).json(), []);
  assert.deepEqual(await (await post('/api/worlds', {title: 'Đảo Mây', folder: 'cloud isle', idea: 'Đảo trôi'})).json(), {slug: 'cloud-isle'});
  assert.equal((await post('/api/worlds', {title: 'Đảo Mây', folder: 'cloud isle', idea: 'x'})).status, 409);
  const file = join(root, 'worlds/cloud-isle/world.json');
  await writeFile(file, JSON.stringify({...JSON.parse(await readFile(file, 'utf8')), maps: [{id: 'harbour', name: 'Harbour'}]}));
  const image = `data:image/jpeg;base64,${Buffer.from('jpeg').toString('base64')}`, send = body => post('/api/worlds/cloud-isle/pictures', body);
  assert.equal((await send({map: 'harbour', image})).status, 201);
  assert.equal(await (await fetch(`${base}/pictures/cloud-isle/harbour.jpg`)).text(), 'jpeg');
  assert.equal((await (await fetch(`${base}/api/worlds`)).json())[0].maps[0].picture, true);
  assert.equal((await send({map: '../../../evil', image})).status, 404);
  assert.equal((await send({map: 'harbour', image: 'data:text/html;base64,AAAA'})).status, 400);
  assert.equal((await post('/api/worlds/..%2fgames/pictures', {map: 'harbour', image})).status, 404);
});

test('refuses requests coming from another website', async () => {
  assert.equal(await raw('/api/games', {host: 'evil.example'}), 403);
  assert.equal((await post('/api/games', {title: 'a', idea: 'b'}, {origin: 'https://evil.example'})).status, 403);
  assert.equal((await post('/api/games', {title: 'a', idea: 'b'}, {'content-type': 'text/plain'})).status, 403);
});

test('makes readable folder names', () => assert.equal(toSlug('  Một luồng đèn! '), 'mot-luong-den'));

test('markdown escapes html and draws tables', () => {
  const html = renderMarkdown('# <script>\n\n| A | B |\n|---|---|\n| **x** | y |');
  assert.ok(!html.includes('<script>')); assert.ok(html.includes('<td><strong>x</strong></td>'));
});

test('markdown shows pictures only from the assets folder', () => {
  assert.match(renderMarkdown('![Ao](assets/scene-pond.svg)', '/games/demo'), /src="\/games\/demo\/assets\/scene-pond\.svg"/);
  assert.doesNotMatch(renderMarkdown('![x](https://example.com/a.svg)', '/games/demo'), /<img/);
  assert.doesNotMatch(renderMarkdown('![x](assets/../secret.svg)', '/games/demo'), /<img/);
});

test('markdown embeds only scenes of the same game', () => {
  assert.match(renderMarkdown('![Làng](scene:village)', '/games/demo'), /<iframe[^>]+src="\/games\/demo\/scenes\/index\.html\?scene=village"/);
  assert.doesNotMatch(renderMarkdown('![x](scene:../../evil)', '/games/demo'), /<iframe/);
});
