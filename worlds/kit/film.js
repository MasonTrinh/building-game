// The realistic look: mist that thickens near the ground, fire glow inside the mist, contact shadows, bloom, film grain.
import * as THREE from 'three';
import {clock, SUN, NOISE} from './craft.js';

const MAX_FIRES = 8, STEPS = 9;

// mist: {color, thick, height, base, drift}; grade: {tint, contrast, bloom, exposure, grain}
export function buildFilm(renderer, scene, camera, {mist, grade = {}}) {
  const target = (w, h, extra = {}) => new THREE.WebGLRenderTarget(w, h, {type: THREE.HalfFloatType, depthBuffer: false, ...extra});
  const main = target(4, 4, {depthBuffer: true, samples: 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType)}), fog = target(4, 4), blur = [target(4, 4), target(4, 4), target(4, 4), target(4, 4)];
  const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sheet = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), stage = new THREE.Scene(); sheet.frustumCulled = false; stage.add(sheet);
  const fires = []; scene.traverse(o => { if (o.isPointLight && fires.length < MAX_FIRES) fires.push(o); });
  const shared = {depth: {value: main.depthTexture}, unproject: {value: new THREE.Matrix4()}, eye: {value: new THREE.Vector3()}, time: clock, pixel: {value: new THREE.Vector2()}};
  const spots = Array.from({length: MAX_FIRES}, () => new THREE.Vector3()), glows = Array.from({length: MAX_FIRES}, () => new THREE.Vector3());
  const pass = (uniforms, body) => new THREE.ShaderMaterial({depthTest: false, depthWrite: false, toneMapped: false, uniforms, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `varying vec2 u; ${body}`});
  const WHERE = 'uniform sampler2D depth; uniform mat4 unproject; uniform vec3 eye; uniform float time; uniform vec2 pixel; vec3 where(vec2 q, out float far) { far = texture2D(depth, q).x; vec4 p = unproject * vec4(vec3(q, far) * 2. - 1., 1.); return p.xyz / p.w; } float dots(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }';

  const fogPass = pass({...shared, spots: {value: spots}, glows: {value: glows}, sun: {value: SUN}, color: {value: new THREE.Color(mist.color)}, shape: {value: new THREE.Vector4(mist.thick, mist.height ?? 2.5, mist.base ?? 0, mist.drift ?? .3)}}, `${WHERE} ${NOISE}
    uniform vec3 spots[${MAX_FIRES}], glows[${MAX_FIRES}], sun, color; uniform vec4 shape;
    float thick(vec3 p) { float n = noise3(p * vec3(.16, .34, .16) + vec3(time * shape.w * .16, 0., time * shape.w * .07)) * .65 + noise3(p * vec3(.45, .8, .45) + vec3(0., time * .05, 9.)) * .35; return shape.x * exp(-max(p.y - shape.z, 0.) / shape.y) * (.25 + 1.9 * smoothstep(.28, .78, n)) + shape.x * .1; }
    void main() { float far; vec3 to = where(u, far) - eye; float l = min(length(to), 110.); vec3 d = normalize(to); float reach = min(l, 42.), stepSize = reach / ${STEPS}.;
      float jitter = dots(gl_FragCoord.xy), sum = 0.; for (int i = 0; i < ${STEPS}; i++) sum += thick(eye + d * (float(i) + jitter) * stepSize) * stepSize;
      if (l > 42.) { vec3 p = eye + d * 55.; sum += (shape.x * exp(-max(p.y - shape.z, 0.) / shape.y) + shape.x * .1) * (l - 42.) * .8; }
      float clear = exp(-sum), toward = pow(max(dot(d, sun), 0.), 5.); vec3 light = color * (1. + toward * 1.6) * (1. - clear);
      for (int i = 0; i < ${MAX_FIRES}; i++) { vec3 q = eye - spots[i]; float b = dot(d, q), s = inversesqrt(max(dot(q, q) - b * b, .012)); light += glows[i] * s * (atan((l + b) * s) - atan(b * s)); }
      gl_FragColor = vec4(light, clear); }`);
  const blurPass = pass({image: {value: null}, along: {value: new THREE.Vector2()}, keep: {value: 0}}, `uniform sampler2D image; uniform vec2 along; uniform float keep;
    void main() { vec3 c = vec3(0.); float w = 0.; for (int i = -6; i <= 6; i++) { float k = exp(-float(i * i) / 14.); vec3 s = min(texture2D(image, u + along * float(i)).rgb, 12.); c += max(s - keep, 0.) * k; w += k; } gl_FragColor = vec4(c / w, 1.); }`);
  const lastPass = pass({...shared, image: {value: main.texture}, fog: {value: fog.texture}, near: {value: blur[1].texture}, wide: {value: blur[3].texture}, tint: {value: new THREE.Vector3(...(grade.tint ?? [1, 1, 1]))}, look: {value: new THREE.Vector4(grade.contrast ?? .3, grade.bloom ?? .5, grade.exposure ?? 1, grade.grain ?? .035)}}, `${WHERE}
    uniform sampler2D image, fog, near, wide; uniform vec3 tint; uniform vec4 look;
    vec3 film(vec3 x) { return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
    void main() { float far, f; vec3 p = where(u, far), c = texture2D(image, u).rgb;
      if (far < 1.) { vec3 n = normalize(cross(dFdx(p), dFdy(p))); float dist = length(p - eye), shade = 0., turn = dots(gl_FragCoord.xy) * 6.283, size = clamp(.55 / dist, .004, .09);
        for (int i = 0; i < 9; i++) { float a = turn + float(i) * 2.4, r = size * sqrt((float(i) + .6) / 9.); vec3 v = where(u + vec2(cos(a) * pixel.y / pixel.x, sin(a)) * r, f) - p; float m = length(v); shade += max(dot(v / (m + .001), n) - .12, 0.) * smoothstep(1.1, .15, m); }
        c *= 1. - min(shade / 9. * 2.1, .78); }
      vec4 haze = texture2D(fog, u) * .4 + (texture2D(fog, u + vec2(1.5, .5) / pixel * 2.) + texture2D(fog, u + vec2(-1.5, -.5) / pixel * 2.) + texture2D(fog, u + vec2(.5, -1.5) / pixel * 2.) + texture2D(fog, u + vec2(-.5, 1.5) / pixel * 2.)) * .15;
      c = c * haze.a + haze.rgb; c += (texture2D(near, u).rgb * .6 + texture2D(wide, u).rgb) * look.y;
      vec2 q = u - .5; c *= 1. - dot(q, q) * 1.1; c = film(c * look.z * tint); float grey = dot(c, vec3(.3, .59, .11));
      c = mix(vec3(grey), c, .7 + .22 * smoothstep(.0, .25, grey)); c = mix(c * 12.92, 1.055 * pow(max(c, .0031308), vec3(.41667)) - .055, step(.0031308, c)); c = mix(c, c * c * (3. - 2. * c), look.x);
      c += (dots(gl_FragCoord.xy + fract(time * 7.) * 91.) - .5) * look.w; gl_FragColor = vec4(c, 1.); }`);

  const run = (material, to) => { sheet.material = material; renderer.setRenderTarget(to); renderer.render(stage, flat); };
  const smear = (from, to, x, y, keep) => { blurPass.uniforms.image.value = from.texture; blurPass.uniforms.along.value.set(x / to.width, y / to.height); blurPass.uniforms.keep.value = keep; run(blurPass, to); };
  return {
    resize() { const {x: w, y: h} = renderer.getDrawingBufferSize(shared.pixel.value); main.setSize(w, h); fog.setSize(w >> 1, h >> 1); blur.forEach((b, i) => b.setSize(w >> (i < 2 ? 2 : 4), h >> (i < 2 ? 2 : 4))); },
    render() {
      shared.unproject.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse); shared.eye.value.setFromMatrixPosition(camera.matrixWorld);
      fires.forEach((f, i) => { f.getWorldPosition(spots[i]); glows[i].set(f.color.r, f.color.g, f.color.b).multiplyScalar(f.intensity * .00055 * (mist.fire ?? 1)); });
      renderer.setRenderTarget(main); renderer.render(scene, camera);
      run(fogPass, fog); smear(main, blur[0], 1, 0, .75); smear(blur[0], blur[1], 0, 1, 0); smear(blur[1], blur[2], 1, 0, 0); smear(blur[2], blur[3], 0, 1, 0); run(lastPass, null);
    }
  };
}
