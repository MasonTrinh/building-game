// The largest drum fell into the rice field. A piece of the last day is still inside its star, and people came to kneel until the mud dried on them.
import * as THREE from 'three';
import {Kit, fbm, noise, smooth, random, between, limb} from '../../kit/craft.js';
import {groundY, mix} from '../../kit/land.js';
import {buildWater} from '../../kit/water.js';
import * as P from '../../kit/plants.js';
import * as A from '../../kit/ancient.js';
import {LOOK, FILM} from '../look.js';

const DRUM = {x: 0, z: -4.5, r: 3.1}; let fire = null;
const dike = (x, z) => Math.max(...[Math.abs(((x + z * .22 + 47) % 13) - 6.5), Math.abs(((z - x * .16 + 49) % 11) - 5.5)].map((d, i) => smooth(i ? 4.7 : 5.75, i ? 5.35 : 6.4, d)));
export default {
  ...LOOK, film: {...FILM, mist: {...FILM.mist, thick: .04, height: 1.3, fire: .8}}, sun: {at: [.35, .34, -.87], color: 0x9db4c8, power: 1.8},
  views: {'Toàn cảnh': [[5.6, 2.7, 9.6], [-.3, 1.5, -4]], 'Ngôi sao trên trống': [[.9, 4.7, 2.7], [-.05, 2.1, -4]], 'Người quỳ': [[-6.6, 1.45, 3.4], [-2.4, .8, -1.2]], 'Xương trâu': [[8.4, 1.5, 3.2], [5, .35, -1.4]]},
  path: [[-40, 40], [-41, 41]], clear: [{...DRUM, r: 4}], riverX: () => 0, riverWidth: () => 48, waterY: () => 0,
  groundY: (x, z) => -.2 + (fbm(x * .5, 2, z * .5) - .5) * .2 + dike(x, z) * (.5 + (noise(x * .8, 3, z * .8) - .5) * .3) * smooth(4, 6, Math.hypot(x - DRUM.x, z - DRUM.z)) + .45 * Math.exp(-(((Math.hypot(x - DRUM.x, z - DRUM.z) - 3.9) / .7) ** 2)) * fbm(x, 3, z) * 1.6 + 8 * smooth(28, 58, Math.hypot(x, z)) * fbm(x * .05, 6, z * .05),
  tick: t => { fire?.tick(t); },
  build(blocked) {
    const s = {kit: new Kit(), glow: [], flames: [], lights: [], blocked}, {kit} = s, g = new P.Garden(blocked);
    const drum = A.bronzeDrum(DRUM.r, {glow: 1}); drum.position.set(DRUM.x, -1.75, DRUM.z); drum.rotation.set(.36, .5, -.1);
    const star = new THREE.PointLight(0xffa850, 62, 26, 1.8), at = new THREE.Vector3(0, DRUM.r * 1.55 * .82 + .32, 0).applyEuler(drum.rotation).add(drum.position); star.position.copy(at); star.castShadow = true; star.shadow.mapSize.set(1024, 1024); star.shadow.bias = -.004; star.shadow.normalBias = .06; s.lights.push(star);
    for (const [a, r, k] of [[.35, 5.2, 1], [.85, 5.9, 1.08], [1.35, 5, .96], [1.95, 5.5, 1.04], [2.5, 6.3, 1], [2.95, 5.3, .92], [-.15, 6.2, 1.05], [1.1, 7.6, 1], [2.2, 7.9, 1.03], [1.65, 7.2, .7]]) { const x = DRUM.x + Math.cos(a) * r, z = DRUM.z + Math.sin(a) * r; A.kneeler(kit, x, z, Math.atan2(DRUM.x - x, DRUM.z - z), k * 1.15, Math.max(-.16, groundY(x, z) - .05)); }
    bones(kit, 5, -1.4, .7); for (const [x, z] of [[-9, -6], [9.5, -9], [-6, -14], [4, -17], [13, -2], [-14, 2]]) { const y = groundY(x, z), h = between(2.4, 3.6); kit.at(x, y, z).add(limb([[0, -.4, 0], [.1, h * .5, 0], [0, h, .05]], [.06, .05, .04], {sides: 7, steps: 6}), 0x43362b); kit.add(limb([[-.8, h * .78, 0], [0, h * .8, 0], [.8, h * .74, 0]], [.035, .035], {sides: 6, steps: 4}), 0x43362b); for (let i = 0; i < 16; i++) kit.add(limb([[-.7 + i * .093, h * .78, 0], [-.7 + i * .09, h * .6, .03], [-.68 + i * .088, h * between(.32, .5), 0]], [.03, .035, .006], {sides: 5, steps: 5}), 0x5b4f3a, {vary: .25}); }
    A.stiltHouse(s, -13, -17, {turn: .6, ruin: .5, y: .1}); A.stiltHouse(s, 14.5, -19, {turn: -.6, ruin: .75, y: .1}); P.grass(g, {count: 26000, reach: 30, tall: 1.2, bright: .8, blade: .011}); const woods = A.deadForest(blocked, {count: 26, from: 20, tall: 1.2});
    fire = A.buildFire(s); return [drum, kit.mesh(), g.finish(), woods, stubble(), fire.group, buildWater([], {still: true, froth: .05, tones: [[.028, .026, .02], [.006, .008, .008]]})];
  }
};

function bones(kit, x, z, turn) {
  const o = {vary: .08, grain: [3, 3, 3], moss: .15}, b = 0xa89c82; A.buffaloSkull(kit, x - 1.25, .36, z + 1.25, turn + 3.6, 1.05); kit.at(x, -.05, z, turn);
  kit.add(limb([[-1.5, .3, 0], [-.6, .72, 0], [.5, .7, 0], [1.5, .25, 0]], [.05, .075, .07, .03], {sides: 9, steps: 40, ridges: 0, depth: .3}), b, o); for (let i = 0; i < 9; i++) { const u = -.8 + i * .2, h = 1 - Math.abs(i - 3.5) * .06; for (const e of [-1, 1]) if (random() > .12) kit.add(limb([[u, .7, 0], [u + .03, .74 * h, e * .34], [u + .06, .42 * h, e * .5], [u + .02, -.05, e * .36]], [.03, .026, .022, .012], {sides: 7, steps: 12}), b, o); }
}

// Cut rice left standing in the water, in rows.
function stubble() {
  const kit = new Kit().at(0, 0, 0); for (let i = 0; i < 9; i++) { const a = random() * 6.28, r = random() * .045, h = between(.2, .42); kit.add(limb([[Math.cos(a) * r, -.1, Math.sin(a) * r], [Math.cos(a) * r * 1.6, h * .6, Math.sin(a) * r * 1.6], [Math.cos(a) * r * 3, h, Math.sin(a) * r * 3]], [.007, .006, .003], {sides: 4, steps: 3}), 0x74664a, {vary: .25}); }
  const list = []; for (let x = -24; x < 24; x += .42) for (let z = -26; z < 13; z += .36) { const a = x + between(-.09, .09), c = z + between(-.08, .08); if (dike(a, c) > .15 || Math.hypot(a - DRUM.x, c - DRUM.z) < 4.6 || fbm(a * .22, 9, c * .22) < .42) continue; list.push([a, c]); }
  const mesh = kit.mesh(), many = new THREE.InstancedMesh(mesh.geometry, mesh.material, list.length), m = new THREE.Matrix4(); list.forEach(([a, c], i) => many.setMatrixAt(i, m.makeRotationY(random() * 6).scale(new THREE.Vector3(1, between(.7, 1.3), 1)).setPosition(a, groundY(a, c), c))); many.receiveShadow = true; return many;
}
