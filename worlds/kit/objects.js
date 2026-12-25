// The yard: every shared object stands alone here so it can be looked at from all sides. Add a new object to ITEMS.
import * as THREE from 'three';
import {Kit, SOLID, limb, fbm, noise, smooth} from './craft.js';
import {mix, groundY} from './land.js';
import {buildWater} from './water.js';
import * as P from './plants.js';
import * as O from './props.js';
import * as B from './buildings.js';
import * as A from './ancient.js';
import {pillar, floatingStones, glassCopies, glassMaterial} from './stone-and-glass.js';

// name: [x, z, how far the camera stands, how high it looks, what to build]
const ITEMS = {
  'Nhà tròn': [-20, -13, 11, 2, (s, x, z) => O.cottage(s.kit, s.glow, {x, z, y: groundY(x, z), turn: 1.02})],
  'Nhà gỗ': [-11.5, -13, 10, 1.8, (s, x, z) => B.hut(s.kit, s.glow, {x, z, w: 3.4, d: 3.4, h: 2.4, door: 0, windows: [[1, 0]], lit: true})],
  'Cây cổ thụ': [12, -13, 13, 3, (s, x, z) => P.oldTree(s.garden, x, z, {size: .95})],
  'Cây liễu': [20.5, -13, 12, 2.5, (s, x, z) => P.willow(s.garden, x, z)],
  'Cầu gỗ': [0, -9, 10, .8, (s, x, z) => O.bridge(s.kit, z)],
  'Tượng đá': [-20, -4, 6.5, 1.5, (s, x, z) => O.statue(s.kit, s.blocked, x, z, 0)],
  'Giếng nước': [-14, -4, 6, 1.1, (s, x, z) => O.well(s.kit, s.blocked, x, z)],
  'Cái cân': [-8, -4, 6.5, 1.4, (s, x, z) => B.balance(s.kit, x, z, 0)],
  'Bánh xe nước': [8, -4, 8, 1.7, (s, x, z) => B.millWheel(s.kit, x, groundY(x, z) + 1.9, z, 1.8)],
  'Giàn chuông': [14.5, -4, 6.5, 1.3, (s, x, z) => B.bellFrame(s.kit, x, z, 0)],
  'Cột đá': [21, -4, 9, 2, (s, x, z) => s.kit.at(x, groundY(x, z) + 3.6, z).add(pillar(1.3, 4), null, {vary: .06, grain: [.8, .8, .8], moss: .1})],
  'Bến gỗ': [-1.6, 0, 6, .4, (s, x, z) => O.jetty(s.kit, z)],
  'Thuyền': [.4, 7, 5.5, .3, (s, x, z) => O.boat(s.kit, x, .15, z)],
  'Xe kéo': [-20, 4, 5.5, .7, (s, x, z) => B.cart(s.kit, x, z, .3)],
  'Kệ lọ thủy tinh': [-14.5, 4, 4.5, 1, (s, x, z) => { s.kit.at(x, groundY(x, z), z); B.shelf(s.kit, s.jars, 0, 0, 0, 0, 1.9, 4); }],
  'Bàn và sổ': [-9, 4, 4.5, .7, (s, x, z) => { s.kit.at(x, groundY(x, z), z); B.desk(s.kit, 0, 0, 0, 0); }],
  'Giường': [9, 4, 4.5, .5, (s, x, z) => { s.kit.at(x, groundY(x, z), z); B.bed(s.kit, 0, 0, 0, .5, 0x9a83b5); }],
  'Cái nôi': [14.5, 4, 3.8, .5, (s, x, z) => B.cradle(s.kit, x, z, .4)],
  'Đá trôi': [20.5, 4, 6.5, 1.6, (s, x, z) => { s.stones = [[x, 1.9, z, .8], [x + 1.4, 2.7, z - .6, .35], [x - 1.2, 1.2, z + .3, .3], [x + .9, 1, z + .7, .22], [x - .8, 3, z - .5, .25], [x + .1, 3.5, z, .16]]; }],
  'Thùng và chậu': [-20, 11, 4.5, .4, (s, x, z) => { s.kit.at(x, groundY(x, z), z); O.crate(s.kit, -.9, 0, 0, .65); O.barrel(s.kit, 0, 0, -.1, .9); O.bucket(s.kit, -.45, 0, .8, 1.1); O.pot(s.kit, .85, 0, 0, 1.2, true); }],
  'Đèn đường': [-14.5, 11, 5.5, 1.3, (s, x, z) => O.lampPosts(s.kit, s.glow, s.blocked, [[x, z, 0]])],
  'Biển chỉ đường': [-9, 11, 4.2, .8, (s, x, z) => O.signpost(s.kit, x, z)],
  'Slime thủy tinh': [8, 11, 4, .45, (s, x, z) => { s.kit.at(x, groundY(x, z), z); B.slimeFace(s.kit, .55); s.glass.push(s.kit.base.clone().scale(new THREE.Vector3(.55, .55, .55))); }],
  'Nấm': [13, 11, 3, .3, (s, x, z) => P.mushrooms(s.garden, [[x, z], [x + .5, z + .2], [x - .45, z + .15], [x + .1, z - .5]], {big: 1.6})],
  'Bụi hoa': [17.5, 11, 4.5, .5, (s, x, z) => P.bushes(s.garden, [[x, z, .85]])],
  'Đàn cá': [22, 11, 4, 1, (s, x, z) => { s.fish = [[x, 1, z, 0], [x + .7, 1.4, z - .4, .2], [x - .6, .7, z + .2, -.15]]; }],
  'Luống đất': [-4.8, 11, 4.2, .3, (s, x, z) => B.herbBed(s.kit, x, z, 0)],
  'Nhà sàn mái thuyền': [-20, 21, 12, 2.4, (s, x, z) => A.stiltHouse(s, x, z, {})],
  'Trống đồng': [-10.5, 21, 4.6, .7, (s, x, z) => { const drum = A.bronzeDrum(.9, {glow: .35}); drum.position.set(x, groundY(x, z), z); drum.rotation.x = .12; s.more.push(drum); }],
  'Quan tài thân cây': [-6, 26, 7, .3, (s, x, z) => A.trunkBoat(s.kit, x, groundY(x, z) + .25, z, {turn: .2, lid: {at: [.3, .16, .25], rot: [.25, .1, 0]}})],
  'Đầu trâu': [7, 21, 3.4, .9, (s, x, z) => { s.kit.at(x, groundY(x, z), z).add(limb([[0, -.3, 0], [.03, .6, 0], [0, 1.2, 0]], [.06, .055, .05]), 0x4a3b2e); A.buffaloSkull(s.kit, x, groundY(x, z) + 1.3, z + .05, .2); }],
  'Lồng tre': [10.5, 21, 4, 1, (s, x, z) => A.hangingCage(s.kit, x, groundY(x, z) + .1, z, .6, 1.1)],
  'Người quỳ': [14, 21, 3.8, .7, (s, x, z) => A.kneeler(s.kit, x, z, .5)],
  'Hạc trắng': [17.5, 21, 3.6, .8, (s, x, z) => A.crane(s.kit, x, groundY(x, z), z, .4)],
  'Chòi canh': [23, 21, 12, 3, (s, x, z) => A.watchtower(s, x, z, {tall: 3.6})]
};
const ON_WATER = ['Cầu gỗ', 'Bến gỗ', 'Thuyền'];
let bob = null;

export default {
  views: {'Toàn cảnh': [[13, 15, 33], [0, 0, -2]], ...Object.fromEntries(Object.entries(ITEMS).map(([name, [x, z, far, look]]) => [name, [[x + far * .42, .75 + look + far * .24, z + far * .87], [x, .7 + look, z]]]))},
  sun: {at: [-.5, .66, .56], color: 0xffe6bf, power: 3.7}, sky: {low: [.74, .82, .82], high: [.2, .44, .7]}, fog: [0xc6d6d4, 40, 110],
  colors: {grass: [0x7f9f48, 0x97b356, 0x648a42], path: 0xb79a6c, rock: 0x8b7f6d, sand: 0xc7ad7c, bed: 0x7d7a5c},
  path: [[-40, 40], [-41, 41]], clear: Object.entries(ITEMS).filter(([name]) => !ON_WATER.includes(name)).map(([, [x, z, far]]) => ({x, z, r: far * .28})), bare: (x, z) => Math.abs(x) < 4.6 && (Math.abs(z + 9) < 1.2 || (x < 0 && Math.abs(z) < 1)),
  riverX: () => 0, riverWidth: () => 2.7, waterY: () => 0,
  groundY(x, z) { const away = Math.abs(x), land = .75 + 5 * smooth(30, 52, Math.hypot(x, z)) * smooth(3, 16, away) * fbm(x * .05, 3, z * .05); return mix(-1.1 * (1 - Math.min(away / 2.7, 1) ** 2.4) - .08, land, smooth(2.35, 3.9, away)) + (noise(x * .9, 5, z * .9) - .5) * .05; },
  tick: t => bob?.(t),
  build(blocked) {
    const s = {blocked, kit: new Kit(), garden: new P.Garden(blocked), glow: [], jars: [], glass: [], stones: [], fish: [], more: [], flames: [], lights: []};
    for (const [x, z, , , make] of Object.values(ITEMS)) make(s, x, z);
    P.grass(s.garden, {count: 30000, tall: .6}); P.waterPlants(s.garden, {reeds: 60, cats: 30, lilies: [[12, .9, 8]]});
    P.forest(s.garden, {count: 70, from: 40});
    const stones = floatingStones(s.stones, 0xbb8255, .25); bob = stones.tick;
    const shoal = new THREE.InstancedMesh(B.fish(0xe98a3a, 0xf6ddb0), SOLID(), s.fish.length); s.fish.forEach(([x, y, z, turn], i) => shoal.setMatrixAt(i, new THREE.Matrix4().makeRotationY(turn).setPosition(x, y, z))); shoal.castShadow = true;
    return [...s.more, s.kit.mesh(), O.glowMesh(s.glow), s.garden.finish(), stones.group, shoal, glassCopies(B.jarShape(), s.jars, glassMaterial(0xcfe0ea, .24)), glassCopies(B.slimeShape(), s.glass, glassMaterial(0x3f93b4, .72)), buildWater([])];
  }
};
