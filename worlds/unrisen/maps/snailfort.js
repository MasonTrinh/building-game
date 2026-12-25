// The spiral citadel. It was finished in fifteen days, once the white rooster was dead. On the sixteenth day nobody saw the sun.
import * as THREE from 'three';
import {Kit, softBox, fbm, noise, smooth, random, between, limb} from '../../kit/craft.js';
import {mix, groundY, riverX, pathDistance} from '../../kit/land.js';
import {buildWater} from '../../kit/water.js';
import * as P from '../../kit/plants.js';
import * as O from '../../kit/props.js';
import * as A from '../../kit/ancient.js';
import {LOOK, FILM} from '../look.js';

const GATE = -3.5; let fire = null, hung = null;
// The moat bends like a shell and the earth wall follows it on the right-hand side.
const bend = z => -1.5 + .021 * (z + 4) ** 2 * (z < -4 ? 1.1 : .5);
export default {
  ...LOOK, film: {...FILM, mist: {...FILM.mist, thick: .036, height: 2.6}}, sun: {at: [.3, .42, -.86], color: 0x9db4c8, power: 2.2},
  views: {'Toàn cảnh': [[-7.4, 3.4, 10.5], [3, 3.2, -6]], 'Cổng thành': [[-3.2, 1.9, -2.2], [6.2, 3.1, -3.7]], 'Gà trắng': [[-.5, 2.6, -2.3], [2.95, 3.05, -3.5]], 'Lũy cắm tên': [[-.6, 2.1, 7.4], [4.6, 3.1, 1]]},
  path: [[-30, -1], [-12, -1.6], [-6, -3], [-2, GATE], [30, GATE]], clear: [{x: 5, z: GATE, r: 2}], riverX: bend, riverWidth: () => 3.1, waterY: () => -.35,
  groundY(x, z) {
    const d = x - bend(z), gate = smooth(1.5, 2.7, Math.abs(z - GATE)), rough = (fbm(x * .5, 1, z * .5) - .5) * .7, wall = (a, h) => h * smooth(a, a + 3.6, d + rough * .6) * smooth(a + 9.5, a + 6.2, d + rough * .6);
    let land = .35 + (fbm(x * .1, 2, z * .1) - .5) * 1.1 * smooth(1, 5, pathDistance(x, z)); land += (wall(4, 4.6) + rough * .5 * smooth(5, 7, d) * smooth(14, 11, d)) * mix(.02, 1, gate) + wall(20, 7.5) + 3 * smooth(20, 45, -d) * fbm(x * .06, 3, z * .06);
    return mix(-1.5 + (Math.min(Math.abs(d) / 3.1, 1) ** 2) * .9, land, smooth(2.7, 4.2, Math.abs(d))) + (noise(x * 1.1, 5, z * 1.1) - .5) * .12;
  },
  tick: t => { fire?.tick(t); if (hung) hung.rotation.z = Math.sin(t * .8) * .05; },
  build(blocked) {
    const s = {kit: new Kit(), glow: [], flames: [], lights: [], blocked}, {kit} = s, g = new P.Garden(blocked), crest = (from, to, off) => { const l = []; for (let z = from; z <= to + .01; z += 1.2) l.push([bend(z) + off, z]); return l; };
    A.palisade(kit, crest(-24, GATE - 2.6, 9), {broken: .12}); A.palisade(kit, crest(GATE + 2.6, 15, 9), {broken: .18}); A.palisade(kit, crest(-15, 6, 25), {gap: .34, tall: 2.4});
    gate(s); causeway(kit); hung = A.deadRooster(2.95, 3.45, GATE, -1.35, 1.2);
    A.watchtower(s, bend(5.2) + 9.8, 5.2, {tall: 3.4, turn: .2}); A.watchtower(s, bend(-14) + 9.6, -14, {tall: 3.6, turn: .5}); A.watchtower(s, bend(-9) + 25.5, -9, {tall: 4.5, turn: .3});
    A.torch(s, 2.5, GATE - 2.1, {tall: 2.1, power: 17, shadow: true}); A.torch(s, 2.5, GATE + 2.1, {tall: 2.1, power: 17}); A.torch(s, bend(5.2) + 9.2, 3.6, {tall: 2.8, power: 11}); A.torch(s, bend(-14) + 9, -12.4, {tall: 2.8, power: 11}); A.torch(s, bend(-9) + 24.6, -7.4, {tall: 3, power: 12}); A.torch(s, 2.7, 2.6, {tall: 2, power: 14}); A.campfire(s, -6.4, .4, {size: .75, power: 15, shadow: false});
    const shot = []; for (let i = 0; i < 1500 && shot.length < 620; i++) { const z = between(-16, 12), x = bend(z) + between(4, 9) , cluster = fbm(x * .5, 7, z * .5); if (cluster < .42 || Math.abs(z - GATE) < 1.6) continue; const tilt = between(1.9, 2.5), way = between(1.2, 1.95), tip = groundY(x + Math.sin(tilt) * Math.sin(way) * .86, z + Math.sin(tilt) * Math.cos(way) * .86); shot.push([x, tip - Math.cos(tilt) * .86 - .06, z, tilt, way]); } for (let i = 0; i < 160; i++) { const x = between(-11, -4.5), z = between(-9, 9); shot.push([x, groundY(x, z) + .55, z, between(2.6, 3.4), random() * 6]); }
    for (const [x, z, t] of [[-5.2, 3.8, .7], [-8.6, -4.4, 2], [-4.8, -7.5, 1.2]]) A.trunkBoat(kit, x, groundY(x, z) + .22, z, {turn: t, lid: random() < .6 ? {} : {at: [.2, .15, .3], rot: [.35, .1, 0]}}); for (const [x, z, h, t] of [[-3.9, GATE + 1.7, 1.7, -1.4], [-3.9, GATE - 1.6, 1.7, -1.7]]) { kit.at(x, groundY(x, z), z).add(limb([[0, -.4, 0], [.04, h * .5, 0], [0, h, 0]], [.07, .06, .055], {sides: 7, steps: 5}), 0x4a3b2e); A.buffaloSkull(kit, x - .05, groundY(x, z) + h + .1, z, t, 1); }
    P.grass(g, {count: 52000, tall: 1.15, bright: .7, blade: .011, patchy: .12}); P.waterPlants(g, {reeds: 150, cats: 0, lilies: [], tint: 0x57523a}); const woods = A.deadForest(blocked, {count: 40, from: 12, tall: 1.3, free: (x, z) => x < bend(z) - 5 && !(z > 3 && x > -16)});
    fire = A.buildFire(s); return [kit.mesh(), g.finish(), woods, fire.group, hung, A.arrows(shot), A.buildRain(2200, .2), buildWater([], {froth: .06, tones: [[.024, .024, .018], [.004, .006, .006]]})];
  }
};

// Two thick posts, a walkway above them and a door of split logs, half open.
function gate(s) {
  const {kit} = s, y = groundY(5, GATE); kit.at(5, y, GATE, Math.PI / 2);
  for (const e of [-1, 1]) for (const c of [-1.6, 1.6]) kit.add(limb([[e * 1.65, -.6, c], [e * 1.62, 2.4, c], [e * 1.6, 6.2, c]], [.24, .21, .17], {sides: 12, steps: 12, ridges: 4, depth: .07}), 0x43352a, {moss: .35}); for (const h of [3.9, 4.25]) for (const c of [-1.6, 1.6]) kit.add(limb([[-2.5, h, c], [0, h + .05, c], [2.5, h, c]], [.15, .15], {sides: 10, steps: 6}), 0x3e3127, {moss: .3});
  for (let i = 0; i < 27; i++) kit.add(softBox(.17, .07, 3.9, .015), i % 3 ? 0x4b3c2e : 0x3d3025, {at: [-2.3 + i * .177, 4.45, 0], grain: [2.6, 2.6, .35], vary: .15}); for (const c of [-1.8, 1.8]) for (let i = 0; i < 24; i++) if (random() > .1) kit.add(limb([[-2.2 + i * .19, 4.4, c], [-2.2 + i * .19, 5, c], [-2.2 + i * .19 + between(-.04, .04), between(5.3, 5.6), c], [-2.2 + i * .19, 5.75, c]], [.08, .08, .07, .01], {sides: 7, steps: 6}), 0x4a3b2e, {vary: .18});
  for (const [e, open] of [[-1, 1.25], [1, .35]]) for (let i = 0; i < 7; i++) { const r = .12 + i * .21; kit.add(softBox(.2, 3.55, .1, .03, .02), i % 2 ? 0x46382c : 0x3a2d23, {at: [e * (1.5 - Math.cos(open) * r), 1.85, 1.5 - Math.sin(open) * r], rot: [0, e * open, 0], grain: [2.6, .3, 2.6], vary: .14, moss: .25}); }
  // The scaffolding from the fifteen days was never taken down.
  for (const [u, c] of [[-3, 2.4], [-3.1, .8], [3.1, 2.4], [3, .8]]) kit.add(limb([[u, -.5, c], [u + .1, 2.6, c], [u, 5.4, c]], [.06, .055, .045], {sides: 7, steps: 6}), 0x6a5b40, {vary: .15}); for (const h of [1.6, 3.2, 4.8]) for (const e of [-1, 1]) kit.add(limb([[e * 3.05, h, .4], [e * 3.05, h + .05, 1.6], [e * 3.05, h, 2.9]], [.045, .045], {sides: 6, steps: 4}), 0x6a5b40);
}
function causeway(kit) { kit.at(0, 0, 0); for (let i = 0; i < 38; i++) { const x = -5.4 + i * .2; if (i === 13 || i === 22) continue; kit.add(softBox(.17, .08, between(2.1, 2.5), .02, .02), i % 3 ? 0x4b3c2e : 0x3d3025, {at: [x, .42 + between(-.02, .03), GATE + between(-.08, .08)], rot: [0, between(-.05, .05), between(-.03, .03)], grain: [2.6, 2.6, .35], vary: .18, moss: .3}); } for (let i = 0; i < 5; i++) for (const c of [-.95, .95]) kit.add(limb([[-4.9 + i * 1.7, -1.9, GATE + c], [-4.9 + i * 1.7, -.4, GATE + c], [-4.9 + i * 1.7, .44, GATE + c]], [.12, .11, .1], {sides: 8, steps: 6}), 0x3f3228, {moss: .5}); for (const c of [-.95, .95]) kit.add(limb([[-5.5, .33, GATE + c], [-1.6, .3, GATE + c], [2.4, .33, GATE + c]], [.09, .09], {sides: 8, steps: 5}), 0x3f3228); }
