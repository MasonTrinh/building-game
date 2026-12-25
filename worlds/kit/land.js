// The ground of the current map. Plants and props ask here for heights, so they always sit on the ground.
import * as THREE from 'three';
import {craft, fbm, noise, smooth} from './craft.js';

export const SIZE = 120, SHADE = [];
let map = null;
export function useMap(chosen) { map = chosen; }

export const groundY = (x, z) => map.groundY(x, z), riverX = z => map.riverX(z), riverWidth = z => map.riverWidth(z), waterY = z => map.waterY(z);
export const fallZ = () => map.fallZ ?? 999, path = () => map.path;
// True where nothing may grow or stand: houses, bridges, cliffs.
export const isTaken = (x, z, extra = 0) => map.clear.some(c => Math.hypot(c.x - x, c.z - z) < c.r + extra) || (map.bare?.(x, z) ?? false);

export function buildLand() {
  const cells = 340, geometry = new THREE.PlaneGeometry(SIZE, SIZE, cells, cells).rotateX(-Math.PI / 2);
  const spot = geometry.attributes.position, colors = [], grain = [], wet = [], color = new THREE.Color();
  for (let i = 0; i < spot.count; i++) {
    const x = spot.getX(i), z = spot.getZ(i), y = groundY(x, z);
    spot.setY(i, y);
    groundColor(x, z, y, color);
    colors.push(color.r, color.g, color.b); grain.push(x, y, z); wet.push(map.dry?.(x, z) ? -1 : waterY(z) - y);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setAttribute('gp', new THREE.Float32BufferAttribute(grain, 3));
  geometry.setAttribute('wet', new THREE.Float32BufferAttribute(wet, 1));
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, craft({scale: 2.2, bump: .05, amount: .5, caustics: map.caustics ?? true, roughness: .95, ...map.soil}));
  mesh.receiveShadow = true;
  return mesh;
}

export function pathDistance(x, z) {
  let best = 99;
  for (let i = 1; i < map.path.length; i++) {
    const [ax, az] = map.path[i - 1], [bx, bz] = map.path[i], dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return best;
}

export function slope(x, z) {
  return Math.hypot(groundY(x + .3, z) - groundY(x - .3, z), groundY(x, z + .3) - groundY(x, z - .3)) / .6;
}

const tone = new THREE.Color();
export function grassColor(x, z, color) {
  const patch = fbm(x * .16, 1, z * .16), [mid, light, deep] = map.colors.grass;
  return color.set(mid).lerp(tone.set(light), smooth(.45, .72, patch)).lerp(tone.set(deep), smooth(.48, .25, patch));
}

function groundColor(x, z, y, color) {
  const c = map.colors, over = y - waterY(z), rough = noise(x * 1.7, 2, z * 1.7), shore = Math.abs(x - riverX(z)) < riverWidth(z) + 4 ? 1 : 0;
  if (c.soil) color.set(c.soil[0]).lerp(tone.set(c.soil[1]), fbm(x * .3, 6, z * .3)); else grassColor(x, z, color).multiplyScalar(.8);
  color.lerp(tone.set(c.path), smooth(1.35, .55, pathDistance(x, z) + (rough - .5) * .9) * .95);
  color.lerp(tone.set(c.rock), smooth(.85, 1.5, slope(x, z)));
  color.lerp(tone.set(c.sand), smooth(.5, .2, over + (rough - .5) * .25) * shore);
  color.lerp(tone.set(c.bed), smooth(.02, -.5, over) * shore);
  let dark = 0;
  for (const s of SHADE) dark = Math.max(dark, s.k * smooth(s.r, s.r * .25, Math.hypot(x - s.x, z - s.z)));
  color.multiplyScalar(1 - dark);
}

export const mix = (a, b, t) => a + (b - a) * t, bump = (x, at, w) => Math.exp(-(((x - at) / w) ** 2));
