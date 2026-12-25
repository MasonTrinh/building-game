// Chapter 2. The flow has been taken out of one stretch of river: two walls of water stand still and the bed lies open.
import * as THREE from 'three';
import {Kit, SOLID, fbm, noise, smooth, random, between, stone} from '../../kit/craft.js';
import {mix, riverX, riverWidth, groundY} from '../../kit/land.js';
import {buildWater} from '../../kit/water.js';
import * as P from '../../kit/plants.js';
import * as O from '../../kit/props.js';
import * as B from '../../kit/buildings.js';
import {standingWater, glassCopies, glassMaterial, dropMatrix} from '../../kit/stone-and-glass.js';

const GAP = 1.75;
export default {
  views: {'Toàn cảnh': [[9.6, 6, 13], [-2.2, -.2, -1.8]], 'Dưới đáy sông': [[-4.3, -.35, .75], [2.6, -.75, -.7]], 'Cối xay nước': [[1.5, 2.3, 2.2], [-6.6, 1.5, -5.6]], 'Đàn cá': [[-2.6, -.55, 1.2], [-.7, -1, -2.4]]},
  sun: {at: [.5, .72, .45], color: 0xfff0cf, power: 4}, sky: {low: [.68, .84, .88], high: [.12, .42, .74]}, fog: [0xc4dcdf, 32, 90],
  colors: {grass: [0x5f9440, 0x86b550, 0x437a3a], path: 0xb39565, rock: 0x86806f, sand: 0xcdb685, bed: 0xa89a70},
  path: [[-20, 3], [-12, 1.6], [-7.5, .2], [0, .1], [7.5, 0], [12, -1.4], [20, -1]], clear: [{x: -9, z: -5.6, r: 2.9}, {x: -5.7, z: -5.6, r: 1.8}],
  dry: (x, z) => Math.abs(z) < GAP, bare: (x, z) => Math.abs(z) < 1.5 && Math.abs(x - riverX(z)) < 7.4,
  riverX: z => 1.3 * Math.sin(z * .09), riverWidth: z => 5 + .5 * Math.sin(z * .2 + 1), waterY: () => 0,
  groundY(x, z) {
    const away = Math.abs(x - this.riverX(z)), width = this.riverWidth(z), k = smooth(2.6, 1.1, Math.abs(z)), far = Math.hypot(x * .85, z);
    const land = .8 + (fbm(x * .1, 2, z * .1) - .5) * 1.5 * smooth(2, 9, away - width) + 8 * smooth(21, 50, far) * smooth(2, 16, away - width) * (.4 + fbm(x * .05, 4, z * .05));
    const bed = -2.35 * (1 - Math.min(away / width, 1) ** 5) - .05 + (noise(x * .8, 1, z * .8) - .5) * .35;
    return mix(bed, mix(.8, land, smooth(3.6, 6, Math.hypot(x + 9, z + 5.6))), smooth(width - .5 - 2.6 * k, width + 1 + 1.3 * k, away)) + (noise(x * 1.1, 5, z * 1.1) - .5) * .09;
  },
  build(blocked) {
    const kit = new Kit(), glow = [], g = new P.Garden(blocked), parts = [];
    const rocks = O.buildRocks(blocked, {shore: 40, wade: [[8, .4, .7], [9.2, .15, .45], [-9, .3, .8], [-12, -.2, .6], [14, -.4, .7]], big: [[8.6, -4.8, 1.2], [9.8, -5.4, .8], [-9.4, 5.4, .9]]});
    B.hut(kit, glow, {x: -9, z: -5.6, y: .72, w: 3.4, d: 4, h: 2.5, walls: 0xa57a4c, roof: [0x7c9a92, 0x3f6a6c, 0x558384], door: 0, windows: [[1, -1.1], [1, 1.1]], lit: true}); B.millWheel(kit, -5.75, .95, -5.6, 1.95);
    kit.at(-7.6, .75, -2.7, .4); B.crate(kit, 0, 0, 0, .6); B.barrel(kit, -.9, 0, .2, .9); kit.at(-10.6, .75, -2.8, 0); B.pot(kit, 0, 0, 0, 1.1, true);
    O.boat(kit, 2.3, groundY(2.3, .35) + .2, .35, 1.95); O.signpost(kit, -7.6, 2.3, -.3); O.lampPosts(kit, glow, blocked, [[-8.8, -2, 0], [7.9, 1.9, 2.6]]); O.pathStones(kit); O.fence(kit, [[-15.5, 4], [-14, 4.7], [-12.4, 5], [-10.8, 4.9]]);
    bedThings(kit); parts.push(...fishAndDrops());
    P.willow(g, 7.7, 5.4); P.oldTree(g, 11.5, -8.5, {turn: 1.2}); P.bushes(g, [[-13, -3, .8], [-12.4, -7.6, .9], [8.2, 3.2, .6], [10.5, 2.6, .8], [7.9, -3, .6], [-8.6, 4.6, .7]]);
    P.forest(g, {free: (x, z) => !(z > 3 && x < 24 && x > -22 && z < 32)}); P.grass(g); P.flowers(g); P.ferns(g, {near: [11.5, -8.5]}); P.waterPlants(g, {reeds: 170, cats: 90, lilies: [[5.5, 1, 10], [-3.8, 1, 8], [8, -1, 9]]}); weeds(g);
    for (const s of [-1, 1]) parts.push(standingWater((u, v) => { const z = s * GAP, x = riverX(z) + (u - .5) * 14, y = -v * 2.75; return [x, y, z + s * (Math.sin(v * 3.14) * -.16 + (noise(x * .8, y * 1.2, s * 3) - .5) * .35 * v)]; }, {streaks: .22, clear: .56}));
    return [rocks.mesh, kit.mesh(), O.glowMesh(glow), g.finish(), buildWater(rocks.inWater, {gap: [-GAP, GAP], tones: [[.2, .55, .5], [.015, .2, .27]]}), ...parts];
  }
};

function bedThings(kit) {
  for (let i = 0; i < 17; i++) { const x = -6 + i * .75, z = between(-.35, .35); if (Math.abs(x - 2.3) < 1.3) continue; const r = between(.24, .36); kit.at(x, groundY(x, z) + .02, z, random() * 6).add(stone(3, 9, .06), 0xa39b88, {size: [r, .1, r * .8], vary: .12, moss: .3}); }
  for (let i = 0; i < 260; i++) { const x = between(-5, 5), z = between(-1.7, 1.7), r = between(.025, .08); kit.at(x, groundY(x, z) + .01, z, random() * 6).add(stone(1, 6, .1), [0xc9bda2, 0x8b8577, 0xb58f73, 0x6f7a78][i % 4], {size: [r, r * .6, r * .8]}); }
  for (const [x, z, t] of [[-2.6, 1.1, .5], [-1.2, -1.15, 2], [4.1, -1, 1], [.4, 1.25, 3]]) { kit.at(x, groundY(x, z) + .03, z, t); for (let i = 0; i < 7; i++) kit.add(new THREE.SphereGeometry(.045, 8, 6), i % 2 ? 0xf3cdb5 : 0xe5a78f, {at: [Math.sin(-.9 + i * .3) * .1, .02, Math.cos(-.9 + i * .3) * .1], size: [.55, .35, 2], rot: [0, -.9 + i * .3, 0]}); }
  kit.at(-1.7, groundY(-1.7, -.95) + .12, -.95, .7); kit.add(new THREE.LatheGeometry([[.001, 0], [.1, .02], [.2, .2], [.22, .38], [.15, .6], [.09, .72], [.13, .8], [.1, .78], [.05, .6]].map(p => new THREE.Vector2(...p)), 30), 0xb06a44, {rot: [1.25, 0, .2], moss: .4}); for (const s of [-1, 1]) kit.add(new THREE.TorusGeometry(.1, .02, 7, 16, 3.4), 0xb06a44, {at: [s * .17, .3, .55], rot: [1.25, 0, s * 1.3]});
}

function fishAndDrops() {
  const kinds = [[0xe2873f, 0xf6dcae], [0x4e8fa8, 0xd7e6de], [0xb9b04c, 0xf1ebc4]], drops = [], out = [], q = new THREE.Quaternion(), e = new THREE.Euler();
  kinds.forEach(([a, b], k) => { const list = [];
    for (let i = 0; i < 9; i++) { const s = random() < .5 ? -1 : 1, dry = i < 3, z = dry ? between(-1, 1) : s * between(1.95, 2.9), x = dry ? between(-1.2, 3.9) : between(-3.6, 3.9), y = dry ? between(-1.5, .25) : between(-1.7, -.35), size = between(.7, 1.35); list.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(0, between(-.5, .5) + (random() < .5 ? 3.14 : 0), between(-.25, .25))).clone(), new THREE.Vector3(size, size, size))); if (dry) for (let d = 0; d < 9; d++) drops.push(dropMatrix(x + between(-.5, .5), y + between(-.35, .35), z + between(-.3, .3), between(.012, .04))); }
    const mesh = new THREE.InstancedMesh(B.fish(a, b), SOLID(), list.length); list.forEach((m, i) => mesh.setMatrixAt(i, m)); mesh.castShadow = true; out.push(mesh); });
  for (let i = 0; i < 260; i++) { const s = random() < .5 ? -1 : 1; drops.push(dropMatrix(between(-4.8, 4.8), between(-1.8, .5), s * (GAP - random() ** 2 * .9), between(.01, .045), between(.9, 1.4))); }
  return [...out, glassCopies(new THREE.SphereGeometry(1, 12, 9), drops, glassMaterial(0xa5d8dc, .4))];
}

function weeds(g) {
  const blades = []; for (let i = 0; i < 8; i++) blades.push(P.blade(between(-.12, .12), between(-.12, .12), between(.6, 1.5), .035, random() * 6, between(.1, .5)));
  const geometry = merge(blades), spots = []; for (let i = 0; i < 130; i++) { const s = random() < .5 ? -1 : 1, z = i % 5 ? s * between(1.8, 4.5) : between(-1.6, 1.6), x = between(-4, 4); if (Math.abs(z) > 1 || Math.abs(x) > 3) spots.push([x, z]); }
  g.group.add(P.planted(geometry, spots, (x, z, c) => c.set(random() < .5 ? 0x3f7a4d : 0x7d8f3c), .6, 1.1));
}
import {mergeGeometries as merge} from '../../kit/vendor/BufferGeometryUtils.js';
