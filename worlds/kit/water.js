// The river: colour follows depth, foam gathers at banks and rocks, and the steep part turns into a waterfall.
import * as THREE from 'three';
import {clock, NOISE, smooth, random, between} from './craft.js';
import {groundY, riverX, riverWidth, waterY, fallZ} from './land.js';

// `gap` leaves a dry stretch, `still` freezes all movement, `tones` are the shallow and deep colours.
export function buildWater(rocks, {from = -56, to = 56, gap = null, still = false, tones = [[.17, .47, .42], [.012, .14, .19]], froth = 1} = {}) {
  const FALL_Z = fallZ(), across = 56, rows = [], spots = [], flow = [], info = [], index = [];
  for (let z = from; z < to;) { if (gap && z > gap[0] && z < gap[1]) { rows.push(gap[0], gap[1]); z = gap[1] + .1; continue; } rows.push(z); z += Math.abs(z - FALL_Z) < 1.2 ? .05 : .22; }
  let along = 0;
  rows.forEach((z, r) => {
    if (r) along += Math.hypot(z - rows[r - 1], waterY(z) - waterY(rows[r - 1]), riverX(z) - riverX(rows[r - 1]));
    const wide = riverWidth(z) + 1.1, fall = smooth(.15, 1.1, Math.abs(waterY(z + .1) - waterY(z - .1)) / .2), after = z > FALL_Z ? smooth(FALL_Z + 3.4, FALL_Z + .3, z) : 0;
    for (let c = 0; c <= across; c++) {
      const u = c / across * 2 - 1, x = riverX(z) + u * wide, lift = fall * .16 * (Math.sin(c * 1.13 + Math.sin(c * .7) * 2) * .5 + Math.sin(c * 2.9) * .3);
      let rock = 9;
      for (const s of rocks) rock = Math.min(rock, Math.hypot(x - s.x, (z - s.z) * (z > s.z ? .6 : 1)) - s.r);
      spots.push(x, waterY(z) + lift * .4, z + lift); flow.push(u * wide, along);
      info.push(waterY(z) - groundY(x, z), Math.max(fall, 0), rock, after);
      if (r && c && !(gap && z === gap[1])) { const a = r * (across + 1) + c; index.push(a, a - across - 1, a - 1, a - 1, a - across - 1, a - across - 2); }
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3)); geometry.setAttribute('flow', new THREE.Float32BufferAttribute(flow, 2)); geometry.setAttribute('info', new THREE.Float32BufferAttribute(info, 4));
  geometry.setIndex(index); geometry.computeVertexNormals();
  const material = new THREE.MeshStandardMaterial({transparent: true, roughness: .08, metalness: 0, depthWrite: false, envMapIntensity: 1.1});
  material.onBeforeCompile = shader => {
    shader.uniforms.time = still ? {value: 4} : clock;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\n attribute vec2 flow; attribute vec4 info; varying vec2 vFlow; varying vec4 vInfo;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vFlow = flow; vInfo = info;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\n uniform float time; varying vec2 vFlow; varying vec4 vInfo; ${NOISE}
      float wave(vec2 p) { float t = time; return noise3(vec3(p.x * 1.3, p.y * .75 - t * 1.05, t * .35)) * .6 + noise3(vec3(p.x * 3.1 + 4., p.y * 1.9 - t * 1.7, t * .6)) * .28 + noise3(vec3(p.x * 7., p.y * 4.5 - t * 2.6, t)) * .12; }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      float depth = vInfo.x, fall = smoothstep(.1, .8, vInfo.y), rock = vInfo.z, churn = vInfo.w, dist = length(vViewPosition);
      { vec2 e = vec2(.05, 0.); float h = wave(vFlow), hx = wave(vFlow + e) - h, hy = wave(vFlow + e.yx) - h;
        vec3 w = normalize(vec3(-hx * 2.6, 1., -hy * 2.6)); float calm = smoothstep(60., 8., dist);
        vec3 bent = normalize((viewMatrix * vec4(w, 0.)).xyz); normal = normalize(mix(normal, bent, .85 * calm * (1. - fall))); }
      float deep = smoothstep(.05, 1.05, depth);
      vec3 body = mix(vec3(${tones[0].map(v => v.toFixed(3)).join()}), vec3(${tones[1].map(v => v.toFixed(3)).join()}), deep);
      float lace = noise3(vec3(vFlow.x * 4.5, vFlow.y * 2.6 - time * 1.2, time * .3)) * .42 + noise3(vec3(vFlow.x * 11., vFlow.y * 7. - time * 2.4, time * .5)) * .36 + noise3(vec3(vFlow.x * 24., vFlow.y * 17. - time * 4., time)) * .22;
      float cells = 1. - abs(noise3(vec3(vFlow.x * 3. + lace * 1.4, vFlow.y * 2.2 - time * .9, time * .25)) - .5) * 4.;
      float edge = smoothstep(.16, 0., depth) , ring = smoothstep(.3, .02, rock) * smoothstep(-.3, -.1, rock);
      float foam = smoothstep(.66, .92, lace + edge * .26) * .85 * step(.001, edge) + smoothstep(.66, .9, lace + ring * .4) * .85 * step(.001, ring) + smoothstep(.62, 1.15, lace * .8 + max(cells, 0.) * .38 + churn * .3) * smoothstep(0., .35, churn);
      float streak = noise3(vec3(vFlow.x * 9., vFlow.y * 1.1 - time * 3.4, 1.)) * .6 + noise3(vec3(vFlow.x * 22., vFlow.y * 2.2 - time * 5., 5.)) * .4;
      foam += fall * (.12 + smoothstep(.36, .72, streak) * .85);
      foam += smoothstep(.86, .99, cells) * smoothstep(.45, .7, lace) * .22 * deep;
      foam = clamp(foam * ${froth.toFixed(2)}, 0., 1.);
      diffuseColor.rgb = mix(body, vec3(.86, .95, .94), foam);
      diffuseColor.a = max(mix(.3, .86, deep) * smoothstep(-.02, .06, depth), foam * smoothstep(-.03, .02, depth) * .93);
      if (fall > .5) diffuseColor.a = max(diffuseColor.a, .8 * smoothstep(-.02, .1, depth));
      roughnessFactor = mix(roughnessFactor, .75, foam);`);
  };
  const mesh = new THREE.Mesh(geometry, material); mesh.receiveShadow = true; mesh.renderOrder = 2;
  return mesh;
}

export function buildMist() {
  const FALL_Z = fallZ(), n = 90, spots = [], seeds = [];
  for (let i = 0; i < n; i++) { spots.push(riverX(FALL_Z) + between(-2, 2), .1, FALL_Z + between(.4, 1.3)); seeds.push(random(), random()); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3)); g.setAttribute('seed', new THREE.Float32BufferAttribute(seeds, 2));
  return new THREE.Points(g, new THREE.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {time: clock, ratio: {value: 1}},
    vertexShader: `uniform float time, ratio; attribute vec2 seed; varying float a; void main() { float t = fract(time * (.16 + seed.x * .12) + seed.y); vec3 p = position + vec3((seed.x - .5) * t, t * (.7 + seed.x * .9), t * .9);
      a = sin(t * 3.14) * .13; vec4 v = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = ratio * (260. + 420. * t) * (.5 + seed.x) / -v.z; }`,
    fragmentShader: `varying float a; void main() { float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(.95, .98, 1.), a * smoothstep(1., 0., d)); }`}));
}
