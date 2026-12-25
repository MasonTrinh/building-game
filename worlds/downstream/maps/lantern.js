// Chapter 4. The forest whose light was taken to feed Brimwell's lamp. Every lantern is dead but one.
import * as THREE from 'three';
import {Kit, fbm, noise, smooth, random, between, limb, stone, clock} from '../../kit/craft.js';
import {mix, riverX, riverWidth, groundY, pathDistance} from '../../kit/land.js';
import {buildWater} from '../../kit/water.js';
import * as P from '../../kit/plants.js';
import * as O from '../../kit/props.js';
import * as B from '../../kit/buildings.js';
import {glassCopies, glassMaterial, lowFog} from '../../kit/stone-and-glass.js';

const ORB = [.55, 1.5, 1.1];
let flicker = null;
export default {
  views: {'Toàn cảnh': [[4.6, 3.3, 12.4], [-.4, 1.9, -1.5]], 'Đốm sáng cuối': [[2.8, 1.5, 4.7], [.3, 1.15, .6]], 'Xe chở đèn': [[-1.7, 2.5, 1.9], [-4.2, .75, -1.2]], 'Cổng đèn': [[.6, 1.9, -2.4], [-.9, 2, -9]]},
  exposure: 1.55, ambient: .3, sun: {at: [.45, .7, -.42], color: 0x86aee8, power: 1.5}, fill: [0x3c5a8c, 0x14201c, .55], fog: [0x101f33, 9, 46],
  sky: {low: [.075, .13, .21], high: [.012, .03, .085], cloud: [.12, .18, .28], glow: [.22, .32, .5], stars: .8}, dust: {color: [.55, .75, 1], count: 120, strength: .5},
  colors: {grass: [0x3f6a58, 0x55806a, 0x2c4c48], path: 0x6f675c, rock: 0x555a5e, sand: 0x5e6058, bed: 0x34403e}, caustics: false,
  path: [[6, 16], [3.2, 9], [1.4, 4.6], [.2, 1], [-1.2, -3], [-.9, -9], [1, -18]], clear: [{x: .55, z: 1.1, r: .5}, {x: -4.4, z: -1.2, r: 1.2}],
  riverX: z => 5.6 + 1.2 * Math.sin(z * .16), riverWidth: z => 1.5 + .4 * Math.sin(z * .3), waterY: () => -.25,
  groundY(x, z) { const away = Math.abs(x - this.riverX(z)), width = this.riverWidth(z), land = .3 + (fbm(x * .13, 2, z * .13) - .5) * 1.5 * smooth(.8, 5, pathDistance(x, z)) + 3 * smooth(16, 40, Math.hypot(x, z)); return mix(-.95 + Math.min(away / width, 1) ** 2 * .6, land, smooth(width - .3, width + 1.1, away)) + (noise(x * .9, 5, z * .9) - .5) * .12; },
  tick: t => { if (flicker) flicker.intensity = 26 + Math.sin(t * 2.1) * 1.5 + Math.sin(t * 5.3) * .8; },
  build(blocked) {
    const kit = new Kit(), glow = [], g = new P.Garden(blocked), glass = [], night = {bark: 0x4f4a48, colors: [0x1c3d3c, 0x2f5f55, 0x4c7f6c], count: 15000, leaf: .17, moss: .6};
    const rocks = O.buildRocks(blocked, {shore: 40, wade: [[4, .2, .35], [-3, -.3, .4]], color: 0x7b8086, pebbles: 260, big: [[-6.6, 3.6, .9], [2.6, -5.4, .7], [-3.6, 6.2, .6]]});
    const trees = [[-4.2, -5.6, 1.5, .4], [3.2, -4.4, 1.35, 2], [-6.8, 1.4, 1.7, 4], [-3.4, 8.4, 1.3, 1], [8.8, .8, 1.6, 3], [2.2, -12, 1.6, 5], [-5, -13, 1.5, 2.6], [9.5, -8, 1.7, 1.4]];
    for (const [x, z, size, turn] of trees) P.oldTree(g, x, z, {size, turn, ...night});
    for (const [x, z, size] of trees) for (let i = 0; i < 9; i++) { const a = random() * 6.28, r = between(1.2, 3) * size, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, h = groundY(px, pz) + between(2, 3.7); if (Math.hypot(px - 4.6, pz - 12.4) < 4) continue; kit.at(0, 0, 0); B.cord(kit, [px, h + .3, pz], [px, h + between(3.6, 5), pz], .01); lampBulb(kit, glass, px, h, pz, between(.8, 1.4)); }
    P.forest(g, {count: 150, from: 13, tallness: 1.7, leafCount: 1300, barks: [0x3d3b3e, 0x4a484a, 0x38363a], palettes: [[0x17332f, 0x27504a, 0x3a6a5c], [0x1a3734, 0x2c5a50, 0x457564], [0x142c2e, 0x234a48, 0x356058]], free: (x, z) => !(z > 8 && Math.abs(x - 5) < 5)});
    gateway(kit, glass, -.9, -8.6); B.cart(kit, -4.4, -1.2, .7, k => { for (let i = 0; i < 9; i++) { const u = -.7 + (i % 5) * .35, v = i < 5 ? -.22 : .22; lampBulb(k, glass, u, .74, v, .85, false); } }); kit.at(-3, groundY(-3, .2), .2, 1); for (const [a, c, r] of [[0, 0, .3], [.5, .3, 1.2], [-.4, .55, 2.4]]) { kit.at(-3 + a, groundY(-3 + a, .2 + c) + .16, .2 + c, r); lampBulb(kit, glass, 0, 0, 0, .9, false, 1.4); }
    O.lampPosts(kit, glow, blocked, [[4.5, 4.4, 2.6], [-2.6, -5.8, .2]], false); O.pathStones(kit, 0x8a8a88, .3); O.signpost(kit, 2.4, 9.4, -.6);
    P.ferns(g, {count: 330, anywhere: .3, colors: [0x1e4438, 0x3a6d57, 0x5d8f70]}); P.grass(g, {count: 24000, patchy: .1, tall: .85}); P.mushrooms(g, [[-5, 2.6], [-4.7, 3], [2.4, -3], [2.1, -3.4], [-3.2, -4], [7.4, 2.4], [-2.4, 7.2], [1.8, 1.9]], {cap: 0x8c93a8, big: 1.5}); P.waterPlants(g, {reeds: 80, cats: 30, lilies: [[3, 1, 8], [-1, -1, 7]], tint: 0x4d7462});
    const parts = [rocks.mesh, kit.mesh(), g.finish(), buildWater(rocks.inWater, {tones: [[.05, .13, .15], [.008, .03, .05]], froth: .25}), glassCopies(new THREE.SphereGeometry(.16, 20, 16).scale(1, 1.2, 1), glass, glassMaterial(0x8fa9c4, .22)), lowFog(0x5f86a8, .55, {count: 9, size: 17, strength: .3}), ...lastLight(kit), ...beams()];
    return parts;
  }
};

// Glass bulb with a dark cap; the wick inside is burnt out.
function lampBulb(kit, glass, x, y, z, s, hung = true, tip = 0) {
  glass.push(kit.base.clone().multiply(new THREE.Matrix4().makeRotationZ(tip).setPosition(x, y + .12 * s, z)).multiply(new THREE.Matrix4().makeScale(s, s, s)));
  const c = Math.cos(tip), q = Math.sin(tip), at = (a, b) => [x + a * c - b * q, y + .12 * s + a * q + b * c, z];
  kit.add(new THREE.CylinderGeometry(.05, .1, .07, 10), 0x4a4038, {at: at(0, .19 * s), rot: [0, 0, tip], size: s}); kit.add(new THREE.CylinderGeometry(.08, .06, .045, 10), 0x4a4038, {at: at(0, -.19 * s), rot: [0, 0, tip], size: s}); kit.add(new THREE.SphereGeometry(.03, 8, 6), 0x23262b, {at: at(0, -.05 * s), size: [s, s * 1.8, s]});
}

function gateway(kit, glass, x, z) {
  kit.at(x, groundY(x, z) - .1, z, .1);
  for (const s of [-1, 1]) { for (let i = 0; i < 7; i++) kit.add(stone(2, 9, .07), 0x8b8f92, {at: [s * 1.55 + between(-.04, .04), .2 + i * .36, 0], size: [between(.36, .43), .24, between(.32, .38)], rot: [0, random() * 6, 0], moss: .8, vary: .12}); }
  for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI; kit.add(stone(2, 9, .07), 0x8b8f92, {at: [Math.cos(a) * 1.55, 2.6 + Math.sin(a) * 1.1, 0], rot: [0, 0, a], size: [.3, .36, .34], moss: .9, vary: .12}); }
  for (let i = 0; i < 5; i++) { const u = -.95 + i * .475, top = 2.55 + Math.sqrt(Math.max(0, 1 - (u / 1.6) ** 2)) * 1.0; B.cord(kit, [u, top, 0], [u, top - .55 - (i % 2) * .3, 0]); if (i !== 2) lampBulb(kit, glass, u, top - .95 - (i % 2) * .3, 0, 1.15); else kit.add(new THREE.TorusGeometry(.06, .013, 6, 14, 4.6), 0x4a4038, {at: [u, top - .6, 0]}); }
}

function lastLight() {
  const [x, h, z] = ORB, y = groundY(x, z) + h - .35, group = new THREE.Group(), stump = new Kit().at(x, groundY(x, z) - .1, z);
  stump.add(limb([[0, 0, 0], [.02, .3, 0], [0, .62, .02]], [.5, .36, .34], {sides: 24, steps: 9, ridges: 6, depth: .12}), 0x6a5a4c, {moss: .6}); stump.add(new THREE.CylinderGeometry(.31, .31, .02, 24), 0xb99a72, {at: [0, .625, .02], grain: [4, 4, 4]}); for (let i = 0; i < 6; i++) { const a = i * 1.05; stump.add(limb([[Math.cos(a) * .25, .25, Math.sin(a) * .25], [Math.cos(a) * .6, .1, Math.sin(a) * .6], [Math.cos(a) * .95, -.02, Math.sin(a) * .95]], [.13, .09, .02], {sides: 9, steps: 7}), 0x6a5a4c, {moss: .6}); }
  const orb = new THREE.Mesh(new THREE.SphereGeometry(.15, 28, 20), new THREE.MeshBasicMaterial({color: new THREE.Color(1.9, 1.05, .34)})); orb.position.set(x, y, z);
  flicker = new THREE.PointLight(0xffb052, 26, 17, 1.7); flicker.position.set(x, y + .1, z); flicker.castShadow = true; flicker.shadow.mapSize.set(1024, 1024); flicker.shadow.bias = -.003; flicker.shadow.normalBias = .04; flicker.shadow.camera.near = .25;
  const n = 46, spots = [], seeds = []; for (let i = 0; i < n; i++) { const a = random() * 6.28, r = between(.4, 3.4); spots.push(x + Math.cos(a) * r, y + between(-.6, 2), z + Math.sin(a) * r); seeds.push(random()); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3)); g.setAttribute('seed', new THREE.Float32BufferAttribute(seeds, 1));
  const flies = new THREE.Points(g, new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: {time: clock}, vertexShader: 'uniform float time; attribute float seed; varying float a; void main() { vec3 p = position + .35 * vec3(sin(time * .7 + seed * 40.), sin(time * .9 + seed * 90.), cos(time * .6 + seed * 60.)); a = .25 + .75 * pow(.5 + .5 * sin(time * 1.4 + seed * 99.), 3.); vec4 v = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = 95. / -v.z; }', fragmentShader: 'varying float a; void main() { float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(1., .72, .32) * a, smoothstep(1., 0., d) * .6 + smoothstep(.25, .1, d)); }'}));
  const one = new THREE.BufferGeometry(); one.setAttribute('position', new THREE.Float32BufferAttribute([x, y, z], 3));
  const halo = new THREE.Points(one, new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'void main() { vec4 v = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * v; gl_PointSize = min(2600. / -v.z, 500.); }', fragmentShader: 'void main() { float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(1., .55, .18, .6 * pow(max(0., 1. - d), 2.2)); }'}));
  group.add(stump.mesh(), orb, flicker, flies, halo);
  return [group];
}

// Pale moonlight coming down between the crowns.
function beams() {
  const group = new THREE.Group(), m = new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 u; void main() { float side = smoothstep(0., .5, u.x) * smoothstep(1., .5, u.x); gl_FragColor = vec4(.4, .6, .95, side * smoothstep(0., .35, u.y) * smoothstep(1., .6, u.y) * .11); }'});
  for (const [x, z, w] of [[-2, -3.5, 1.6], [2.4, -7, 2.2], [-5.6, -8, 1.8], [6.6, -3, 1.5], [-1, -13, 2.6]]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(w, 11), m); b.position.set(x + 1.6, 4.6, z - 1.4); b.rotation.set(.3, .15, -.36); b.renderOrder = 5; group.add(b); }
  return [group];
}
