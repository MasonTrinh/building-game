// Rectangular timber houses and the special objects each chapter needs.
import * as THREE from 'three';
import {Kit, softBox, stone, limb, noise, random, between} from './craft.js';
import {groundY, SHADE} from './land.js';
import {WOOD, DARK, PALE, IRON, ROPE, STONE, PLANK, LONG, tile, plank, cord, lantern, crate, barrel, pot} from './props.js';

const TAU = Math.PI * 2;

// Sides: 0 front (+z), 1 right (+x), 2 back, 3 left. An open side has posts but no wall.
export function hut(kit, glow, {x, z, y = groundY(x, z), turn = 0, w, d, h, pitch = .85, walls = 0x9a6b40, roof = [0xd98246, 0x9f3f28, 0xc4573a], open = [], door = null, windows = [], lit = false, hole = null, moss = .5, floor = true}) {
  kit.at(x, y, z, turn);
  const peak = h + w / 2 * pitch, beam = {vary: .1, moss: .15}, at = (side, u, v, out = 0) => { const a = side * Math.PI / 2, D = (side % 2 ? w : d) / 2 + out; return [Math.sin(a) * D + Math.cos(a) * u, v, Math.cos(a) * D - Math.sin(a) * u]; };
  for (let i = 0; i < Math.round((w + d) * 5); i++) { const side = Math.floor(random() * 4), L = side % 2 ? d : w; kit.add(stone(1, 8, .08), STONE, {at: at(side, between(-L / 2, L / 2), between(-.08, .06), .02), size: [between(.18, .3), between(.14, .2), between(.16, .24)], moss, vary: .14}); }
  if (floor) for (let i = 0; i < Math.round(w / .3); i++) kit.add(softBox(.28, .08, d - .05, .015), random() < .3 ? PALE : WOOD, {at: [-w / 2 + (i + .5) * w / Math.round(w / .3), .1, 0], grain: [2.2, 2.2, .35], vary: .15});
  for (let side = 0; side < 4; side++) {
    const L = side % 2 ? d : w, a = side * Math.PI / 2, n = Math.round(L / .21), gable = side % 2 === 0;
    for (let i = 0; i < n; i++) {
      const u = (i + .5) / n * L - L / 2, top = gable ? h + (w / 2 - Math.abs(u)) * pitch - .04 : h, pieces = [[.1, top]];
      if (open.includes(side)) { pieces[0][0] = h + .05; if (!gable) continue; }
      if (door === side && Math.abs(u) < .5) pieces[0][0] = 2;
      if (windows.some(([s, c]) => s === side && Math.abs(u - c) < .42)) pieces.splice(0, 1, [.1, .95], [1.75, top]);
      for (const [from, to] of pieces) if (to - from > .05) kit.add(softBox(L / n * .97, to - from, .07, .015), walls, {at: at(side, u, (from + to) / 2, between(-.01, .01)), rot: [0, a, 0], ...PLANK, vary: .13, dirt: 0});
    }
    if (door === side) { for (const s of [-.54, .54]) kit.add(softBox(.1, 1.95, .13, .02), DARK, {at: at(side, s, 1.05, .03), rot: [0, a, 0], ...PLANK}); kit.add(softBox(1.25, .12, .14, .02), DARK, {at: at(side, 0, 2.03, .03), rot: [0, a, 0], ...LONG}); for (let i = 0; i < 5; i++) kit.add(softBox(.19, 1.85, .06, .015), 0x4f7f74, {at: at(side, -.4 + i * .2, 1.04, -.02), rot: [0, a, 0], ...PLANK}); kit.add(new THREE.TorusGeometry(.05, .013, 7, 16), 0xb9893c, {at: at(side, .3, 1.02, .04), rot: [0, a, 0]}); }
    for (const [s, c] of windows) if (s === side) { for (const e of [-.42, .42]) kit.add(softBox(.08, .9, .12, .015), DARK, {at: at(side, c + e, 1.35, .02), rot: [0, a, 0], ...PLANK}); for (const v of [.93, 1.35, 1.77]) kit.add(softBox(.92, v === 1.35 ? .045 : .09, v === 1.35 ? .05 : .15, .015), DARK, {at: at(side, c, v, .02), rot: [0, a, 0], ...LONG}); kit.add(softBox(.045, .8, .05, .012), DARK, {at: at(side, c, 1.35, .02), rot: [0, a, 0]}); if (lit) glow.push(new THREE.PlaneGeometry(.8, .8).applyMatrix4(kit.base.clone().multiply(new THREE.Matrix4().makeRotationY(a).setPosition(...at(side, c, 1.35, -.02))))); }
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) kit.add(softBox(.17, h + .1, .17, .03), DARK, {at: [sx * w / 2, h / 2, sz * d / 2], ...PLANK, ...beam});
  for (const sz of [-1, 1]) kit.add(softBox(w + .3, .15, .15, .03), DARK, {at: [0, h, sz * d / 2], ...LONG, ...beam}); for (const sx of [-1, 1]) kit.add(softBox(.15, .15, d + .4, .03), DARK, {at: [sx * w / 2, h, 0], grain: [2.2, 2.2, .35], ...beam});
  // Roof: rafters, then rows of shingles on both slopes.
  const half = w / 2 + .5, tilt = Math.atan(pitch), long = half / Math.cos(tilt), deep = d + .9, tiles = Array.from({length: 6}, () => tile()), rows = Math.round(long / .27), cols = Math.round(deep / .31);
  for (const s of [-1, 1]) {
    const up = new THREE.Vector3(-s * Math.cos(tilt), Math.sin(tilt), 0), normal = new THREE.Vector3(s * Math.sin(tilt), Math.cos(tilt), 0), side = new THREE.Vector3().crossVectors(up, normal), turnTo = new THREE.Matrix4().makeBasis(side, up, normal);
    for (let i = 0; i <= Math.round(deep / .85); i++) kit.add(limb([[s * half, peak - half * pitch - .07, -deep / 2 + .08 + i * (deep - .16) / Math.round(deep / .85)], [s * half / 2, peak - half * pitch / 2 - .07, -deep / 2 + .08 + i * (deep - .16) / Math.round(deep / .85)], [0, peak - .07, -deep / 2 + .08 + i * (deep - .16) / Math.round(deep / .85)]], [.055, .055], {sides: 7, steps: 4}), DARK, beam);
    if (!hole) kit.add(softBox(deep - .1, long, .04, .01), DARK, {at: [s * half / 2, peak - half * pitch / 2 - .07, 0], rot: new THREE.Euler().setFromRotationMatrix(turnTo).toArray().slice(0, 3)});
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const v = (r + .45) / rows, u = (c + .5 + r % 2 * .5) / cols - .5; if (u > .5 || (hole && hole(s, v, u))) continue;
      const m = turnTo.clone().multiply(new THREE.Matrix4().makeRotationX(-.07 + between(-.03, .03))).multiply(new THREE.Matrix4().makeRotationZ(between(-.05, .05))), e = new THREE.Euler().setFromRotationMatrix(m);
      kit.add(tiles[(r * 5 + c) % 6], random() < .12 ? roof[0] : random() < .25 ? roof[1] : roof[2], {at: [s * half * (1 - v) + normal.x * .05, peak - half * pitch * (1 - v) + normal.y * .05 + between(-.01, .01), u * deep], rot: [e.x, e.y, e.z], size: [deep / cols / .32, 1, 1], vary: .13, moss: noise(v * 4, u * 6, s * 3 + x) > .55 ? moss : .1, grain: [1.4, .5, 1]});
    }
  }
  if (!hole) kit.add(limb([[0, peak + .06, -deep / 2 - .05], [0, peak + .03, 0], [0, peak + .06, deep / 2 + .05]], [.1, .09, .1], {sides: 9, steps: 12}), roof[1], {moss: .3});
  SHADE.push({x, z, r: Math.max(w, d) * .85, k: .45});
}

export function millWheel(kit, x, y, z, r) {
  kit.at(x, y, z);
  for (const s of [-.45, .45]) for (const q of [r, r * .72]) kit.add(new THREE.TorusGeometry(q, .055, 8, 60).rotateY(Math.PI / 2), DARK, {at: [s, 0, 0], grain: [2, 2, 2], moss: .35});
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; for (const s of [-.45, .45]) kit.add(softBox(.09, r * 2, .11, .02), WOOD, {at: [s, 0, 0], rot: [a / 2, 0, 0], ...PLANK, vary: .05}); }
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; kit.add(softBox(1.02, .52, .045, .012), i % 4 ? WOOD : PALE, {at: [0, Math.cos(a) * (r * .87), Math.sin(a) * (r * .87)], rot: [a, 0, 0], ...LONG, moss: .4, vary: .16}); }
  kit.add(limb([[-1.4, 0, 0], [0, 0, 0], [.8, 0, 0]], [.14, .15, .13], {sides: 12, steps: 8}), DARK); kit.add(new THREE.TorusGeometry(.2, .05, 8, 20).rotateY(Math.PI / 2), IRON, {at: [.5, 0, 0]});
  for (const s of [-1, 1]) kit.add(limb([[.8, 0, 0], [.82, -.9, s * .5], [.85, -2.6, s * .85]], [.1, .1, .1], {sides: 9, steps: 6}), DARK, {moss: .4});
}

export function fish(color, belly) {
  const kit = new Kit(), body = new THREE.SphereGeometry(1, 26, 18), p = body.attributes.position, c = [], a = new THREE.Color(color), b = new THREE.Color(belly), t = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), k = 1 - Math.max(0, -X) ** 1.6 * .62; p.setXYZ(i, X * .34, Y * .135 * k, Z * .07 * k); t.copy(b).lerp(a, THREE.MathUtils.smoothstep(Y, -.45, .25)).multiplyScalar(noise(X * 5, Y * 5, Z * 3) > .62 ? .72 : 1); c.push(t.r, t.g, t.b); }
  body.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); body.computeVertexNormals(); kit.at(0, 0, 0).add(body, null);
  const fin = (points, depth = .012) => new THREE.ExtrudeGeometry(new THREE.Shape(points.map(q => new THREE.Vector2(...q))), {depth, bevelEnabled: true, bevelSize: .006, bevelThickness: .004, bevelSegments: 1}).translate(0, 0, -depth / 2);
  kit.add(fin([[-.29, 0], [-.5, .15], [-.45, 0], [-.5, -.14]]), color); kit.add(fin([[.1, .11], [-.04, .22], [-.16, .19], [-.17, .07]]), color); kit.add(fin([[0, -.1], [-.09, -.18], [-.14, -.08]]), color);
  for (const s of [-1, 1]) { kit.add(fin([[.1, 0], [-.05, .05], [-.09, -.05]]), color, {at: [.05, -.03, s * .075], rot: [s * .5, s * -.5, 0]}); kit.add(new THREE.SphereGeometry(.024, 10, 8), 0xf7f1dc, {at: [.22, .03, s * .047]}); kit.add(new THREE.SphereGeometry(.014, 8, 6), 0x15181c, {at: [.232, .032, s * .063]}); }
  return kit.geometry();
}

// The gatekeeper's balance: he remembers everybody by weight.
export function balance(kit, x, z, turn) {
  kit.at(x, groundY(x, z) - .05, z, turn);
  kit.add(stone(3, 10, .06), STONE, {at: [0, .08, 0], size: [.75, .2, .55], moss: .2}); kit.add(limb([[0, 0, 0], [.02, 1.2, 0], [0, 2.35, 0]], [.13, .09, .08], {sides: 11, steps: 9, ridges: 4, depth: .06}), DARK);
  kit.add(limb([[-1.2, 1.98, 0], [0, 2.32, 0], [1.2, 2.58, 0]], [.05, .08, .05], {sides: 10, steps: 14}), PALE); kit.add(new THREE.TorusGeometry(.13, .03, 8, 22), 0xb08a3e, {at: [0, 2.32, .1]});
  for (const [s, top, low] of [[-1.2, 1.98, .85], [1.2, 2.58, 1.45]]) { for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .3; cord(kit, [s, top, 0], [s + Math.cos(a) * .42, low, Math.sin(a) * .42], .011); } kit.add(new THREE.LatheGeometry([[.001, -.06], [.3, -.04], [.45, .02], [.46, .05], [.42, .03], [.001, .0]].map(p => new THREE.Vector2(...p)), 32), 0xa9803a, {at: [s, low, 0]}); }
  for (const [a, b, c, r] of [[-1.3, .98, .05, .17], [-1.05, .96, -.1, .13], [-1.15, 1.18, .03, .12], [1.2, 1.55, 0, .11]]) kit.add(stone(3, 10, .08), 0x9a8468, {at: [a, b, c], size: r});
}

export function brokenBridge(kit, left, right, yl, yr, z) {
  kit.at(0, 0, z);
  for (const [x, y, s] of [[left, yl, 1], [right, yr, -1]]) for (const q of [-.75, .75]) { kit.add(limb([[x, y - .5, q], [x - s * .03, y + .8, q], [x - s * .08, y + 1.7, q * 1.03]], [.13, .11, .09], {sides: 11, steps: 9, ridges: 5, depth: .07}), DARK); for (let i = 0; i < 4; i++) kit.add(new THREE.TorusGeometry(.12, .025, 7, 16).rotateX(Math.PI / 2), ROPE, {at: [x - s * .05, y + 1.2 + i * .05, q * 1.02]}); }
  const hang = (x, y, s, out, down) => { const line = new THREE.CatmullRomCurve3([[x, y + .05, 0], [x + s * out * .55, y - .1, 0], [x + s * out, y - .7, 0], [x + s * out * 1.08, y - down * .6, 0], [x + s * out * .95, y - down, .1]].map(p => new THREE.Vector3(...p))), n = Math.round(line.getLength() / .27);
    for (let i = 0; i < n; i++) { if (random() < .16 && i > 3) continue; const p = line.getPointAt((i + .5) / n), t = line.getTangentAt((i + .5) / n); kit.add(softBox(.21, .06, between(1.25, 1.45), .018), random() < .25 ? PALE : WOOD, {at: [p.x, p.y, p.z + between(-.06, .06)], rot: [between(-.12, .12), between(-.08, .08), Math.atan2(t.y, t.x)], grain: [2.2, 2.2, .35], vary: .18}); }
    for (const q of [-.62, .62]) kit.add(limb(line.getPoints(5).map(p => [p.x, p.y + .03, p.z + q]), [.03, .025], {sides: 7, steps: 26, ridges: 2, depth: .15, stretch: 9}), ROPE);
    for (const q of [-.77, .77]) kit.add(limb([[x, y + 1.28, q], [x + s * out * .6, y + .55, q], [x + s * out * 1.1, y - down * .35, q * 1.1], [x + s * out * 1.05, y - down * .8, q * 1.05]], [.03, .028, .02], {sides: 7, steps: 24, ridges: 2, depth: .15, stretch: 9}), ROPE); };
  hang(left, yl, 1, 1.5, 6.2); hang(right, yr, -1, 1.9, 3.4);
}

export function cart(kit, x, z, turn, fill = null) {
  kit.at(x, groundY(x, z), z, turn);
  for (const s of [-.62, .62]) { kit.add(new THREE.TorusGeometry(.52, .05, 8, 40), DARK, {at: [0, .54, s], grain: [2, 2, 2]}); kit.add(new THREE.CylinderGeometry(.1, .1, .16, 14).rotateX(Math.PI / 2), PALE, {at: [0, .54, s]}); for (let i = 0; i < 5; i++) kit.add(softBox(.05, 1.0, .045, .01), WOOD, {at: [0, .54, s], rot: [0, 0, i / 5 * Math.PI], ...PLANK}); }
  kit.add(limb([[0, .54, -.66], [0, .54, 0], [0, .54, .66]], [.05, .05], {sides: 9, steps: 4}), DARK);
  for (let i = 0; i < 5; i++) kit.add(softBox(1.9, .05, .2, .015), WOOD, {at: [0, .68, -.42 + i * .21], ...LONG, vary: .15}); for (const s of [-.5, .5]) for (let i = 0; i < 2; i++) kit.add(softBox(1.95, .19, .045, .015), i ? PALE : WOOD, {at: [0, .82 + i * .21, s], ...LONG, vary: .12}); for (const s of [-.95, .95]) kit.add(softBox(.05, .4, 1.0, .015), WOOD, {at: [s, .92, 0], grain: [2, 2, .35]});
  for (const s of [-.4, .4]) kit.add(limb([[.9, .66, s], [1.7, .5, s * .95], [2.4, .12, s * .85]], [.045, .04, .035], {sides: 8, steps: 9}), DARK);
  fill?.(kit);
}

// A glass jar on a shelf; the matrices are drawn later as one glass mesh.
export function jar(kit, jars, x, y, z, s) { jars.push(kit.base.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z)).multiply(new THREE.Matrix4().makeScale(s, s, s))); kit.add(new THREE.CylinderGeometry(.045, .038, .05, 12), 0xb58d5c, {at: [x, y + .285 * s, z], size: s}); }
export const jarShape = () => new THREE.LatheGeometry([[.001, 0], [.085, .004], [.1, .03], [.1, .17], [.085, .21], [.052, .235], [.05, .265], [.058, .275]].map(p => new THREE.Vector2(...p)), 22);

export function shelf(kit, jars, x, y, z, turn, w, rows, full = .85) {
  const c = Math.cos(turn), s = Math.sin(turn), at = (u, v, q) => [x + c * u + s * q, y + v, z - s * u + c * q];
  for (const e of [-w / 2, w / 2]) kit.add(softBox(.05, rows * .46 + .12, .32, .012), DARK, {at: at(e, rows * .23, 0), rot: [0, turn, 0], ...PLANK});
  for (let r = 0; r <= rows; r++) { kit.add(softBox(w, .045, .32, .012), WOOD, {at: at(0, r * .46 + .02, 0), rot: [0, turn, 0], ...LONG}); if (r === rows) continue; for (let u = -w / 2 + .14; u < w / 2 - .08; u += .235) if (random() < full) jar(kit, jars, ...at(u + between(-.02, .02), r * .46 + .045, between(-.04, .05)), between(.8, 1.25)); }
}

export function desk(kit, x, y, z, turn) {
  const c = Math.cos(turn), s = Math.sin(turn), at = (u, v, q) => [x + c * u + s * q, y + v, z - s * u + c * q], rot = [0, turn, 0];
  for (let i = 0; i < 4; i++) kit.add(softBox(1.5, .055, .185, .015), PALE, {at: at(0, .78, -.285 + i * .19), rot, ...LONG}); for (const a of [-.66, .66]) for (const b of [-.28, .28]) kit.add(softBox(.075, .76, .075, .015), DARK, {at: at(a, .38, b), rot, ...PLANK});
  // The ledger with two columns: taken from, poured into.
  for (const e of [-1, 1]) { kit.add(softBox(.3, .035, .42, .01), 0x6a3f5c, {at: at(e * .155, .82, 0), rot: [0, turn, 0]}); kit.add(softBox(.275, .045, .39, .014), 0xf3e8cb, {at: at(e * .145, .848, 0), rot, vary: 0}); for (let i = 0; i < 9; i++) kit.add(new THREE.BoxGeometry(between(.12, .2), .003, .008), e > 0 ? 0x6a3f7a : 0x3a332c, {at: at(e * .145 - .02, .8735, -.15 + i * .037), rot, vary: 0}); }
  kit.add(limb([at(.42, .82, .05), at(.45, .94, .02), at(.5, 1.1, -.04)], [.005, .012, .003], {sides: 6, steps: 7}), 0xe8e2d2); pot(kit, ...at(.42, .8, .05), .17, false);
  kit.add(new THREE.CylinderGeometry(.19, .19, .05, 20), WOOD, {at: at(.15, .46, .75)}); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; const p = at(.15, 0, .75); kit.add(limb([[p[0] + Math.cos(a) * .2, p[1], p[2] + Math.sin(a) * .2], [p[0] + Math.cos(a) * .15, p[1] + .23, p[2] + Math.sin(a) * .15], [p[0] + Math.cos(a) * .1, p[1] + .45, p[2] + Math.sin(a) * .1]], [.022, .022], {sides: 7, steps: 4}), DARK); }
}

export function bed(kit, x, y, z, turn, blanket) {
  const c = Math.cos(turn), s = Math.sin(turn), at = (u, v, q) => [x + c * u + s * q, y + v, z - s * u + c * q], rot = [0, turn, 0];
  for (const a of [-.4, .4]) { kit.add(softBox(.07, .16, 1.75, .02), DARK, {at: at(a, .3, 0), rot, grain: [2, 2, .35]}); for (const b of [-.85, .85]) kit.add(softBox(.09, b < 0 ? .85 : .55, .09, .02), DARK, {at: at(a, b < 0 ? .42 : .27, b), rot, ...PLANK}); }
  kit.add(softBox(.82, .4, .05, .02), WOOD, {at: at(0, .6, -.86), rot, ...LONG}); kit.add(softBox(.76, .16, 1.68, .07, .03), 0xe9e1cf, {at: at(0, .42, 0), rot}); kit.add(softBox(.6, .15, .34, .07, .03), 0xf5efe0, {at: at(0, .54, -.6), rot}); kit.add(softBox(.83, .15, 1.0, .06, .05), blanket, {at: at(0, .46, .32), rot, grain: [3, 3, 3]});
}

export function bell(kit, x, y, z, s, color = 0xb08a3e) {
  kit.add(new THREE.LatheGeometry([[.07, .05], [.11, -.005], [.125, 0], [.09, .05], [.075, .13], [.05, .195], [.001, .2]].map(v => new THREE.Vector2(...v)), 24), color, {at: [x, y, z], size: s}); kit.add(new THREE.SphereGeometry(.026, 8, 6), 0x7c5f2a, {at: [x, y - .012 * s, z], size: s});
}

// Bells of every size on one frame. In this place none of them makes a sound.
export function bellFrame(kit, x, z, turn) {
  kit.at(x, groundY(x, z), z, turn);
  for (const s of [-1.35, 1.35]) { kit.add(limb([[s, -.2, 0], [s * 1.01, 1.2, 0], [s, 2.35, 0]], [.1, .08, .08], {sides: 10, steps: 9, ridges: 4, depth: .07}), DARK, {moss: .5}); kit.add(limb([[s, .02, .55], [s, .5, .25], [s, 1.05, 0]], [.05, .05], {sides: 7, steps: 6}), DARK); }
  for (const h of [2.28, 1.55]) kit.add(limb([[-1.6, h, 0], [0, h + .03, 0], [1.6, h, 0]], [.065, .06, .065], {sides: 10, steps: 10}), WOOD, {moss: .3});
  for (let i = 0; i < 6; i++) { const u = -1.05 + i * .42, s = 1.6 - i * .16; cord(kit, [u, 2.25, 0], [u, 2.05, 0]); bell(kit, u, 2.05 - .2 * s, 0, s); } for (let i = 0; i < 8; i++) { const u = -1.12 + i * .32, s = .75 + (i % 3) * .2; cord(kit, [u, 1.53, 0], [u, 1.38, 0]); bell(kit, u, 1.38 - .2 * s, 0, s, 0x9c8a5a); }
}

export function herbBed(kit, x, z, turn, w = 1.8, d = .9) { const y = groundY(x, z); kit.at(x, y, z, turn); for (const s of [-1, 1]) { kit.add(softBox(w, .3, .07, .02), WOOD, {at: [0, .12, s * d / 2], ...LONG, moss: .4}); kit.add(softBox(.07, .3, d, .02), WOOD, {at: [s * w / 2, .12, 0], grain: [2, 2, .35], moss: .4}); } kit.add(softBox(w - .1, .2, d - .1, .04, .04), 0x4c3a2c, {at: [0, .13, 0], grain: [4, 4, 4]}); }

export function cradle(kit, x, z, turn) {
  kit.at(x, groundY(x, z), z, turn); const c = 0x8d8175;
  for (const s of [-1, 1]) { kit.add(plank([[s * .28, .2, -.5], [s * .31, .22, 0], [s * .28, .2, .5]], .16, .02, null), c, {grain: [2, 2, .35], at: [0, .1, 0]}); kit.add(limb([[-.42, .14, s * .4], [-.2, .03, s * .4], [0, 0.01, s * .4], [.2, .03, s * .4], [.42, .14, s * .4]], [.03, .03], {sides: 8, steps: 12}), 0x6d635a); kit.add(softBox(.58, s < 0 ? .62 : .36, .045, .03), c, {at: [0, s < 0 ? .43 : .3, s * .5], ...PLANK}); }
  kit.add(softBox(.5, .06, .95, .02), c, {at: [0, .13, 0]}); kit.add(softBox(.5, .14, .92, .06, .03), 0xc9c7bd, {at: [0, .22, 0]}); kit.add(softBox(.36, .1, .22, .045, .02), 0xdcdad0, {at: [0, .32, -.32]});
}

// A villager who has turned to glass.
export function slimeShape() { const g = new THREE.SphereGeometry(1, 44, 30), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = y < 0 ? 1.12 - .12 * (1 + y) ** 2 : 1.12 - y * y * .22, low = y < 0 ? y * .32 : y * .92; p.setXYZ(i, p.getX(i) * k, low + .32, p.getZ(i) * k); } g.computeVertexNormals(); return g; }
export function slimeFace(kit, s) { for (const e of [-1, 1]) kit.add(limb([[e * .2, .62, .93], [e * .29, .57, .915], [e * .38, .62, .88]].map(p => p.map(v => v * s)), [.022 * s, .03 * s, .022 * s], {sides: 6, steps: 8}), 0x33454f, {vary: 0}); kit.add(limb([[-.05, .44, .985], [0, .425, .99], [.05, .44, .985]].map(p => p.map(v => v * s)), [.014 * s, .014 * s], {sides: 5, steps: 5}), 0x33454f, {vary: 0}); }
export {crate, barrel, pot, lantern, cord};
