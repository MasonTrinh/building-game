// Objects of the Dong Son age, 4th to 2nd century BC, made to look old, wet and burnt.
import * as THREE from 'three';
import {Kit, SOLID, softBox, stone, limb, noise, smooth, random, between, craft, clock, NOISE} from './craft.js';
import {groundY, waterY, pathDistance, isTaken} from './land.js';

const TAU = Math.PI * 2, POST = 0x4a3b2e, BAMBOO = 0x7a6a48, MAT = 0x6d5b3e, CORD = 0x6a5638, BONE = 0xb8ab90;
const ALONG = {grain: [.35, 2.6, 2.6], vary: .18}, UPRIGHT = {grain: [2.6, .35, 2.6], vary: .18};

// The house drawn on the bronze drums: a roof bent like a boat, both ends flying up, floor on stilts.
export function stiltHouse(s, x, z, {turn = 0, size = 1, floor = 1.6, y = groundY(x, z), ruin = 0, lit = false} = {}) {
  const {kit} = s, L = 2.7, W = 1.55, wall = 1.15, ridge = u => floor + wall + 1.75 + 1.15 * Math.abs(u) ** 2.3, reach = 1.42; kit.at(x, y, z, turn, size);
  for (const a of [-L, -L / 3, L / 3, L]) for (const c of [-W, W]) kit.add(limb([[a + between(-.06, .06), -1.4, c + between(-.05, .05)], [a, floor * .5, c], [a, floor + wall + .1, c]], [.13, .115, .1], {sides: 9, steps: 7, depth: .12}), POST, {moss: .35, vary: .12});
  for (const a of [-L, 0, L]) kit.add(limb([[a, -1.4, 0], [a, floor, 0], [a, ridge(a / L / reach) - .12, 0]], [.14, .12, .08], {sides: 9, steps: 7}), POST, {moss: .3});
  for (const c of [-W, 0, W]) kit.add(limb([[-L - .45, floor - .1, c], [0, floor - .12, c], [L + .45, floor - .1, c]], [.085, .085], {sides: 8, steps: 5}), POST);
  for (let i = 0; i < 46; i++) { if (random() < ruin * .45) continue; const a = -L - .4 + i * (2 * L + .8) / 45; kit.add(limb([[a, floor, -W - .35], [a + between(-.02, .02), floor + .01, 0], [a, floor, W + .35 + between(-.1, .12)]], [.058, .058], {sides: 6, steps: 3}), i % 3 ? BAMBOO : 0x5f5138, {vary: .22}); }
  // Woven walls: flat strips over and under upright sticks. The door is the gap in the front.
  for (const c of [-W, W]) for (let r = 0; r < 10; r++) for (let k = 0; k < 12; k++) { const a = -L + (k + .5) * L / 6; if ((c > 0 && Math.abs(a) < .55) || random() < ruin * .6 * (r / 10 + .3)) continue; kit.add(softBox(L / 6 + .05, .108, .02, .005, .004), (k + r) % 2 ? MAT : 0x7b6847, {at: [a, floor + .08 + r * .112, c + ((k + r) % 2 ? .018 : -.012)], ...ALONG, rot: [0, 0, between(-.03, .03)]}); }
  for (const e of [-L, L]) for (let k = 0; k < 15; k++) { const c = -W + (k + .5) * W / 7.5, top = wall + (1 - Math.abs(c) / W) * 1.5; if (random() < ruin * .5) continue; kit.add(softBox(W / 7.5 + .02, top, .03, .008, .006), k % 2 ? MAT : 0x5d4d36, {at: [e, floor + top / 2, c], rot: [0, 1.571, 0], ...UPRIGHT}); }
  // Roof: a dark shell with thousands of straws laid over it, lowest row first.
  const eave = floor + wall - .28, half = W + .62, at = (u, v, side) => { const top = ridge(u), sag = Math.sin(v * Math.PI) * -.13; return [u * L * reach * (1 + (1 - v) * .1 * Math.abs(u)), top + (eave + .22 * Math.abs(u) ** 2 - top) * v + sag, side * half * v]; };
  const hole = (u, v, side) => ruin && noise(u * 3 + x, v * 3, side * 4 + z) < ruin * .62;
  for (const side of [-1, 1]) {
    const spots = [], tones = [], index = [], nu = 40, nv = 12; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [a, b, c] = at(i / nu * 2 - 1, j / nv, side); spots.push(a, b - .05, c); tones.push(.05, .04, .03); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { if (hole((i + .5) / nu * 2 - 1, (j + .5) / nv, side)) continue; const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; index.push(a, b, c, b, d, c, a, c, b, b, c, d); }
    kit.add(raw(spots, tones, index), null, {vary: 0}); kit.add(straws(at, side, hole), null, {vary: 0, grain: [3, 1, 3]});
  }
  for (const e of [-1, 0, 1]) if (e) for (const side of [-1, 1]) kit.add(limb([[...at(e, 0, side)], [...at(e, .5, side)], [...at(e, 1.06, side)]].map(([a, b, c]) => [a + e * .03, b + .02, c]), [.07, .06, .05], {sides: 7, steps: 8}), POST);
  kit.add(limb(Array.from({length: 9}, (_, i) => { const u = i / 4 - 1; return [u * L * reach * 1.1, ridge(u) + .1, 0]; }), [.09, .13, .13, .09], {sides: 9, steps: 26, depth: .16}), 0x5a4a32, {moss: .5});
  for (const e of [-1, 1]) birdHead(kit, e * L * reach * 1.1, ridge(1) + .1, e);
  for (let i = 0; i < 6; i++) { const t = i / 5; kit.add(limb([[-.38, floor * t - .1, W + 1.55 - t * 1.2], [.38, floor * t - .1, W + 1.55 - t * 1.2]], [.045, .045], {sides: 6, steps: 3}), BAMBOO); } for (const c of [-.34, .34]) kit.add(limb([[c, -.5, W + 1.85], [c, floor * .5, W + .95], [c, floor + .25, W + .2]], [.055, .05], {sides: 7, steps: 5}), POST);
  if (lit) { s.glow.push([kit, x, y + (floor + .5) * size, z, turn]); fireLight(s, x, y + (floor + .75) * size, z, 9, 9); }
}

// One slope of straw: overlapping rows of thin tapered blades, darker with age and at the lower rows.
function straws(at, side, hole) {
  const spots = [], tones = [], index = [], c = new THREE.Color(), old = new THREE.Color(0x3a3024), dry = new THREE.Color(0x83704c), a = new THREE.Vector3(), b = new THREE.Vector3(), across = new THREE.Vector3(), out = new THREE.Vector3();
  for (let row = 10; row >= 0; row--) for (let i = 0; i < 270; i++) {
    const u = between(-1.01, 1.01), v = row / 11 + between(-.02, .03), long = between(.16, .25); if (hole(u, v, side) || hole(u, Math.min(1, v + long), side)) continue;
    a.set(...at(u, Math.max(v, 0), side)); b.set(...at(u + between(-.018, .018), v + long, side)); across.set(1, 0, 0); out.copy(b).sub(a).cross(across).normalize(); if (out.y < 0) out.negate();
    const w = between(.018, .04), lift = between(.02, .07), n = spots.length / 3; c.copy(old).lerp(dry, random() ** 1.7).multiplyScalar(between(.6, 1.1));
    for (const [p, k, h, l] of [[a, 1, .02, .75], [b, .75, lift + .02, 1.1]]) for (const e of [-1, 1]) { spots.push(p.x + e * w * k, p.y + out.y * h - (p === b ? .03 : 0), p.z + out.z * h); tones.push(c.r * l, c.g * l, c.b * l); }
    index.push(...(side > 0 ? [n, n + 2, n + 1, n + 1, n + 2, n + 3] : [n, n + 1, n + 2, n + 1, n + 3, n + 2]));
  }
  return raw(spots, tones, index);
}

function birdHead(kit, x, y, way) { kit.add(limb([[x, y, 0], [x + way * .22, y + .3, 0], [x + way * .42, y + .42, 0], [x + way * .62, y + .3, 0], [x + way * .95, y + .16, 0]], [.11, .09, .12, .06, .012], {sides: 9, steps: 16}), POST); for (const e of [-1, 1]) kit.add(new THREE.TorusGeometry(.055, .018, 6, 12), 0x8a7a58, {at: [x + way * .43, y + .44, e * .1]}); }

// A hollowed trunk. As a boat it floats; with a lid it is the coffin the dead were buried in.
export function trunkBoat(kit, x, y, z, {turn = 0, long = 4.7, wide = .39, lid = null, color = 0x4d3d2f, roll = 0} = {}) {
  const shell = (top, thick) => { const spots = [], tones = [], index = [], nu = 36, nv = 18; for (const inner of [0, 1]) for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu * 2 - 1, end = Math.max(0, 1 - Math.abs(u) ** (inner ? 9 : 14)) ** .45, a = Math.PI + j / nv * Math.PI, r = (wide - inner * thick) * (.35 + .65 * end), k = .55 + noise(u * 9, a * 5, inner * 7) * .7; spots.push(u * (long / 2 - inner * .2), (Math.sin(a) * r * .92 + (inner ? 0 : 0)) * (top ? -.8 : 1), Math.cos(a) * r * (top ? -1 : 1)); tones.push(k, k, k); }
    const row = nu + 1, layer = row * (nv + 1); for (const inner of [0, 1]) for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = inner * layer + j * row + i; index.push(...(inner ? [q, q + row, q + 1, q + 1, q + row, q + row + 1] : [q, q + 1, q + row, q + 1, q + row + 1, q + row])); }
    for (const j of [0, nv]) for (let i = 0; i < nu; i++) { const q = j * row + i, w = q + layer; index.push(...(j ? [q, q + 1, w, q + 1, w + 1, w] : [q, w, q + 1, q + 1, w, w + 1])); }
    const g = raw(spots, tones, index), t = new THREE.Color(color), c = g.attributes.color; for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) * t.r, c.getY(i) * t.g, c.getZ(i) * t.b); return g; };
  const old = kit.base.clone(); kit.at(x, y, z, turn); kit.base.multiply(new THREE.Matrix4().makeRotationX(roll));
  kit.add(shell(false, .07), null, {grain: [.4, 3, 3], moss: .25, vary: .05}); if (lid) kit.add(shell(true, .07), null, {at: lid.at ?? [0, .02, 0], rot: lid.rot ?? [0, 0, 0], grain: [.4, 3, 3], moss: .4, vary: .05});
  if (!lid) kit.add(limb([[long * .1, .1, -.5], [long * .06, .32, .1], [-long * .05, .3, .9]], [.022, .025, .02], {sides: 6, steps: 5}), POST);
  if (lid) for (const e of [-.3, .3]) if (!lid.at) kit.add(new THREE.TorusGeometry(wide * .97, .022, 6, 22).rotateY(Math.PI / 2).scale(1, .9, 1), CORD, {at: [long * e, 0, 0]});
  kit.base.copy(old); return kit;
}

// Bronze drum: wide shoulder, straight waist, flared foot, four handles. The face carries a star of fourteen points and sixteen rings.
export function bronzeDrum(radius, {glow = 1, light = 0xffa648} = {}) {
  const outline = [[.001, 1.55], [.93, 1.55], [1, 1.54], [1.005, 1.5], [.95, 1.47], [.99, 1.36], [1.05, 1.2], [1.04, 1.06], [.96, .93], [.84, .84], [.79, .78], [.78, .55], [.8, .36], [.86, .24], [.96, .1], [1.02, .01], [1, 0], [.96, .02], [.8, .22], [.74, .5]].map(([r, y]) => new THREE.Vector2(r * radius, y * radius * .82));
  const face = drawFace(), side = drawSide(), group = new THREE.Group(), top = 1.55 * radius * .82;
  const patina = {color: 0x59624e, metalness: .72, roughness: .55, envMapIntensity: 1.5};
  const body = new THREE.Mesh(new THREE.LatheGeometry(outline, 120), new THREE.MeshStandardMaterial({...patina, side: THREE.DoubleSide, map: side.color, bumpMap: side.height, bumpScale: 5}));
  const plate = new THREE.Mesh(new THREE.CircleGeometry(radius * .985, 120).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({...patina, map: face.color, bumpMap: face.height, bumpScale: 6, emissive: new THREE.Color(light), emissiveMap: face.light, emissiveIntensity: glow * 5})); plate.position.y = top + .006 * radius;
  const kit = new Kit(); for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i > 1 ? Math.PI : 0) + (i % 2 ? .32 : -.32) + .4; kit.at(0, 0, 0, a).add(limb([[1.0, .98, 0], [1.16, .9, 0], [1.1, .7, 0], [.8, .58, 0]].map(p => p.map(v => v * radius * .82 * 1.12)), [.05 * radius, .055 * radius, .05 * radius], {sides: 8, steps: 14}), 0x5a6350, {vary: .02}); }
  const handles = kit.mesh(new THREE.MeshStandardMaterial({...patina, vertexColors: true, color: 0xffffff}));
  for (const m of [body, plate]) m.castShadow = m.receiveShadow = true; group.add(body, plate, handles);
  return group;
}

const page = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', {willReadFrequently: true}); x.fillStyle = '#808080'; x.fillRect(0, 0, w, h); return [c, x]; };
const texture = (c, color = false) => { const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping; if (color) t.colorSpace = THREE.SRGBColorSpace; return t; };
function drawFace() {
  const N = 2048, m = N / 2, [c, x] = page(N, N), [lc, l] = page(N, N); l.fillStyle = '#000'; l.fillRect(0, 0, N, N); x.translate(m, m); l.translate(m, m); x.strokeStyle = x.fillStyle = '#e6e6e6';
  const star = p => { p.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, r = i % 2 ? 78 : 232; p.lineTo(Math.cos(a) * r, Math.sin(a) * r); } p.closePath(); p.fill(); p.beginPath(); p.arc(0, 0, 92, 0, TAU); p.fill(); };
  star(x); l.fillStyle = '#fff'; star(l); l.fillStyle = '#6a3a14'; for (let i = 0; i < 14; i++) { const a = (i + .5) / 14 * TAU; l.beginPath(); l.arc(Math.cos(a) * 205, Math.sin(a) * 205, 13, 0, TAU); l.fill(); }
  const rings = [250, 275, 300, 345, 372, 398, 520, 546, 572, 690, 716, 742, 868, 894, 922, 980, 1012]; for (const r of rings) { x.lineWidth = 5; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke(); } l.strokeStyle = '#1d0f05'; l.lineWidth = 5; for (const r of rings.slice(0, 6)) { l.beginPath(); l.arc(0, 0, r, 0, TAU); l.stroke(); }
  const around = (n, r, draw) => { for (let i = 0; i < n; i++) { x.save(); x.rotate(i / n * TAU); x.translate(r, 0); draw(i); x.restore(); } };
  for (const [n, r] of [[90, 287], [140, 559], [180, 729], [220, 881]]) around(n, r, () => x.fillRect(-9, -2.5, 18, 5));
  for (const [n, r, s] of [[52, 385, 9], [96, 908, 10], [70, 322, 9]]) around(n, r, () => { x.lineWidth = 3; x.beginPath(); x.arc(0, 0, s, 0, TAU); x.stroke(); x.beginPath(); x.arc(0, 0, 3, 0, TAU); x.fill(); });
  // Houses and people with feather crowns, then a ring of flying birds.
  around(4, 458, i => { x.rotate(Math.PI / 2); x.lineWidth = 6; if (i % 2) { for (const u of [-70, -30, 10, 50]) feathered(x, u); } else { x.beginPath(); x.moveTo(-88, -46); x.quadraticCurveTo(0, 22, 88, -46); x.moveTo(-60, -20); x.lineTo(-60, 40); x.moveTo(60, -20); x.lineTo(60, 40); x.moveTo(-60, 14); x.lineTo(60, 14); x.stroke(); } });
  around(10, 632, () => { x.rotate(Math.PI / 2); feathered(x, 0); feathered(x, 44); });
  around(18, 806, () => { x.rotate(Math.PI / 2); x.beginPath(); x.moveTo(74, -6); x.lineTo(30, -12); x.lineTo(4, -50); x.lineTo(-10, -44); x.lineTo(0, -8); x.lineTo(-64, -16); x.lineTo(-70, 4); x.lineTo(0, 10); x.lineTo(-12, 42); x.lineTo(4, 46); x.lineTo(28, 8); x.closePath(); x.fill(); });
  around(150, 952, () => { x.beginPath(); x.moveTo(-26, -10); x.lineTo(26, 0); x.lineTo(-26, 10); x.fill(); });
  return {height: texture(c), light: texture(lc, true), color: texture(rust(c), true)};
}
function feathered(x, u) { x.save(); x.translate(u, 0); x.lineWidth = 5; x.beginPath(); x.moveTo(-9, 40); x.lineTo(0, 12); x.lineTo(12, 40); x.moveTo(0, 12); x.lineTo(0, -10); x.moveTo(0, 0); x.lineTo(20, -8); for (const k of [-16, -7, 3, 12]) { x.moveTo(0, -14); x.lineTo(k, -46); } x.stroke(); x.restore(); }
function drawSide() {
  const [c, x] = page(2048, 1024); x.fillStyle = x.strokeStyle = '#e0e0e0'; for (const y of [470, 492, 560, 582, 640, 700, 720, 800, 822]) x.fillRect(0, y, 2048, 5);
  for (let i = 0; i < 200; i++) x.fillRect(i * 10.24, 476, 4, 14); for (let i = 0; i < 120; i++) { x.beginPath(); x.arc(i * 17.07 + 8, 571, 6, 0, TAU); x.lineWidth = 2.5; x.stroke(); }
  for (let i = 0; i < 6; i++) { x.save(); x.translate(i * 341 + 170, 672); x.lineWidth = 6; x.beginPath(); x.moveTo(-120, -20); x.quadraticCurveTo(0, 34, 120, -20); x.stroke(); for (const u of [-60, -20, 20, 60]) { x.save(); x.scale(.6, .5); feathered(x, u * 1.6); x.restore(); } x.restore(); }
  return {height: texture(c), color: texture(rust(c), true)};
}
// Copper green gathers in the low parts, the raised lines are rubbed down to dark gold.
function rust(source) {
  const w = source.width, h = source.height, [c, x] = page(w, h), d = source.getContext('2d').getImageData(0, 0, w, h), a = d.data;
  for (let i = 0; i < w * h; i++) { const u = i % w, v = (i / w) | 0, high = (a[i * 4] - 128) / 102, n = noise(u * .012, v * .012, 3) * .6 + noise(u * .05, v * .05, 8) * .4, green = smooth(.42, .68, n) * (1 - high * .8), k = .55 + noise(u * .2, v * .2, 1) * .4 + high * .55; a[i * 4] = (150 - 82 * green) * k; a[i * 4 + 1] = (128 + 14 * green) * k; a[i * 4 + 2] = (86 + 32 * green) * k; }
  x.putImageData(d, 0, 0); return c;
}

// The tree that asks for one living person a year. Dead, hollow, wrapped in its own roots.
export function graveTree(kit, x, z, {size = 1, bark = 0x4a4038, turn = 0} = {}) {
  const y = groundY(x, z), skin = {moss: .4, vary: .1}, tips = [], dead = {sides: 12, steps: 18, ridges: 4, depth: .16}; kit.at(x, y - .2, z, turn, size);
  kit.add(limb([[0, -.4, 0], [.25, 2, .1], [-.2, 4.6, -.1], [.3, 7.4, .1], [.1, 10.4, 0]], [2.2, 1.55, 1.3, 1.1, .6], {sides: 56, steps: 40, ridges: 11, depth: .17}), bark, skin);
  for (let i = 0; i < 34; i++) { const a = i / 34 * TAU + between(-.1, .1), l = between(2.6, 6.2), h = between(1.4, 6.5), w = between(-.9, .9), p = (q, r, e) => [Math.cos(a + q) * r, e, Math.sin(a + q) * r], down = r => { const c = Math.cos(a + w), q = Math.sin(a + w), ct = Math.cos(turn), st = Math.sin(turn); return (groundY(x + (c * ct + q * st) * r * size, z + (q * ct - c * st) * r * size) - y) / size + .2; };
    kit.add(limb([p(0, 1.1, h), p(w * .3, 1.55, h * .55), p(w * .6, 1.95, h * .16 + .5), p(w, l * .62, down(l * .62) + .12), p(w, l, down(l) - .15)], [between(.1, .2), between(.16, .3), between(.2, .36), between(.12, .2), .03], dead), bark, skin); }
  const branch = (from, dir, long, thick, level) => {
    const mid = from.clone().addScaledVector(dir, long * .5).add(new THREE.Vector3(between(-.2, .2), between(.05, .3), between(-.2, .2)).multiplyScalar(long * .5)), end = from.clone().addScaledVector(dir, long).add(new THREE.Vector3(0, between(-.15, .2) * long, 0));
    kit.add(limb([from.toArray(), mid.toArray(), end.toArray()], [thick, thick * .7, level ? thick * .42 : .015], {sides: level > 1 ? 12 : 7, steps: level > 1 ? 14 : 7, ridges: level > 1 ? 4 : 0, depth: .14}), bark, skin);
    tips.push([end.x, end.y, end.z, level]); if (level) for (let i = 0; i < 3; i++) branch(i ? end : mid, dir.clone().add(new THREE.Vector3(between(-.8, .8), between(-.35, .6), between(-.8, .8))).normalize(), long * between(.5, .72), thick * .42, level - 1);
  };
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + between(-.2, .2); branch(new THREE.Vector3(Math.cos(a) * .5, between(5.8, 9.8), Math.sin(a) * .5), new THREE.Vector3(Math.cos(a), between(.05, .55), Math.sin(a)).normalize(), between(3, 4.6), between(.42, .66), 3); }
  for (const [a, b, c, level] of tips) if (level && random() < .55) { const l = between(1.2, b - 1.5); if (l > 1.2) kit.add(limb([[a, b, c], [a + between(-.15, .15), b - l * .5, c + between(-.15, .15)], [a + between(-.2, .2), b - l, c]], [.025, .016, .005], {sides: 4, steps: 6}), 0x3a322b, {vary: .1}); }
  return tips.map(([a, b, c, level]) => { const v = new THREE.Vector3(a, b, c).applyMatrix4(kit.base); return [v.x, v.y, v.z, level]; });
}

// Bare trees for the distance: three grown shapes, copied many times.
export function deadForest(blocked, {count = 90, from = 14, to = 48, tall = 1, free = () => true, bark = 0x37302a} = {}) {
  const group = new THREE.Group(), kinds = [0, 1, 2].map(() => {
    const kit = new Kit().at(0, 0, 0), grow = (from, dir, long, thick, level) => { const end = from.clone().addScaledVector(dir, long), mid = from.clone().lerp(end, .5).add(new THREE.Vector3(between(-.1, .1), between(-.04, .1), between(-.1, .1)).multiplyScalar(long)); kit.add(limb([from.toArray(), mid.toArray(), end.toArray()], [thick, thick * .8, level ? thick * .6 : .008], {sides: level > 2 ? 11 : 5, steps: level > 2 ? 9 : 4, ridges: level > 2 ? 4 : 0, depth: .14}), bark, {moss: level > 1 ? .4 : 0, vary: .1}); if (!level) return; for (let i = 0; i < 3; i++) grow(i ? end : mid, dir.clone().multiplyScalar(i === 1 ? 1.3 : .7).add(new THREE.Vector3(between(-.8, .8), between(-.05, .55), between(-.8, .8))).normalize(), long * between(.5, .78), thick * (i === 1 ? .6 : .42), level - 1); };
    grow(new THREE.Vector3(0, -.4, 0), new THREE.Vector3(between(-.12, .12), 1, between(-.12, .12)).normalize(), between(3.4, 4.6), between(.24, .36), 4); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; kit.add(limb([[Math.cos(a) * .15, .55, Math.sin(a) * .15], [Math.cos(a) * .4, .08, Math.sin(a) * .4], [Math.cos(a) * .85, -.25, Math.sin(a) * .85]], [.14, .11, .03], {sides: 7, steps: 6}), bark, {moss: .5}); } return [kit.geometry(), []];
  });
  for (let tries = 0, made = 0; tries < 2500 && made < count; tries++) { const a = random() * TAU, r = between(from, to), x = Math.cos(a) * r, z = Math.sin(a) * r; if (groundY(x, z) < waterY(z) + .15 || pathDistance(x, z) < 2 || isTaken(x, z, 1.5) || !free(x, z) || blocked.some(b => Math.hypot(b.x - x, b.z - z) < 1.9)) continue; blocked.push({x, z, r: .5}); kinds[Math.floor(random() * 3)][1].push([x, z, between(.8, 1.5) * tall]); made++; }
  for (const [shape, list] of kinds) { if (!list.length) continue; const mesh = new THREE.InstancedMesh(shape, SOLID(), list.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(); list.forEach(([x, z, k], i) => mesh.setMatrixAt(i, m.compose(new THREE.Vector3(x, groundY(x, z), z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), random() * TAU), new THREE.Vector3(k, k * between(.9, 1.2), k)))); mesh.castShadow = mesh.receiveShadow = true; group.add(mesh); }
  return group;
}

// Cage of bamboo for the yearly offering, hung from a branch. Empty, with the door open.
export function hangingCage(kit, x, y, z, up, size = 1) {
  kit.at(x, y, z, random() * TAU, size); for (const h of [0, .55, 1.1]) kit.add(new THREE.TorusGeometry(.42, .024, 6, 22).rotateX(Math.PI / 2), CORD, {at: [0, h, 0]});
  for (let i = 0; i < 13; i++) { if (i === 3 || i === 4) continue; const a = i / 13 * TAU; kit.add(limb([[Math.cos(a) * .42, 0, Math.sin(a) * .42], [Math.cos(a) * .45, .6, Math.sin(a) * .45], [Math.cos(a) * .4, 1.1, Math.sin(a) * .4], [0, 1.55, 0]], [.02, .022, .015], {sides: 5, steps: 8}), BAMBOO, {vary: .2}); }
  for (let i = 0; i < 9; i++) kit.add(softBox(.8, .025, .06, .005), BAMBOO, {at: [0, 0, -.32 + i * .08], size: [Math.sqrt(1 - (i / 4 - 1) ** 2 * .8), 1, 1], vary: .2}); kit.add(limb([[0, 1.5, 0], [.02, 1.5 + up / size * .5, 0], [0, 1.5 + up / size, 0]], [.018, .018], {sides: 5, steps: 4}), CORD);
}

export function buffaloSkull(kit, x, y, z, turn, size = 1) {
  kit.at(x, y, z, turn, size); const b = {vary: .06, grain: [3, 3, 3]};
  kit.add(limb([[0, .1, -.12], [0, .06, .05], [0, -.12, .16], [0, -.36, .22], [0, -.5, .22]], [.1, .16, .125, .08, .06], {sides: 16, steps: 16, depth: .07}), BONE, b);
  for (const e of [-1, 1]) { kit.add(new THREE.SphereGeometry(.05, 12, 8), 0x17120d, {at: [e * .115, -.03, .15], size: [.7, 1, 1]}); kit.add(limb([[e * .1, .13, -.02], [e * .38, .16, -.05], [e * .66, .34, -.08], [e * .72, .62, -.05]], [.06, .055, .038, .008], {sides: 10, steps: 16, depth: .06}), 0x3b342c, b); kit.add(new THREE.SphereGeometry(.022, 8, 6), 0x1a140f, {at: [e * .03, -.42, .275]}); }
}

// Every person here was drawn on the drums: feather crown, long apron. These ones have been kneeling until the mud dried on them.
export function kneeler(kit, x, z, turn, size = 1, y = groundY(x, z)) {
  kit.at(x, y, z, turn, size); const mud = 0x4b4136, m = {vary: .05, moss: .1, grain: [2, 2, 2]}, lean = between(.14, .3), head = [between(-.04, .04), .98, lean + .1];
  kit.add(limb([[0, 0, -.12], [0, .3, -.06], [0, .62, lean * .55], [0, .8, lean * .9], [0, .96, lean + .07]], [.27, .22, .2, .1, .075], {sides: 18, steps: 14, ridges: 5, depth: .07}), mud, m); kit.add(limb([[0, .02, -.34], [0, .1, 0], [0, .06, .34]], [.13, .24, .15], {sides: 14, steps: 9}), mud, m);
  kit.add(new THREE.SphereGeometry(.115, 20, 16), mud, {at: head, size: [.86, 1.12, .96], ...m}); for (const e of [-1, 1]) { kit.add(limb([[e * .04, .76, lean * .85], [e * .21, .7, lean * .85], [e * .27, .46, lean + .08], [e * .07, .3, lean + .26]], [.09, .085, .06, .045], {sides: 9, steps: 9}), mud, m); kit.add(new THREE.SphereGeometry(.026, 8, 6), 0x0d0a08, {at: [head[0] + e * .042, head[1] + .015, head[2] + .092], size: [1, .7, .5]}); }
  for (let i = 0; i < 9; i++) { const a = (i - 4) * .19; kit.add(limb([[head[0], 1.05, lean + .04], [head[0] + Math.sin(a) * .28, 1.05 + Math.cos(a) * .3, lean - .04], [head[0] + Math.sin(a) * .6, 1.05 + Math.cos(a) * .55 - Math.abs(a) * .1, lean - .16]], [.012, .032, .006], {sides: 5, steps: 8}), i % 2 ? 0x6b5f4e : 0x857a66, {vary: .12, size: [1, 1, 1]}); }
}

// The white rooster, hung by the feet. The only clean thing in this world.
export function deadRooster(x, y, z, turn = 0, size = 1) {
  const kit = new Kit().at(0, 0, 0), dark = new Kit().at(0, 0, 0), group = new THREE.Group(), white = 0xe9e6dc, quill = (from, to, bend, w, color = white) => kit.add(limb([from, from.map((v, i) => (v + to[i]) / 2 + bend[i]), to], [w * .4, w, .004], {sides: 6, steps: 8, depth: .03}), color, {vary: .05, size: 1});
  kit.add(limb([[0, 0, 0], [0, -.22, .02], [0, -.5, .05], [0, -.72, .03], [0, -.92, .1]], [.05, .15, .17, .08, .05], {sides: 18, steps: 20, depth: .05}), white, {vary: .02}); kit.add(new THREE.SphereGeometry(.065, 14, 10), white, {at: [0, -.98, .13]}); kit.add(new THREE.ConeGeometry(.022, .09, 8), 0x9a7a3a, {at: [0, -1.03, .2], rot: [2.2, 0, 0]});
  for (let i = 0; i < 5; i++) dark.add(new THREE.SphereGeometry(.03, 8, 6), 0x7a1510, {at: [0, -1.06 + i * .016, .17 - i * .035], size: [.45, 1.7, .9]}); dark.add(new THREE.SphereGeometry(.028, 8, 6), 0x7a1510, {at: [0, -.96, .2], size: [.5, 1.4, .7]});
  for (const e of [-1, 1]) { for (let i = 0; i < 13; i++) quill([e * .12, -.42 + i * .012, 0], [e * (.24 + i * .045), -.98 + i * .035, -.06 - i * .01], [e * .06, .06, 0], .034); kit.add(limb([[e * .05, 0, 0], [e * .04, .16, 0], [e * .01, .3, 0]], [.018, .014], {sides: 6, steps: 5}), 0x9a7a3a); }
  for (let i = 0; i < 11; i++) quill([0, -.03, -.06], [(i - 5) * .07, -.42 + Math.abs(i - 5) * .02, -.5 - (i % 3) * .06], [(i - 5) * .03, .22, -.08], .03); dark.add(limb([[0, .28, 0], [.01, .8, 0], [0, 1.4, 0]], [.014, .014], {sides: 5, steps: 4}), CORD);
  dark.add(limb([[.03, -.72, .1], [.02, -.86, .13], [.0, -.93, .17]], [.012, .03, .02], {sides: 7, steps: 7}), 0x5a0d0a); const mesh = kit.mesh(craft({scale: 6, bump: .02, amount: .3, roughness: .7, emissive: 0xc9d2da, emissiveIntensity: .13})); group.add(mesh, dark.mesh()); group.position.set(x, y, z); group.rotation.y = turn; group.scale.setScalar(size);
  return group;
}

export function crane(kit, x, y, z, turn, size = 1) {
  kit.at(x, y, z, turn, size); const w = 0xc9c8c0, o = {vary: .03};
  kit.add(limb([[-.34, .62, 0], [-.12, .72, 0], [.12, .72, 0], [.24, .8, 0]], [.02, .115, .12, .05], {sides: 12, steps: 12}), w, o); kit.add(limb([[.2, .77, 0], [.36, .95, 0], [.26, 1.16, 0], [.34, 1.36, 0], [.42, 1.38, 0]], [.05, .032, .026, .032, .03], {sides: 9, steps: 18}), w, o); kit.add(limb([[.42, 1.38, 0], [.55, 1.34, 0], [.72, 1.27, 0]], [.026, .014, .004], {sides: 6, steps: 5}), 0x2a2622);
  for (let i = 0; i < 5; i++) kit.add(limb([[-.1, .72, (i - 2) * .03], [-.34, .62, (i - 2) * .04], [-.52, .44 - i * .01, (i - 2) * .03]], [.03, .03, .005], {sides: 5, steps: 6}), i % 2 ? 0x2b2825 : w); for (const e of [-.05, .05]) kit.add(limb([[.02, .62, e], [.05, .32, e], [.0, 0, e]], [.016, .012, .012], {sides: 5, steps: 5}), 0x2f2a26);
}

// Sharpened stakes along a line, leaning and uneven, tied with two ropes.
export function palisade(kit, line, {tall = 2.1, gap = .2, broken = .1} = {}) {
  for (let i = 1; i < line.length; i++) { const [ax, az] = line[i - 1], [bx, bz] = line[i], long = Math.hypot(bx - ax, bz - az), n = Math.round(long / gap); kit.at(0, 0, 0);
    for (let k = 0; k < n; k++) { const t = k / n, x = ax + (bx - ax) * t + between(-.03, .03), z = az + (bz - az) * t + between(-.03, .03), y = groundY(x, z), h = random() < broken ? between(.4, 1.1) : tall * between(.86, 1.12), a = between(-.1, .1), c = between(-.1, .1), r = between(.07, .1); kit.add(limb([[x, y - .3, z], [x + a * .5, y + h * .55, z + c * .5], [x + a * .9, y + h * .88, z + c * .9], [x + a, y + h + .16, z + c]], [r, r * .95, r * .85, .01], {sides: 7, steps: 7, depth: .1}), k % 4 ? POST : 0x5d4b39, {moss: .3, vary: .2}); }
    for (const h of [.55, 1.35]) kit.add(limb([[ax, groundY(ax, az) + h, az], [(ax + bx) / 2, groundY((ax + bx) / 2, (az + bz) / 2) + h - .04, (az + bz) / 2], [bx, groundY(bx, bz) + h, bz]], [.035, .035], {sides: 6, steps: 6}), CORD, {moss: .2}); }
}

export function watchtower(s, x, z, {tall = 5, turn = 0, y = groundY(x, z), roofed = true} = {}) {
  const {kit} = s; kit.at(x, y, z, turn); for (const a of [-1, 1]) for (const c of [-1, 1]) kit.add(limb([[a * 1.25, -.5, c * 1.25], [a * 1.05, tall * .5, c * 1.05], [a * .95, tall + 2.05, c * .95]], [.15, .13, .1], {sides: 9, steps: 8}), POST, {moss: .3, vary: .1});
  for (const [h, w] of [[1.1, 1.17], [2.9, 1.09], [tall - .2, 1.02]]) for (let q = 0; q < 4; q++) { const c = Math.cos(q * 1.571), d = Math.sin(q * 1.571), p = (u, v, e) => [c * u - d * v, e, d * u + c * v]; kit.add(limb([p(-w - .12, w, h), p(0, w, h), p(w + .12, w, h)], [.065, .065], {sides: 7, steps: 3}), POST); if (h < tall - 1) kit.add(limb([p(-w, w, h), p(0, w, h + .8), p(w, w, h + 1.6)], [.05, .05], {sides: 6, steps: 3}), POST); }
  for (let i = 0; i < 16; i++) kit.add(softBox(2.7, .06, .155, .012), i % 3 ? POST : 0x594835, {at: [0, tall, -1.25 + i * .167], ...ALONG}); for (let q = 0; q < 4; q++) for (let i = 0; i < 9; i++) { if (random() < .12) continue; const c = Math.cos(q * 1.571), d = Math.sin(q * 1.571), u = -1.05 + i * .2625, v = 1.12; kit.add(softBox(.2, between(.7, .95), .04, .012), MAT, {at: [c * u - d * v, tall + .45, d * u + c * v], rot: [0, -q * 1.571, between(-.04, .04)], ...UPRIGHT}); }
  if (roofed) { const at = (u, v, side) => [u * 1.75, tall + 2.75 + .5 * Math.abs(u) ** 2.2 - v * 1.15, side * 1.6 * v]; for (const side of [-1, 1]) { const spots = [], index = []; for (let j = 0; j <= 4; j++) for (let i = 0; i <= 16; i++) { const [a, b, c] = at(i / 8 - 1, j / 4, side); spots.push(a, b - .04, c); } for (let j = 0; j < 4; j++) for (let i = 0; i < 16; i++) { const a = j * 17 + i; index.push(a, a + 1, a + 17, a + 1, a + 18, a + 17, a, a + 17, a + 1, a + 1, a + 17, a + 18); } kit.add(raw(spots, spots.map(() => .04), index), null, {vary: 0}); kit.add(straws(at, side, () => false), null, {vary: 0}); } }
}

// Three-edged bronze arrows: more than ten thousand were found under one bridge of the citadel.
export function arrows(list) {
  const kit = new Kit().at(0, 0, 0); kit.add(limb([[0, -.1, 0], [0, .35, 0], [0, .8, 0]], [.011, .01], {sides: 5, steps: 3}), 0x6b5a40); for (const a of [0, 2.09, 4.19]) kit.add(softBox(.05, .15, .004, .001), 0x8d8a80, {at: [Math.cos(a) * .026, .72, -Math.sin(a) * .026], rot: [0, a, 0]});
  const mesh = new THREE.InstancedMesh(kit.geometry(), craft({scale: 6, bump: .02, amount: .5, moss: true, roughness: .7}), list.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  list.forEach(([x, y, z, tilt, turn], i) => mesh.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(tilt, turn, 0, 'YXZ')), new THREE.Vector3(1.2, 1.2, 1.2)))); mesh.castShadow = true; return mesh;
}

export function torch(s, x, z, {tall = 1.9, y = groundY(x, z), power = 14, reach = 13, shadow = false, size = 1} = {}) {
  s.kit.at(x, y, z, random() * 6); const t = between(-.07, .07); s.kit.add(limb([[0, -.4, 0], [t, tall * .5, 0], [t * 1.6, tall, 0]], [.05, .045, .055], {sides: 8, steps: 6}), POST, {vary: .1}); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; s.kit.add(limb([[t * 1.6 + Math.cos(a) * .05, tall - .16, Math.sin(a) * .05], [t * 1.6 + Math.cos(a) * .09, tall + .06, Math.sin(a) * .09]], [.026, .018], {sides: 5, steps: 3}), 0x1d1611); }
  s.flames.push([x, y + tall + .02, z, .34 * size]); fireLight(s, x, y + tall + .34, z, power, reach, shadow);
}
export function campfire(s, x, z, {y = groundY(x, z), size = 1, power = 30, shadow = true} = {}) { s.kit.at(x, y, z); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + between(-.2, .2); s.kit.add(limb([[Math.cos(a) * .55 * size, 0, Math.sin(a) * .55 * size], [Math.cos(a) * .2 * size, .2 * size, Math.sin(a) * .2 * size], [0, .42 * size, 0]], [.06, .055, .04], {sides: 7, steps: 5}), 0x1b1512, {vary: .3}); } for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; s.kit.add(stone(2, 9, .08), 0x46423d, {at: [Math.cos(a) * .75 * size, .02, Math.sin(a) * .75 * size], size: between(.1, .17)}); } s.flames.push([x, y + .1, z, .8 * size], [x + .12, y + .08, z + .1, .55 * size]); fireLight(s, x, y + .75 * size, z, power, 18, shadow); }
function fireLight(s, x, y, z, power, reach, shadow = false) { const l = new THREE.PointLight(0xff8a3a, power, reach, 1.9); l.position.set(x, y, z); if (shadow) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.004; l.shadow.normalBias = .05; l.shadow.camera.near = .2; } s.lights.push(l); }

// Flames always face the eye; the light of each fire trembles on its own.
export function buildFire({flames, lights}) {
  const group = new THREE.Group(), base = lights.map(l => l.intensity), g = new THREE.InstancedBufferGeometry(); group.add(...lights);
  if (flames.length) {
    const quad = new THREE.PlaneGeometry(1, 2).translate(0, .82, 0); g.index = quad.index; g.attributes.position = quad.attributes.position; g.attributes.uv = quad.attributes.uv; g.setAttribute('spot', new THREE.InstancedBufferAttribute(new Float32Array(flames.flat()), 4)); g.instanceCount = flames.length;
    const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: {time: clock}, vertexShader: 'attribute vec4 spot; varying vec2 u; varying float seed; void main() { u = uv; seed = spot.x * 7.3 + spot.z * 3.1; vec3 side = normalize(vec3(viewMatrix[0][0], 0., viewMatrix[2][0])); vec3 p = spot.xyz + side * position.x * spot.w * 1.5 + vec3(0., position.y * spot.w * 1.25, 0.); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }', fragmentShader: `varying vec2 u; varying float seed; uniform float time; ${NOISE} void main() { vec2 p = vec2(u.x - .5, u.y); float t = time * 2.3; p.x += (noise3(vec3(p.y * 3. - t, seed, 0.)) - .5) * .5 * p.y; float n = fbm3(vec3(p.x * 6., p.y * 3.4 - t * 1.25, seed + t * .2)); float wide = .3 * (1. - p.y) * smoothstep(-.02, .16, p.y) + .02; float body = smoothstep(wide, wide * .2, abs(p.x)) * smoothstep(1., .25, p.y + (n - .35) * .95); float hot = smoothstep(.35, 1., body); gl_FragColor = vec4(mix(vec3(1.5, .3, .04), vec3(5., 2.7, .85), hot) * body, body); }`})); mesh.frustumCulled = false; mesh.renderOrder = 6; group.add(mesh);
    const n = flames.length * 16, spots = [], seeds = []; for (let i = 0; i < n; i++) { const [x, y, z, w] = flames[i % flames.length]; spots.push(x, y + w, z); seeds.push(random(), w); } const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3)); e.setAttribute('seed', new THREE.Float32BufferAttribute(seeds, 2));
    const sparks = new THREE.Points(e, new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: {time: clock}, vertexShader: 'attribute vec2 seed; uniform float time; varying float a; void main() { float t = fract(time * (.16 + seed.x * .2) + seed.x * 17.); vec3 p = position + vec3(sin(t * 9. + seed.x * 40.) * .3 * t, t * 2.6, cos(t * 7. + seed.x * 70.) * .3 * t) * (.6 + seed.y); a = (1. - t) * smoothstep(0., .08, t); vec4 v = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = clamp(16. / -v.z, 1., 5.); }', fragmentShader: 'varying float a; void main() { gl_FragColor = vec4(vec3(4., 1.5, .3) * a, a * smoothstep(.5, .1, length(gl_PointCoord - .5))); }'})); sparks.frustumCulled = false; group.add(sparks);
  }
  const tick = t => lights.forEach((l, i) => { l.intensity = base[i] * (.86 + .1 * Math.sin(t * 7.1 + i * 5) + .07 * Math.sin(t * 13.7 + i * 3) + .05 * Math.sin(t * 23 + i)); });
  return {group, tick};
}

export function buildRain(count = 2600, strength = .22) {
  const spots = [], ends = []; for (let i = 0; i < count; i++) { const p = [between(-16, 16), between(0, 13), between(-16, 16)], s = between(.75, 1.25); for (const e of [0, 1]) { spots.push(...p); ends.push(e, s); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3)); g.setAttribute('end', new THREE.Float32BufferAttribute(ends, 2));
  const rain = new THREE.LineSegments(g, new THREE.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {time: clock}, vertexShader: 'attribute vec2 end; uniform float time; varying float a; void main() { vec3 p = position; p.y = mod(p.y - time * 11. * end.y, 13.) - 5.; p.x = mod(p.x - cameraPosition.x + 16., 32.) - 16.; p.z = mod(p.z - cameraPosition.z + 16., 32.) - 16.; p += vec3(cameraPosition.x, cameraPosition.y, cameraPosition.z); p += vec3(.03, .38, .0) * end.x; vec4 v = viewMatrix * vec4(p, 1.); a = smoothstep(1., 3., -v.z) * smoothstep(17., 6., -v.z) * (1. - end.x * .7); gl_Position = projectionMatrix * v; }', fragmentShader: `varying float a; void main() { gl_FragColor = vec4(.5, .6, .7, a * ${strength.toFixed(3)}); }`})); rain.frustumCulled = false; rain.renderOrder = 7; return rain;
}

function raw(spots, tones, index) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(tones, 3)); g.setIndex(index); g.computeVertexNormals(); return g; }
