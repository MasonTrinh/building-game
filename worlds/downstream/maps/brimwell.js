// Chapter 1. The rich village at the top of the river: everything here is bright, warm and full.
import {fbm, noise, smooth} from '../../kit/craft.js';
import {mix, bump, pathDistance, riverX, riverWidth} from '../../kit/land.js';
import {buildWater, buildMist} from '../../kit/water.js';
import * as P from '../../kit/plants.js';
import * as O from '../../kit/props.js';
import {Kit} from '../../kit/craft.js';

const HOUSE = {x: -9.5, z: -1.5, y: 1.05}, FALL = -9.4;

export default {
  views: {
    'Toàn cảnh': [[10.5, 6.6, 16.5], [-1.2, 1.3, -1.2]], 'Ngôi nhà': [[-5.4, 2.7, 7.6], [-8.7, 2, 0]],
    'Tượng Madam Mist': [[4.1, 2.5, 4.6], [6.9, 1.9, 1.9]], 'Thác nước': [[3.1, 1.75, -1.6], [-.6, 1, -9.4]]
  },
  sun: {at: [-.62, .62, .48], color: 0xffe0ae, power: 4.1}, sky: {low: [.72, .82, .8], high: [.16, .4, .68]}, fog: [0xc3d6d3, 30, 88],
  colors: {grass: [0x6f9a35, 0x8fb544, 0x4f7f35], path: 0xb08a58, rock: 0x8b7f6d, sand: 0xc7ad7c, bed: 0x7d7a5c},
  path: [[-7.4, 1.9], [-6.2, 3.4], [-4.2, 4.3], [-2, 4.3], [7, 4.2], [10, 3.2], [13, .5], [18, -2], [27, -3]],
  clear: [{...HOUSE, r: 3}], fallZ: FALL,
  bare: (x, z) => { const near = Math.abs(x - riverX(z)) < 4.6; return near && (Math.abs(z - 4.2) < 1.3 || (Math.abs(z - FALL) < 1.2 && Math.abs(x - riverX(z)) < 3) || (x < riverX(z) && Math.abs(z - .2) < .9 && x > riverX(z) - 3.8)); },
  riverX: z => 3 * Math.sin(z * .125 + .5) + .8 * Math.sin(z * .33) + .4,
  riverWidth: z => 2.7 + .45 * Math.sin(z * .21 + 1) - .5 * bump(z, FALL, 3),
  waterY: z => 1.75 * smooth(FALL + .55, FALL - .55, z),
  groundY(x, z) {
    const water = this.waterY(z), away = Math.abs(x - this.riverX(z)), width = this.riverWidth(z);
    const plateau = 1.8 * smooth(-6.5, -13, z), far = Math.hypot(x * .9, z);
    let land = plateau + .75 + (fbm(x * .09, 3, z * .09) - .5) * 1.7 * smooth(3, 12, away - width) + 7 * smooth(22, 52, far) * smooth(1, 17, away - width) * (.45 + fbm(x * .045, 9, z * .045));
    land = mix(HOUSE.y, land, smooth(4.2, 7.5, Math.hypot(x - HOUSE.x, z - HOUSE.z)));
    land = mix(.78, land, smooth(1.2, 3.4, pathDistance(x, z)) * .7 + .3);
    const across = Math.min(away / width, 1), bed = water - 1.15 * (1 - across ** 2.4) - .08 + (noise(x * 1.3, 0, z * 1.3) - .5) * .22;
    return mix(bed, land, smooth(width - .35, width + 1.25, away)) + (noise(x * .9, 5, z * .9) - .5) * .1;
  },
  build(blocked) {
    const rocks = O.buildRocks(blocked, {falls: true, wade: [[6.9, .4, .5], [7.6, .15, .32], [-1.6, .5, .55], [-2.2, .2, .3], [-3.8, -.4, .45], [-6.4, .62, .6], [10.8, -.35, .55], [11.5, -.1, .3], [15, .3, .5], [-13, .3, .5], [-15.5, -.3, .4]], big: [[12.5, -1.6, 1.1], [13.6, -2.2, .7], [-14.6, .4, .9], [6.8, 10, .8], [-7.6, -9.5, 1.3], [-8.9, -9.1, .8]]});
    const kit = new Kit(), glow = [], g = new P.Garden(blocked);
    O.cottage(kit, glow, HOUSE); O.bridge(kit, 4.2); O.well(kit, blocked, -5.1, -1.9); O.jetty(kit, .2); O.boat(kit, riverX(.2) - riverWidth(.2) + 2.1, this.waterY(.5) + .15, .5);
    O.statue(kit, blocked, 6.9, 2, -.75); O.fence(kit, [[-14, 4.6], [-12.6, 5.4], [-11.1, 5.9], [-9.6, 6.1], [-8.1, 5.9], [-6.8, 5.5]]);
    O.lampPosts(kit, glow, blocked, [[-4.6, 6, .5], [6.3, 5.7, 2.4], [12.1, .4, 2.9]]); O.yard(kit, blocked); O.signpost(kit, -3.9, 2.9); O.pathStones(kit);
    P.oldTree(g, 9.2, -5.2); hangLamps(kit, glow, 9.2, -5.2, this.groundY(9.2, -5.2)); P.willow(g, riverX(-4.2) - riverWidth(-4.2) - 1.5, -4.6);
    P.bushes(g, [[-13, 1.8, .8], [-6.1, -4.1, .62], [-13.4, -3.6, 1], [6.1, .8, .6], [7, 6.8, .72], [-8.4, 7.6, .7], [12.8, 3.9, .8], [5.6, -9.2, .7], [-4.8, -10.8, .7], [12.5, -8, .9], [-11.4, 5.4, .55]]);
    P.forest(g, {free: (x, z) => !(z > 5 && Math.hypot(x, z) < 30 && Math.abs(x - 9) < 17)}); P.grass(g); P.flowers(g); P.ferns(g, {near: [9.2, -5.2]});
    P.mushrooms(g, [[7.6, -3.9], [7.9, -3.5], [8.2, -3.3], [10.5, -3.3], [10.9, -3.7], [-12.6, -.3], [-12.5, .1], [6, -7.2], [6.3, -7.5], [-6.6, -3.2]]); P.waterPlants(g);
    return [rocks.mesh, kit.mesh(), O.glowMesh(glow), g.finish(), buildWater(rocks.inWater), buildMist()];
  }
};

// The village lamp that never goes out: lanterns hung through the old tree.
function hangLamps(kit, glow, x, z, y) {
  kit.at(x, y, z);
  for (const [a, h, c, s] of [[1.6, 3.2, 1.5, 1.1], [-1.7, 3.4, 1.3, 1], [2.4, 3.7, .2, .9], [-2.5, 3.6, .2, 1.1], [-.6, 3.1, 2, 1], [.7, 3.6, 2.5, .85]]) { O.cord(kit, [a, h + .4 * s, c], [a, h + 1.7, c]); O.lantern(kit, glow, [a, h, c], s); }
}
