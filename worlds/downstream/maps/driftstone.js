// Chapter 3. A canyon whose stones have lost their weight. The old toad keeps the toll gate on the far side.
import * as THREE from 'three';
import {Kit, softBox, fbm, noise, smooth, random, between, limb, stone} from '../../kit/craft.js';
import {mix, riverX, riverWidth, groundY, pathDistance} from '../../kit/land.js';
import * as P from '../../kit/plants.js';
import * as O from '../../kit/props.js';
import * as B from '../../kit/buildings.js';
import {cliff, pillar, floatingStones, lowFog} from '../../kit/stone-and-glass.js';

let bob = null;
export default {
  views: {'Toàn cảnh': [[-10.5, 5.2, 14.5], [1.6, .4, -2.6]], 'Trạm gác': [[4.2, 2.4, 6.6], [9.4, 1.5, .4]], 'Cầu gãy': [[-1.2, 1.5, 9], [.6, -1.1, -.4]], 'Đá trôi': [[-6.6, 1.9, -3.6], [2, 2.6, -12]]},
  sun: {at: [-.72, .42, .5], color: 0xffcf92, power: 4.4}, sky: {low: [.93, .76, .6], high: [.33, .5, .66], cloud: [1.1, .93, .78]}, fog: [0xe2c3a0, 30, 95], fill: [0xf0d3b0, 0x9a5c38, .6], dust: {color: [1, .85, .6], count: 230},
  colors: {grass: [0xb49a52, 0xcdb566, 0x94823f], soil: [0xb98a55, 0xc8a56c], path: 0xd3ab77, rock: 0xa9693f, sand: 0xc7a070, bed: 0x8c5a3c}, caustics: false,
  path: [[-22, 3.5], [-13, 2], [-8.5, .3], [-6.5, 0], [6.5, 0], [8, .4], [12.5, 2.6], [22, 4]], clear: [{x: 9.8, z: -1.4, r: 1.9}, {x: 9.4, z: 3.4, r: 1.2}],
  bare: (x, z) => Math.abs(x - riverX(z)) < riverWidth(z) + .7,
  riverX: z => 1.6 * Math.sin(z * .08 + .5), riverWidth: z => 5.1 + .8 * Math.sin(z * .23), waterY: () => -30,
  groundY(x, z) { const away = Math.abs(x - this.riverX(z)), width = this.riverWidth(z), far = Math.hypot(x, z); return mix(-14, .6 + (fbm(x * .11, 2, z * .11) - .5) * 1.8 * smooth(1.5, 7, away - width) * smooth(.5, 3, pathDistance(x, z)) + 6 * smooth(20, 48, far) * smooth(3, 18, away - width) * fbm(x * .06, 1, z * .06), smooth(width + .45, width + 1, away)); },
  tick: t => bob?.(t),
  build(blocked) {
    const kit = new Kit(), glow = [], g = new P.Garden(blocked), rockKit = new Kit().at(0, 0, 0);
    for (const s of [-1, 1]) { const line = []; for (let z = -46; z <= 34; z += .3) line.push([riverX(z) + s * riverWidth(z), z]); rockKit.add(cliff(line, () => [-s, 0], {height: 14, top: (x, z) => groundY(x + s * 1.6, z)}), null, {vary: 0, grain: [.7, .7, .7], moss: .12}); }
    for (let i = 0, tries = 0; i < 24 && tries < 300; tries++) { const a = random() * 6.28, d = between(17, 46), x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.abs(x - riverX(z)) < 9 || (z > 2 && x < 6) || pathDistance(x, z) < 4) continue; const h = between(5, 15), r = between(1.6, 4); rockKit.at(x, groundY(x, z) + h - .6, z, random() * 6).add(pillar(r, h), null, {vary: .06, grain: [.7, .7, .7], moss: .35}); i++; }
    const yl = groundY(-7.5, 0), yr = groundY(7.5, 0), left = riverX(0) - riverWidth(0) - .55, right = riverX(0) + riverWidth(0) + .55; B.brokenBridge(kit, left, right, yl, yr, 0);
    B.hut(kit, glow, {x: 9.8, z: -1.4, w: 2.3, d: 2.1, h: 2.1, turn: -1.571, walls: 0xb0804e, roof: [0xe0a552, 0x8c5030, 0xb9713f], windows: [[0, 0], [1, 0]], door: 3, lit: true, moss: .15}); gate(kit, glow); B.balance(kit, 9.4, 3.4, -1.1);
    kit.at(11.8, groundY(11.8, .3), .3, .5); B.crate(kit, 0, 0, 0, .55); B.barrel(kit, .8, 0, .1, .8); O.lampPosts(kit, glow, blocked, [[7.4, 1.9, 3.2], [-8, 1.8, .4]]); O.signpost(kit, -8.6, -1.3, .8); O.pathStones(kit, 0xc9a678);
    const drift = []; for (let i = 0; i < 74; i++) { const z = between(-30, 12), r = random() ** 2.2 * 1.35 + .14, y = between(-5.5, 7.5); if (z > -3.2 && y > -2.5 && r > .32) continue; drift.push([riverX(z) + between(-1, 1) * (y > 1.5 ? 7.5 : 4), y, z, r]); }
    for (let i = 0; i < 60; i++) { const z = between(-9, 9); drift.push([riverX(z) + between(-5.5, 5.5), between(-3, 4.5), z, between(.04, .16)]); }
    const stones = floatingStones(drift, 0xbb8255, .25); bob = stones.tick;
    const land = O.buildRocks(blocked, {shore: 0, pebbles: 0, color: 0xb87c50, moss: .15, big: [[-9.6, -4.5, 1], [-10.6, -5.2, .6], [-11, 5.8, .8], [8.4, -6.5, 1.2], [13, -5, .9], [12.6, 6, .7], [-8.2, 7.8, .5]]});
    for (let i = 0; i < 240; i++) { const x = between(-17, 17), z = between(-14, 14), r = between(.04, .13); if (this.bare(x, z)) continue; kit.at(x, groundY(x, z), z, random() * 6).add(stone(1, 7, .1), 0xb98a5e, {size: [r, r * .6, r * .8], vary: .2}); }
    P.oldTree(g, -12.4, -3, {size: .62, count: 0, bark: 0x9a7a5c, moss: 0}); P.oldTree(g, 13.6, -7.6, {size: .7, turn: 2, count: 0, bark: 0x9a7a5c, moss: 0});
    P.bushes(g, [[-8, 3.8, .5], [-13.5, 1, .6], [8.1, -4, .5], [12.8, 1.2, .5], [-9.2, -7.6, .6], [10.6, 6.8, .55]], [[0x7d7440, 0xb29b50, 0xd8c172], [0x8a6a3a, 0xc49a4c, 0xe3bd68]], null);
    P.grass(g, {count: 15000, patchy: 0, tall: .95, bright: 1.15}); floatingIslands(g);
    return [kit.mesh(), rockKit.mesh(), land.mesh, O.glowMesh(glow), stones.group, g.finish(), lowFog(0xf1d2ae, -8, {count: 12, reach: 20, size: 20, strength: .5})];
  }
};

// Bigger pieces that broke away with their grass and one tree still on top.
function floatingIslands(g) {
  const kit = g.wood;
  for (const [x, y, z, r, tree] of [[.2, 3.1, -9.5, 1.5, true], [3.6, 5.4, -16, 1.9, true], [-3, 1.6, -5.6, .85, false]]) {
    kit.at(x, y, z, random() * 6); kit.add(pillar(r, r * 1.5), null, {vary: .05, grain: [.8, .8, .8], moss: .1}); kit.add(stone(4, 10, .15), 0xa9693f, {at: [0, -r * 1.35, 0], size: [r * .75, r * .8, r * .7], grain: [1.4, 1.4, 1.4]});
    for (let i = 0; i < 6; i++) { const a = i * 1.05; kit.add(limb([[Math.cos(a) * r * .5, -r * 1.2, Math.sin(a) * r * .5], [Math.cos(a) * r * .7, -r * 2, Math.sin(a) * r * .6], [Math.cos(a) * r * .5, -r * between(2.4, 3.1), Math.sin(a) * r * .5]], [.05, .03, .008], {sides: 6, steps: 8}), 0x7d5a40); }
    g.leaves.push(P.canopy([[0, .02, 0, r * .8], [r * .4, 0, .2, r * .4]], 900, .16, [0x8a7a3c, 0xbfa552, 0xdfca7a]).scale(1, .22, 1).translate(x, y, z));
    if (!tree) continue; kit.add(limb([[0, -.2, 0], [.12, .8, 0], [-.05, 1.6, .1]], [.16, .1, .05], {sides: 11, steps: 10, ridges: 4}), 0x8a6a4e); g.leaves.push(P.canopy([[0, 1.9, .1, .62], [.45, 1.6, 0, .42], [-.45, 1.65, .2, .4]], 2300, .12, [0x9a6a2a, 0xd39a3c, 0xf0c765]).translate(x, y, z));
  }
}

function gate(kit, glow) {
  const x = 7.2, z = -.95, y = groundY(8, 0); kit.at(x, y, z, 1.571);
  kit.add(limb([[0, -.3, 0], [0, .6, 0], [0, 1.25, 0]], [.12, .1, .1], {sides: 10, steps: 6}), 0x6e4a2d); kit.add(stone(3, 9, .06), 0xb98a5e, {at: [.28, 1.1, .16], size: .2}); 
  for (let i = 0; i < 9; i++) kit.add(limb([[-.15 - i * .3, 1.1 + i * .012, .14], [-.3 - i * .3, 1.106 + i * .012, .14], [-.45 - i * .3, 1.112 + i * .012, .14]], [.055, .055], {sides: 9, steps: 3}), i % 2 ? 0xf0dfbd : 0xb9472e, {vary: .05});
  kit.add(softBox(.6, .42, .05, .02), 0xb98c5a, {at: [-1.4, .82, .16], rot: [0, 0, .02]}); B.cord(kit, [-1.6, 1.12, .16], [-1.6, 1, .16]); B.cord(kit, [-1.2, 1.12, .16], [-1.2, 1, .16]); B.bell(kit, 0, 1.33, 0, 1.3);
}
