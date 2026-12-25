// Opens one map of one world (?world=downstream&map=brimwell), or the objects yard (?world=kit): sky, light, camera views, animation loop.
import * as THREE from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';
import {clock, SUN, sunInView, NOISE, random, between, setSurface} from './craft.js';
import {useMap, buildLand, groundY, waterY} from './land.js';
import {lamps} from './props.js';
import {buildFilm} from './film.js';

const query = new URLSearchParams(location.search), worldId = /^[a-z0-9-]+$/.test(query.get('world')) ? query.get('world') : 'downstream', embedded = query.has('embed');
const YARD = {title: 'Kho đồ vật', maps: [{id: 'objects', name: 'Kho đồ vật', labelVi: 'Dùng chung cho mọi thế giới', storyVi: 'Từng món đặt riêng. Bấm tên để bay tới món đó.'}]};
const world = worldId === 'kit' ? YARD : await fetch(`/worlds/${worldId}/world.json`).then(r => r.json());
const place = world.maps.find(m => m.id === query.get('map')) || world.maps[0], id = place.id;
const map = (await import(worldId === 'kit' ? './objects.js' : `/worlds/${worldId}/maps/${id}.js`)).default;
useMap(map); labels();

const renderer = new THREE.WebGLRenderer({canvas: document.querySelector('canvas'), antialias: true, powerPreference: 'high-performance'});
renderer.shadowMap.enabled = true; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = map.exposure ?? 1.02;
if (map.surface) setSurface(map.surface);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 1, .1, 260), controls = new OrbitControls(camera, renderer.domElement);
Object.assign(controls, {enableDamping: true, dampingFactor: .07, minDistance: 2, maxDistance: 30, maxPolarAngle: 1.8, zoomSpeed: .7});
let flight = null, pictureSaved = false;

await new Promise(r => setTimeout(r, 30));
build();
// A map with `film` gets the realistic look; the others are drawn directly.
const film = map.film ? buildFilm(renderer, scene, camera, map.film) : null;
resize(); addEventListener('resize', resize);
show(Object.keys(map.views)[0], true);
controls.addEventListener('start', () => { flight = null; });
document.body.classList.add('ready');
const start = performance.now();
renderer.setAnimationLoop(now => {
  clock.value = (now - start) / 1000;
  if (flight) fly(now);
  map.tick?.(clock.value);
  controls.update();
  const {x, z} = camera.position; camera.position.y = Math.max(camera.position.y, Math.max(groundY(x, z), map.dry?.(x, z) ? -99 : waterY(z)) + .35);
  camera.updateMatrixWorld();
  sunInView.value.copy(SUN).transformDirection(camera.matrixWorldInverse);
  if (film) film.render(); else renderer.render(scene, camera);
  if (!pictureSaved) savePicture();
});
window.world = {renderer, show, camera, controls, views: Object.keys(map.views)};

function build() {
  SUN.set(...map.sun.at).normalize();
  scene.add(buildSky());
  const bake = new THREE.Scene(); bake.add(buildSky()); scene.environment = new THREE.PMREMGenerator(renderer).fromScene(bake, .02, .1, 400).texture; scene.environmentIntensity = map.ambient ?? .62;
  scene.fog = new THREE.Fog(...map.fog);
  const sun = new THREE.DirectionalLight(map.sun.color, map.sun.power); sun.position.copy(SUN).multiplyScalar(45); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -.0004; sun.shadow.normalBias = .035; sun.shadow.radius = 2.2;
  Object.assign(sun.shadow.camera, {left: -25, right: 25, top: 23, bottom: -23, near: 5, far: 95}); scene.add(sun, new THREE.HemisphereLight(...(map.fill ?? [0xbfd8ee, 0x6d7a3a, .55])));
  const parts = map.build([]); scene.add(...parts, buildLand(), buildDust());
  for (const at of lamps) { const glow = new THREE.PointLight(0xffa040, 2.4, 4.5, 2); glow.position.copy(at); scene.add(glow); }
  renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
}

function buildSky() {
  const {low, high, cloud = [1.08, 1.02, .93], glow = [1, .72, .38], stars = 0, cover = 1, lost = 0} = map.sky, v3 = v => new THREE.Vector3(...v);
  return new THREE.Mesh(new THREE.SphereGeometry(200, 40, 24), new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, fog: false, uniforms: {sun: {value: SUN}, time: clock, low: {value: v3(low)}, high: {value: v3(high)}, cloud: {value: v3(cloud)}, glow: {value: v3(glow)}, stars: {value: stars}, cover: {value: cover}, lost: {value: lost}}, vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 sun, low, high, cloud, glow; uniform float time, stars, cover, lost; ${NOISE} void main() { vec3 v = normalize(d); float h = max(v.y, 0.); vec3 c = mix(low, high, pow(h, .55)); float s = max(dot(v, sun), 0.);
      c += glow * (pow(s, 6.) * .28 + pow(s, 220.) * 3.); vec2 p = v.xz / (v.y + .22) * 1.6 + time * .006; float n = fbm3(vec3(p, 1.)) + .35 * (fbm3(vec3(p * 3., 4.)) - .5); float k = smoothstep(.5, .74, n) * smoothstep(.02, .22, v.y); c = mix(c, mix(low * 1.05, cloud, smoothstep(.5, .85, n) * .6 + s * .4), k * .85 * cover);
      c += stars * smoothstep(.985, 1., hash3(floor(v * 160.))) * smoothstep(.1, .4, v.y);
      if (lost > 0.) { float e = acos(clamp(s, 0., 1.)); c *= 1. - .985 * smoothstep(.0545, .052, e); c += glow * lost * (exp(-abs(e - .055) * 420.) * 5. + exp(-max(e - .055, 0.) * 16.) * .35 * step(.052, e)); }
      if (v.y < 0.) c = mix(c, low * .45, smoothstep(0., -.2, v.y)); gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));
}

function buildDust() {
  const {color = [1, .94, .7], count = 170, strength = 1} = map.dust ?? {}, spots = [], seeds = []; for (let i = 0; i < count; i++) { spots.push(between(-15, 15), between(.8, 6), between(-13, 13)); seeds.push(random()); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3)); g.setAttribute('seed', new THREE.Float32BufferAttribute(seeds, 1));
  return new THREE.Points(g, new THREE.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {time: clock, color: {value: new THREE.Vector3(...color)}, strength: {value: strength}}, vertexShader: 'uniform float time; attribute float seed; varying float a; void main() { vec3 p = position + vec3(sin(time * .3 + seed * 40.), sin(time * .5 + seed * 90.) * .4, cos(time * .25 + seed * 60.)); a = .35 + .3 * sin(time + seed * 99.); vec4 v = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = (22. + seed * 26.) / -v.z; }', fragmentShader: 'uniform vec3 color; uniform float strength; varying float a; void main() { gl_FragColor = vec4(color, a * strength * smoothstep(.5, .1, length(gl_PointCoord - .5))); }'}));
}

// The library shows this picture on the map's card. It is taken in the same frame as the drawing, before the canvas is cleared.
function savePicture() {
  pictureSaved = true;
  if (camera.aspect < 1.2) return;
  const small = document.createElement('canvas'), from = renderer.domElement, wide = Math.min(from.width, from.height * 1.6); small.width = 960; small.height = 600;
  small.getContext('2d').drawImage(from, (from.width - wide) / 2, (from.height - wide / 1.6) / 2, wide, wide / 1.6, 0, 0, 960, 600);
  fetch(`/api/worlds/${worldId}/pictures`, {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({map: id, image: small.toDataURL('image/jpeg', .82)})}).catch(error => console.warn('Picture not saved', error));
}

// Full screen: the button and the Esc key both lead back to the same place in the app.
function addExit() {
  const exit = document.createElement('a'); exit.className = 'exit'; exit.href = worldId === 'kit' ? '/#/objects' : `/#/world/${worldId}/${id}`; exit.innerHTML = 'Thoát <kbd>Esc</kbd>';
  document.body.append(exit); addEventListener('keydown', event => { if (event.key === 'Escape') exit.click(); });
}

function labels() {
  if (!embedded) addExit();
  document.title = `${place.name}, ${world.title}`;
  document.querySelector('h1').textContent = place.name; document.querySelector('.chapter').textContent = place.labelVi; document.querySelector('.story').textContent = place.storyVi;
  document.querySelector('.views').append(...Object.keys(map.views).map(name => { const b = document.createElement('button'); b.textContent = name; b.onclick = () => show(name); return b; }));
  if (embedded || world.maps.length < 2) { const nav = document.querySelector('.maps'); nav.remove(); if (embedded) { const a = document.createElement('a'); a.className = 'wide'; a.target = '_top'; a.href = `?world=${worldId}&map=${id}`; a.textContent = 'Mở toàn màn hình'; document.querySelector('header').append(a); } return; }
  document.querySelector('.maps').append(...world.maps.map(({id: key, name}, i) => { const a = document.createElement('a'); a.href = `?world=${worldId}&map=${key}`; a.innerHTML = `<b>${i + 1}</b> ${name}`; if (key === id) a.setAttribute('aria-current', 'page'); return a; }));
  const nav = document.querySelector('.maps'), here = nav.querySelector('[aria-current]'); nav.scrollLeft = here.offsetLeft - nav.clientWidth / 2 + here.offsetWidth / 2;
}

function show(name, now = false) {
  const [from, to] = map.views[name].map(v => new THREE.Vector3(...v)), first = name === Object.keys(map.views)[0];
  if (camera.aspect < 1) from.sub(to).multiplyScalar(first ? 1.35 : 1.25).add(to);
  for (const b of document.querySelectorAll('.views button')) b.setAttribute('aria-pressed', b.textContent === name);
  if (now || matchMedia('(prefers-reduced-motion: reduce)').matches) { flight = null; camera.position.copy(from); controls.target.copy(to); } else flight = {at: performance.now(), a: camera.position.clone(), b: from, c: controls.target.clone(), d: to};
}

function fly(now) { const t = Math.min(1, (now - flight.at) / 1500), e = t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2; camera.position.lerpVectors(flight.a, flight.b, e); controls.target.lerpVectors(flight.c, flight.d, e); if (t === 1) flight = null; }

function resize() { const ratio = Math.min(devicePixelRatio, 1.5); renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 1 ? 50 : 38; if (camera.aspect > 1.2) camera.setViewOffset(innerWidth, innerHeight, -innerWidth * .07, 0, innerWidth, innerHeight); else camera.clearViewOffset(); camera.updateProjectionMatrix(); film?.resize(); }
