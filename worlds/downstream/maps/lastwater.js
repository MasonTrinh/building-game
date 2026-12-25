// Chapter 6. The village at the end of the river. Everyone here turned to glass in one night. Behind it, a waterfall that stands still.
import * as THREE from 'three';
import {Kit, fbm, noise, smooth, random, between, stone} from '../../kit/craft.js';
import {mix, riverX, riverWidth, groundY, pathDistance} from '../../kit/land.js';
import {buildWater} from '../../kit/water.js';
import * as P from '../../kit/plants.js';
import * as O from '../../kit/props.js';
import * as B from '../../kit/buildings.js';
import {cliff, standingWater, glassCopies, glassMaterial, dropMatrix, lowFog} from '../../kit/stone-and-glass.js';

const EDGE = -13.5, HIGH = 8.2, GREY = [0x7f8a94, 0x949da3, 0x68737e, 0xa8adae, 0x757f8a];
const HOMES = [{x: -8.4, z: -4.6, turn: .75}, {x: 9, z: -5.2, turn: -1.75}, {x: -10.6, z: 3.8, turn: .5}, {x: 11.4, z: 3.6, turn: -1.5}].map(h => ({...h, y: .85, lit: false, roof: [0x9aa7ad, 0x5b6872, 0x75858e], paint: 0x65767c, plaster: 0xc3c6c2, moss: .1, missing: .33}));
const FOLK = [[-5.6, -2.9, 1, .3], [-5, -1.6, .62, .5], [6.2, -3.6, .95, -.4], [-7.4, 5.6, .9, .6], [8.3, 4.4, 1.05, -.5], [7.6, 5.8, .6, -.3], [-3.9, 4.4, .8, .2], [4.8, 1.4, .7, -.2], [-9.2, 6.6, .55, .7]];
export default {
  views: {'Toàn cảnh': [[5.4, 4.6, 15.5], [-.3, 2.6, -4]], 'Người thủy tinh': [[-3.1, 1.75, 1.6], [-5.5, 1.1, -2.3]], 'Cái nôi trống': [[-1.3, 2, 7.6], [-3.6, .95, 4.7]], 'Stillfall': [[3.1, 2.7, .6], [-.2, 3.9, -13]]},
  sun: {at: [-.4, .6, .68], color: 0xdde8f2, power: 3.7}, sky: {low: [.72, .78, .82], high: [.4, .5, .6], cloud: [.93, .95, .97], glow: [.45, .5, .55]}, fog: [0xb4c0c7, 24, 84], fill: [0xcbd8e4, 0x767b78, .7], ambient: .62, dust: {color: [.85, .95, 1], count: 220},
  colors: {grass: [0x8a948a, 0xa2aa9b, 0x6f7c78], path: 0xa7a39a, rock: 0x7d868c, sand: 0xa9a99f, bed: 0x6d7778},
  path: [[1.5, 20], [-2.6, 11], [-4.6, 5.8], [-4.8, 1], [-4.4, -4.5]], clear: HOMES.map(h => ({x: h.x, z: h.z, r: 3})).concat([{x: -3.1, z: 5, r: 1.7}, {x: -5.4, z: -2.3, r: 1.3}]),
  bare: (x, z) => z < EDGE + 1.3 && z > EDGE - 2.5,
  riverX: z => .4 + 1 * Math.sin(z * .1) * smooth(-10, 0, z), riverWidth: z => 2.7 + 1.9 * smooth(-4, -9, z), waterY: () => 0,
  groundY(x, z) { const away = Math.abs(x - this.riverX(z)), width = this.riverWidth(z); let land = .75 + (fbm(x * .1, 2, z * .1) - .5) * 1.3 * smooth(1, 6, pathDistance(x, z)) * smooth(1, 6, away - width) + 6 * smooth(18, 46, Math.hypot(x, z)) * smooth(2, 14, away - width) * fbm(x * .05, 3, z * .05); for (const h of HOMES) land = mix(h.y, land, smooth(3.6, 5.6, Math.hypot(x - h.x, z - h.z))); const low = mix(-1.15 * (1 - Math.min(away / width, 1) ** 3) - .05, land, smooth(width - .3, width + 1.2, away)); return mix(low, HIGH + fbm(x * .12, 1, z * .12) * 1.5, smooth(EDGE - .5, EDGE - 1.05, z)) + (noise(x * .9, 5, z * .9) - .5) * .08; },
  build(blocked) {
    const kit = Object.assign(new Kit(), {fade: .78}), g = new P.Garden(blocked), rockKit = new Kit().at(0, 0, 0), glass = [], drops = [], faded = [[0x7b8a84, 0xa3aea2, 0xc6cbbd], [0x86918c, 0xacb4a9, 0xced2c6], [0x6f807e, 0x94a39c, 0xb6beb2]];
    const line = []; for (let x = 44; x >= -44; x -= .3) line.push([x, EDGE + 5 * smooth(9, 26, Math.abs(x)) + .3]); rockKit.add(cliff(line, () => [0, 1], {height: 11, top: (x, z) => HIGH + fbm(x * .12, 1, (z - 1.5) * .12) * 1.5, colors: GREY, back: 7, rough: 1.25}), null, {vary: 0, grain: [.7, .7, .7], moss: .35});
    for (const h of HOMES) B_home(kit, h);
    const rocks = O.buildRocks(blocked, {shore: 44, wade: [[2, .3, .4], [-3, -.35, .45], [7, .1, .4], [-10.2, .62, .8], [-9.4, -.68, .9], [-11.6, -.75, 1.1], [-11.4, .8, 1]], color: 0x8b949b, moss: .3, tints: [0xa3abae, 0x7e878c, 0xb7bab6, 0x6f797f], big: [[6.6, -10.4, 1.5], [-6.6, -10.2, 1.4], [-7.9, -9.6, .9], [8, -9.8, 1]]});
    for (const [x, z, s, t] of FOLK) { kit.at(x, groundY(x, z) - .02, z, t); B.slimeFace(kit, s * .5); glass.push(kit.base.clone().multiply(new THREE.Matrix4().makeScale(s * .5, s * .5, s * .5))); }
    B.cradle(kit, -3.05, 5.15, .5); O.well(kit, blocked, 7.1, 1.6); O.lampPosts(kit, [], blocked, [[-2.2, 8.4, .4], [5.4, -.6, 2.8], [-6.6, .4, .3]], false); O.jetty(kit, 2.6); O.boat(kit, 1.7, .15, 3.2, .4); O.fence(kit, [[-14.6, 8], [-13, 8.8], [-11.2, 9.2], [-9.4, 9.1], [-7.8, 8.6]]); O.pathStones(kit, 0xb0b2ae); O.signpost(kit, -.9, 10.3, -.5);
    kit.at(-6.9, .85, -6.9, .6); B.crate(kit, 0, 0, 0, .6); B.barrel(kit, .8, 0, .2, .85); kit.at(9.2, .8, .6, 0); B.pot(kit, 0, 0, 0, 1.1, false); B.pot(kit, .5, 0, .2, .8, false);
    P.willow(g, -5.4, -8.4, {tint: 0x8f9290, colors: faded[1]}); P.oldTree(g, 13, -2.4, {size: .95, turn: 2, bark: 0x7f8180, moss: .15, count: 14000, colors: faded[0]}); P.oldTree(g, -14.5, -1, {size: .85, turn: 1, bark: 0x878987, moss: 0, count: 0});
    P.bushes(g, [[-6, 7.6, .6], [6.8, 7.4, .7], [-12.6, .2, .7], [5.6, -7.8, .8], [12.9, 6.8, .7]], faded, null); P.forest(g, {count: 80, palettes: faded, barks: [0x7d7f7e, 0x969997, 0x717473], free: (x, z) => z > EDGE + 6.5 && !(z > 6 && Math.abs(x - 2) < 13) || z < EDGE - 4}); P.grass(g, {count: 36000}); P.flowers(g, {count: 170, kinds: [[0xd5dbe0, 0xb8b49c, 6, .05, .3], [0xb9c4d2, 0xc7c2a6, 5, .05, .5]]}); P.ferns(g, {count: 60, colors: [0x66776f, 0x93a197, 0xb9c1b3]}); P.waterPlants(g, {reeds: 120, cats: 0, lilies: [], tint: 0x9aa593});
    // The fall: one sheet bent over the edge, cut off in ragged tongues above the pool, with its drops still hanging.
    const cx = riverX(EDGE), sheet = (wide, off, cut, seed) => standingWater((u, v) => { const x = cx + (u - .5) * wide * (1 + v * .12), end = cut + noise(u * 9, seed, 0) * 2.1 + noise(u * 26, seed, 3) * .7, drop = Math.max(0, v - .14) / .86, y = HIGH + .62 - drop * (HIGH + .5 - end) + Math.min(0, .14 - v) * -.2, z = EDGE - 1.6 + Math.min(v / .14, 1) ** 1.4 * 2.6 + drop * .55 + off + (noise(u * 7, v * 2, seed) - .5) * .55; return [x, y, z]; }, {across: 130, down: 60, tones: [[.56, .74, .8], [.24, .42, .52]], clear: .5, streaks: 1});
    for (let i = 0; i < 900; i++) { const u = random() - .5, y = random() ** 1.5 * 4.6 + .12; drops.push(dropMatrix(cx + u * 6.2, y, EDGE + 1.6 + between(-.5, 1.5) * (1.2 - y * .1), between(.015, .075), between(1, 2.1))); }
    const cave = new THREE.Mesh(new THREE.CircleGeometry(1.9, 40).scale(1, 1.25, 1), new THREE.ShaderMaterial({transparent: true, depthWrite: false, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 u; void main() { float d = length(u - .5) * 2.; gl_FragColor = vec4(mix(vec3(.55, .32, .85), vec3(.05, .04, .1), smoothstep(0., .75, d)), smoothstep(1., .6, d)); }'})); cave.position.set(cx, 1.7, EDGE + 1.0);
    const lilac = new THREE.PointLight(0xa674ff, 16, 9, 1.8); lilac.position.set(cx, 1.6, EDGE + 1.8);
    return [kit.mesh(), rockKit.mesh(), rocks.mesh, g.finish(), cave, lilac, sheet(5.6, 0, 1.2, 1), sheet(4.2, .45, 2.4, 7), glassCopies(new THREE.SphereGeometry(1, 14, 10), drops, glassMaterial(0xcfe6ee, .4)), glassCopies(B.slimeShape(), glass, glassMaterial(0x3f93b4, .72)), buildWater(rocks.inWater, {from: EDGE + .4, still: true, froth: .25, tones: [[.42, .56, .6], [.1, .2, .27]]}), lowFog(0xdbe5ea, .5, {count: 8, reach: 17, size: 18, strength: .3})];
  }
};
const B_home = (kit, home) => O.cottage(kit, [], home);
