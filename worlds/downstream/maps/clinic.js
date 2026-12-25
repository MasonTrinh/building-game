// Chapter 5. Madam Mist's abandoned clinic. All sound was taken from this place, so its bells hang silent.
import * as THREE from 'three';
import {Kit, softBox, fbm, noise, smooth, random, between, stone, limb} from '../../kit/craft.js';
import {mix, riverX, riverWidth, groundY, pathDistance} from '../../kit/land.js';
import {buildWater} from '../../kit/water.js';
import * as P from '../../kit/plants.js';
import * as O from '../../kit/props.js';
import * as B from '../../kit/buildings.js';
import {glassCopies, glassMaterial, lowFog} from '../../kit/stone-and-glass.js';

const HUT = {x: -1.5, z: -2.6, y: .72, w: 6.2, d: 4.6, h: 2.6};
export default {
  views: {'Toàn cảnh': [[7.6, 4.3, 11.2], [-.4, 1.4, -.9]], 'Cuốn sổ': [[-.3, 2.35, 1.35], [-1.5, 1.45, -2.4]], 'Kệ lọ rỗng': [[-.1, 1.95, -.4], [-3.4, 1.65, -4.2]], 'Giàn chuông': [[2.3, 1.7, 5.6], [5.6, 1.5, 1.3]]},
  sun: {at: [.55, .5, .62], color: 0xf6d9e6, power: 2.9}, sky: {low: [.8, .76, .84], high: [.42, .42, .62], cloud: [.98, .92, .97], glow: [.7, .5, .55]}, fog: [0xc9bfd0, 14, 58], fill: [0xd5cdea, 0x6a6a58, .7], ambient: .75, dust: {color: [.95, .88, 1], count: 200},
  colors: {grass: [0x7d9468, 0x9aa978, 0x5e7a5c], path: 0xa89a90, rock: 0x8d8990, sand: 0xb0a595, bed: 0x73716c},
  path: [[7, 17], [5.6, 10], [3, 6], [.2, 3], [-1.5, 1]], clear: [{x: -1.5, z: -2.6, r: 3.7}, {x: 5.6, z: 1.3, r: 1.5}, {x: -6.6, z: 2.8, r: 1.2}, {x: -4.2, z: 4.6, r: 1.2}],
  riverX: z => 10.4 + 1.2 * Math.sin(z * .14 + 1), riverWidth: z => 1.6 + .3 * Math.sin(z * .3), waterY: () => -.1,
  groundY(x, z) { const away = Math.abs(x - this.riverX(z)), width = this.riverWidth(z); let land = .65 + (fbm(x * .1, 2, z * .1) - .5) * 1.5 * smooth(1, 6, pathDistance(x, z)) + 6 * smooth(15, 42, Math.hypot(x + 1, z)) * smooth(1, 12, away - width) * (.5 + fbm(x * .05, 3, z * .05)); land = mix(.72, land, smooth(4.6, 7.5, Math.hypot(x + 1.5, z + 2))); return mix(-.75 + Math.min(away / width, 1) ** 2 * .5, land, smooth(width - .3, width + 1.2, away)) + (noise(x * .9, 5, z * .9) - .5) * .08 * smooth(3.4, 5, Math.hypot(x + 1.5, z + 2.6)); },
  build(blocked) {
    const kit = new Kit(), glow = [], jars = [], g = new P.Garden(blocked), pale = [[0x5d7a58, 0x93a878, 0xc3c79a], [0x72805c, 0xa9ad80, 0xd6cfa6], [0x4f6c58, 0x7f9a78, 0xabb893]];
    const rocks = O.buildRocks(blocked, {shore: 36, wade: [[3, .2, .35], [-4, -.3, .4]], color: 0x97949c, moss: .7, big: [[7.4, -4, .9], [-8.6, -1.4, 1], [-7.8, 6.6, .7]]});
    B.hut(kit, glow, {...HUT, walls: 0xcfc6b8, roof: [0xa58bbd, 0x5d4678, 0x7f63a0], open: [0], windows: [[1, .6], [3, .4], [2, 1.6]], moss: .4, pitch: .8, hole: (s, v, u) => s > 0 && Math.hypot((v - .42) * 2.2, (u - .22) * 3.4) < .62 + noise(v * 9, u * 14, 2) * .3});
    inside(kit, jars); outside(kit, jars, blocked);
    B.herbBed(kit, -6.6, 2.8, .35); B.herbBed(kit, -4.2, 4.6, .2); herbs(g, [[-6.6, 2.8, .35], [-4.2, 4.6, .2]]); B.bellFrame(kit, 5.6, 1.3, -.45); O.pathStones(kit, 0xb7aeb0, .28); O.lampPosts(kit, glow, blocked, [[-2.4, 6.3, .3], [-4.6, 1.4, .3]], false); O.fence(kit, [[-10, 6.4], [-8.6, 7.4], [-6.9, 8], [-5.1, 8.2], [-3.4, 7.9]]);
    P.oldTree(g, -7.4, -5.6, {size: 1.05, turn: 2, bark: 0x7d7470, colors: pale[0], count: 20000}); P.oldTree(g, 7.2, -7, {size: .85, turn: 1, bark: 0x8a807c, moss: .3, count: 0}); P.willow(g, 7.9, 4.6, {tint: 0x8d8580, colors: [0x7d946a, 0xaebb8c, 0xd8d8b0]});
    P.bushes(g, [[3.2, -4.4, .8], [2.5, -5.6, .9], [-5.9, -.6, .6], [-9, 3.6, .7], [8, .2, .6], [-6.4, 6, .5]], [[0x57705a, 0x8a9f80, 0xb6bd9a], [0x66785a, 0x98a67c, 0xc6c8a0]], [0xb79ad0, 0xe3d3ea]); ivy(g);
    P.forest(g, {count: 110, palettes: pale, barks: [0x7c7270, 0x958c88, 0x6f6866], free: (x, z) => !(z > 4 && Math.abs(x - 5) < 14 && z < 30)}); P.grass(g, {count: 40000, tall: 1.05}); P.flowers(g, {count: 620, kinds: [[0x9c7fd0, 0xf0dc90, 5, .055, .6], [0xc9b0e6, 0xf3e6b0, 6, .05, .3], [0xf2ecf4, 0xd9b35a, 7, .05, .1]]}); P.ferns(g, {count: 170, near: [-7.4, -5.6], colors: [0x4c6b55, 0x7d9a76, 0xaebc94]}); P.waterPlants(g, {lilies: [[2, -1, 6]], tint: 0x8c9f70});
    return [rocks.mesh, kit.mesh(), g.finish(), glassCopies(B.jarShape(), jars, glassMaterial(0xcfe0ea, .24)), buildWater(rocks.inWater, {tones: [[.36, .47, .5], [.1, .16, .24]], froth: .6}), lowFog(0xe3d9ec, .75, {count: 10, reach: 18, size: 19, strength: .3})];
  }
};

function inside(kit, jars) {
  kit.at(HUT.x, HUT.y + .14, HUT.z);
  B.shelf(kit, jars, -1.7, 0, -2.05, 0, 2.3, 4); B.shelf(kit, jars, .75, 0, -2.05, 0, 1.9, 4, .7); B.shelf(kit, jars, -2.86, 0, -.75, 1.571, 1.5, 3, .8);
  B.desk(kit, -.15, 0, .15, .16); for (const [a, c, s] of [[-.95, -.0, 1.1], [-.72, .16, .8]]) B.jar(kit, jars, a, .8, c, s);
  B.bed(kit, 2.35, 0, -1.1, 0, 0x9a83b5); B.bed(kit, 1.2, 0, -.9, 0, 0x8fa3a8);
  // Dried herbs tied under the beam.
  for (let i = 0; i < 9; i++) { const x = -2.5 + i * .6, z = 1.2; B.cord(kit, [x, 2.6, z], [x, 2.3, z]); for (let k = 0; k < 13; k++) { const a = k * 2.4, r = .03 + k * .008; kit.add(limb([[x, 2.33, z], [x + Math.cos(a) * r * .7, 2.12, z + Math.sin(a) * r * .7], [x + Math.cos(a) * r * 1.5, between(1.82, 1.98), z + Math.sin(a) * r * 1.5]], [.007, .016, .004], {sides: 5, steps: 5}), [0x8a8f5c, 0x9c86ae, 0xa6905c][i % 3], {vary: .15}); } }
  for (const [x, z, t] of [[1.5, 1.2, .4], [-1.9, .9, 1.2], [.9, .75, 2]]) kit.add(softBox(.26, .012, .34, .004), 0xefe6d0, {at: [x, .02, z], rot: [0, t, 0], vary: .05});
}

function outside(kit, jars, blocked) {
  // Sign with a cross, hung crooked above the open front.
  kit.at(HUT.x, HUT.y, HUT.z); kit.add(softBox(1.1, 1.1, .08, .05), 0xe6dcc8, {at: [0, 3.55, 2.46], rot: [0, 0, .09]}); kit.add(softBox(.7, .2, .05, .02), 0x7f63a0, {at: [0, 3.55, 2.52], rot: [0, 0, .09]}); kit.add(softBox(.2, .7, .05, .02), 0x7f63a0, {at: [0, 3.55, 2.52], rot: [0, 0, .09]});
  for (const [x, z, t, l] of [[2.1, 1.1, .5, 1.6], [2.6, 1.9, 1.3, 1.1], [-5.3, .9, .2, 1.4], [1.6, 2.2, 2.2, .9]]) { kit.at(x, groundY(x, z) + .05, z, t).add(softBox(l, .05, .2, .015), 0xcfc6b8, {grain: [.35, 2.2, 2.2], moss: .3, rot: [.08, 0, .04]}); }
  kit.at(-5.1, .72, 2.1, .4); B.crate(kit, 0, 0, 0, .6); for (let i = 0; i < 6; i++) B.jar(kit, jars, -.18 + (i % 3) * .18, .62, -.12 + Math.floor(i / 3) * .22, .8); B.barrel(kit, -.85, 0, .1, .85); B.pot(kit, .75, 0, .3, 1, true);
  for (let i = 0; i < 9; i++) { const x = between(.6, 3.4), z = between(1.1, 3); kit.at(x, groundY(x, z) + .03, z, random() * 6); jars.push(kit.base.clone().multiply(new THREE.Matrix4().makeRotationZ(1.5).setPosition(0, .08, 0))); }
  // Stretcher leaning by the step.
  kit.at(1.9, groundY(1.9, .5) + .05, .3, -.35); for (const s of [-.28, .28]) kit.add(limb([[s, 0, .6], [s, .8, .25], [s, 1.7, -.12]], [.035, .035], {sides: 8, steps: 5}), 0x8a6a48); kit.add(softBox(.6, 1.25, .035, .015), 0xe4dac6, {at: [0, .86, .23], rot: [-.4, 0, 0]});
  for (let i = 0; i < 26; i++) { const a = 2.4 + i * .09, r = 8.4, x = -1.5 + Math.cos(a) * r, z = -1.5 - Math.sin(a) * r; for (let k = 0; k < 3; k++) kit.at(x, groundY(x, z) + .12 + k * .24, z, random() * 6).add(stone(2, 9, .07), 0x9a969e, {size: [between(.28, .38), .16, .27], moss: .7, vary: .13}); blocked.push({x, z, r: .4}); }
}

function herbs(g, beds) {
  const b = P.leafBatch(), dir = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  for (const [x, z, t] of beds) for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const u = -.75 + i * .19, v = -.27 + r * .27, px = x + Math.cos(t) * u + Math.sin(t) * v, pz = z - Math.sin(t) * u + Math.cos(t) * v, y = groundY(x, z) + .24, tall = between(.2, .42), tone = r === 1 ? [0x6f7f58, 0x9a7fc4, 0xc8b0e4] : [0x4f7048, 0x86a466, 0xbcc98c];
    for (let k = 0; k < 26; k++) { const h = random() * tall, a = random() * 6.28; dir.set(Math.cos(a) * .8, .7, Math.sin(a) * .8).normalize(); b.leaf(new THREE.Vector3(px, y + h, pz), dir, up, r === 1 ? .06 : .11, r === 1 ? .02 : .03, P.shade(tone, h / tall), h * .5); } }
  g.leaves.push(b.done());
}

// Ivy climbing the left corner and the roof edge.
function ivy(g) {
  const b = P.leafBatch(), out = new THREE.Vector3(), dir = new THREE.Vector3();
  for (let i = 0; i < 5200; i++) { const left = random() < .6, h = random() ** 1.3 * 2.7, spread = (1 - h / 3) * 1.9 + .25, u = random() ** 1.6 * spread; if (noise(u * 2.2, h * 1.6, left ? 1 : 5) < .36) continue;
    const at = left ? new THREE.Vector3(HUT.x - HUT.w / 2 - .08, HUT.y + h, HUT.z + HUT.d / 2 - u * 1.5) : new THREE.Vector3(HUT.x + HUT.w / 2 + .08, HUT.y + h, HUT.z - HUT.d / 2 + u * 1.6); out.set(left ? -1 : 1, .25, between(-.3, .3)).normalize(); at.addScaledVector(out, random() * .08); dir.set(0, -1, between(-.8, .8)).normalize(); b.leaf(at, dir, out, between(.09, .15), .045, P.shade([0x3f5f47, 0x6f9066, 0xa3b586], random()), .1); }
  g.leaves.push(b.done());
}
