// Layered cliffs, rock pillars, floating stones, glass, and water that has stopped moving.
import * as THREE from 'three';
import {clock, NOISE, noise, fbm, random, between, smooth, stone, SOLID, Kit} from './craft.js';
import {groundY} from './land.js';

export const RUST = [0xb56a40, 0xc48a58, 0x9d5939, 0xcf9f70, 0xab6845];

// A wall of layered rock along `line` (points [x, z]); `out` points away from the rock. Top row reaches back under the grass.
export function cliff(line, out, {height, top, colors = RUST, back = 1.5, rough = 1}) {
  const spots = [], paint = [], index = [], rows = Math.round(height * 5), n = line.length, tone = new THREE.Color();
  line.forEach(([x, z], i) => {
    const [ox, oz] = out(x, z, i), y0 = top(x, z);
    for (let r = 0; r <= rows + 1; r++) {
      const y = r < 2 ? y0 + .02 - r * .04 : y0 - (r - 1) / rows * height, push = r === 0 ? -back : layer(y, i * .16) * rough;
      spots.push(x + ox * push, y, z + oz * push); band(tone, y, i * .16, colors); paint.push(tone.r, tone.g, tone.b);
      if (i < n - 1 && r <= rows) { const a = i * (rows + 2) + r, b = a + rows + 2; index.push(a, b, a + 1, a + 1, b, b + 1); }
    }
  });
  const g = finish(spots, paint, index), mid = Math.floor(n / 2) * (rows + 2) + Math.floor(rows / 2), [ox, oz] = out(...line[Math.floor(n / 2)], Math.floor(n / 2)), nr = g.attributes.normal;
  let dot = 0; for (let k = -20; k < 20; k++) dot += nr.getX(mid + k) * ox + nr.getZ(mid + k) * oz;
  if (dot < 0) { g.index.array.reverse(); g.computeVertexNormals(); }
  return g;
}

export function pillar(radius, height, colors = RUST) {
  const line = Array.from({length: 41}, (_, i) => { const a = -i / 40 * 6.2832, r = radius * (.8 + noise(Math.cos(a) * 1.4 + 7, height, Math.sin(a) * 1.4) * .45); return [Math.cos(a) * r, Math.sin(a) * r]; });
  return cliff(line, (x, z) => { const l = Math.hypot(x, z); return [x / l, z / l]; }, {height, top: () => 0, colors, back: radius * .98, rough: .7});
}

function layer(y, s) {
  const b = y * 1.15 + noise(s * .5, 3, 0) * 1.3, k = Math.floor(b), at = q => noise(q * 3.7, s * 1.1, 2) * 1.1 + noise(q * 9.1, s * 3, 5) * .35;
  return at(k) + (at(k + 1) - at(k)) * smooth(.82, 1, b - k) + (fbm(s * 5, y * 1.5, 1) - .5) * .5 - .5;
}
function band(tone, y, s, colors) { const b = y * 1.15 + noise(s * .5, 3, 0) * 1.3 + noise(s * 2, y * 3, 8) * .3, k = Math.abs(Math.floor(b)) % colors.length; tone.set(colors[k]).multiplyScalar(.82 + noise(b * 5, s, 3) * .3); }
function finish(spots, paint, index) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(paint, 3)); g.setIndex(index); g.computeVertexNormals(); return g; }

// Stones without weight: each one bobs slowly on its own.
export function floatingStones(list, color, moss) {
  const shapes = Array.from({length: 6}, () => new Kit().at(0, 0, 0).add(stone(4, 12, .12), color, {size: [1, .8, .9], moss, grain: [1.6, 1.6, 1.6], vary: .1}).geometry()), group = new THREE.Group(), all = [];
  shapes.forEach((shape, k) => { const own = list.filter((_, i) => i % 6 === k); if (!own.length) return; const mesh = new THREE.InstancedMesh(shape, SOLID(), own.length); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; group.add(mesh); own.forEach((s, i) => all.push({mesh, i, s, turn: random() * 6, seed: random() * 6})); });
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const tick = t => { for (const {mesh, i, s: [x, y, z, r], turn, seed} of all) { m.compose(new THREE.Vector3(x, y + Math.sin(t * .5 + seed) * .09, z), q.setFromEuler(e.set(Math.sin(t * .23 + seed) * .06, turn + t * .02, Math.cos(t * .19 + seed) * .06)), new THREE.Vector3(r, r, r)); mesh.setMatrixAt(i, m); mesh.instanceMatrix.needsUpdate = true; } };
  tick(0);
  return {group, tick};
}

export function glassMaterial(color, opacity = .2, extra = {}) {
  const m = new THREE.MeshStandardMaterial({color, transparent: true, roughness: .07, envMapIntensity: 1.9, depthWrite: false, ...extra});
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
    float rim = pow(1. - abs(dot(normal, normalize(vViewPosition))), 2.2); diffuseColor.a = mix(${opacity.toFixed(2)}, .92, rim); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.95, 1., 1.), rim * .55);`); };
  m.customProgramCacheKey = () => 'glass' + opacity;
  return m;
}
export function glassCopies(geometry, matrices, material) { const mesh = new THREE.InstancedMesh(geometry, material, matrices.length); matrices.forEach((m, i) => mesh.setMatrixAt(i, m)); mesh.renderOrder = 3; return mesh; }
export const dropMatrix = (x, y, z, r, tall = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(r, r * tall, r));

// A sheet of water standing in the air. spot(u, v) gives the position, u and v from 0 to 1, v = 0 at the top.
export function standingWater(spot, {across = 90, down = 40, tones = [[.3, .66, .66], [.02, .2, .27]], clear = .5, streaks = 1, move = false} = {}) {
  const p = [], flow = [], idx = [];
  for (let r = 0; r <= down; r++) for (let c = 0; c <= across; c++) { const v = spot(c / across, r / down); p.push(...v); flow.push(c / across, r / down); if (r && c) { const a = r * (across + 1) + c; idx.push(a, a - across - 1, a - 1, a - 1, a - across - 1, a - across - 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('flow', new THREE.Float32BufferAttribute(flow, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({transparent: true, side: THREE.DoubleSide, roughness: .1, depthWrite: false, envMapIntensity: 1.2}), glsl = v => v.map(n => n.toFixed(3)).join();
  m.onBeforeCompile = s => { s.uniforms.time = move ? clock : {value: 3}; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n attribute vec2 flow; varying vec2 vF; varying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vF = flow; vP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n uniform float time; varying vec2 vF; varying vec3 vP; ${NOISE}`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      float side = vP.x * 1. + vP.z * .3, a = noise3(vec3(side * 7., vP.y * .5 - time * .1, 1.)), b = noise3(vec3(side * 19., vP.y * 1.1, 4.)), light = abs(noise3(vec3(vP.xy * 1.6, time * .25)) - .5) + abs(noise3(vec3(vP.xy * 2.9 + 5., time * .3)) - .5);
      vec3 body = mix(vec3(${glsl(tones[0])}), vec3(${glsl(tones[1])}), smoothstep(0., 1., vF.y));
      float white = smoothstep(.55, .78, a * .6 + b * .4) * ${streaks.toFixed(2)};
      body += vec3(.25, .4, .36) * pow(1. - min(light, 1.), 7.) * ${(1.4 - streaks).toFixed(2)};
      float lip = smoothstep(.035, 0., vF.y); diffuseColor.rgb = mix(body, vec3(.88, .97, .97), clamp(white * .8 + lip * .7, 0., 1.));
      normal = normalize(normal + (viewMatrix * vec4(a - .5, b - .5, 0., 0.)).xyz * .5);
      diffuseColor.a = clamp(${clear.toFixed(2)} + white * .4 + lip * .3, 0., .95) * smoothstep(0., .03, vF.x) * smoothstep(1., .97, vF.x);`); };
  m.customProgramCacheKey = () => ['standing', clear, streaks, glsl(tones[0]), glsl(tones[1])].join();
  const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 2; mesh.receiveShadow = true;
  return mesh;
}

// Slow fog lying low: soft sheets that drift.
export function lowFog(color, y, {count = 9, reach = 16, size = 15, strength = .3} = {}) {
  const group = new THREE.Group(), g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  for (let i = 0; i < count; i++) { const m = new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: {time: clock, seed: {value: i * 7.3}, color: {value: new THREE.Color(color)}, strength: {value: strength}}, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec2 u; uniform float time, seed, strength; uniform vec3 color; ${NOISE} void main() { float d = smoothstep(.5, .1, length(u - .5)), n = fbm3(vec3(u * 4. + seed + time * .03, time * .05)); gl_FragColor = vec4(color, d * smoothstep(.3, .75, n) * strength);\n #include <colorspace_fragment>\n }`}); const mesh = new THREE.Mesh(g, m); mesh.position.set(between(-reach, reach) * .8, y + i * .045, between(-reach, reach) * .8); mesh.scale.set(size, 1, size); mesh.renderOrder = 4; group.add(mesh); }
  return group;
}
