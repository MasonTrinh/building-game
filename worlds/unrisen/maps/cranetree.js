// The tree that is owed one living person every year. White cranes used to nest in it. They never left.
import * as THREE from 'three';
import {Kit, softBox, fbm, noise, smooth, random, between, limb, craft} from '../../kit/craft.js';
import {mix, groundY, pathDistance} from '../../kit/land.js';
import * as P from '../../kit/plants.js';
import * as O from '../../kit/props.js';
import * as A from '../../kit/ancient.js';
import {LOOK, FILM} from '../look.js';

const TREE = {x: 0, z: -6.5}; let fire = null;
export default {
  ...LOOK, film: {...FILM, mist: {...FILM.mist, thick: .055, height: 2.2}},
  views: {'Toàn cảnh': [[2.4, 1.75, 12], [-.2, 4.6, -6]], 'Bàn tế': [[2.7, 2, 4.4], [-.1, 1, -.9]], 'Lồng tre': [[-5.4, 1.8, 2.2], [-3, 4.1, -4.2]], 'Đàn hạc': [[-1.5, 1.35, 6.4], [-2.9, 1.25, -1.4]]},
  path: [[1, 30], [2.2, 14], [.9, 6], [.1, 1.6], [0, -1.5]], clear: [{...TREE, r: 3.4}, {x: 0, z: -.9, r: 1.5}], riverX: () => 70, riverWidth: () => 2, waterY: () => -5,
  groundY: (x, z) => .3 + (fbm(x * .12, 2, z * .12) - .5) * 1.8 * smooth(1, 7, pathDistance(x, z)) + 1.1 * smooth(8, 1.5, Math.hypot(x, z + 6.5)) + 6 * smooth(16, 44, Math.hypot(x, z)) * fbm(x * .06, 5, z * .06) + (noise(x * 1.1, 5, z * 1.1) - .5) * .14,
  tick: t => fire?.tick(t),
  build(blocked) {
    const birds = new Kit(), s = {kit: new Kit(), glow: [], flames: [], lights: [], blocked}, {kit} = s, g = new P.Garden(blocked), tips = A.graveTree(kit, TREE.x, TREE.z, {size: 1.05});
    const low = tips.filter(t => t[1] > 4.5 && t[1] < 10 && t[2] > -9).sort((a, b) => b[3] - a[3]), used = [];
    for (const [x, y, z] of low) { if (used.length >= 9) break; if (used.some(u => Math.hypot(u[0] - x, u[1] - z) < 1.7) || Math.hypot(x, z + 6.5) < 2.6) continue; used.push([x, z]); const hang = Math.max(2.4 + groundY(x, z), y - between(2.6, 5)); A.hangingCage(kit, x, hang, z, Math.max(.3, y - hang - 1.5), between(.95, 1.2)); }
    tips.filter(t => t[1] > 4.2 && t[1] < 14 && t[2] > -7.5 && t[3] > 0).sort((a, b) => a[1] - b[1]).filter((_, i) => i % 2 === 0).slice(0, 18).forEach(([x, y, z]) => A.crane(birds, x, y, z, random() * 6, between(.9, 1.15)));
    // The flock on the ground all looks at the altar.
    for (const [x, z, k] of [[-3.4, -.8, 1.1], [-2.7, -2.3, 1], [-4.3, .5, 1.15], [-5.4, -1.6, 1.05], [3.1, -1.4, 1.1], [4.2, -.2, 1], [3.6, -3, 1.05], [5.3, -1.9, 1.15], [-3.9, 2.7, 1.1], [4.9, 2.1, 1.1], [-6.4, 1.2, 1], [2.5, -2.4, .95]]) A.crane(birds, x, groundY(x, z), z, Math.atan2(z + .9, -x) + between(-.25, .25), k);
    // Pale strips of cloth, one for each name.
    const strips = []; for (const [x, y, z] of tips.filter(t => t[1] < 9 && t[2] > -10)) if (random() < .4) strips.push([x, y, z, between(.9, 2.4)]);
    altar(kit, 0, -.9); for (const e of [-1, 1]) A.torch(s, e * 1.55, -.2, {tall: 1.75, power: 15, shadow: e < 0}); A.torch(s, -4.6, -4.2, {tall: 2, power: 14});
    for (const [x, z, h, t] of [[3.7, 5.6, 1.5, -.3], [-1.4, 4.6, 1.6, .3], [2.6, 8.4, 1.5, -.4]]) { kit.at(x, groundY(x, z), z).add(limb([[0, -.4, 0], [.03, h * .5, 0], [0, h, 0]], [.06, .055, .05], {sides: 7, steps: 5}), 0x4a3b2e, {moss: .4}); A.buffaloSkull(kit, x, groundY(x, z) + h + .1, z + .05, t, .85); }
    kit.at(-1.9, groundY(-1.9, .5), .5); for (const [a, c, k] of [[0, 0, 1.2], [.42, .2, .8], [-.35, .35, .9]]) O.pot(kit, a, 0, c, k, false); for (const [x, z, t] of [[-2.6, 2.6, 1.2], [3.6, 1.4, -.4]]) A.trunkBoat(kit, x, groundY(x, z) + .22, z, {turn: t, lid: x < 0 ? {} : {at: [.2, .16, .24], rot: [.3, .1, 0]}, long: 3.4, wide: .34});
    P.grass(g, {count: 42000, tall: 1.25, bright: .7, blade: .011, patchy: .05}); P.ferns(g, {count: 230, colors: [0x23281a, 0x3b3f28, 0x55523a], anywhere: .25});
    const woods = A.deadForest(blocked, {count: 130, from: 9.5, tall: 1.5, free: (x, z) => !(z > 5 && Math.abs(x - 2) < 4)});
    fire = A.buildFire(s); return [kit.mesh(), birds.mesh(craft({scale: 6, bump: .02, amount: .4, roughness: .75, emissive: 0xaab4bc, emissiveIntensity: .1})), g.finish(), woods, fire.group, cloth(strips)];
  }
};

function altar(kit, x, z) {
  kit.at(x, groundY(x, z), z, .05); for (const a of [-1, 1]) for (const c of [-.45, .45]) kit.add(limb([[a, -.4, c], [a * 1.02, .4, c], [a, .86, c]], [.09, .08, .08], {sides: 8, steps: 5}), 0x3e3228, {moss: .3}); for (let i = 0; i < 9; i++) kit.add(softBox(2.35, .07, .125, .015, .02), i % 2 ? 0x4b3b2d : 0x3f3227, {at: [between(-.05, .05), .9, -.52 + i * .13], grain: [.35, 2.6, 2.6], vary: .15});
  // Dark stain, rope and the bronze axe left on the boards.
  kit.add(new THREE.SphereGeometry(.5, 24, 10), 0x1c0b08, {at: [.15, .935, 0], size: [1.15, .008, .6]}); for (const a of [-.75, .8]) kit.add(new THREE.TorusGeometry(.13, .022, 7, 20).rotateX(1.571), 0x6a5638, {at: [a, .955, .2]}); kit.add(limb([[-.25, .97, .28], [.1, .98, .2], [.45, .97, .1]], [.02, .022], {sides: 7, steps: 4}), 0x5a4735); kit.add(softBox(.05, .025, .24, .006), 0x6d7a5e, {at: [.47, .985, .13]});
}

function cloth(strips) {
  const spots = [], colors = [], index = [], n = 9; for (const [x, y, z, l] of strips) { const w = between(.035, .075), a = random() * 6, dx = Math.cos(a) * w, dz = Math.sin(a) * w, k = between(.35, .75), at = spots.length / 3; for (let i = 0; i <= n; i++) { const t = i / n, q = Math.sin(t * 5 + a) * .1 * t; for (const e of [-1, 1]) { spots.push(x + dx * e + q, y - t * l + (i === n ? between(-.08, .08) : 0), z + dz * e + q * .6); colors.push(k * (1 - t * .35), k * .95 * (1 - t * .42), k * .84 * (1 - t * .5)); } if (i) { const b = at + i * 2; index.push(b - 2, b, b - 1, b - 1, b, b + 1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); g.setIndex(index); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({vertexColors: true, side: THREE.DoubleSide, roughness: .95})); m.castShadow = true; return m;
}
