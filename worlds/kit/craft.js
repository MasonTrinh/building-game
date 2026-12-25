// Shared tools: repeatable randomness, noise, one hand-made looking material, and a kit that merges many small parts into one mesh.
import * as THREE from 'three';
import {mergeGeometries, mergeVertices} from './vendor/BufferGeometryUtils.js';

export const clock = {value: 0}, SUN = new THREE.Vector3(-.62, .62, .48).normalize(), sunInView = {value: new THREE.Vector3()};

export class Kit {
  parts = []; base = new THREE.Matrix4(); fade = 0;
  at(x, y, z, turn = 0, size = 1) { this.base.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, turn, 0)), new THREE.Vector3(size, size, size)); return this; }
  add(source, color, {at = [0, 0, 0], rot = [0, 0, 0], size = 1, grain = [1, 1, 1], moss = 0, vary = .08, dirt = 0} = {}) {
    const geometry = source.index ? source.toNonIndexed() : source.clone(), spot = geometry.attributes.position, n = spot.count;
    if (!geometry.attributes.gp) {
      const gp = new Float32Array(n * 3), off = random() * 50, k = Array.isArray(size) ? size : [size, size, size];
      for (let i = 0; i < n; i++) { for (let a = 0; a < 3; a++) gp[i * 3 + a] = spot.getComponent(i, a) * grain[a] * k[a] + off; }
      geometry.setAttribute('gp', new THREE.BufferAttribute(gp, 3));
    }
    const scale = Array.isArray(size) ? new THREE.Vector3(...size) : new THREE.Vector3(size, size, size);
    geometry.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), scale));
    const own = color === null ? geometry.attributes.color : null, paint = new THREE.Color(color ?? 0xffffff).multiplyScalar(1 + (random() - .5) * 2 * vary);
    if (this.fade) { const grey = paint.r * .3 + paint.g * .55 + paint.b * .15; paint.lerp(new THREE.Color(grey * .95, grey * 1.02, grey * 1.1), this.fade); }
    const colors = new Float32Array(n * 3), mossy = new Float32Array(n).fill(moss);
    for (let i = 0; i < n; i++) { const low = 1 - dirt * smooth(.7, 0, spot.getY(i)); colors[i * 3] = paint.r * low * (own ? own.getX(i) : 1); colors[i * 3 + 1] = paint.g * low * (own ? own.getY(i) : 1); colors[i * 3 + 2] = paint.b * low * (own ? own.getZ(i) : 1); }
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3)); geometry.setAttribute('moss', new THREE.BufferAttribute(mossy, 1));
    geometry.deleteAttribute('uv'); geometry.applyMatrix4(this.base);
    this.parts.push(geometry);
    return this;
  }
  geometry() { return mergeGeometries(this.parts); }
  mesh(material = SOLID()) { const m = new THREE.Mesh(this.geometry(), material); m.castShadow = m.receiveShadow = true; return m; }
}

let solid;
let surface = {scale: 5, bump: .035, amount: .55, roughness: .82};
// A map can ask for a rougher, wetter surface before anything is built.
export const setSurface = options => { surface = {...surface, ...options}; };
export const SOLID = () => solid ??= craft({...surface, moss: true});

// A standard material plus painted-looking colour variation, small bumps, moss on top faces and light patterns under water.
export function craft({scale, bump, amount, moss = false, caustics = false, wet = 0, slime = [[.09, .17, .03], [.26, .36, .07]], ...rest}) {
  const material = new THREE.MeshStandardMaterial({vertexColors: true, ...rest});
  material.onBeforeCompile = shader => {
    shader.uniforms.time = clock;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>
      attribute vec3 gp; varying vec3 vGp; ${moss ? 'attribute float moss; varying float vMoss;' : ''} ${caustics ? 'attribute float wet; varying float vWet;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n vGp = gp; ${moss ? 'vMoss = moss;' : ''} ${caustics ? 'vWet = wet;' : ''}`);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
      uniform float time; varying vec3 vGp; ${moss ? 'varying float vMoss;' : ''} ${caustics ? 'varying float vWet;' : ''} ${NOISE}
      vec2 grainAt(vec3 p) { return vec2(fbm3(p * ${scale.toFixed(2)}), noise3(p * ${(scale * 6).toFixed(2)})); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float near = smoothstep(45., 6., length(vViewPosition));
        vec3 gx = dFdx(vGp), gy = dFdy(vGp);
        near *= smoothstep(.09, .02, length(gx) + length(gy));
        vec2 c = grainAt(vGp), cx = grainAt(vGp + gx), cy = grainAt(vGp + gy); float broad = c.x, fine = c.y;
        float h = broad * .75 + fine * .25 * near, hx = cx.x * .75 + cx.y * .25 * near, hy = cy.x * .75 + cy.y * .25 * near;
        diffuseColor.rgb *= 1. + (h - .5) * ${amount.toFixed(2)} * 1.6;
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.08, 1., .86), broad);
        vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx);
        float det = dot(sx, r1);
        normal = normalize(abs(det) * normal - sign(det) * ((hx - h) * r1 + (hy - h) * r2) * ${bump.toFixed(3)} * near);
        ${moss ? `float up = inverseTransformDirection(normal, viewMatrix).y;
        float m = smoothstep(.35, .75, up * .75 + (broad - .5) * 1.1 + vMoss * .35) * step(.01, vMoss) * min(1., vMoss * 1.4);
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(${slime[0].join()}), vec3(${slime[1].join()}), fine), m);` : ''}
        ${wet ? `{ float lie = inverseTransformDirection(normal, viewMatrix).y, damp = smoothstep(.62, .3, broad) * (.35 + .65 * smoothstep(.2, .9, lie)) * ${wet.toFixed(2)} * smoothstep(34., 9., length(vViewPosition)); roughnessFactor = mix(roughnessFactor, .16, damp); diffuseColor.rgb *= 1. - damp * .45; }` : ''}
        ${caustics ? `if (vWet > 0.) { vec2 q = vGp.xz * 1.5; float t = time * .7;
          float a = abs(noise3(vec3(q + vec2(0., t * .5), t)) - .5), b = abs(noise3(vec3(q * 1.7 - vec2(0., t * .4), t + 7.)) - .5);
          diffuseColor.rgb += vec3(.5, .55, .35) * pow(1. - min(a + b, 1.), 9.) * smoothstep(0., .25, vWet) * near; }` : ''}
      }`);
  };
  material.customProgramCacheKey = () => ['craft', scale, bump, amount, moss, caustics, wet, slime].join();
  return material;
}

// Boxes with soft worn edges, chiselled stones, and tapered bending limbs for trunks, branches and curved wood.
export function softBox(w, h, d, r = .03, wobble = .012) {
  const g = new THREE.BoxGeometry(w, h, d, 4, 4, 4), p = g.attributes.position, normal = g.attributes.normal, v = new THREE.Vector3(), inner = new THREE.Vector3(), seed = random() * 99;
  r = Math.min(r, w * .49, h * .49, d * .49);
  const grid = (value, half) => { const k = Math.round((value / half + 1) * 2); return [-half, -half + r * .45, 0, half - r * .45, half][k]; };
  for (let i = 0; i < p.count; i++) {
    v.set(grid(p.getX(i), w / 2), grid(p.getY(i), h / 2), grid(p.getZ(i), d / 2));
    inner.set(clamp(v.x, w / 2 - r), clamp(v.y, h / 2 - r), clamp(v.z, d / 2 - r));
    v.sub(inner).normalize(); normal.setXYZ(i, v.x, v.y, v.z);
    v.multiplyScalar(r).add(inner);
    const o = (noise(v.x * 3 + seed, v.y * 3, v.z * 3) - .5) * wobble * 2;
    p.setXYZ(i, v.x + o, v.y + o, v.z - o);
  }
  return g;
}

export function stone(detail = 4, cuts = 11, rough = .1) {
  const raw = new THREE.IcosahedronGeometry(1, detail * 2); raw.deleteAttribute('uv'); raw.deleteAttribute('normal');
  const g = mergeVertices(raw), p = g.attributes.position, v = new THREE.Vector3(), seed = random() * 99;
  const planes = Array.from({length: cuts}, () => [new THREE.Vector3(random() - .5, random() - .5, random() - .5).normalize(), .62 + random() * .3]);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    for (const [n, far] of planes) { const over = v.dot(n) - far; if (over > 0) v.addScaledVector(n, -over * .93); }
    v.multiplyScalar(1 + (fbm(v.x * 2 + seed, v.y * 2, v.z * 2) - .5) * rough * 2);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

export function limb(points, radii, {sides = 10, steps = 14, ridges = 0, depth = .1, stretch = 1} = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), frames = curve.computeFrenetFrames(steps, false), spots = [], gp = [], index = [], v = new THREE.Vector3(), seed = random() * 99, around = Math.min(1.1, .1 + radii[0] * 2);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, at = curve.getPointAt(t), k = t * (radii.length - 1), a = Math.floor(Math.min(k, radii.length - 1.001)), radius = radii[a] + (radii[a + 1] - radii[a]) * (k - a);
    for (let j = 0; j < sides; j++) {
      const w = j / sides * Math.PI * 2, c = Math.cos(w), s = Math.sin(w);
      const r = radius * (1 + (ridges ? depth * Math.sin(w * ridges + t * 3 + seed) : 0) + (noise(c * 1.5 + seed, t * 5, s * 1.5) - .5) * depth * 2);
      v.copy(at).addScaledVector(frames.normals[i], c * r).addScaledVector(frames.binormals[i], s * r);
      spots.push(v.x, v.y, v.z); gp.push(c * around + seed, t * curve.getLength() * .3 * stretch, s * around);
      if (i < steps) { const m = i * sides + j, n = i * sides + (j + 1) % sides; index.push(m, n, m + sides, n, n + sides, m + sides); }
    }
  }
  // Close both ends with their own points so the rim stays crisp.
  for (const [ring, order] of [[0, -1], [steps, 1]]) {
    const first = spots.length / 3, at = curve.getPointAt(ring / steps);
    for (let j = 0; j < sides; j++) { const k = (ring * sides + j) * 3; spots.push(spots[k], spots[k + 1], spots[k + 2]); gp.push(gp[k], gp[k + 1], gp[k + 2]); }
    spots.push(at.x, at.y, at.z); gp.push(seed, gp[ring * sides * 3 + 1], 0);
    for (let j = 0; j < sides; j++) { const a = first + j, b = first + (j + 1) % sides; index.push(first + sides, ...(order > 0 ? [a, b] : [b, a])); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3)); g.setAttribute('gp', new THREE.Float32BufferAttribute(gp, 3));
  g.setIndex(index); g.computeVertexNormals();
  return g;
}

let state = 20261;
export function random() { state = (state + 0x6d2b79f5) | 0; let t = Math.imul(state ^ (state >>> 15), 1 | state); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
export const between = (a, b) => a + (b - a) * random();
export const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const clamp = (x, m) => Math.max(-m, Math.min(m, x));

const hash = (x, y, z) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647 ^ 0x5bd1e995); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function noise(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = t => t * t * (3 - 2 * t), u = f(x - i), v = f(y - j), w = f(z - k), l = (a, b, t) => a + (b - a) * t;
  return l(l(l(hash(i, j, k), hash(i + 1, j, k), u), l(hash(i, j + 1, k), hash(i + 1, j + 1, k), u), v), l(l(hash(i, j, k + 1), hash(i + 1, j, k + 1), u), l(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), u), v), w);
}
export const fbm = (x, y, z) => noise(x, y, z) * .55 + noise(x * 2.1, y * 2.1, z * 2.1) * .3 + noise(x * 4.3, y * 4.3, z * 4.3) * .15;

export const NOISE = `
  float hash3(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
  float noise3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y), f.z); }
  float fbm3(vec3 p) { return noise3(p) * .55 + noise3(p * 2.1) * .3 + noise3(p * 4.3) * .15; }`;
