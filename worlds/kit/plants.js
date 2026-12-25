// Trees, bushes, grass, flowers, ferns, mushrooms and water plants. Every leaf and blade is real geometry.
import * as THREE from 'three';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';
import {Kit, SOLID, clock, SUN, sunInView, limb, softBox, noise, fbm, random, between, smooth} from './craft.js';
import {groundY, grassColor, pathDistance, riverX, riverWidth, waterY, slope, isTaken, SHADE} from './land.js';

const UP = new THREE.Vector3(0, 1, 0);

// Collects trees and bushes into two meshes; call finish() at the end.
export class Garden {
  wood = new Kit(); leaves = []; group = new THREE.Group();
  constructor(blocked) { this.blocked = blocked; }
  finish() { if (this.wood.parts.length) this.group.add(this.wood.mesh()); if (this.leaves.length) this.group.add(foliage(mergeGeometries(this.leaves))); return this.group; }
}

// The big one: thick twisted trunk, roots, seven branches, a heap of leaf clouds.
export function oldTree({wood, leaves, blocked}, x, z, {size = 1, turn = 0, bark: tint = 0x66503f, moss = .75, count = 34000, leaf = .15, colors = [0x3f6f1f, 0x86ad35, 0xc4c24a]} = {}) {
  const y = groundY(x, z) - .15, bark = {vary: .03, moss, dirt: .1}, blobs = [];
  wood.at(x, y, z, turn, size);
  wood.add(limb([[0, 0, 0], [.12, 1.1, .1], [-.18, 2.4, .05], [.1, 3.7, -.1], [.3, 5, 0]], [.95, .62, .54, .5, .3], {sides: 40, steps: 34, ridges: 7, depth: .13}), tint, bark);
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * 6.28 + between(-.25, .25), l = between(1.3, 2.4), c = Math.cos(a), s = Math.sin(a);
    const wc = Math.cos(turn), ws = Math.sin(turn), down = r => (groundY(x + (c * wc + s * ws) * r * size, z + (s * wc - c * ws) * r * size) - y - .04) / size;
    wood.add(limb([[c * .35, .85, s * .35], [c * .8, .3, s * .8], [c * l * .75 + s * .2, down(l * .75) + .04, s * l * .75 - c * .2], [c * l, down(l) - .12, s * l]], [.3, .24, .15, .04], {sides: 14, steps: 14, ridges: 3, depth: .12}), tint, bark);
  }
  const tips = [[2.7, 5.4, .8], [-2.5, 5.2, .9], [.9, 5.9, -2.4], [-.8, 5, 2.7], [1.8, 6.7, 1.7], [-1.6, 6.9, -1.1], [.3, 7.7, .2]];
  tips.forEach(([a, b, c], i) => {
    const from = i < 4 ? 2.6 + i * .3 : 3.8;
    wood.add(limb([[0, from, 0], [a * .35, from + (b - from) * .45, c * .35], [a * .75, b - .35, c * .75], [a, b, c]], [.27, .2, .12, .04], {sides: 14, steps: 14, ridges: 4, depth: .1}), tint, bark);
    for (let k = 0; k < 3; k++) { const e = [a + between(-1.3, 1.3), b + between(-.1, .8), c + between(-1.3, 1.3)]; wood.add(limb([[a * .75, b - .35, c * .75], [(a + e[0]) / 2, b, (c + e[2]) / 2], e], [.09, .06, .02], {sides: 7, steps: 7}), tint, bark); blobs.push([...e, between(.85, 1.3)]); }
    blobs.push([a, b + .35, c, between(1.25, 1.6)]);
  });
  blobs.push([0, 6.9, 0, 1.9]);
  if (count) leaves.push(canopy(blobs, count, leaf, colors).rotateY(turn).scale(size, size, size).translate(x, y, z));
  blocked.push({x, z, r: .9 * size}); SHADE.push({x, z, r: 3.6 * size, k: .35});
}

// Long hanging strands over the water.
export function willow({wood, leaves, blocked}, x, z, {tint = 0x86745a, colors = [0x5c8428, 0x9cba49, 0xd0cf62]} = {}) {
  const y = groundY(x, z) - .1, bark = {vary: .03, moss: .5, dirt: .15};
  wood.at(x, y, z);
  wood.add(limb([[0, 0, 0], [.25, 1, .1], [.15, 2.2, .2], [.6, 3.3, .3]], [.5, .33, .29, .2], {sides: 26, steps: 20, ridges: 6, depth: .13}), tint, bark);
  const strands = [];
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * 6.28 + .3, r = between(1.2, 2), top = between(3.9, 4.8), ex = .6 + Math.cos(a) * r + .3, ez = .3 + Math.sin(a) * r;
    wood.add(limb([[.4, 2.9, .25], [.6 + Math.cos(a) * r * .5, top, .3 + Math.sin(a) * r * .5], [ex, top - .25, ez]], [.14, .09, .03], {sides: 8, steps: 9}), tint, bark);
    for (let k = 0; k < 17; k++) { const t = random(), w = a + between(-.5, .5), q = r * (.35 + t * .85); strands.push([.6 + Math.cos(w) * q + .15, top - .12 - Math.max(0, q - r * .7) * .5, .3 + Math.sin(w) * q, between(1.5, 3)]); }
  }
  const b = leafBatch();
  for (const [sx, sy, sz, l] of strands) {
    const lean = between(-.1, .1), out = new THREE.Vector3(sx - .6, .5, sz - .3).normalize();
    for (let d = 0; d < l; d += .055) {
      const t = d / l, side = random() * 6.28, dir = new THREE.Vector3(Math.cos(side) * .45, -1, Math.sin(side) * .45).normalize();
      b.leaf(new THREE.Vector3(sx + lean * d + out.x * d * .13, sy - d, sz + out.z * d * .13), dir, out, .17, .024, shade(colors, .35 + random() * .4 + t * .2), t * 1.2 + .1);
    }
  }
  leaves.push(b.done().translate(x, y, z));
  leaves.push(canopy([[.7, 4.2, .3, 1.25], [-.3, 4, .7, .95], [1.5, 4, -.2, .95]], 2600, .15, colors).translate(x, y, z));
  blocked.push({x, z, r: .6}); SHADE.push({x, z, r: 2.2, k: .35});
}

export function bushes({leaves, blocked}, spots, palettes = [[0x3b6430, 0x6f9c4b, 0xa8bd62], [0x4c7a24, 0x90b03c, 0xd0c552]], blossoms = [0xf2e6da, 0xe58a8f]) {
  for (const [x, z, r] of spots) {
    const y = groundY(x, z), blobs = Array.from({length: 5}, (_, i) => [Math.cos(i * 1.3) * r * .65, r * between(.35, .75), Math.sin(i * 1.3) * r * .65, r * between(.55, .75)]);
    leaves.push(canopy(blobs, 1700, .1, random() < .4 ? palettes[0] : palettes[1], blossoms && (random() < .5 ? blossoms[0] : blossoms[1])).translate(x, y, z));
    blocked.push({x, z, r: r * 1.1}); SHADE.push({x, z, r: r * 1.9, k: .45});
  }
}

// Repeated trees on the hills, three shapes, fewer leaves.
export function forest({group}, {count = 125, from = 14, to = 50, free = () => true, barks = [0x6e5540, 0x8a7a66, 0x6e5540], palettes = [[0x35641f, 0x6f9a30, 0xaeb545], [0x41702a, 0x8dab3c, 0xd6b84c], [0x2c5a2a, 0x5d8c3a, 0x9cb053]], tallness = 1, leafCount = 3000} = {}) {
  const kinds = [0, 1, 2].map(kind => {
    const wood = new Kit(), tall = [3.4, 4.4, 2.6][kind] * tallness, lean = between(-.3, .3), blobs = [];
    wood.add(limb([[0, -.4, 0], [lean * .4, tall * .5, .1], [lean, tall + .8, 0]], [.36, .22, .1], {sides: 12, steps: 9, ridges: 5, depth: .1}), barks[kind], {moss: .5});
    for (let i = 0; i < 9; i++) { const a = i * 2.4, h = i / 8, w = [1.35, .8, 1.5][kind] * Math.sin(.5 + h * 2.3); blobs.push([lean + Math.cos(a) * w, tall + h * [2.2, 3.6, 1.5][kind], Math.sin(a) * w, [1.2, .95, 1.15][kind] * (1.1 - h * .35)]); }
    return [wood.geometry(), leafCount ? canopy(blobs, leafCount, .27, palettes[kind]) : null, []];
  });
  for (let tries = 0, made = 0; tries < 1500 && made < count; tries++) {
    const a = random() * 6.28, r = between(from, to), x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.abs(x - riverX(z)) < riverWidth(z) + 2.6 || pathDistance(x, z) < 2 || isTaken(x, z, 1.5) || !free(x, z)) continue;
    const list = kinds[Math.floor(random() * 3)][2];
    if (kinds.some(k => k[2].some(p => Math.hypot(p[0] - x, p[1] - z) < 2.7))) continue;
    list.push([x, z, between(.85, 1.45)]); made++;
    if (r < 26) SHADE.push({x, z, r: 2.6, k: .4});
  }
  for (const [wood, leaf, list] of kinds) {
    if (!list.length) continue;
    const trunks = new THREE.InstancedMesh(wood, SOLID(), list.length), tops = leaf && foliage(leaf, list.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), tint = new THREE.Color();
    list.forEach(([x, z, s], i) => { m.compose(new THREE.Vector3(x, groundY(x, z), z), q.setFromAxisAngle(UP, random() * 6.28), new THREE.Vector3(s, s * between(.9, 1.15), s)); trunks.setMatrixAt(i, m); tops?.setMatrixAt(i, m); tops?.setColorAt(i, tint.setRGB(between(.8, 1.15), between(.85, 1.08), between(.7, 1))); });
    trunks.castShadow = trunks.receiveShadow = true; group.add(trunks); if (tops) group.add(tops);
  }
}

export function grass({group, blocked}, {count = 46000, reach = 25, tall = 1, bright = 1, patchy = .35, blade: wide = .02} = {}) {
  const blades = []; for (let i = 0; i < 9; i++) blades.push(blade(between(-.16, .16), between(-.16, .16), between(.2, .46), wide, random() * 6.28, between(.05, .2)));
  const spots = scatter(count, reach, (x, z) => {
    const over = groundY(x, z) - waterY(z), path = pathDistance(x, z);
    if (over < .3 || isTaken(x, z) || slope(x, z) > 1.15 || blocked.some(b => Math.hypot(b.x - x, b.z - z) < b.r * .8)) return 0;
    return Math.min(smooth(.75, 1.7, path + (noise(x * 2, 0, z * 2) - .5) * .6), 1) * (patchy + (1 - patchy) * smooth(.25, .6, fbm(x * .5, 4, z * .5)));
  });
  group.add(planted(mergeGeometries(blades), spots, (x, z, c) => grassColor(x, z, c).multiplyScalar(between(.78, 1.12) * bright), .75 * tall, 1.35 * tall));
}

export function blade(x, z, tall, wide, turn, bend) {
  const p = [], c = [], sway = [], idx = [], dx = Math.cos(turn), dz = Math.sin(turn);
  for (let i = 0; i <= 3; i++) { const t = i / 3, w = wide * (1 - t * t * .95), b = bend * t * t; for (const s of i < 3 ? [-1, 1] : [0]) { p.push(x + dz * w * s + dx * b, tall * t, z - dx * w * s + dz * b); const l = .42 + t * .75; c.push(l * (1 + t * .15), l, l * .8); sway.push(t * t); } }
  idx.push(0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5, 4, 5, 6);
  return pack(p, c, sway, idx);
}

export function flowers({group, blocked}, {kinds = [[0xfff6e2, 0xf0b429, 7, .055, 0], [0x8f7be0, 0xf5dd6a, 5, .05, .5], [0xf0705a, 0x5a2a20, 6, .06, .35], [0xffd65a, 0xc77d1e, 5, .045, .2]], count: many = 420} = {}) {
  kinds.forEach(([petal, heart, count, size, cup], k) => {
    const parts = [];
    for (let f = 0; f < 3; f++) {
      const x = between(-.13, .13), z = between(-.13, .13), tall = between(.24, .5);
      parts.push(tinted(blade(x, z, tall, .008, 0, 0), 0x6a9238, 1));
      parts.push(tinted(blade(x, z, tall * .55, .022, random() * 6, .1), 0x6a9238, 1));
      for (let i = 0; i < count; i++) { const a = i / count * 6.28 + f, c = Math.cos(a), s = Math.sin(a), up = size * cup; parts.push(pack([x, tall, z, x + c * size * .7 - s * size * .42, tall + up * .7 + .006, z + s * size * .7 + c * size * .42, x + c * size * .7 + s * size * .42, tall + up * .7 + .006, z + s * size * .7 - c * size * .42, x + c * size * 1.25, tall + up * 1.2, z + s * size * 1.25], rgb(petal, 4, [.75, 1, 1, 1.08]), [1, 1, 1, 1], [0, 1, 2, 2, 1, 3])); }
      const h = new THREE.SphereGeometry(size * .3, 6, 4).translate(x, tall + .012, z); parts.push(pack([...h.attributes.position.array], rgb(heart, h.attributes.position.count), new Array(h.attributes.position.count).fill(1), [...h.index.array]));
    }
    const spots = scatter(many, 19, (x, z) => groundY(x, z) - waterY(z) < .45 || pathDistance(x, z) < 1 || isTaken(x, z) || blocked.some(b => Math.hypot(b.x - x, b.z - z) < b.r) ? 0 : smooth(.5, .66, fbm(x * .33, k * 9 + 2, z * .33)));
    group.add(planted(mergeGeometries(parts), spots, (x, z, c) => c.setScalar(between(.9, 1.1)), .8, 1.3));
  });
}

export function ferns({group, blocked}, {count = 150, colors = [0x33601f, 0x6c9a35, 0xa9bf55], anywhere = .06, near = null} = {}) {
  const b = leafBatch();
  for (let f = 0; f < 9; f++) {
    const a = f / 9 * 6.28, long = between(.5, .75), side = new THREE.Vector3(-Math.sin(a), 0, Math.cos(a));
    for (let i = 1; i < 17; i++) { const t = i / 17, r = long * t, p = new THREE.Vector3(Math.cos(a) * r, Math.sin(t * 2.5) * .36, Math.sin(a) * r), size = .17 * Math.sin(.35 + t * 2.6);
      for (const s of [-1, 1]) b.leaf(p, side.clone().multiplyScalar(s).add(new THREE.Vector3(Math.cos(a) * .45, -.12, Math.sin(a) * .45)).normalize(), UP, size, .022, shade(colors, .25 + t * .6), t * .4); }
  }
  const spots = scatter(count, 22, (x, z) => { const over = groundY(x, z) - waterY(z), bank = Math.abs(x - riverX(z)) - riverWidth(z); return over > .3 && pathDistance(x, z) > 1.3 && !isTaken(x, z, .4) && !blocked.some(q => Math.hypot(q.x - x, q.z - z) < q.r) ? (bank < 2.2 ? .5 : near && Math.hypot(x - near[0], z - near[1]) < 3.6 ? .8 : anywhere) : 0; });
  group.add(planted(b.done(), spots, (x, z, c) => c.setRGB(between(.85, 1.1), 1, .9), .7, 1.4));
}

export function mushrooms({group}, spots, {cap = 0xc9552f, big = 1} = {}) {
  const kit = new Kit();
  for (const [x, z] of spots) for (let i = 0; i < 3; i++) {
    const px = x + between(-.25, .25), pz = z + between(-.25, .25), h = between(.12, .34) * big, r = h * between(.5, .75);
    kit.at(px, groundY(px, pz) - .02, pz, random() * 6);
    kit.add(limb([[0, 0, 0], [.015, h * .5, 0], [.03, h, 0]], [h * .16, h * .11, h * .1], {sides: 9, steps: 5}), 0xeadfc4);
    kit.add(new THREE.LatheGeometry([[0, .62], [.35, .57], [.7, .38], [.95, .1], [1, 0], [.9, -.04], [.3, .1], [0, .12]].reverse().map(p => new THREE.Vector2(p[0] * r, p[1] * r)), 20), cap, {at: [.03, h, 0], rot: [between(-.15, .15), 0, between(-.15, .15)]});
    for (let d = 0; d < 7; d++) { const a = d * 2.4, q = .25 + d * .09; kit.add(new THREE.SphereGeometry(r * .075, 7, 5), 0xf6ead2, {at: [.03 + Math.cos(a) * q * r, h + r * (.6 - q * q * .62), Math.sin(a) * q * r], size: [1, .5, 1]}); }
  }
  group.add(kit.mesh());
}

export function waterPlants({group}, {reeds: many = 130, cats = 75, lilies = [[8.5, -1, 9], [1.6, 1, 6], [13, 1, 9], [-14, -1, 7]], tint = 0x86a243} = {}) {
  const reeds = []; for (let i = 0; i < 13; i++) reeds.push(blade(between(-.24, .24), between(-.24, .24), between(.7, 1.35), .02, random() * 6.28, between(.05, .35)));
  const cat = [tinted(blade(0, 0, 1.3, .02, .6, .03), 0x9bab54, 1)]; { const h = new THREE.CapsuleGeometry(.032, .17, 4, 9).translate(.025, 1.22, .015); cat.push(pack([...h.attributes.position.array], rgb(0x6b3d1d, h.attributes.position.count), new Array(h.attributes.position.count).fill(.85), [...h.index.array])); }
  const shore = (n, list = []) => { for (let t = 0; list.length < n && t < 9000; t++) { const z = between(-24, 19), side = random() < .5 ? -1 : 1, x = riverX(z) + side * (riverWidth(z) + between(-.25, .45)); if (isTaken(x, z) || noise(z * .55, side * 7, 0) < .52) continue; list.push([x, z]); } return list; };
  group.add(planted(mergeGeometries(reeds), shore(many), (x, z, c) => c.set(tint).multiplyScalar(between(.85, 1.25)), .75, 1.2));
  if (cats) group.add(planted(mergeGeometries(cat), shore(cats), (x, z, c) => c.setScalar(1), .7, 1.1));
  const kit = new Kit();
  for (const [z, side, n] of lilies) for (let i = 0; i < n; i++) {
    const pz = z + between(-1.2, 1.2), x = riverX(pz) + side * (riverWidth(pz) - between(.45, 1.3)), r = between(.14, .3), pad = new THREE.CircleGeometry(r, 26, .25, 5.8).rotateX(-Math.PI / 2), p = pad.attributes.position;
    for (let k = 0; k < p.count; k++) { const d = Math.hypot(p.getX(k), p.getZ(k)) / r; p.setY(k, d > .9 ? .022 : .004); }
    kit.at(x, waterY(pz) + .025, pz, random() * 6.28).add(pad, 0x5d8f3a, {vary: .18, grain: [3, 3, 3]});
    if (i % 3 === 0) for (let ring = 0; ring < 2; ring++) for (let q = 0; q < 8; q++) { const a = q / 8 * 6.28 + ring * .4, tilt = ring ? 1.1 : .55; kit.add(new THREE.SphereGeometry(.05, 8, 6), ring ? 0xffd9dc : 0xf6b3c2, {at: [Math.cos(a) * .055 * (1.4 - ring * .7), .05 + ring * .035, Math.sin(a) * .055 * (1.4 - ring * .7)], rot: [0, -a, tilt], size: [1.3, .28, .6]}); }
  }
  if (lilies.length) group.add(kit.mesh());
}

// Leaves are scattered over round clouds; lighting follows the cloud, so the tree reads as soft volume.
export function canopy(blobs, count, size, colors, blossom = null) {
  const b = leafBatch(), weight = blobs.reduce((s, q) => s + q[3] ** 2, 0), mid = blobs.reduce((v, q) => v.add(new THREE.Vector3(q[0], q[1], q[2])), new THREE.Vector3()).divideScalar(blobs.length), low = Math.min(...blobs.map(q => q[1] - q[3])), high = Math.max(...blobs.map(q => q[1] + q[3]));
  const dir = new THREE.Vector3(), at = new THREE.Vector3(), normal = new THREE.Vector3(), point = new THREE.Vector3();
  for (const [x, y, z, r] of blobs) for (let i = 0, n = Math.round(count * r * r / weight); i < n; i++) {
    dir.set(random() - .5, random() - .5, random() - .5).normalize(); if (dir.y < -.55 && random() < .6) dir.y *= -1;
    const lump = .8 + noise(dir.x * 2.6 + x, dir.y * 2.6 + y, dir.z * 2.6 + z) * .36;
    at.set(x, y, z).addScaledVector(dir, r * lump * (1 - random() ** 2 * .28));
    if (blobs.some(q => q[0] !== x && Math.hypot(at.x - q[0], at.y - q[1], at.z - q[2]) < q[3] * .72)) continue;
    normal.copy(at).sub(mid).normalize().multiplyScalar(.45).addScaledVector(dir, .75).normalize();
    point.set(random() - .5, random() - .75, random() - .5).addScaledVector(dir, .55).normalize();
    const light = .12 + .42 * (dir.y * .5 + .5) + .28 * (at.y - low) / (high - low) + (random() - .5) * .3;
    if (blossom && random() < .05) b.leaf(at, point, normal, size * .8, size * .4, new THREE.Color(blossom), .3); else b.leaf(at, point, normal, size * between(.75, 1.3), size * .34, shade(colors, light), .3);
  }
  return b.done();
}

export function leafBatch() {
  const p = [], n = [], c = [], w = [], idx = [], side = new THREE.Vector3(), q = new THREE.Vector3();
  return {
    leaf(at, dir, normal, long, wide, color, sway) {
      side.crossVectors(dir, normal).normalize(); if (side.lengthSq() < .1) side.set(1, 0, 0);
      const k = p.length / 3, put = (along, across, lift, l) => { q.copy(at).addScaledVector(dir, long * along).addScaledVector(side, wide * across).addScaledVector(normal, wide * lift); p.push(q.x, q.y, q.z); n.push(normal.x, normal.y, normal.z); c.push(color.r * l, color.g * l, color.b * l); w.push(sway); };
      put(0, 0, 0, .78); put(.3, 1, .4, 1.05); put(.3, -1, .4, .9); put(.68, .72, .3, 1.1); put(.68, -.72, .3, .95); put(1, 0, -.25, 1.12);
      idx.push(k, k + 1, k + 5, k, k + 5, k + 2, k + 1, k + 3, k + 5, k + 2, k + 5, k + 4);
    },
    done() { const g = pack(p, c, w, idx, false); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); return g; }
  };
}

function pack(p, c, sway, idx, up = true) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('sway', new THREE.Float32BufferAttribute(sway, 1)); g.setIndex(idx);
  if (up) g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => i % 3 === 1 ? 1 : 0), 3));
  return g;
}

export function planted(geometry, spots, paint, small, big) {
  const mesh = foliage(geometry, spots.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), color = new THREE.Color();
  spots.forEach(([x, z], i) => { const s = between(small, big); m.compose(new THREE.Vector3(x, groundY(x, z) - .02, z), q.setFromAxisAngle(UP, random() * 6.28), new THREE.Vector3(s, s, s)); mesh.setMatrixAt(i, m); paint(x, z, color); mesh.setColorAt(i, color); });
  mesh.castShadow = false;
  return mesh;
}

export function foliage(geometry, count = 0) {
  const material = new THREE.MeshStandardMaterial({vertexColors: true, side: THREE.DoubleSide, roughness: .72, envMapIntensity: .75});
  const wind = shader => { shader.uniforms.time = clock; shader.uniforms.sunInView = sunInView;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\n attribute float sway; uniform float time;').replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec3 w = position;
        #ifdef USE_INSTANCING
          w = (instanceMatrix * vec4(position, 1.)).xyz;
        #endif
        float gust = sin(w.x * .35 + w.z * .22 - time * 1.1) * .5 + .5;
        transformed += sway * vec3(sin(time * 1.5 + w.x * 1.1 + w.y * .7) * (.03 + gust * .07), sin(time * 2.3 + w.z * 3.) * .015, cos(time * 1.2 + w.z * 1.3) * (.02 + gust * .04)); }`); };
  material.onBeforeCompile = shader => { wind(shader);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\n uniform vec3 sunInView;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize(vNormal);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * vec3(1.1, 1., .45) * (.05 + .55 * pow(max(dot(normalize(-vViewPosition), sunInView), 0.), 4.));'); };
  material.customProgramCacheKey = () => 'foliage';
  const mesh = count ? new THREE.InstancedMesh(geometry, material, count) : new THREE.Mesh(geometry, material);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

export function scatter(want, reach, chance) {
  const list = [];
  for (let i = 0; i < want * 2.2 && list.length < want; i++) { const r = Math.pow(random(), .62) * reach, a = random() * 6.28, x = 1 + Math.cos(a) * r, z = 1 + Math.sin(a) * r; if (random() < chance(x, z)) list.push([x, z]); }
  return list;
}

export const shade = ([a, b, c], t) => { const color = new THREE.Color(a); return t < .5 ? color.lerp(new THREE.Color(b), Math.max(0, t * 2)) : color.set(b).lerp(new THREE.Color(c), Math.min(1, t * 2 - 1)); };
const rgb = (hex, n, l = null) => { const c = new THREE.Color(hex); return Array.from({length: n}, (_, i) => [c.r, c.g, c.b].map(v => v * (l ? l[i] : 1))).flat(); };
export function tinted(g, hex, k) { const c = new THREE.Color(hex), a = g.attributes.color; for (let i = 0; i < a.count; i++) a.setXYZ(i, a.getX(i) * c.r * k, a.getY(i) * c.g * k, a.getZ(i) * c.b * k); return g; }
