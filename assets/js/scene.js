/* Cena do topo: carro de blocos numa estrada no deserto, com plaquinhas de nome. */
import * as THREE from '../vendor/three.module.js';

const RACE = (window.RACE = window.RACE || { started: false, scrollBoost: 0 });
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = document.getElementById('scene');
const hero = document.querySelector('.hero');
const carTag = document.getElementById('carTag');
const tagsLayer = document.getElementById('tags');
const needle = document.getElementById('needle');
const kmhEl = document.getElementById('kmh');

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) {
  hero.classList.add('no-webgl');
  throw e;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const FOG = new THREE.Color('#f2a863');
scene.fog = new THREE.Fog(FOG, 26, 92);

const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);

/* ---------- luz de fim de tarde ---------- */
scene.add(new THREE.HemisphereLight('#ffd9b0', '#7a3b2a', 1.25));
const sunLight = new THREE.DirectionalLight('#ffb27a', 2.4);
sunLight.position.set(9, 14, 8);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024);
Object.assign(sunLight.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 });
sunLight.shadow.bias = -0.0008;
scene.add(sunLight);
const rim = new THREE.DirectionalLight('#ff7a59', 1.1);
rim.position.set(-6, 5, -14);
scene.add(rim);

/* ---------- utilidades de blocos ---------- */
const matCache = new Map();
function mat(color, emissive) {
  const key = color + (emissive || '');
  if (!matCache.has(key)) {
    const m = new THREE.MeshLambertMaterial({ color });
    if (emissive) { m.emissive = new THREE.Color(emissive); m.emissiveIntensity = 1.2; }
    matCache.set(key, m);
  }
  return matCache.get(key);
}
const geoCache = new Map();
function geo(w, h, d) {
  const key = `${w}|${h}|${d}`;
  if (!geoCache.has(key)) geoCache.set(key, new THREE.BoxGeometry(w, h, d));
  return geoCache.get(key);
}
function block(parent, w, h, d, color, x, y, z, emissive) {
  const m = new THREE.Mesh(geo(w, h, d), mat(color, emissive));
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}
let seed = 7;
function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
function hash(x, z) { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); }

/* ---------- chão de blocos (período de 4 em z para rolar sem emenda) ---------- */
const X0 = -38, X1 = 38, Z0 = -88, Z1 = 16, PERIOD = 4;
const ground = new THREE.Group();
scene.add(ground);
{
  const cols = X1 - X0 + 1, rows = Z1 - Z0 + 1;
  const inst = new THREE.InstancedMesh(geo(1, 1, 1), new THREE.MeshLambertMaterial({ color: '#ffffff' }), cols * rows);
  inst.receiveShadow = true;
  const m4 = new THREE.Matrix4(), c = new THREE.Color();
  const pos = new THREE.Vector3(), quat = new THREE.Quaternion(), scl = new THREE.Vector3();
  let i = 0;
  for (let z = Z0; z <= Z1; z++) {
    const zm = ((z % PERIOD) + PERIOD) % PERIOD;
    for (let x = X0; x <= X1; x++) {
      const ax = Math.abs(x);
      const n = hash(x, zm);
      let h = 1, color;
      if (ax <= 3) { // asfalto
        color = x === 0 && zm < 2 ? '#ffd23f' : n > 0.5 ? '#34303b' : '#2d2933';
      } else if (ax === 4) { // zebra
        color = zm % 2 === 0 ? '#e5261f' : '#fff4e0';
        h = 1.16;
      } else { // areia
        const dune = ax > 9 ? hash(x, 99) : 0;
        color = n > 0.66 ? '#efb36c' : n > 0.33 ? '#e9a65b' : '#dc9a52';
        if (dune > 0.8) { color = '#d98f4a'; h = 1.5; }
      }
      pos.set(x, -0.5 + (h - 1) / 2, z);
      scl.set(1, h, 1);
      m4.compose(pos, quat, scl);
      inst.setMatrixAt(i, m4);
      inst.setColorAt(i, c.set(color));
      i++;
    }
  }
  ground.add(inst);
}

/* ---------- carro ---------- */
const car = new THREE.Group();
const body = new THREE.Group();
car.add(body);
scene.add(car);
const RED = '#e5261f', RED_D = '#a81a14', GLASS = '#1d3b52', DARK = '#1a171f';
block(body, 2.1, 0.55, 4.2, RED, 0, 0.62, 0);            // chassi
block(body, 2.14, 0.22, 4.24, RED_D, 0, 0.36, 0);        // saia
block(body, 1.9, 0.25, 1.3, RED, 0, 1.0, 1.25);          // capô
block(body, 1.7, 0.62, 1.9, RED, 0, 1.2, -0.35);         // cabine
block(body, 1.72, 0.42, 0.06, GLASS, 0, 1.22, 0.62);     // para-brisa
block(body, 1.72, 0.38, 0.06, GLASS, 0, 1.22, -1.31);    // vidro traseiro
block(body, 0.06, 0.36, 1.5, GLASS, 0.86, 1.24, -0.35);  // janelas
block(body, 0.06, 0.36, 1.5, GLASS, -0.86, 1.24, -0.35);
block(body, 2.16, 0.12, 3.0, '#ffd23f', 0, 0.62, 0.15);  // faixa amarela
block(body, 0.12, 0.42, 0.12, DARK, 0.7, 1.08, -1.95);   // aerofólio
block(body, 0.12, 0.42, 0.12, DARK, -0.7, 1.08, -1.95);
block(body, 2.3, 0.1, 0.55, RED_D, 0, 1.32, -1.95);
block(body, 0.42, 0.2, 0.06, '#fff6c2', 0.62, 0.7, 2.11, '#ffe27a');  // faróis
block(body, 0.42, 0.2, 0.06, '#fff6c2', -0.62, 0.7, 2.11, '#ffe27a');
block(body, 0.5, 0.16, 0.06, '#ff3b30', 0.6, 0.72, -2.11, '#ff2a1f'); // lanternas
block(body, 0.5, 0.16, 0.06, '#ff3b30', -0.6, 0.72, -2.11, '#ff2a1f');
block(body, 0.9, 0.12, 0.08, DARK, 0, 0.45, 2.12);       // grade

// número na porta
function numberTexture(txt) {
  const cv = document.createElement('canvas');
  cv.width = 32; cv.height = 32;
  const g = cv.getContext('2d');
  g.fillStyle = '#fff4e0'; g.fillRect(4, 4, 24, 24);
  g.fillStyle = '#141218'; g.fillRect(4, 4, 24, 2); g.fillRect(4, 26, 24, 2); g.fillRect(4, 4, 2, 24); g.fillRect(26, 4, 2, 24);
  g.font = 'bold 15px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(txt, 16, 17);
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const numTex = numberTexture('30');
[1, -1].forEach((s) => {
  const p = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshLambertMaterial({ map: numTex, transparent: true }));
  p.position.set(s * 1.085, 0.66, -0.1);
  p.rotation.y = s * Math.PI / 2;
  body.add(p);
});
// número no teto, estilo carro de corrida
const roofNum = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.05), new THREE.MeshLambertMaterial({ map: numTex, transparent: true }));
roofNum.rotation.x = -Math.PI / 2;
roofNum.position.set(0, 1.515, -0.35);
body.add(roofNum);

const wheels = [];
[[1.02, 1.35], [-1.02, 1.35], [1.02, -1.35], [-1.02, -1.35]].forEach(([x, z]) => {
  const w = new THREE.Group();
  w.position.set(x, 0.4, z);
  block(w, 0.46, 0.8, 0.8, DARK, 0, 0, 0);
  block(w, 0.5, 0.34, 0.34, '#9aa0a8', 0, 0, 0);
  block(w, 0.5, 0.1, 0.6, '#3a3640', 0, 0, 0);
  car.add(w);
  wheels.push(w);
});

/* ---------- decoração que rola ---------- */
const movers = [];
const SPAN = Z1 - Z0;
function cactus(g) {
  const h = 3 + Math.floor(rand() * 3);
  block(g, 0.8, h, 0.8, '#3f8f3a', 0, h / 2, 0);
  block(g, 0.82, 0.3, 0.82, '#5fbf4a', 0, h - 0.15, 0);
  if (rand() > 0.3) { block(g, 0.6, 0.6, 0.6, '#3f8f3a', 0.7, h * 0.45, 0); block(g, 0.6, 1.4, 0.6, '#3f8f3a', 1.0, h * 0.45 + 0.7, 0); }
  if (rand() > 0.4) { block(g, 0.6, 0.6, 0.6, '#3f8f3a', -0.7, h * 0.6, 0); block(g, 0.6, 1.1, 0.6, '#3f8f3a', -1.0, h * 0.6 + 0.55, 0); }
}
function rock(g) {
  const s = 0.6 + rand() * 0.8;
  block(g, s * 1.6, s, s * 1.2, '#8a6a55', 0, s / 2, 0);
  block(g, s, s * 0.7, s, '#a07c63', s * 0.5, s * 1.1, 0.1);
}
function mesa(g) {
  const w = 7 + rand() * 8, d = 6 + rand() * 6, h = 5 + rand() * 6;
  const cols = ['#b4502c', '#c9653a', '#9c4024', '#d07a45'];
  let y = 0, k = 0;
  const layers = 3 + Math.floor(rand() * 2);
  for (let i = 0; i < layers; i++) {
    const lh = h / layers;
    const sw = w * (1 - i * 0.09), sd = d * (1 - i * 0.09);
    block(g, sw, lh, sd, cols[(k++) % cols.length], 0, y + lh / 2, 0);
    y += lh;
  }
  block(g, w * 0.4, 1.2, d * 0.35, '#c9653a', w * 0.42, 0.6, d * 0.2);
}
function sign(g) {
  block(g, 0.25, 3.2, 0.25, '#6b4a33', 0, 1.6, 0);
  block(g, 2.6, 1.2, 0.2, '#e5261f', 0, 3.4, 0);
  block(g, 2.3, 0.9, 0.22, '#fff4e0', 0, 3.4, 0);
}

function addMover(kind, minAbsX, maxAbsX, side) {
  const g = new THREE.Group();
  ({ cactus, rock, mesa, sign })[kind](g);
  const s = side || (rand() > 0.5 ? 1 : -1);
  g.position.set(s * (minAbsX + rand() * (maxAbsX - minAbsX)), 0, Z0 + rand() * SPAN);
  g.rotation.y = kind === 'sign' ? -s * 0.35 : Math.floor(rand() * 4) * (Math.PI / 2);
  scene.add(g);
  const m = { g, kind, minAbsX, maxAbsX, fixedSide: side };
  movers.push(m);
  return m;
}
for (let i = 0; i < 9; i++) addMover('mesa', 18, 34);
for (let i = 0; i < 16; i++) addMover('cactus', 6.5, 15);
for (let i = 0; i < 14; i++) addMover('rock', 6, 22);

const SIGN_LABELS = ['UFMG · DCC', 'FutureLab', 'Vail · CO', 'Brazil → World', 'bernardozschaber.me'];
let labelIdx = 0;
const signs = [];
[1, -1].forEach((side, i) => {
  const m = addMover('sign', 5.6, 5.6, side);
  m.g.position.z = Z0 + 10 + i * SPAN / 2;
  const el = document.createElement('div');
  el.className = 'nametag nametag--sign';
  el.textContent = SIGN_LABELS[labelIdx++ % SIGN_LABELS.length];
  tagsLayer.appendChild(el);
  m.tag = el;
  m.tagW = 0;
  signs.push(m);
});

// nuvens de blocos (mais lentas)
const clouds = [];
const cloudMats = [new THREE.MeshBasicMaterial({ color: '#ffc2a8', fog: false }), new THREE.MeshBasicMaterial({ color: '#ff9f8a', fog: false })];
for (let i = 0; i < 7; i++) {
  const g = new THREE.Group();
  const n = 2 + Math.floor(rand() * 3);
  for (let j = 0; j < n; j++) {
    const m = new THREE.Mesh(geo(3 + rand() * 4, 0.8, 2 + rand() * 2), cloudMats[j % 2]);
    m.position.set(j * 2.2 - n, j % 2 ? -0.5 : 0, rand() * 1.5);
    g.add(m);
  }
  g.position.set(-55 + rand() * 110, 19 + rand() * 8, -55 - rand() * 35);
  scene.add(g);
  clouds.push(g);
}

// fumaça do escapamento
const puffs = [];
const puffMat = new THREE.MeshLambertMaterial({ color: '#d9cdc4', transparent: true, opacity: 0.8 });
for (let i = 0; i < 18; i++) {
  const p = new THREE.Mesh(geo(0.28, 0.28, 0.28), puffMat.clone());
  p.visible = false;
  scene.add(p);
  puffs.push({ p, life: 0 });
}
let puffClock = 0;

/* ---------- câmera, ponteiro e tamanho ---------- */
const cam = { yaw: 0, targetYaw: 0, mx: 0, my: 0, tx: 0, ty: 0 };
let layout = { lookX: -2.6, lookY: 0, dist: 1 };
function resize() {
  const w = hero.clientWidth, h = hero.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const wide = camera.aspect > 1.15;
  layout = wide ? { lookX: -2.8 * Math.min(1.4, camera.aspect / 1.6), lookY: 0, dist: 1 } : { lookX: 0, lookY: 0, shiftY: 0.24, dist: 1.45 };
  camera.fov = wide ? 38 : 46;
  // no celular, desloca a lente (sem mudar a perspectiva) para o carro ficar acima do texto
  if (layout.shiftY) camera.setViewOffset(w, h, 0, h * layout.shiftY, w, h);
  else camera.clearViewOffset();
  camera.updateProjectionMatrix();
  signs.forEach((s) => (s.tagW = 0));
  if (reduce) render(0);
}
window.addEventListener('resize', resize);

let dragging = false, downX = 0, downY = 0, moved = 0;
canvas.addEventListener('pointerdown', (e) => { dragging = true; downX = e.clientX; downY = e.clientY; moved = 0; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => {
  const r = canvas.getBoundingClientRect();
  cam.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
  cam.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
  if (dragging) {
    const dx = e.clientX - downX;
    moved = Math.max(moved, Math.abs(dx) + Math.abs(e.clientY - downY));
    cam.targetYaw = Math.max(-1.1, Math.min(1.1, cam.targetYaw + e.movementX * 0.006));
    if (reduce) render(0);
  } else {
    canvas.classList.toggle('is-pointer', hitCar(e));
  }
});
canvas.addEventListener('pointerup', (e) => {
  dragging = false;
  if (moved < 6 && hitCar(e)) honk();
});
canvas.addEventListener('pointerleave', () => { cam.tx = 0; cam.ty = 0; });

const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
function hitCar(e) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  return ray.intersectObject(car, true).length > 0;
}

/* ---------- buzina ---------- */
let audio = null, jumpV = 0, jumpY = 0, honkUntil = 0;
function beep(freq, t0, dur) {
  const o = audio.createOscillator(), g = audio.createGain();
  o.type = 'square'; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(0.08, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(audio.destination);
  o.start(t0); o.stop(t0 + dur + 0.02);
}
function honk() {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime;
    beep(440, t, 0.16); beep(554, t, 0.16);
    beep(440, t + 0.22, 0.22); beep(554, t + 0.22, 0.22);
  } catch (_) { /* sem áudio, tudo bem */ }
  if (jumpY <= 0.001) jumpV = 5.2;
  honkUntil = performance.now() + 900;
  carTag.textContent = 'honk honk!';
  carTagW = 0;
  if (reduce) render(0);
}
RACE.honk = honk;

/* ---------- plaquinhas: projeção 3D → tela ---------- */
const v3 = new THREE.Vector3();
let carTagW = 0;
function placeTag(el, worldPos, cachedW, opacity) {
  v3.copy(worldPos).project(camera);
  if (v3.z > 1 || v3.z < -1) { el.style.opacity = 0; return cachedW; }
  const w = hero.clientWidth, h = hero.clientHeight;
  const x = (v3.x * 0.5 + 0.5) * w, y = (-v3.y * 0.5 + 0.5) * h;
  const ew = cachedW || el.offsetWidth;
  el.style.transform = `translate(${Math.round(x - ew / 2)}px, ${Math.round(y - el.offsetHeight)}px)`;
  el.style.opacity = opacity;
  return ew;
}

/* ---------- laço principal ---------- */
let speed = 0, odo = 0, running = false, last = performance.now(), visible = true;
const tmp = new THREE.Vector3();

function render(dt) {
  const t = performance.now() / 1000;
  // velocidade
  const cruise = RACE.started && !reduce ? 13 : 0;
  RACE.scrollBoost *= Math.pow(0.35, dt);
  const target = cruise + (RACE.started && !reduce ? RACE.scrollBoost * 34 : 0);
  speed += (target - speed) * Math.min(1, dt * 1.6);
  const dz = speed * dt;
  odo += dz;

  // chão e decoração
  ground.position.z = -(odo % PERIOD);
  for (const m of movers) {
    m.g.position.z -= dz;
    if (m.g.position.z < Z0) {
      m.g.position.z += SPAN;
      const s = m.fixedSide || (rand() > 0.5 ? 1 : -1);
      m.g.position.x = s * (m.minAbsX + rand() * (m.maxAbsX - m.minAbsX));
      if (m.tag) { m.tag.textContent = SIGN_LABELS[labelIdx++ % SIGN_LABELS.length]; m.tagW = 0; }
    }
  }
  for (const c of clouds) {
    c.position.x += dt * 0.6;
    if (c.position.x > 60) c.position.x = -60;
  }

  // carro: suspensão, rodas, pulo, balanço
  const idle = speed < 0.5;
  body.position.y = Math.sin(t * (idle ? 38 : 22)) * (idle ? 0.012 : 0.022) + (RACE.started ? 0 : Math.sin(t * 9) * 0.01);
  body.rotation.z = Math.sin(t * 1.3) * 0.012;
  wheels.forEach((w) => (w.rotation.x += (speed * dt) / 0.4));
  jumpV -= 14 * dt;
  jumpY = Math.max(0, jumpY + jumpV * dt);
  if (jumpY === 0 && jumpV < 0) jumpV = 0;
  car.position.y = jumpY;
  car.position.x = Math.sin(t * 0.45) * 0.45;
  car.rotation.y = Math.cos(t * 0.45) * 0.05;

  // fumaça
  puffClock += dt;
  if (!reduce && puffClock > (speed > 1 ? 0.06 : 0.18)) {
    puffClock = 0;
    const free = puffs.find((p) => p.life <= 0);
    if (free) {
      free.life = 1;
      free.p.visible = true;
      free.p.position.set(car.position.x + 0.55 * (rand() > 0.5 ? 1 : -1), car.position.y + 0.35, -2.25);
      free.p.scale.setScalar(0.7 + rand() * 0.6);
    }
  }
  for (const p of puffs) {
    if (p.life <= 0) continue;
    p.life -= dt * 1.4;
    p.p.position.z -= dt * (2 + speed * 0.9);
    p.p.position.y += dt * 0.9;
    p.p.scale.multiplyScalar(1 + dt * 1.2);
    p.p.material.opacity = Math.max(0, p.life * 0.75);
    if (p.life <= 0) p.p.visible = false;
  }

  // câmera
  cam.mx += (cam.tx - cam.mx) * Math.min(1, dt * 3);
  cam.my += (cam.ty - cam.my) * Math.min(1, dt * 3);
  if (!dragging) cam.targetYaw *= Math.pow(0.4, dt);
  cam.yaw += (cam.targetYaw - cam.yaw) * Math.min(1, dt * 6);
  const baseAng = 0.62 + cam.yaw + cam.mx * 0.08;
  const r = 12.5 * layout.dist;
  camera.position.set(Math.sin(baseAng) * r, 2.6 + cam.my * -0.5 + (layout.dist > 1 ? 0.8 : 0), Math.cos(baseAng) * r);
  tmp.set(0, 2.05, 0);
  camera.lookAt(tmp);
  if (layout.lookX) camera.translateX(layout.lookX); // empurra o carro para a direita no desktop

  renderer.render(scene, camera);

  // plaquinhas
  if (honkUntil && performance.now() > honkUntil) { honkUntil = 0; carTag.textContent = 'Bernardo Zschaber'; carTagW = 0; }
  tmp.set(car.position.x, car.position.y + 2.35, 0);
  carTagW = placeTag(carTag, tmp, carTagW, 1);
  for (const s of signs) {
    tmp.set(s.g.position.x, 4.6, s.g.position.z);
    const d = camera.position.distanceTo(tmp);
    const op = d > 58 ? 0 : d > 44 ? (58 - d) / 14 : d < 7 ? 0 : 1;
    s.tagW = placeTag(s.tag, tmp, s.tagW, op.toFixed(2));
  }

  // velocímetro
  const mph = Math.round(speed * 4.5);
  if (kmhEl) kmhEl.textContent = String(mph);
  if (needle) needle.style.transform = `rotate(${-90 + Math.min(1, mph / 205) * 180}deg)`;
}

function loop(now) {
  if (!running) return;
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  render(dt);
  requestAnimationFrame(loop);
}
function setRunning(on) {
  if (reduce) return;
  if (on && !running) { running = true; last = performance.now(); requestAnimationFrame(loop); }
  if (!on) running = false;
}

resize();
render(0.016);
if (!reduce) {
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; setRunning(visible && !document.hidden); }, { threshold: 0.01 }).observe(hero);
  document.addEventListener('visibilitychange', () => setRunning(visible && !document.hidden));
  setRunning(true);
} else {
  // com movimento reduzido: carro parado, cena estática
  document.fonts && document.fonts.ready.then(() => { carTagW = 0; render(0); });
}
document.fonts && document.fonts.ready.then(() => { carTagW = 0; signs.forEach((s) => (s.tagW = 0)); });
