// Everything somebody built: the cottage, bridge, well, jetty and boat, fence, lamps, statue, crates, barrels and pots.
import * as THREE from 'three';
import {Kit, softBox, stone, limb, noise, random, between} from './craft.js';
import {groundY, riverX, riverWidth, waterY, fallZ, path, isTaken, SHADE} from './land.js';

export const WOOD = 0x9a6b40, DARK = 0x6e4a2d, PALE = 0xb98c5a, IRON = 0x3c3a3d, ROPE = 0xc2a06a, STONE = 0x9d9688;
export const PLANK = {grain: [2.2, .35, 2.2], vary: .14}, LONG = {grain: [.35, 2.2, 2.2], vary: .14};
export const lamps = [];

export const glowMesh = (glow, color = 0xffc46b, strength = 2.6) => new THREE.Mesh(merge(glow), new THREE.MeshStandardMaterial({color, emissive: new THREE.Color(color).lerp(new THREE.Color(0xff8a1e), .45), emissiveIntensity: strength, roughness: .4}));

export function buildRocks(blocked, {wade = [], falls = false, shore = 46, big = [], pebbles = 620, color = STONE, moss = .8, tints = [0xa79f90, 0x8a8378, 0xc0ae92, 0x77706a]} = {}) {
  const kit = new Kit(), inWater = [], shapes = Array.from({length: 9}, () => stone(4, 12, .1)), pebble = Array.from({length: 4}, () => stone(1, 6, .1)), FALL_Z = fallZ();
  const put = (x, z, r, sink = .3, flat = .75, wading = false) => { const y = wading ? Math.max(groundY(x, z), waterY(z) - r * .5) : groundY(x, z); kit.at(x, y - r * sink, z, random() * 6.28).add(shapes[Math.floor(random() * 9)], color, {size: [r, r * flat, r * between(.75, 1)], moss, grain: [1.4, 1.4, 1.4], vary: .12, at: [0, r * flat * .6, 0]}); if (y < waterY(z) + .15) inWater.push({x, z, r: r * .72}); else { blocked.push({x, z, r}); } SHADE.push({x, z, r: r * 1.7, k: .45}); };
  for (const [z, u, r] of wade) put(riverX(z) + u * riverWidth(z), z, r * 1.5, .15, .95, true);
  if (falls) { for (const side of [-1, 1]) for (let i = 0; i < 8; i++) { const z = FALL_Z + .7 - i * .42; put(riverX(z) + side * (riverWidth(z) + between(-.05, .85)), z + between(-.3, .3), between(.65, 1.15), .25, between(.9, 1.35)); } for (let i = 0; i < 5; i++) { const z = FALL_Z + between(.7, 1.6); put(riverX(z) + between(-1.7, 1.7), z, between(.35, .6), 0, .9); } }
  for (let i = 0; i < shore; i++) { const z = between(-22, 18), side = random() < .5 ? -1 : 1, x = riverX(z) + side * (riverWidth(z) + between(-.3, .7)); if (!isTaken(x, z)) put(x, z, between(.16, .46), .2); }
  for (const [x, z, r] of big) put(x, z, r);
  for (let i = 0; i < pebbles; i++) { const z = between(-20, 17), side = random() < .5 ? -1 : 1, x = riverX(z) + side * (riverWidth(z) + between(-.7, .55)), r = between(.03, .1); kit.at(x, groundY(x, z), z, random() * 6).add(pebble[i % 4], tints[i % 4], {size: [r, r * .6, r * .85], vary: .15}); }
  return {mesh: kit.mesh(), inWater};
}

// Round plaster walls, timber posts, a mushroom-like roof made of about 500 separate shingles.
export function cottage(kit, glow, house) {
  const {x, z, y, turn = 0, roof = [0xd98246, 0x9f3f28, 0xc4573a], paint = 0x4f7f74, plaster = 0xecd9b2, lit = true, missing = 0, moss = .75} = house, wall = 2.05;
  kit.at(x, y - .05, z, turn);
  for (let i = 0; i < 40; i++) { const a = i / 40 * 6.28; kit.add(stone(2, 8, .08), STONE, {at: [Math.cos(a) * 2.18, between(.1, .2), Math.sin(a) * 2.18], size: [between(.2, .27), between(.17, .25), between(.18, .24)], moss: .55, vary: .14}); }
  const profile = [[2.04, 0], [2.1, .25], [2.07, .8], [2.08, 1.4], [2.16, 2], [2.28, 2.45]], round = new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(...p)), 72);
  const p = round.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + (noise(p.getX(i) * 1.2, p.getY(i) * 1.2, p.getZ(i) * 1.2) - .5) * .05; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
  round.computeVertexNormals(); kit.add(round, plaster, {dirt: .28, grain: [.5, .5, .5], vary: 0});
  const doorAt = 1.02, windows = [.2, 1.86, 3.1];
  for (let i = 0; i < 9; i++) { const a = .61 + i * .698; if ([doorAt, ...windows].some(b => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) < .27)) continue; const c = Math.cos(a), s = Math.sin(a); kit.add(limb([[c * 2.12, .05, s * 2.12], [c * 2.14, 1, s * 2.14], [c * 2.2, 1.9, s * 2.2], [c * 2.5, 2.5, s * 2.5]], [.13, .1, .1, .12], {sides: 10, steps: 9, ridges: 4, depth: .08}), DARK, {vary: .1}); }
  // Roof: curved underside, then rows of shingles from the rim to the tip.
  const roofAt = t => [3.15 * Math.cos(t * 1.5) ** .82 * (1 - t * .03), 2.18 + 2.55 * Math.sin(t * 1.52) ** 1.12 + (t > .85 ? (t - .85) * 2.6 : 0)];
  const under = []; for (let i = 0; i <= 18; i++) under.push(new THREE.Vector2(...roofAt(i / 18)).add(new THREE.Vector2(i === 18 ? 0 : -.09, -.06))); under[18].x = .001;
  kit.add(new THREE.LatheGeometry([new THREE.Vector2(1.9, 2.52), new THREE.Vector2(2.8, 2.16), ...under], 56), 0x6b3524, {vary: 0});
  kit.add(new THREE.TorusGeometry(3.05, .085, 10, 80).rotateX(Math.PI / 2), DARK, {at: [0, 2.14, 0], grain: [1, 1, 1]});
  const tiles = Array.from({length: 7}, () => tile());
  for (let row = 0; row < 17; row++) {
    const t = row / 17.5, [r, h] = roofAt(t), [r2, h2] = roofAt(t + .05), tilt = Math.atan2(h2 - h, r - r2), n = Math.max(5, Math.round(r * 6.28 / .33));
    for (let i = 0; i < n; i++) {
      if (missing && noise(i * .6, row * .45, x) < missing) continue;
      const a = (i + (row % 2) * .5 + between(-.08, .08)) / n * 6.28, wide = r * 6.28 / n / .33;
      const m = new THREE.Matrix4().makeRotationY(-a + Math.PI / 2).multiply(new THREE.Matrix4().makeTranslation(0, h + between(-.015, .015), r + .035)).multiply(new THREE.Matrix4().makeRotationX(tilt - Math.PI / 2 + .14 + between(-.04, .04))).multiply(new THREE.Matrix4().makeRotationZ(between(-.07, .07)));
      const e = new THREE.Euler().setFromRotationMatrix(m), at = new THREE.Vector3().setFromMatrixPosition(m);
      kit.add(tiles[(row * 5 + i) % 7], random() < .1 ? roof[0] : random() < .2 ? roof[1] : roof[2], {at: at.toArray(), rot: [e.x, e.y, e.z], size: [wide * 1.04, between(.95, 1.12), 1], vary: .13, moss: noise(at.x * .9, 3, at.z * .9) > .56 ? moss : .12, grain: [1.4, .5, 1]});
    }
  }
  kit.add(limb([[0, 4.7, 0], [.02, 5.05, 0], [.14, 5.32, .03], [.32, 5.4, .05]], [.17, .11, .07, .03], {sides: 12, steps: 9}), roof[1]);
  // Chimney.
  for (let row = 0; row < 8; row++) for (let i = 0; i < 6; i++) { const a = (i + row % 2 * .5) / 6 * 6.28; kit.add(stone(1, 7, .06), row === 7 ? 0x7c7468 : STONE, {at: [-1.15 + Math.cos(a) * .26, 3.35 + row * .2, -1.15 + Math.sin(a) * .26], size: [.19, .125, .17], rot: [0, -a, 0], vary: .16, moss: row < 3 ? .5 : .1}); }
  kit.add(new THREE.CylinderGeometry(.2, .2, 1.5, 14), 0x2a2523, {at: [-1.15, 4.1, -1.15]});
  door(kit, glow, doorAt, wall, house, paint, lit); windows.forEach((a, i) => roundWindow(kit, glow, a, wall, i < 2 && lit, house, paint, lit));
  SHADE.push({x, z, r: 4.2, k: .45});
}

function on(kit, a, r, lift, {x, z, y, turn = 0}) { const b = a - turn; return kit.at(x + Math.cos(b) * r, y - .05 + lift, z + Math.sin(b) * r, Math.PI / 2 - b); }

function door(kit, glow, a, wall, house, paint, lit) {
  on(kit, a, wall + .07, 0, house);
  for (let i = 0; i < 6; i++) { const x = -.375 + i * .15, top = 1.28 + Math.sqrt(Math.max(0, .2 - x * x)) * 1.05; kit.add(softBox(.143, top, .08, .025), paint, {at: [x, .12 + top / 2, .02], ...PLANK, vary: .1}); }
  kit.add(limb(arch(.52, 1.3, .12), [.085, .085], {sides: 10, steps: 34, depth: .06}), PALE, {at: [0, 0, .05]});
  for (const h of [.5, 1.35]) { kit.add(softBox(.62, .07, .03, .012), IRON, {at: [-.12, h, .075]}); for (let i = 0; i < 4; i++) kit.add(new THREE.SphereGeometry(.02, 7, 5), 0x6d6a6c, {at: [-.38 + i * .17, h, .095]}); }
  kit.add(new THREE.TorusGeometry(.055, .014, 7, 18), 0xb9893c, {at: [.27, .88, .1]}); kit.add(new THREE.SphereGeometry(.026, 8, 6), 0xb9893c, {at: [.27, .94, .09]});
  kit.add(stone(3, 9, .05), STONE, {at: [0, .03, .55], size: [.78, .11, .42], moss: .4}); kit.add(stone(3, 9, .05), STONE, {at: [.05, -.07, 1.05], size: [.9, .1, .45], moss: .5});
  kit.add(limb([[.75, 1.7, -.02], [.75, 1.88, .22], [.75, 1.8, .36]], [.03, .025, .02], {sides: 7, steps: 9}), IRON); lantern(kit, glow, [.75, 1.42, .36], .85, lit);
  for (const [x, z, s] of [[-.95, .35, 1], [-1.25, .55, .7], [.98, .38, .8]]) pot(kit, x, 0, z, s, lit && s < .9);
}

function roundWindow(kit, glow, a, wall, box, house, paint, lit) {
  on(kit, a, wall + .06, 1.4, house);
  const pane = new THREE.CircleGeometry(.36, 32).applyMatrix4(kit.base.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, .02))); if (lit) glow.push(pane); else kit.add(new THREE.CircleGeometry(.36, 32), 0x2b353c, {at: [0, 0, .02], vary: 0});
  kit.add(new THREE.TorusGeometry(.4, .065, 12, 44), PALE, {at: [0, 0, .05], grain: [2, 2, 2]});
  kit.add(softBox(.74, .045, .05, .015), PALE, {at: [0, 0, .05]}); kit.add(softBox(.045, .74, .05, .015), PALE, {at: [0, 0, .05]});
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) kit.add(softBox(.1, .72 - Math.abs(i - 1) * .07, .04, .015), paint, {at: [s * (.55 + i * .105), 0, .05 + i * .015], rot: [0, -s * .16, 0], ...PLANK});
  if (!box) return;
  kit.add(softBox(.95, .2, .24, .03), WOOD, {at: [0, -.6, .17], ...LONG});
  for (let i = 0; i < 34; i++) { const x = between(-.42, .42), h = between(.05, .2), z = between(.1, .27); kit.add(new THREE.SphereGeometry(.05, 6, 4), 0x5d8a35, {at: [x, -.5 + h * .5, z], size: [1, 1.1, .8], vary: .25}); if (i % 2) for (let q = 0; q < 5; q++) kit.add(new THREE.SphereGeometry(.024, 6, 4), i % 3 ? 0xf08d7a : 0xfbe3a4, {at: [x + Math.cos(q * 1.256) * .028, -.44 + h, z + .02 + Math.sin(q * 1.256) * .028]}); }
}

export function bridge(kit, z) {
  const mid = riverX(z), half = riverWidth(z) + 1.75, left = groundY(mid - half, z), right = groundY(mid + half, z), rise = .75, n = 31;
  const top = x => { const t = (x + half) / (half * 2); return left + (right - left) * t + rise * Math.sin(t * Math.PI) + .1; };
  kit.at(mid, 0, z);
  for (const s of [-.62, .62]) kit.add(limb([-1, -.6, -.2, .2, .6, 1].map(t => [t * half, top(t * half) - .16, s]), [.11, .13, .11], {sides: 10, steps: 28, depth: .07}), DARK);
  for (let i = 0; i < n; i++) { const x = -half + (i + .5) / n * half * 2, t = Math.atan2(top(x + .1) - top(x - .1), .2); kit.add(softBox(half * 2 / n * .88, .075, between(1.62, 1.8), .022), random() < .25 ? PALE : WOOD, {at: [x, top(x) + between(-.01, .012), between(-.03, .03)], rot: [between(-.015, .015), between(-.03, .03), t], grain: [2.2, 2.2, .35], vary: .18, moss: i < 4 || i > 26 ? .25 : 0}); for (const s of [-.62, .62]) kit.add(new THREE.SphereGeometry(.016, 5, 4), IRON, {at: [x, top(x) + .045, s]}); }
  for (const s of [-.86, .86]) {
    const posts = [-1, -.5, 0, .5, 1].map(t => t * (half - .15));
    posts.forEach((x, i) => { const h = i % 4 ? .95 : 1.2; kit.add(limb([[x, top(x) - .45, s], [x + .02, top(x) + h * .5, s * 1.02], [x, top(x) + h, s * 1.03]], [.075, .065, .06], {sides: 9, steps: 7, ridges: 3, depth: .06}), DARK); kit.add(new THREE.TorusGeometry(.075, .02, 7, 14).rotateX(Math.PI / 2), ROPE, {at: [x, top(x) + .82, s * 1.02]}); kit.add(new THREE.TorusGeometry(.075, .02, 7, 14).rotateX(Math.PI / 2), ROPE, {at: [x, top(x) + .78, s * 1.02]}); });
    for (let i = 1; i < 5; i++) for (const h of [.8, .42]) { const a = posts[i - 1], b = posts[i], m = (a + b) / 2; kit.add(limb([[a, top(a) + h, s * 1.02], [m, (top(a) + top(b)) / 2 + h - .1, s * 1.05], [b, top(b) + h, s * 1.02]], [.026, .024, .026], {sides: 7, steps: 14, ridges: 2, depth: .15, stretch: 9}), ROPE); }
  }
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const x = s * (half - .25 + between(-.25, .25)); kit.add(stone(3, 9, .08), STONE, {at: [x, (s < 0 ? left : right) - .15, -1 + i * .5], size: [.33, .28, .3], moss: .7}); }
}

export function well(kit, blocked, x, z) {
  const y = groundY(x, z); kit.at(x, y - .05, z, .4);
  for (let row = 0; row < 5; row++) for (let i = 0; i < 13; i++) { const a = (i + row % 2 * .5) / 13 * 6.28; kit.add(stone(2, 8, .06), row === 4 ? 0xb3ab9b : STONE, {at: [Math.cos(a) * .66, .1 + row * .165, Math.sin(a) * .66], rot: [0, -a, 0], size: [row === 4 ? .2 : .16, .1, .178], vary: .15, moss: .6 - row * .1}); }
  kit.add(new THREE.CircleGeometry(.56, 26).rotateX(-Math.PI / 2), 0x16343c, {at: [0, .52, 0]});
  for (const s of [-1, 1]) { kit.add(softBox(.13, 1.85, .13, .025), DARK, {at: [s * .74, 1.1, 0], ...PLANK}); kit.add(limb([[s * .74, 1.45, 0], [s * .55, 1.75, 0], [s * .35, 1.95, 0]], [.045, .045, .04], {sides: 7, steps: 6}), DARK); }
  kit.add(limb([[-.92, 1.45, 0], [0, 1.45, 0], [.98, 1.45, 0]], [.055, .07, .055], {sides: 10, steps: 9}), PALE); for (let i = 0; i < 9; i++) kit.add(new THREE.TorusGeometry(.085, .02, 6, 14).rotateY(Math.PI / 2), ROPE, {at: [-.16 + i * .04, 1.45, 0]});
  kit.add(limb([[.98, 1.45, 0], [1.02, 1.45, 0], [1.03, 1.28, .12], [1.12, 1.25, .13]], [.022, .022, .022], {sides: 6, steps: 9}), IRON);
  for (const s of [-1, 1]) for (let row = 0; row < 4; row++) for (let i = 0; i < 7; i++) kit.add(softBox(.3, .035, .26, .014), random() < .2 ? 0xd98246 : 0xb9553a, {at: [-.9 + i * .3, 2.42 - row * .15 + .012 * row, s * (.1 + row * .19)], rot: [s * .66 + between(-.03, .03), between(-.05, .05), 0], vary: .16, moss: .2});
  kit.add(softBox(2.15, .08, .1, .03), DARK, {at: [0, 2.5, 0], ...LONG});
  kit.add(limb([[-.05, 1.42, .08], [-.05, 1.2, .08], [-.05, 1.12, .08]], [.014, .014], {sides: 6, steps: 5}), ROPE); bucket(kit, -.05, .78, .08, .8);
  bucket(kit, .95, .05, .62, 1); blocked.push({x, z, r: 1.15}); SHADE.push({x, z, r: 1.7, k: .5});
}

export function jetty(kit, z) {
  const x0 = riverX(z) - riverWidth(z), y = waterY(z) + .33; kit.at(x0, y, z);
  for (let i = 0; i < 13; i++) kit.add(softBox(.155, .06, between(1.15, 1.3), .02), random() < .3 ? PALE : WOOD, {at: [-.95 + i * .172, between(-.008, .008), between(-.04, .04)], rot: [0, between(-.03, .03), 0], grain: [2.2, 2.2, .35], vary: .18});
  for (const x of [-.7, .25, 1.05]) for (const s of [-.55, .55]) { kit.add(limb([[x, -1.5, s], [x + .02, -.4, s], [x, x > 1 ? .55 : .1, s * 1.03]], [.08, .075, .07], {sides: 10, steps: 7, ridges: 3, depth: .06}), DARK, {moss: .3}); }
  for (let i = 0; i < 4; i++) kit.add(new THREE.TorusGeometry(.09, .022, 7, 16).rotateX(Math.PI / 2), ROPE, {at: [1.05, .24 + i * .04, .565]});
}

// Rowing boat with ribs, benches and an oar.
export function boat(kit, bx, y, bz, turn = .22) {
  kit.at(bx, y, bz, turn);
  for (const s of [-1, 1]) for (let row = 0; row < 5; row++) { const w = .2 + row * .085, h = -.12 + row * .105; kit.add(plank([[0, h + .16, -1.25 - row * .03], [s * w * .82, h + .03, -.7], [s * w * 1.18, h, 0], [s * w * .88, h + .02, .75], [s * w * .42, h + .08, 1.12]], .07, .018), row === 4 ? 0x4f7f74 : row === 3 ? 0xd9c79c : WOOD, {vary: .06, grain: [2, 2, .35]}); }
  for (const [w, l] of [[.62, 1.15], [.46, 1.75], [.24, 2.15]]) kit.add(softBox(w, .05, l, .02), DARK, {at: [0, -.09 + w * .01, -.03], grain: [2, 2, .35]}); kit.add(softBox(.47, .46, .05, .02), WOOD, {at: [0, .15, 1.1], ...LONG});
  for (const at of [-.45, .35]) kit.add(softBox(.98, .045, .24, .018), PALE, {at: [0, .17, at], ...LONG});
  for (let i = 0; i < 6; i++) { const q = -.85 + i * .34, w = .6 * (1 - (q / 1.45) ** 2) - .015; kit.add(limb([[-w, .33, q], [-w * .55, -.02, q], [0, -.09, q], [w * .55, -.02, q], [w, .33, q]], [.022, .022], {sides: 6, steps: 11}), DARK); }
  kit.add(limb([[-.25, .26, -.95], [.02, .25, 0], [.3, .27, 1.0]], [.025, .025], {sides: 7, steps: 7}), PALE); kit.add(softBox(.17, .03, .5, .014), PALE, {at: [.36, .28, 1.2], rot: [0, .27, 0]});
  kit.add(limb([[0, .32, -1.2], [-.25, .05, -1.32], [-.46, .42, -1.43]], [.014, .014], {sides: 6, steps: 11}), ROPE);
}

// The healer's statue from the story: hooded, holding a bell tightly instead of giving it.
export function statue(kit, blocked, x, z, turn) {
  const y = groundY(x, z), rock = {moss: .55, vary: .05, grain: [.8, .8, .8]}, C = 0xaaa595; kit.at(x, y - .08, z, turn);
  kit.add(softBox(1.35, .3, 1.35, .05, .03), STONE, {at: [0, .15, 0], ...rock}); kit.add(softBox(1.05, .5, 1.05, .04, .025), STONE, {at: [0, .53, 0], ...rock}); kit.add(softBox(1.18, .12, 1.18, .035, .02), STONE, {at: [0, .82, 0], ...rock});
  kit.add(softBox(.62, .26, .03, .01), 0x7f7a6c, {at: [0, .53, .53]});
  const robe = new THREE.LatheGeometry([[.47, 0], [.44, .12], [.36, .5], [.31, .85], [.27, 1.12], [.2, 1.27], [.13, 1.33]].map(p => new THREE.Vector2(...p)), 90), p = robe.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), h = p.getY(i), k = 1 + Math.sin(a * 11 + Math.sin(h * 3) * .8) * .055 * (1.25 - h * .8); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } robe.computeVertexNormals();
  kit.add(robe, C, {at: [0, .88, 0], ...rock});
  const hood = new THREE.SphereGeometry(.235, 36, 26), q = hood.attributes.position; for (let i = 0; i < q.count; i++) { const X = q.getX(i), Y = q.getY(i), Z = q.getZ(i), f = Math.hypot(X / .15, (Y + .02) / .17); if (Z > .05 && f < 1) q.setZ(i, Z - (1 - f * f) * .2); if (Z < 0) q.setY(i, Y - Z * .25); } hood.computeVertexNormals();
  kit.add(hood, C, {at: [0, 2.3, .02], size: [1, 1.12, 1.08], ...rock});
  for (const s of [-1, 1]) { kit.add(limb([[s * .2, 2.02, .02], [s * .34, 1.75, .12], [s * .22, 1.66, .3], [s * .04, 1.7, .39]], [.1, .125, .115, .075], {sides: 14, steps: 14, ridges: 5, depth: .06}), C, rock); kit.add(new THREE.SphereGeometry(.068, 12, 9), C, {at: [s * .04, 1.71, .42], ...rock}); }
  kit.add(new THREE.LatheGeometry([[.001, .2], [.05, .195], [.075, .13], [.09, .05], [.125, 0], [.11, -.005], [.07, .05]].reverse().map(v => new THREE.Vector2(...v)), 24), 0xb08a3e, {at: [0, 1.45, .43]}); kit.add(new THREE.SphereGeometry(.026, 8, 6), 0x8d6b2c, {at: [0, 1.435, .43]});
  for (let i = 0; i < 12; i++) { const a = i * 2.4, r = between(.25, .5); kit.add(new THREE.CylinderGeometry(.03, .034, .1, 9), 0xf1e6c8, {at: [Math.cos(a) * r - .1, .33, .72 + Math.sin(a) * .06], size: [1, between(.6, 1.5), 1]}); }
  blocked.push({x, z, r: 1.15}); SHADE.push({x, z, r: 1.7, k: .5});
}

export function fence(kit, line) {
  const post = ([x, z]) => [x, groundY(x, z), z]; kit.at(0, 0, 0);
  line.forEach((v, i) => { const [x, y, z] = post(v); kit.add(limb([[x, y - .2, z], [x + .02, y + .45, z], [x - .01, y + between(.88, 1), z + .02]], [.075, .065, .05], {sides: 9, steps: 7, ridges: 4, depth: .08}), DARK, {moss: .45}); if (!i) return; const [a, b, c] = post(line[i - 1]); for (const h of [.32, .68]) kit.add(limb([[a, b + h + between(-.04, .04), c + .06], [(a + x) / 2, (b + y) / 2 + h + between(-.05, .03), (c + z) / 2 + .07], [x, y + h + between(-.04, .04), z + .06]], [.045, .05, .04], {sides: 8, steps: 9, ridges: 3, depth: .1}), WOOD, {moss: .35}); });
}

export function lampPosts(kit, glow, blocked, list, lit = true) {
  for (const [x, z, turn] of list) {
    const y = groundY(x, z); kit.at(x, y - .1, z, turn);
    kit.add(limb([[0, 0, 0], [-.05, 1.1, 0], [.05, 2.1, 0], [.3, 2.6, 0], [.65, 2.62, 0], [.78, 2.45, 0]], [.11, .075, .065, .055, .045, .03], {sides: 11, steps: 26, ridges: 4, depth: .08}), DARK, {moss: .4});
    for (let i = 0; i < 5; i++) kit.add(stone(1, 7, .08), STONE, {at: [Math.cos(i * 1.26) * .19, .1, Math.sin(i * 1.26) * .19], size: [.14, .12, .13], moss: .6});
    lantern(kit, glow, [.78, 2.02, 0], 1, lit); blocked.push({x, z, r: .35}); SHADE.push({x, z, r: .7, k: .45});
  }
}

export function lantern(kit, glow, [x, y, z], s, lit = true) {
  const at = (a, b, c) => [x + a * s, y + b * s, z + c * s];
  kit.add(new THREE.TorusGeometry(.05, .012, 6, 14), IRON, {at: at(0, .39, 0), size: s}); kit.add(new THREE.ConeGeometry(.19, .13, 8), 0x55433a, {at: at(0, .29, 0), size: s}); kit.add(new THREE.CylinderGeometry(.15, .13, .04, 8), 0x55433a, {at: at(0, -.03, 0), size: s});
  for (let i = 0; i < 4; i++) { const a = i * 1.571 + .785; kit.add(softBox(.022, .26, .022, .006, 0), 0x55433a, {at: at(Math.cos(a) * .13, .1, Math.sin(a) * .13), size: s}); }
  const m = kit.base.clone().multiply(new THREE.Matrix4().makeTranslation(...at(0, .1, 0))); if (lit) { glow.push(new THREE.SphereGeometry(.088 * s, 14, 10).scale(1, 1.2, 1).applyMatrix4(m)); lamps.push(new THREE.Vector3().setFromMatrixPosition(m)); } else kit.add(new THREE.SphereGeometry(.088, 12, 9), 0x59646c, {at: at(0, .1, 0), size: s, vary: .1});
}

export function yard(kit, blocked) {
  const put = (x, z, turn, r) => { kit.at(x, groundY(x, z) - .02, z, turn); blocked.push({x, z, r}); SHADE.push({x, z, r: r * 1.8, k: .5}); };
  put(-11.9, 2.4, .3, .75); crate(kit, 0, 0, 0, .72); crate(kit, .1, .72, -.03, .52); crate(kit, .78, 0, .16, .5);
  put(-10.7, 3.3, 0, .5); barrel(kit, 0, 0, 0, 1); put(-10, 2.9, 0, .4); barrel(kit, 0, 0, 0, .82);
  put(-5.9, 5.1, .7, .55); crate(kit, 0, 0, 0, .55); pot(kit, .55, 0, .15, .95, false); pot(kit, .4, 0, -.4, .65, true);
  // Firewood between two stakes, with a chopping block and axe.
  put(-13, -2.2, 1.1, .8); for (let row = 0; row < 5; row++) for (let i = 0; i < 7 - row % 2; i++) { const q = -.6 + (i + row % 2 * .5) * .2, y = .1 + row * .17; kit.add(limb([[q, y, -.36], [q + .01, y, 0], [q, y + .01, .36]], [.093, .097, .093], {sides: 10, steps: 5, ridges: 3, depth: .06}), DARK); for (const s of [-.365, .365]) kit.add(new THREE.CircleGeometry(.088, 14), 0xdcb67c, {at: [q, y, s], rot: [0, s < 0 ? Math.PI : 0, 0], vary: .12, grain: [4, 4, 4]}); }
  for (const s of [-.74, .74]) kit.add(softBox(.08, 1.1, .08, .02), WOOD, {at: [s, .5, 0], ...PLANK});
}

export function signpost(kit, x, z, turn0 = .35) {
  const y = groundY(x, z); kit.at(x, y, z, turn0);
  kit.add(limb([[0, -.2, 0], [.03, .8, 0], [0, 1.65, .02]], [.08, .065, .06], {sides: 10, steps: 9, ridges: 4, depth: .08}), DARK, {moss: .3});
  for (const [h, turn, dir, c] of [[1.42, .25, 1, PALE], [1.12, -.5, -1, WOOD]]) { const s = new THREE.Shape([[0, -.12], [.72, -.11], [.88, 0], [.72, .12], [0, .11]].map(p => new THREE.Vector2(p[0] * dir - .12 * dir, p[1]))); kit.add(new THREE.ExtrudeGeometry(s, {depth: .03, bevelSize: .012, bevelThickness: .01, bevelSegments: 2}), c, {at: [0, h, .06], rot: [0, turn, .03 * dir], ...LONG}); }
}

export function pathStones(kit, color = 0xb3a68e, every = .33) {
  const PATH = path();
  for (let i = 1; i < PATH.length; i++) { const [ax, az] = PATH[i - 1], [bx, bz] = PATH[i], l = Math.hypot(bx - ax, bz - az);
    for (let d = 0; d < l; d += every) { const t = d / l, off = between(-.45, .45), x = ax + (bx - ax) * t - (bz - az) / l * off, z = az + (bz - az) * t + (bx - ax) / l * off; if (Math.abs(x - riverX(z)) < riverWidth(z) + 1.7 || isTaken(x, z, -1)) continue; const r = between(.13, .29); kit.at(x, groundY(x, z) + .005, z, random() * 6.28).add(stone(2, 8, .05), color, {size: [r, .05, r * between(.65, .95)], vary: .13, moss: .25}); } }
}

export function crate(kit, x, y, z, s) {
  for (const side of [0, 1, 2, 3]) { const a = side * Math.PI / 2, c = Math.cos(a), q = Math.sin(a); for (let i = 0; i < 4; i++) kit.add(softBox(s * .94, s * .22, s * .05, s * .02), WOOD, {at: [x + q * s * .46, y + s * (.13 + i * .245), z + c * s * .46], rot: [0, a, 0], ...LONG, vary: .16}); for (const e of [-1, 1]) kit.add(softBox(s * .11, s, s * .05, s * .02), PALE, {at: [x + q * s * .5 + c * e * s * .44, y + s * .5, z + c * s * .5 - q * e * s * .44], rot: [0, a, 0], ...PLANK}); kit.add(softBox(s * .1, s * 1.05, s * .035, s * .014), PALE, {at: [x + q * s * .495, y + s * .5, z + c * s * .495], rot: [0, a, .78], ...PLANK}); }
  for (let i = 0; i < 5; i++) kit.add(softBox(s * .19, s * .05, s, s * .02), WOOD, {at: [x + s * (-.4 + i * .2), y + s * .98, z], grain: [2.2, 2.2, .35], vary: .16});
}

export function barrel(kit, x, y, z, s) {
  const n = 15, r = h => s * (.29 + .075 * Math.sin(h * Math.PI)); for (let i = 0; i < n; i++) { const a = i / n * 6.28, w = .064 * s, g = plank([0, .25, .5, .75, 1].map(h => [Math.cos(a) * r(h), h * .92 * s, Math.sin(a) * r(h)]), w, .02 * s, a); kit.add(g, WOOD, {at: [x, y, z], vary: .15, grain: [2, .35, 2]}); }
  kit.add(new THREE.CylinderGeometry(.285 * s, .285 * s, .03, 26), PALE, {at: [x, y + .87 * s, z], grain: [.4, 2, 3]}); for (const h of [.1, .3, .7, .9]) kit.add(new THREE.TorusGeometry(r(h) + .012 * s, .017 * s, 6, 34).rotateX(Math.PI / 2).scale(1, 1.7, 1), IRON, {at: [x, y + h * .92 * s, z]});
}

export function bucket(kit, x, y, z, s) {
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; kit.add(softBox(.085 * s, .3 * s, .02 * s, .006), WOOD, {at: [x + Math.cos(a) * .15 * s, y + .15 * s, z + Math.sin(a) * .15 * s], rot: [0, Math.PI / 2 - a, 0], ...PLANK, vary: .16}); }
  kit.add(new THREE.CylinderGeometry(.14 * s, .14 * s, .02, 18), 0x24505a, {at: [x, y + .22 * s, z]}); for (const h of [.06, .24]) kit.add(new THREE.TorusGeometry(.163 * s, .011 * s, 6, 24).rotateX(Math.PI / 2), IRON, {at: [x, y + h * s, z]});
  kit.add(limb([[x - .16 * s, y + .28 * s, z], [x - .1 * s, y + .44 * s, z], [x + .1 * s, y + .44 * s, z], [x + .16 * s, y + .28 * s, z]], [.009 * s, .009 * s], {sides: 5, steps: 13}), IRON);
}

export function pot(kit, x, y, z, s, plant) {
  kit.add(new THREE.LatheGeometry([[.001, 0], [.12, 0], [.19, .1], [.21, .22], [.17, .35], [.145, .4], [.18, .45], [.17, .47], [.13, .42], [.001, .38]].map(p => new THREE.Vector2(...p)), 32), plant ? 0xb5623c : 0x7d8f8a, {at: [x, y, z], size: s, dirt: .1, vary: .1}); kit.add(new THREE.TorusGeometry(.207, .008, 6, 32).rotateX(Math.PI / 2), 0xe5cf9d, {at: [x, y + .25 * s, z], size: s});
  if (plant) for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .05 + i * .009; kit.add(limb([[x, y + .4 * s, z], [x + Math.cos(a) * r * s, y + (.62 + random() * .15) * s, z + Math.sin(a) * r * s], [x + Math.cos(a) * r * 2.3 * s, y + (.55 + random() * .2) * s, z + Math.sin(a) * r * 2.3 * s]], [.012 * s, .03 * s, .003], {sides: 5, steps: 6}), 0x6c9a3e, {vary: .2}); }
}

// A flat board that follows a bending line.
export function plank(points, wide, thick, face = null) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), n = 12, p = [], idx = [], up = new THREE.Vector3(), out = new THREE.Vector3();
  for (let i = 0; i <= n; i++) { const at = curve.getPoint(i / n), t = curve.getTangent(i / n); if (face === null) { up.set(0, 1, 0); out.crossVectors(t, up).normalize(); } else { out.set(Math.cos(face), 0, Math.sin(face)); up.crossVectors(t, out).normalize(); } for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) p.push(at.x + up.x * a * wide + out.x * b * thick, at.y + up.y * a * wide + out.y * b * thick, at.z + up.z * a * wide + out.z * b * thick); if (i < n) for (let k = 0; k < 4; k++) { const a = i * 4 + k, b = i * 4 + (k + 1) % 4; idx.push(a, a + 4, b, b, a + 4, b + 4); } }
  idx.push(0, 1, 2, 0, 2, 3, n * 4, n * 4 + 2, n * 4 + 1, n * 4, n * 4 + 3, n * 4 + 2);
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g = g.toNonIndexed(); g.computeVertexNormals(); fixInward(g, points); return g;
}

// Boards bend both ways, so make sure faces point away from the board's own middle line.
function fixInward(g, points) { const p = g.attributes.position, n = g.attributes.normal, line = new THREE.CatmullRomCurve3(points.map(q => new THREE.Vector3(...q))).getPoints(24), a = new THREE.Vector3(), m = new THREE.Vector3(); for (let i = 0; i < p.count; i += 3) { a.set(0, 0, 0); for (let k = 0; k < 3; k++) a.add(m.fromBufferAttribute(p, i + k)); a.divideScalar(3); let best = line[0]; for (const q of line) if (q.distanceToSquared(a) < best.distanceToSquared(a)) best = q; m.fromBufferAttribute(n, i); if (m.dot(a.sub(best)) < 0) { for (let k = 0; k < 3; k++) n.setXYZ(i + k, -m.x, -m.y, -m.z); const x = p.getX(i + 1), y = p.getY(i + 1), z = p.getZ(i + 1); p.setXYZ(i + 1, p.getX(i + 2), p.getY(i + 2), p.getZ(i + 2)); p.setXYZ(i + 2, x, y, z); } } }

export function tile() { const s = new THREE.Shape(); s.moveTo(-.16, .28); s.lineTo(-.16, -.02); s.quadraticCurveTo(-.15, -.16, 0, -.17); s.quadraticCurveTo(.15, -.16, .16, -.02); s.lineTo(.16, .28); return new THREE.ExtrudeGeometry(s, {depth: .028, bevelSize: .014, bevelThickness: .012, bevelSegments: 2, curveSegments: 5}); }
const arch = (w, h, base) => [[-w, base, 0], [-w, base + h * .5, 0], [-w, base + h, 0], [-w * .72, base + h + w * .72, 0], [0, base + h + w, 0], [w * .72, base + h + w * .72, 0], [w, base + h, 0], [w, base + h * .5, 0], [w, base, 0]];
function merge(list) { const p = [], n = []; for (const g of list) { const q = g.index ? g.toNonIndexed() : g; p.push(...q.attributes.position.array); n.push(...q.attributes.normal.array); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); return g; }
export const cord = (kit, a, b, r = .012) => kit.add(limb([a, a.map((v, i) => (v + b[i]) / 2 + (i ? 0 : .01)), b], [r, r], {sides: 6, steps: 4}), ROPE);
