// Draws one 3D scene by ray marching: index.html?scene=<name>. No libraries. Renders once, then only while dragged.
import {SCENES} from './scenes.js';
import {LIBRARY, SHADING} from './shader.js';

const canvas = document.querySelector('canvas'), name = new URLSearchParams(location.search).get('scene');
const scene = SCENES[name], MAX_TURN = .55, MAX_WIDTH = 1900;
let turn = 0, gl, uniforms, isQueued = false;

start();

function start() {
  gl = canvas.getContext('webgl2', {preserveDrawingBuffer: true, antialias: false});
  if (!scene || !gl) return fail(scene ? 'Trình duyệt này không vẽ được 3D.' : 'Không có cảnh này.');
  const program = link(`#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`, `#version 300 es\nprecision highp float;\n${LIBRARY}\nvec2 map(vec3 p){vec2 r=vec2(1e5,0);${scene.map}\nreturn r;}\n${SHADING}`);
  if (!program) return;
  gl.useProgram(program);
  uniforms = id => gl.getUniformLocation(program, id);
  addDrag();
  new ResizeObserver(() => render()).observe(canvas);
}

function render(quality = Math.min(2, devicePixelRatio * 1.5)) {
  const width = Math.round(Math.min(MAX_WIDTH, canvas.clientWidth * quality));
  if (!width) return;
  canvas.width = width; canvas.height = Math.round(width * canvas.clientHeight / canvas.clientWidth);
  gl.viewport(0, 0, canvas.width, canvas.height);
  const {target, distance, yaw, pitch, lens = 1.7} = scene.camera, angle = yaw + turn;
  const eye = [target[0] + distance * Math.sin(angle) * Math.cos(pitch), target[1] + distance * Math.sin(pitch), target[2] + distance * Math.cos(angle) * Math.cos(pitch)];
  gl.uniform2f(uniforms('uSize'), canvas.width, canvas.height);
  gl.uniform3fv(uniforms('uEye'), eye); gl.uniform3fv(uniforms('uTarget'), target);
  gl.uniform1f(uniforms('uLens'), lens * Math.min(1, canvas.clientWidth / canvas.clientHeight / 1.6));
  for (const [id, color] of Object.entries({uSkyTop: scene.skyTop, uSkyLow: scene.skyLow, uGround: scene.ground, uRoof: scene.roof || '#c96a4a', uOrb: scene.orb || '#8fe3ff', uSunColor: scene.sunColor || '#fff1d6'})) gl.uniform3fv(uniforms(id), toLinear(color));
  gl.uniform3fv(uniforms('uSun'), scene.sun || [.5, .8, .45]);
  gl.uniform4fv(uniforms('uLamp'), scene.lamp || [0, 0, 0, 0]);
  gl.uniform1f(uniforms('uFog'), scene.fog || .02);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

function addDrag() {
  let last = null;
  canvas.onpointerdown = e => { last = e.clientX; canvas.setPointerCapture(e.pointerId); };
  canvas.onpointermove = e => {
    if (last === null) return;
    turn = Math.max(-MAX_TURN, Math.min(MAX_TURN, turn - (e.clientX - last) * .004));
    last = e.clientX;
    if (isQueued) return;
    isQueued = true;
    requestAnimationFrame(() => { isQueued = false; render(.7); });
  };
  canvas.onpointerup = canvas.onpointercancel = () => { if (last === null) return; last = null; requestAnimationFrame(() => render()); };
}

function link(vertex, fragment) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source); gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { console.error(name, gl.getShaderInfoLog(shader)); return fail('Cảnh này bị lỗi khi vẽ.'); }
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return program;
}

function fail(text) { document.body.innerHTML = `<p>${text}</p>`; return null; }

function toLinear(hex) { return [1, 3, 5].map(i => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2); }
