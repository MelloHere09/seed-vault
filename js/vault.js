// The seed vault: an Arctic night under the aurora, a concrete entrance in the mountain, a golden-angle tunnel
// and a hall of seed boxes. Everything is built from code; there are no models or textures to download.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// ---------- layout ----------
const TOWER = { w: 4.2, h: 11 };          // the entrance tower's front face
const DOOR = { w: 2.4, h: 3.2 };
const PORTAL_DEPTH = 20;                  // the concrete wedge, z 0 → -20
const TUNNEL = { r: 2.6, y: 1.7, z0: -PORTAL_DEPTH, z1: -64 };
const HALL = { x: 13.5, h: 8.5, z0: -64, z1: -104 };
const PLINTH_Z = -99.5;
const PLAQUE = { w: 1.6, h: 2.0 };
export const YOUTUBE = { url: 'https://www.youtube.com/@gauravhere01', name: 'Gaurav Here !', subs: '131K' };
const CASE = { w: 2.2, h: 1.5, d: 1.2, y: 1.55, gap: 2.7 };
export const CASE_COUNT = 4;
const caseX = i => (i - (CASE_COUNT - 1) / 2) * CASE.gap;
const CASE_FRONT = PLINTH_Z + CASE.d / 2;
const GOLDEN = Math.PI * (3 - Math.sqrt(5)); // 137.508°, the golden angle

// One camera stop per page section, in page order: [position, look-at target].
const caseStop = i => [[caseX(i), 2.0, CASE_FRONT + 3.2], [caseX(i), 1.5, PLINTH_Z]];
const STOPS = [
  [[13, 2.4, 31], [-7.5, 6.4, -2]],          // entrance: the vault from the snowfield
  [[1.6, 2.3, 21], [-2.9, 5.2, 0]],          // the rule: at the door, on the bridge
  [[0, 1.7, -23], [0, 1.9, -62]],            // method: inside, at the mouth of the tunnel
  [[0, 1.45, -46], [0, 2.4, -84]],           // the tunnel: golden-angle lights
  caseStop(0), caseStop(1), caseStop(2), caseStop(3),
  [[0.4, 4.4, -95.5], [-2.3, 4.6, -104]],    // about: face to face with the Silver Play Button
  [[-2.6, 2.7, PLINTH_Z + 19.5], [-6, 2.0, PLINTH_Z]], // contact: every case, right of the text: every case at once
];
export const STOP_COUNT = STOPS.length;
export const FIRST_CASE_STOP = 4;

// ---------- small helpers ----------
const clamp01 = v => Math.min(1, Math.max(0, v));
const smooth = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const PLAQUE_VERT = /* glsl */`
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const PLAQUE_FRAG = /* glsl */`
uniform sampler2D uMap;
uniform float uTime, uHover;
varying vec2 vUv;
void main() {
  vec3 c = texture2D(uMap, vUv).rgb;
  float silver = smoothstep(0.3, 0.6, dot(c, vec3(0.333)));
  // a bright band sweeps diagonally across the silver every 14 seconds
  float band = vUv.x + vUv.y * 0.6 - (mod(uTime * 0.18, 2.6) - 0.5);
  float sheen = exp(-band * band * 70.0);
  vec3 col = c * (0.5 + 0.12 * uHover) + silver * sheen * vec3(0.75, 0.8, 0.9) * (0.7 + 0.5 * uHover);
  gl_FragColor = vec4(col, 1.0);
}`;

// The plaque, painted on a canvas: black shadow-box frame, brushed silver plate,
// a raised play button, and the engraved channel name.
function plaqueTexture() {
  const W = 640, H = 800;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  g.fillStyle = '#0b0c0f'; g.fillRect(0, 0, W, H);
  const m = 44;
  const plate = g.createLinearGradient(m, m, W - m, H - m);
  plate.addColorStop(0, '#eef1f4'); plate.addColorStop(0.35, '#b3b9c0');
  plate.addColorStop(0.6, '#e4e8ec'); plate.addColorStop(1, '#9aa1a9');
  g.fillStyle = plate; g.fillRect(m, m, W - 2 * m, H - 2 * m);
  const r = rng(77); // brushed metal: faint horizontal strokes
  for (let y = m; y < H - m; y += 2) {
    g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '60,66,74'},${(0.03 + r() * 0.06).toFixed(3)})`;
    g.fillRect(m, y, W - 2 * m, 1);
  }
  g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 2; g.strokeRect(m + 1, m + 1, W - 2 * m - 2, H - 2 * m - 2);
  // the raised button
  const bw = 340, bh = 238, bx = (W - bw) / 2, by = 196, br = 64;
  const rounded = (x, y, w, h, rad) => { g.beginPath(); g.roundRect(x, y, w, h, rad); };
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 26; g.shadowOffsetY = 12;
  const btn = g.createLinearGradient(0, by, 0, by + bh);
  btn.addColorStop(0, '#fbfcfd'); btn.addColorStop(0.5, '#cdd2d8'); btn.addColorStop(1, '#a9afb6');
  g.fillStyle = btn; rounded(bx, by, bw, bh, br); g.fill();
  g.restore();
  g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 3; rounded(bx + 2, by + 2, bw - 4, bh - 4, br - 2); g.stroke();
  // the play triangle, recessed
  const cx = W / 2 + 8, cy = by + bh / 2;
  const tri = g.createLinearGradient(cx - 50, cy - 70, cx + 60, cy + 70);
  tri.addColorStop(0, '#7f868e'); tri.addColorStop(1, '#c3c8ce');
  g.fillStyle = tri;
  g.beginPath(); g.moveTo(cx - 46, cy - 68); g.lineTo(cx - 46, cy + 68); g.lineTo(cx + 74, cy); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(40,44,50,0.5)'; g.lineWidth = 2; g.stroke();
  // engraved text: dark letters with a light edge under them
  const engrave = (text, y, size, weight, spacing) => {
    g.font = `${weight} ${size}px "Helvetica Neue", Arial, sans-serif`;
    g.letterSpacing = spacing;
    g.textAlign = 'center';
    g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillText(text, W / 2, y + 1.5);
    g.fillStyle = '#30353b'; g.fillText(text, W / 2, y);
  };
  engrave('PRESENTED TO', 560, 17, 500, '6px');
  engrave('GAURAV HERE !', 612, 40, 700, '3px');
  engrave('FOR PASSING 100,000 SUBSCRIBERS', 664, 16, 500, '3px');
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function hash2(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, oct = 5) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < oct; i++) { s += a * vnoise(x * f, y * f); f *= 2.03; a *= 0.5; } return s; }

function terrainHeight(x, z) {
  const ax = Math.abs(x);
  // the mountainside rises right behind the door, with higher ridges further back
  const rise = smooth(2, -40, z);
  let h = rise * (14 + fbm(x * 0.02 + 3, z * 0.02) * 22);
  h += smooth(-40, -200, z) * fbm(x * 0.01 + 9, z * 0.01) * 70;
  // a drift banked against the right-hand wall
  h += smooth(2.3, 9, x) * (1 - smooth(-4, 16, z)) * 3.6 * (1 - 0.5 * smooth(9, 30, x));
  // the snowfield: gentle drifts
  h += (fbm(x * 0.045, z * 0.045, 4) - 0.45) * 3.2;
  // the approach to the bridge is flat
  const road = (1 - smooth(4, 11, ax)) * smooth(-1, 3, z) * (1 - smooth(60, 90, z));
  return h * (1 - road) + road * -0.05;
}

// ---------- shaders ----------
const SKY_VERT = /* glsl */`
varying vec3 vDir;
void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const SKY_FRAG = /* glsl */`
uniform float uTime;
varying vec3 vDir;
float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n2(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  float a = h3(vec3(i, 0.0)), b = h3(vec3(i + vec2(1, 0), 0.0)), c = h3(vec3(i + vec2(0, 1), 0.0)), d = h3(vec3(i + vec2(1, 1), 0.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  // polar night: deep blue at the horizon, near black overhead
  vec3 horizon = vec3(0.040, 0.060, 0.190);
  vec3 mid = vec3(0.016, 0.024, 0.085);
  vec3 zenith = vec3(0.004, 0.005, 0.016);
  vec3 col = mix(horizon, mid, smoothstep(0.0, 0.18, h));
  col = mix(col, zenith, smoothstep(0.18, 0.7, h));
  float az = atan(d.x, -d.z);
  // thin drifting cloud
  vec2 cp = vec2(az * 3.0 + uTime * 0.004, h * 9.0);
  float cloud = n2(cp) * 0.6 + n2(cp * 2.3 + 4.0) * 0.4;
  cloud = smoothstep(0.55, 0.85, cloud) * smoothstep(0.05, 0.2, h) * (1.0 - smoothstep(0.35, 0.6, h));
  col = mix(col, vec3(0.10, 0.11, 0.20), cloud * 0.55);
  // aurora: green curtains with pink upper fringes, folding and drifting so the pattern never repeats
  float t = uTime;
  float warp = n2(vec2(az * 1.3 + t * 0.06, t * 0.035)) * 1.8;
  float base = 0.13 + 0.07 * n2(vec2(az * 1.8 - t * 0.05, 7.0 + t * 0.02));
  float above = h - base;
  float curtain = smoothstep(-0.01, 0.025, above) * exp(-max(above, 0.0) * 3.6);
  float rays = 0.4 + 0.6 * n2(vec2(az * 34.0 + warp * 7.0, t * 0.4));
  rays *= 0.65 + 0.35 * n2(vec2(az * 95.0 - warp * 3.0, t * 0.9));
  float folds = smoothstep(0.2, 0.75, n2(vec2(az * 2.6 + warp, t * 0.07)));
  // a burst every few seconds: a surge flares at one point of the sky and ripples outwards
  float period = 6.5;
  float cycle = floor(t / period), bt = fract(t / period);
  float centre = (h3(vec3(cycle, 1.7, 2.3)) - 0.5) * 2.2;
  float spread = 0.2 + bt * 1.8;
  float wave = exp(-pow((az - centre) / spread, 2.0)) * smoothstep(0.0, 0.06, bt) * (1.0 - smoothstep(0.3, 1.0, bt));
  float flicker = 0.85 + 0.15 * sin(t * 9.0 + az * 20.0);
  float a = curtain * rays * folds * (1.0 + 2.6 * wave * flicker) * (1.0 - cloud * 0.6);
  float top = smoothstep(0.1, 0.38, above);
  vec3 green = vec3(0.10, 1.0, 0.52), pink = vec3(1.0, 0.22, 0.62);
  vec3 ac = mix(green, pink, top);
  ac = mix(ac, pink, wave * 0.45 * (1.0 - top)); // bursts flush the lower edge pink too
  col += ac * a * mix(0.6, 0.42, top);
  // stars
  vec3 sp = d * 240.0;
  vec3 cell = floor(sp);
  float s = h3(cell);
  float star = step(0.9972, s) * smoothstep(0.42, 0.05, length(fract(sp) - 0.5)) * smoothstep(0.05, 0.3, h) * (1.0 - cloud);
  col += vec3(0.75, 0.85, 1.0) * star * (0.55 + 0.45 * sin(uTime * 1.7 + s * 90.0)) * 1.3;
  gl_FragColor = vec4(col, 1.0);
}`;

const SNOW_VERT = /* glsl */`
uniform float uTime; uniform vec3 uCam; uniform float uScale; uniform float uOutside;
attribute float aSeed;
varying float vAlpha;
const vec3 BOX = vec3(90.0, 40.0, 90.0);
void main() {
  vec3 p = position;
  p.y -= uTime * (0.7 + aSeed * 0.9);
  p.x += sin(uTime * 0.6 + aSeed * 40.0) * 0.8 + uTime * 0.4;
  p.z += cos(uTime * 0.5 + aSeed * 30.0) * 0.6;
  vec3 origin = uCam - BOX * 0.5;
  p = origin + mod(p - origin, BOX);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float depth = -mv.z;
  gl_PointSize = min(10.0, (0.025 + aSeed * 0.05) * uScale / max(depth, 0.1));
  vAlpha = uOutside * smoothstep(0.5, 3.0, depth) * (1.0 - smoothstep(28.0, 44.0, depth));
}`;
const SNOW_FRAG = /* glsl */`
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.1, d) * vAlpha;
  if (a < 0.01) discard;
  gl_FragColor = vec4(0.86, 0.93, 1.0, a * 0.7);
}`;

// The light-art panel at the top of the tower: glass shards that shimmer on their own clocks.
const ART_VERT = /* glsl */`
attribute float aPhase;
varying float vPhase;
void main() { vPhase = aPhase; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`;
const ART_FRAG = /* glsl */`
uniform float uTime;
varying float vPhase;
void main() {
  float f = 0.5 + 0.5 * sin(uTime * (0.5 + vPhase * 1.2) + vPhase * 6.2831);
  f = f * f;
  float spark = step(0.988, fract(sin(floor(uTime * 5.0 + vPhase * 37.0) * 12.9898) * 43758.5453));
  vec3 deep = vec3(0.02, 0.32, 0.30), bright = vec3(0.55, 1.0, 0.88);
  vec3 c = mix(deep, bright, f * (0.4 + vPhase * 0.6));
  gl_FragColor = vec4(c * (0.55 + 1.3 * f + 2.0 * spark), 1.0);
}`;

// Points of light placed by the golden angle. aN is each point's place in the sequence;
// a pulse runs along the sequence, so it travels down the tunnel and out across the disc.
const SEQ_VERT = /* glsl */`
uniform float uTime; uniform float uScale; uniform float uSize; uniform float uRate;
attribute float aN;
varying float vPulse;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  vPulse = pow(0.5 + 0.5 * sin(aN * uRate - uTime * 1.6), 12.0);
  gl_PointSize = clamp(uSize * (1.0 + vPulse * 0.6) * uScale / max(-mv.z, 0.1), 1.5, 9.0);
}`;
const SEQ_FRAG = /* glsl */`
uniform vec3 uBase; uniform vec3 uPulse;
varying float vPulse;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.12, d);
  if (a < 0.01) discard;
  gl_FragColor = vec4(mix(uBase, uPulse, vPulse) * a, 1.0);
}`;

// ---------- the scene ----------
export function startVault(canvas, { reducedMotion = false } = {}) {
  const small = Math.min(innerWidth, innerHeight) < 700;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !small, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  const fogColor = new THREE.Color().setRGB(0.030, 0.045, 0.140);
  scene.fog = new THREE.FogExp2(fogColor, 0.0058);
  scene.background = fogColor;

  const camera = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, 0.1, 700);

  // sky
  const skyMat = new THREE.ShaderMaterial({ vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, uniforms: { uTime: { value: 0 } }, side: THREE.BackSide, depthWrite: false, fog: false });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 24), skyMat);
  sky.renderOrder = -1;
  scene.add(sky);

  // light: a weak blue night, and the entrance's own teal floodlight on the snow
  scene.add(new THREE.HemisphereLight('#3c4f8c', '#04060c', 0.42));
  const moon = new THREE.DirectionalLight('#8fa6e8', 0.42);
  moon.position.set(60, 50, 30);
  scene.add(moon);
  const fill = new THREE.DirectionalLight('#9fb4e6', 0.3); // soft light on the tower's front face
  fill.position.set(-25, 12, 60);
  scene.add(fill);
  const flood = new THREE.PointLight('#2fe0cc', 14, 0, 2);
  flood.position.set(0, 0.9, 6);
  scene.add(flood);
  const artGlow = new THREE.PointLight('#5ff0dc', 10, 0, 2);
  artGlow.position.set(0, 9.2, 3.2);
  scene.add(artGlow);

  const outside = new THREE.Group();
  scene.add(outside);

  // terrain, with the passage and tunnel cut out of it so they're never buried in snow
  const seg = small ? 150 : 230;
  const terrainGeo = new THREE.PlaneGeometry(520, 420, seg, Math.round(seg * 0.8));
  terrainGeo.rotateX(-Math.PI / 2);
  terrainGeo.translate(0, 0, -60);
  const tp = terrainGeo.attributes.position;
  for (let i = 0; i < tp.count; i++) tp.setY(i, terrainHeight(tp.getX(i), tp.getZ(i)));
  terrainGeo.computeVertexNormals();
  const terrainMat = new THREE.MeshStandardMaterial({ color: '#c9d5e8', roughness: 0.93, flatShading: true });
  terrainMat.onBeforeCompile = sh => {
    sh.vertexShader = 'varying vec3 vWPos;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWPos = position;');
    sh.fragmentShader = 'varying vec3 vWPos;\n' + sh.fragmentShader.replace('void main() {',
      `void main() {\n  if (abs(vWPos.x) < ${(DOOR.w / 2 + 0.1).toFixed(2)} && vWPos.y < 4.6 && vWPos.z < -0.2 && vWPos.z > ${TUNNEL.z1.toFixed(1)}) discard;`)
      // the entrance's teal light, painted onto the snow only, so the concrete stays grey
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  vec2 fromDoor = vWPos.xz - vec2(0.0, 5.0);
  float pool = exp(-dot(fromDoor, fromDoor) / 150.0) * smoothstep(-6.0, 0.5, vWPos.z);
  totalEmissiveRadiance += vec3(0.05, 0.62, 0.56) * pool * 0.75;`);
  };
  outside.add(new THREE.Mesh(terrainGeo, terrainMat));

  // the entrance: a tall, narrow concrete tower whose roof slopes back into the mountain
  const concrete = new THREE.MeshStandardMaterial({ color: '#737a84', roughness: 0.95 });
  const hw = TOWER.w / 2, dw = DOOR.w / 2;
  const outline = new THREE.Shape();
  outline.moveTo(-hw, 0); outline.lineTo(-dw, 0); outline.lineTo(-dw, DOOR.h); outline.lineTo(dw, DOOR.h);
  outline.lineTo(dw, 0); outline.lineTo(hw, 0); outline.lineTo(hw, TOWER.h); outline.lineTo(-hw, TOWER.h); outline.closePath();
  const portalGeo = new THREE.ExtrudeGeometry(outline, { depth: PORTAL_DEPTH, bevelEnabled: false });
  portalGeo.translate(0, 0, -PORTAL_DEPTH);
  const pp = portalGeo.attributes.position;
  for (let i = 0; i < pp.count; i++) if (pp.getY(i) > TOWER.h - 0.5) pp.setY(i, TOWER.h + pp.getZ(i) * 0.33);
  portalGeo.computeVertexNormals();
  scene.add(new THREE.Mesh(portalGeo, concrete));

  // the light art: a glowing glass field over the top third of the front face, full of shards
  const ART = { y0: 7.3, y1: TOWER.h - 0.25, w: TOWER.w - 0.3 };
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(ART.w, ART.y1 - ART.y0), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(0.05, 0.42, 0.38) }));
  glass.position.set(0, (ART.y0 + ART.y1) / 2, 0.02);
  scene.add(glass);
  const shardCount = 340;
  const shardGeo = new THREE.CircleGeometry(0.16, 3);
  const artMat = new THREE.ShaderMaterial({ vertexShader: ART_VERT, fragmentShader: ART_FRAG, uniforms: { uTime: { value: 0 } } });
  const art = new THREE.InstancedMesh(shardGeo, artMat, shardCount);
  const phases = new Float32Array(shardCount);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), pos = new THREE.Vector3();
  const r = rng(217);
  for (let k = 0; k < shardCount; k++) {
    pos.set((r() - 0.5) * (ART.w - 0.25), ART.y0 + 0.15 + r() * (ART.y1 - ART.y0 - 0.3), 0.04 + r() * 0.02);
    e.set(0, 0, r() * Math.PI * 2); q.setFromEuler(e);
    sc.set(0.5 + r() * 1.3, 0.5 + r() * 1.1, 1);
    art.setMatrixAt(k, m4.compose(pos, q, sc));
    phases[k] = r();
  }
  shardGeo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));
  scene.add(art);

  const dim = new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(0.35, 0.55, 0.6) });
  // a lamp on the side wall, and a thin lit seam under the art
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.7), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(3, 3, 3) }));
  lamp.position.set(hw + 0.03, 6.6, -1.6);
  scene.add(lamp);
  const seam = new THREE.Mesh(new THREE.BoxGeometry(TOWER.w, 0.04, 0.04), dim);
  seam.position.set(0, ART.y0 - 0.05, 0.03);
  scene.add(seam);

  // door: two steel leaves that slide apart, with a faint frame
  const steel = new THREE.MeshStandardMaterial({ color: '#2a3038', metalness: 0.7, roughness: 0.38 });
  const leafGeo = new THREE.BoxGeometry(dw, DOOR.h, 0.12);
  const leafL = new THREE.Mesh(leafGeo, steel), leafR = new THREE.Mesh(leafGeo, steel);
  leafL.position.set(-dw / 2, DOOR.h / 2, 0.07); leafR.position.set(dw / 2, DOOR.h / 2, 0.07);
  scene.add(leafL, leafR);
  for (const [w, h, x, y] of [[DOOR.w + 0.1, 0.05, 0, DOOR.h + 0.05], [0.05, DOOR.h, -dw - 0.05, DOOR.h / 2], [0.05, DOOR.h, dw + 0.05, DOOR.h / 2]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), dim); m.position.set(x, y, 0.05); scene.add(m);
  }

  // the bridge: a steel deck between two Warren trusses
  const bridgeMetal = new THREE.MeshStandardMaterial({ color: '#a7b2bb', metalness: 0.55, roughness: 0.45 });
  const B = { z0: 0.3, z1: 9.3, x: 1.35, y0: 0.32, y1: 1.3, panels: 6 };
  const deck = new THREE.Mesh(new THREE.BoxGeometry(B.x * 2, 0.12, B.z1 - B.z0), new THREE.MeshStandardMaterial({ color: '#3a4149', metalness: 0.4, roughness: 0.6 }));
  deck.position.set(0, 0.2, (B.z0 + B.z1) / 2);
  outside.add(deck);
  const member = (a, b, t = 0.06) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(t, t, a.distanceTo(b)), bridgeMetal);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.lookAt(b);
    outside.add(m);
  };
  const pl = (B.z1 - B.z0) / B.panels;
  for (const x of [-B.x, B.x]) {
    member(new THREE.Vector3(x, B.y0, B.z0), new THREE.Vector3(x, B.y0, B.z1));
    member(new THREE.Vector3(x, B.y1, B.z0), new THREE.Vector3(x, B.y1, B.z1));
    for (let i = 0; i < B.panels; i++) {
      const za = B.z0 + i * pl, zb = za + pl;
      member(new THREE.Vector3(x, i % 2 ? B.y1 : B.y0, za), new THREE.Vector3(x, i % 2 ? B.y0 : B.y1, zb), 0.05);
    }
    for (let i = 0; i <= B.panels; i++) member(new THREE.Vector3(x, B.y0, B.z0 + i * pl), new THREE.Vector3(x, B.y1, B.z0 + i * pl), 0.04);
  }

  // ---------- inside ----------
  const inside = new THREE.Group();
  scene.add(inside);
  const floorMat = new THREE.MeshStandardMaterial({ color: '#1d232a', roughness: 0.6, metalness: 0.2 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(DOOR.w, PORTAL_DEPTH + 0.5).rotateX(-Math.PI / 2), floorMat);
  floor.position.set(0, 0.01, -PORTAL_DEPTH / 2 + 0.25);
  inside.add(floor);
  for (const x of [-dw + 0.05, dw - 0.05]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, PORTAL_DEPTH - 1), dim);
    strip.position.set(x, DOOR.h - 0.05, -PORTAL_DEPTH / 2);
    inside.add(strip);
  }

  // the tunnel
  const tunnelLen = TUNNEL.z0 - TUNNEL.z1;
  const tunnelGeo = new THREE.CylinderGeometry(TUNNEL.r, TUNNEL.r, tunnelLen, 48, 1, true).rotateX(Math.PI / 2);
  const tunnel = new THREE.Mesh(tunnelGeo, new THREE.MeshStandardMaterial({ color: '#1c2229', roughness: 0.85, side: THREE.DoubleSide }));
  tunnel.position.set(0, TUNNEL.y, (TUNNEL.z0 + TUNNEL.z1) / 2);
  inside.add(tunnel);
  const tFloor = new THREE.Mesh(new THREE.PlaneGeometry(3.9, tunnelLen).rotateX(-Math.PI / 2), floorMat);
  tFloor.position.set(0, 0, (TUNNEL.z0 + TUNNEL.z1) / 2);
  inside.add(tFloor);
  const tunnelLight = new THREE.PointLight('#bfefff', 30, 0, 2);
  tunnelLight.position.set(0, 3.0, -42);
  inside.add(tunnelLight);

  // golden-angle lights on the tunnel wall: light n sits n × 137.508° around, a fixed step further in.
  // The same rule packs seeds in a sunflower head; the spirals you see are Fibonacci numbers.
  const seqMats = [];
  function sequence(points, opts) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(points.flatMap(p => p.slice(0, 3))), 3));
    g.setAttribute('aN', new THREE.BufferAttribute(new Float32Array(points.map(p => p[3])), 1));
    const mat = new THREE.ShaderMaterial({
      vertexShader: SEQ_VERT, fragmentShader: SEQ_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uScale: { value: 1 }, uSize: { value: opts.size }, uRate: { value: opts.rate }, uBase: { value: opts.base }, uPulse: { value: opts.pulse } },
    });
    seqMats.push(mat);
    const pts = new THREE.Points(g, mat);
    pts.frustumCulled = false;
    return pts;
  }
  const helix = [];
  const step = 0.034, wallR = TUNNEL.r - 0.04;
  for (let n = 0; ; n++) {
    const z = TUNNEL.z0 - 1 - n * step;
    if (z < TUNNEL.z1 + 0.5) break;
    const th = n * GOLDEN;
    const y = TUNNEL.y + Math.cos(th) * wallR;
    if (y < 0.35) continue;
    helix.push([Math.sin(th) * wallR, y, z, n]);
  }
  inside.add(sequence(helix, { size: 0.045, rate: 0.019, base: new THREE.Color().setRGB(0.30, 0.55, 0.62), pulse: new THREE.Color().setRGB(2.2, 1.5, 0.6) }));

  // the hall
  const hallW = HALL.x * 2, hallD = HALL.z0 - HALL.z1;
  const hall = new THREE.Mesh(new THREE.BoxGeometry(hallW, HALL.h, hallD), new THREE.MeshStandardMaterial({ color: '#171c24', roughness: 0.9, side: THREE.BackSide }));
  hall.position.set(0, HALL.h / 2, (HALL.z0 + HALL.z1) / 2);
  inside.add(hall);
  const hallFloor = new THREE.Mesh(new THREE.PlaneGeometry(hallW, hallD).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#12171d', roughness: 0.3, metalness: 0.35 }));
  hallFloor.position.set(0, 0.005, (HALL.z0 + HALL.z1) / 2);
  inside.add(hallFloor);

  // a sunflower head on the back wall: seed n at radius √n, angle n × 137.508° (Vogel's model)
  const disc = [], discN = 900, discR = 2.6, discY = 5.3;
  for (let n = 1; n <= discN; n++) {
    const rr = discR * Math.sqrt(n / discN), th = n * GOLDEN;
    disc.push([Math.cos(th) * rr, discY + Math.sin(th) * rr, HALL.z1 + 0.08, n]);
  }
  inside.add(sequence(disc, { size: 0.045, rate: 0.03, base: new THREE.Color().setRGB(0.42, 0.27, 0.07), pulse: new THREE.Color().setRGB(1.9, 1.5, 0.8) }));

  // my YouTube Silver Creator Award, hung in the middle of the disc; a sheen sweeps across it
  const plaqueMat = new THREE.ShaderMaterial({
    vertexShader: PLAQUE_VERT, fragmentShader: PLAQUE_FRAG,
    uniforms: { uMap: { value: plaqueTexture() }, uTime: { value: 0 }, uHover: { value: 0 } },
  });
  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(PLAQUE.w, PLAQUE.h), plaqueMat);
  plaque.position.set(0, discY, HALL.z1 + 0.2);
  const plaqueBox = new THREE.Mesh(new THREE.BoxGeometry(PLAQUE.w + 0.06, PLAQUE.h + 0.06, 0.14), new THREE.MeshStandardMaterial({ color: '#07080a', roughness: 0.6 }));
  plaqueBox.position.set(0, discY, HALL.z1 + 0.12);
  inside.add(plaqueBox, plaque);
  const plaqueLight = new THREE.PointLight('#dfe8ff', 1.2, 7, 2);
  plaqueLight.position.set(0, discY, HALL.z1 + 1.4);
  inside.add(plaqueLight);

  // racks of seed boxes, each glowing gold from inside
  const rackXs = [-4.6, -8.2, -11.8, 4.6, 8.2, 11.8];
  const rackZ0 = HALL.z0 - 3, rackZ1 = HALL.z0 - 26, levels = 6, slot = 0.68;
  const slots = Math.floor((rackZ0 - rackZ1) / slot);
  const boxGeo = new THREE.BoxGeometry(0.6, 1, 0.58);
  const boxMat = new THREE.MeshStandardMaterial({ color: '#120d07', emissive: '#ffffff', roughness: 0.95 });
  // per-box glow: the instance colour drives the emissive light, not just the paint
  boxMat.onBeforeCompile = sh => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance = vColor;');
  };
  const maxBoxes = rackXs.length * levels * slots * 2;
  const boxes = new THREE.InstancedMesh(boxGeo, boxMat, maxBoxes);
  const gold = new THREE.Color('#ffb53d'), col = new THREE.Color();
  const br = rng(78);
  let n = 0;
  q.identity();
  for (const rx of rackXs) for (let lv = 0; lv < levels; lv++) for (let si = 0; si < slots; si++) for (let dz = 0; dz < 2; dz++) {
    if (br() > 0.84) continue;
    const h = 0.32 + br() * 0.2;
    pos.set(rx + (dz ? 0.33 : -0.33), 0.2 + lv * 1.12 + h / 2 + 0.03, rackZ0 - 0.4 - si * slot);
    sc.set(0.95 + br() * 0.1, h, 1);
    boxes.setMatrixAt(n, m4.compose(pos, q, sc));
    const v = br();
    const glow = v > 0.9 ? 1.0 + br() * 0.8 : v > 0.65 ? 0.05 + br() * 0.08 : 0.008 + br() * 0.017;
    boxes.setColorAt(n, col.copy(gold).multiplyScalar(glow));
    n++;
  }
  boxes.count = n;
  inside.add(boxes);
  const metal = new THREE.MeshStandardMaterial({ color: '#4d545d', metalness: 0.6, roughness: 0.5 });
  const plankGeo = new THREE.BoxGeometry(1.42, 0.04, rackZ0 - rackZ1);
  const planks = new THREE.InstancedMesh(plankGeo, metal, rackXs.length * levels);
  n = 0;
  sc.set(1, 1, 1);
  for (const rx of rackXs) for (let lv = 0; lv < levels; lv++) { pos.set(rx, 0.2 + lv * 1.12, (rackZ0 + rackZ1) / 2); planks.setMatrixAt(n++, m4.compose(pos, q, sc)); }
  inside.add(planks);
  const postGeo = new THREE.BoxGeometry(0.06, levels * 1.12 + 0.2, 0.06);
  const postsPer = 9;
  const posts = new THREE.InstancedMesh(postGeo, metal, rackXs.length * postsPer * 2);
  n = 0;
  for (const rx of rackXs) for (let i = 0; i < postsPer; i++) for (const sx of [-0.7, 0.7]) {
    pos.set(rx + sx, (levels * 1.12 + 0.2) / 2, rackZ0 - i * ((rackZ0 - rackZ1) / (postsPer - 1)));
    posts.setMatrixAt(n++, m4.compose(pos, q, sc));
  }
  inside.add(posts);
  const warm = new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(0.9, 0.7, 0.45) });
  for (const x of [-6.4, 6.4, -10, 10]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 22), warm);
    strip.position.set(x, HALL.h - 0.2, (rackZ0 + rackZ1) / 2);
    inside.add(strip);
  }
  const hallLight = new THREE.PointLight('#ffd49a', 18, 0, 2);
  hallLight.position.set(0, 7.2, HALL.z0 - 14);
  inside.add(hallLight);

  // the plinth with one glass case per project
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(CASE_COUNT * CASE.gap + 0.8, 0.8, 1.8), concrete);
  plinth.position.set(0, 0.4, PLINTH_Z);
  inside.add(plinth);
  const cases = [], frames = [];
  const caseGeo = new THREE.BoxGeometry(CASE.w, CASE.h, CASE.d);
  // a glowing frame of thin bars along all twelve edges (lines would be one pixel wide)
  const bar = 0.035, ex = CASE.w / 2, ey = CASE.h / 2, ez = CASE.d / 2;
  const frameBars = [
    ...[-ey, ey].flatMap(y => [-ez, ez].map(z => [CASE.w + bar, bar, bar, 0, y, z])),
    ...[-ex, ex].flatMap(x => [-ez, ez].map(z => [bar, CASE.h + bar, bar, x, 0, z])),
    ...[-ex, ex].flatMap(x => [-ey, ey].map(y => [bar, bar, CASE.d + bar, x, y, 0])),
  ];
  for (let i = 0; i < CASE_COUNT; i++) {
    const mat = new THREE.MeshStandardMaterial({ color: '#0b1a20', emissive: '#5fe3ff', emissiveIntensity: 0.3, roughness: 0.35, metalness: 0.1 });
    const box = new THREE.Mesh(caseGeo, mat);
    box.position.set(caseX(i), CASE.y, PLINTH_Z);
    box.userData.i = i;
    const frameMat = new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(1.6, 2.6, 2.8) });
    for (const [w, h, d, x, y, z] of frameBars) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), frameMat);
      m.position.set(x, y, z);
      box.add(m);
    }
    // each case lights its own patch of plinth and floor
    const glow = new THREE.PointLight('#6fe6ff', 4, 6, 2);
    glow.position.set(0, -0.3, ez + 0.9);
    box.add(glow);
    inside.add(box);
    cases.push(box);
    frames.push(frameMat);
  }
  const plinthLight = new THREE.PointLight('#8ff0ff', 8, 0, 2);
  plinthLight.position.set(0, 3.6, PLINTH_Z + 3);
  inside.add(plinthLight);

  // snow
  const flakes = small ? 2500 : 5000;
  const snowGeo = new THREE.BufferGeometry();
  const sp = new Float32Array(flakes * 3), seeds = new Float32Array(flakes);
  const sr = rng(1234);
  for (let i = 0; i < flakes; i++) { sp[i * 3] = sr() * 90; sp[i * 3 + 1] = sr() * 40; sp[i * 3 + 2] = sr() * 90; seeds[i] = sr(); }
  snowGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  snowGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  const snowMat = new THREE.ShaderMaterial({
    vertexShader: SNOW_VERT, fragmentShader: SNOW_FRAG, transparent: true, depthWrite: false,
    uniforms: { uTime: { value: 0 }, uCam: { value: new THREE.Vector3() }, uScale: { value: 1 }, uOutside: { value: 1 } },
  });
  const snow = new THREE.Points(snowGeo, snowMat);
  snow.frustumCulled = false;
  scene.add(snow);

  // post-processing: bloom on the lights only
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.6, 0.5, 0.9);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  function resize() {
    const w = innerWidth, h = innerHeight;
    camera.aspect = w / h;
    // narrow screens see less sideways: widen the view so the tower stays in frame
    camera.fov = w / h < 0.8 ? 62 : 48;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    bloom.resolution.set(w / 2, h / 2);
    const scale = (h * renderer.getPixelRatio() * 0.5) / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    snowMat.uniforms.uScale.value = scale;
    for (const m of seqMats) m.uniforms.uScale.value = scale;
  }
  addEventListener('resize', resize);
  resize();

  // camera: follow the page's progress through the stops, eased at each stop
  let target = 0, current = 0;
  const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  function place(p) {
    const i = Math.min(STOPS.length - 2, Math.floor(p));
    const t = smooth(0, 1, p - i);
    camPos.lerpVectors(a.fromArray(STOPS[i][0]), b.fromArray(STOPS[i + 1][0]), t);
    camLook.lerpVectors(a.fromArray(STOPS[i][1]), b.fromArray(STOPS[i + 1][1]), t);
  }

  // where a case's front face sits on screen, in CSS pixels
  const corner = new THREE.Vector3();
  function caseRect(i) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      corner.set(caseX(i) + sx * CASE.w / 2, CASE.y + sy * CASE.h / 2, CASE_FRONT + 0.001).project(camera);
      const x = (corner.x + 1) / 2 * innerWidth, y = (1 - corner.y) / 2 * innerHeight;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }

  // clicking a case: which case (if any) is under a point on the screen
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let hover = -1;
  function pickCase(x, y) {
    if (!inside.visible) return -1;
    ndc.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(cases, false)[0];
    return hit ? hit.object.userData.i : -1;
  }
  let plaqueHover = false;
  function pickPlaque(x, y) {
    if (!inside.visible) return false;
    ndc.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects([plaque, ...cases], false);
    return hits.length > 0 && hits[0].object === plaque;
  }
  // just above the plaque, in CSS pixels (null when behind the camera)
  function plaqueLabelAt() {
    corner.set(0, plaque.position.y + PLAQUE.h / 2 + 0.12, plaque.position.z).project(camera);
    if (corner.z > 1) return null;
    return { x: (corner.x + 1) / 2 * innerWidth, y: (1 - corner.y) / 2 * innerHeight };
  }

  // where to pin a case's label: just above its top edge, in CSS pixels (null when behind the camera)
  function caseLabelAt(i) {
    corner.set(caseX(i), CASE.y + CASE.h / 2 + 0.28, PLINTH_Z).project(camera);
    if (corner.z > 1) return null;
    return { x: (corner.x + 1) / 2 * innerWidth, y: (1 - corner.y) / 2 * innerHeight };
  }

  const clock = new THREE.Clock();
  let listeners = [];
  let running = true;
  function frame() {
    if (!running) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const time = reducedMotion ? 20 : clock.elapsedTime;
    current = reducedMotion ? target : current + (target - current) * (1 - Math.exp(-dt * 4.5));
    place(current);
    // a slow breathing drift outside; still inside
    const drift = reducedMotion ? 0 : (1 - smooth(4, -2, camPos.z));
    camera.position.copy(camPos).add(a.set(Math.sin(time * 0.21) * 0.35 * drift, Math.sin(time * 0.17) * 0.2 * drift, 0));
    camera.lookAt(camLook);
    camera.updateMatrixWorld();

    const z = camera.position.z;
    const out = smooth(-3, 4, z);
    outside.visible = z > -1.5;
    inside.visible = z < 30;
    sky.position.copy(camera.position);
    const open = smooth(9, 1.5, z);
    leafL.position.x = -dw / 2 - open * (dw + 0.05);
    leafR.position.x = dw / 2 + open * (dw + 0.05);
    skyMat.uniforms.uTime.value = time;
    artMat.uniforms.uTime.value = time;
    for (const m of seqMats) m.uniforms.uTime.value = time;
    plaqueMat.uniforms.uTime.value = time;
    plaqueMat.uniforms.uHover.value += ((plaqueHover ? 1 : 0) - plaqueMat.uniforms.uHover.value) * (1 - Math.exp(-dt * 8));
    snowMat.uniforms.uTime.value = time;
    snowMat.uniforms.uCam.value.copy(camera.position);
    snowMat.uniforms.uOutside.value = out;
    snow.visible = out > 0.01;
    const active = Math.round(current) - FIRST_CASE_STOP;
    // up close the glow would wash out the text, so it calms down as the camera arrives at a case
    let close = 0;
    for (let i = 0; i < CASE_COUNT; i++) close = Math.max(close, 1 - smooth(0.1, 0.45, Math.abs(current - FIRST_CASE_STOP - i)));
    const calm = 1 - 0.75 * close;
    cases.forEach((box, i) => {
      // every case breathes; the one under the pointer flares; the open one stays lit behind its text
      const breathe = 0.5 + 0.5 * Math.sin(time * 1.4 + i * 1.7);
      const flare = i === hover && close < 0.5;
      const goal = (flare ? 1.1 : i === active ? 0.5 : 0.32 + 0.16 * breathe) * calm;
      box.material.emissiveIntensity += (goal - box.material.emissiveIntensity) * (1 - Math.exp(-dt * 8));
      const f = (flare ? 1.6 : 1) * (1 - 0.62 * close);
      frames[i].color.setRGB(1.6 * f, 2.6 * f, 2.8 * f);
      box.children[box.children.length - 1].intensity = 4 * calm;
    });

    composer.render();
    const depth = Math.max(0, -z);
    const temp = -14 - 4 * smooth(0, -60, z);
    for (const fn of listeners) fn({ depth, temp, progress: current });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  return {
    setProgress(p, instant = false) { target = Math.max(0, Math.min(STOPS.length - 1, p)); if (instant) current = target; },
    onFrame(fn) { listeners.push(fn); },
    caseRect,
    caseLabelAt,
    pickCase,
    pickPlaque,
    plaqueLabelAt,
    setHover(i) { hover = i; },
    setPlaqueHover(on) { plaqueHover = on; },
    stop() { running = false; },
  };
}
