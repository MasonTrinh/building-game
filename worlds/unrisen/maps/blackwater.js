// The village that moved onto the water. The dead are not buried here any more: their boats are tied to the houses.
import * as THREE from 'three';
import {Kit, fbm, noise, smooth, random, between, limb} from '../../kit/craft.js';
import {mix} from '../../kit/land.js';
import {buildWater} from '../../kit/water.js';
import * as P from '../../kit/plants.js';
import * as O from '../../kit/props.js';
import * as A from '../../kit/ancient.js';
import {LOOK, FILM} from '../look.js';

let fire = null;
export default {
  ...LOOK, film: {...FILM, mist: {...FILM.mist, thick: .05, height: 1.5}},
  views: {'Toàn cảnh': [[4.4, 1.9, 10.5], [-1.4, 1.75, -5]], 'Quan tài buộc cọc': [[2.6, 1.35, 5.4], [-1.1, .25, .9]], 'Nhà còn lửa': [[1.2, 2.2, 1.6], [-4.4, 2.6, -5]], 'Thứ dưới nước': [[.6, 1.5, -10.8], [6.2, .5, -21]]},
  path: [[-40, 40], [-41, 41]], clear: [], riverX: z => 1.5 * Math.sin(z * .06), riverWidth: () => 15, waterY: () => 0,
  groundY(x, z) { const away = Math.abs(x - this.riverX(z)), land = .8 + fbm(x * .1, 2, z * .1) * 1.4 + 9 * smooth(22, 52, away) * fbm(x * .05, 4, z * .05); return mix(-.95 + (fbm(x * .3, 1, z * .3) - .5) * .5, land, smooth(12.5, 17.5, away + (noise(z * .3, 1, x * .1) - .5) * 3)); },
  tick: t => fire?.tick(t),
  build(blocked) {
    const s = {kit: new Kit(), glow: [], flames: [], lights: [], blocked}, {kit} = s, g = new P.Garden(blocked);
    A.stiltHouse(s, -4.6, -5.4, {turn: .32, floor: 2.4, lit: true, ruin: .18}); A.stiltHouse(s, 5.4, -8.6, {turn: -.5, floor: 2.3, ruin: .5}); A.stiltHouse(s, -11.4, -12.5, {turn: .7, floor: 2.3, ruin: .3}); A.stiltHouse(s, -1, -19, {turn: .1, floor: 2.4, ruin: .65}); A.stiltHouse(s, 12.5, -18, {turn: -.8, floor: 2.4, ruin: .8}); A.stiltHouse(s, -13, 1, {turn: 1.1, floor: 2.3, ruin: .55});
    A.trunkBoat(kit, -1.3, .02, 1.6, {turn: .5, lid: {}}); A.trunkBoat(kit, -.2, .02, -.3, {turn: .72, lid: {at: [.35, .13, .3], rot: [.22, .12, 0]}}); A.trunkBoat(kit, -3.4, .0, .9, {turn: .25, lid: {}, long: 3.4, wide: .3}); A.trunkBoat(kit, 4.4, .02, -2.6, {turn: -.9, lid: {}}); A.trunkBoat(kit, 5.6, .03, -4, {turn: -1.15, lid: {}, long: 3.9}); A.trunkBoat(kit, -2.4, .0, 3.3, {turn: .62, lid: {}, long: 2.3, wide: .24});
    A.trunkBoat(kit, 3.1, .1, 2.6, {turn: -.35, long: 5.4, wide: .44});
    kit.at(0, 0, 0); for (const [a, b] of [[[-1.9, 1.1], [-2.3, .1]], [[-1.2, .1], [-2.3, .1]], [[-3.1, .4], [-2.3, .1]], [[-2.7, 2.8], [-2.3, .1]], [[4.1, -3.4], [4.9, -5]], [[5.4, -4.9], [4.9, -5]]]) O.cord(kit, [a[0], .25, a[1]], [b[0], .75, b[1]], .016);
    for (const [x, z, h] of [[-2.3, .1, 1.3], [4.9, -5, 1.1], [1.2, -3, .8], [.2, -9, 1.6], [8.2, -1.4, 1], [-7.2, 1.6, 1.4], [7.4, 3.6, .5], [-6, 5, .7], [2, -14, 1.3]]) kit.add(limb([[x, -1.3, z], [x + .05, 0, z], [x + between(-.15, .15), h, z]], [.1, .1, .085], {sides: 9, steps: 7}), 0x43362b, {moss: .5});
    A.torch(s, -2.32, .1, {y: -.6, tall: 2.5, power: 17, shadow: true}); A.torch(s, .22, -9, {y: -.4, tall: 2.6, power: 10}); A.buffaloSkull(kit, 4.95, 1.25, -4.86, -.3, .8); A.buffaloSkull(kit, 1.2, 1.02, -2.86, .1, .7);
    // Something long lies across the channel behind the last house. Only its back shows.
    for (let i = 0; i < 26; i++) { const t = i / 25, x = 2 + t * 12, z = -21 + Math.sin(t * 3) * 1.8, h = Math.sin(t * Math.PI) ** .7; kit.at(0, 0, 0).add(limb([[x, -.4, z], [x - .15, h * .7, z], [x - .55, h * 1.75, z + .05]], [.13 * h + .03, .08 * h + .02, .008], {sides: 6, steps: 7}), 0x2b2a27, {vary: .1}); } kit.add(limb([[1.5, -.5, -20.8], [5, .22, -19.7], [9, .28, -19.2], [14.5, -.5, -20.6]], [.4, 1, 1, .3], {sides: 26, steps: 40, ridges: 6, depth: .06}), 0x2c2b28, {moss: .35});
    P.grass(g, {count: 14000, reach: 30, tall: 1.7, bright: .32, blade: .013}); P.waterPlants(g, {reeds: 260, cats: 0, lilies: [], tint: 0x57523a}); const woods = A.deadForest(blocked, {count: 60, from: 17, tall: 1.25});
    fire = A.buildFire(s); return [kit.mesh(), g.finish(), woods, fire.group, A.buildRain(), buildWater([], {tones: [[.02, .022, .018], [.004, .006, .006]], froth: .06})];
  }
};
