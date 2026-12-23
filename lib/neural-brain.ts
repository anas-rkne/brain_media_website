/* ------------------------------------------------------------------ */
/* Hero — Split-brain specimen                                         */
/*                                                                     */
/* Top-down view of a real brain mesh (baked into brain-mesh.bin with  */
/* curvature). The left hemisphere is rendered as luminous ivory       */
/* organic folds (photography, creativity, art); the right hemisphere  */
/* carries a brand-yellow PCB: a processor with pins, circuit buses,   */
/* vias and grid dots (digital services). Dense yellow circuit traces */
/* fan out from the right rim like lines leaving a chip.               */
/* ------------------------------------------------------------------ */

import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

export type NeuralBrainOptions = {
  reduced?: boolean;
  light?: boolean;
  appear?: boolean;
};

export type NeuralBrainScene = {
  appear(): void;
  setRunning(next: boolean): void;
  /** Renders a clean, fully assembled frame and returns it as a PNG. */
  snapshot(time?: number): string;
  /** Freezes the scene at a chosen second — used for visual checks. */
  freeze(time: number): void;
  dispose(): void;
};

const MESH_URL = '/assets/01-hero/brain-mesh.bin';
const FOV = 28;

/* --------------------------- backdrop shader -------------------------- */

const BG_VERTEX = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const BG_FRAGMENT = `
uniform vec2 uCenter;
uniform vec2 uRes;
uniform float uTime;
uniform float uMirror;
varying vec2 vUv;

float hash(float n) {
  return fract(sin(n * 127.1) * 43758.5453);
}

void main() {
  vec3 base = vec3(5.0 / 255.0, 6.0 / 255.0, 8.0 / 255.0);

  // In RTL the whole field mirrors with the brain: analogue stays on the
  // copy (text) side and digital runs out toward the page edge.
  float ux = uMirror > 0.5 ? vUv.x : 1.0 - vUv.x;
  float crx = uMirror > 0.5 ? uCenter.x : 1.0 - uCenter.x;

  // A field of signal lanes: analogue EEG-like waves on the creative left,
  // stepped logic pulses on the digital right, resolving across the brain.
  float laneCount = 30.0;
  float lane = floor(vUv.y * laneCount);
  float laneCenter = (lane + 0.5) / laneCount;
  float seed = lane * 17.0 + 3.0;
  float cx = crx;

  // Strongest around the specimen, fading toward the page edges.
  float windowX = exp(-pow((ux - cx) / 0.42, 2.0));
  float windowY = exp(-pow((vUv.y - uCenter.y) / 0.4, 2.0));
  float window = windowX * (0.3 + 0.7 * windowY);

  // Analog wave (smooth harmonics) vs digital level (stepped bits that
  // stream slowly outward like data shifting through the lanes).
  float analog = sin(ux * 26.0 + seed * 1.7 + uTime * 0.33) * 0.5
    + sin(ux * 47.0 + seed * 3.1 - uTime * 0.21) * 0.28;
  analog *= (0.0045 + hash(seed) * 0.0035) * (0.86 + 0.14 * sin(uTime * 0.35 + seed));
  float cell = floor(
    (ux - cx) * 46.0 + hash(seed) * 7.0
      - uTime * (0.26 + hash(seed + 4.0) * 0.28)
  );
  float bit = step(0.5, hash(cell + seed * 13.0));
  float digital = (bit - 0.5) * (0.009 + hash(seed + 5.0) * 0.006);
  float mixDig = smoothstep(
    cx - 0.14 - 0.015 * sin(uTime * 0.41),
    cx + 0.14 + 0.015 * sin(uTime * 0.33 + 1.0),
    ux
  );
  float wave = mix(analog, digital, mixDig);

  float distPx = abs(vUv.y - (laneCenter + wave)) * uRes.y;
  float line = 1.0 - smoothstep(0.0, 1.15, distPx);
  float laneVar = 0.3 + 0.7 * hash(seed + 7.0);
  float alpha = line * window * laneVar;

  float lum = alpha * (0.05 + 0.085 * smoothstep(0.25, 0.95, window));
  vec3 lineCol = mix(vec3(0.84, 0.87, 0.93), vec3(0.95, 0.78, 0.25), mixDig * 0.62);

  vec3 col = base + lineCol * lum;

  // A few slow signal heads gliding along random lanes.
  float head = step(0.82, hash(seed + 11.0));
  float hs = 0.028 + hash(seed + 29.0) * 0.026;
  float hx = fract(uTime * hs + hash(seed + 23.0));
  float glint = head * exp(-pow((ux - hx) / 0.02, 2.0)) * alpha;
  col += vec3(0.95, 0.8, 0.28) * glint * 0.55;

  // Two or three fast carrier glints cross rare lanes every so often.
  float carrier = step(0.93, hash(seed + 31.0));
  float cs = 0.07 + hash(seed + 37.0) * 0.025;
  float hx2 = fract(uTime * cs + hash(seed + 41.0));
  float glint2 = carrier * exp(-pow((ux - hx2) / 0.016, 2.0)) * alpha;
  col += vec3(0.96, 0.82, 0.34) * glint2 * 0.7;

  gl_FragColor = vec4(col, 1.0);
}
`;

/* ----------------------------- mesh data ----------------------------- */

type BrainMeshData = {
  count: number;
  positions: Float32Array;
  normals: Float32Array;
  curv: Float32Array;
  indices: Uint16Array;
};

async function loadBrainMesh(): Promise<BrainMeshData> {
  const response = await fetch(MESH_URL);
  if (!response.ok) throw new Error(`Brain mesh request failed: ${response.status}`);
  const buffer = await response.arrayBuffer();
  const view = new DataView(buffer);
  const magic = String.fromCharCode(
    view.getUint8(0),
    view.getUint8(1),
    view.getUint8(2),
    view.getUint8(3),
  );
  if (magic !== 'BMMH') throw new Error('Unexpected brain mesh');

  const count = view.getUint32(4, true);
  const tris = view.getUint32(8, true);
  const posBase = 16;
  const normBase = posBase + count * 6;
  const curvBase = normBase + count * 3;
  const idxBase = curvBase + count;

  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const curv = new Float32Array(count);
  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = view.getInt16(posBase + i * 6, true) / 32767;
    positions[i * 3 + 1] = view.getInt16(posBase + i * 6 + 2, true) / 32767;
    positions[i * 3 + 2] = view.getInt16(posBase + i * 6 + 4, true) / 32767;
    normals[i * 3] = view.getInt8(normBase + i * 3) / 127;
    normals[i * 3 + 1] = view.getInt8(normBase + i * 3 + 1) / 127;
    normals[i * 3 + 2] = view.getInt8(normBase + i * 3 + 2) / 127;
    curv[i] = view.getUint8(curvBase + i) / 255;
  }
  const indices = new Uint16Array(buffer.slice(idxBase, idxBase + tris * 3 * 2));
  return { count, positions, normals, curv, indices };
}

/* ------------------------------ helpers ------------------------------- */

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* -------------------- PCB texture for the right half ------------------ */

/* The texture is sampled in top-view planar coordinates across the right
   hemisphere: a processor at its centre, grid dots, octilinear buses and
   ring vias, drawn white so the shader can tint it brand yellow. */
function createPcbTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');

  const rng = mulberry32(0x9cb0);
  const X = (x: number) => (x * 0.5 + 0.5) * size;
  const Y = (y: number) => (0.5 - y * 0.5) * size;
  const L = (v: number) => v * 0.5 * size;

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const stroke = (
    pts: Array<[number, number]>,
    width = 3.1,
    alpha = 0.9,
    close = false,
  ) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => {
      const px = X(x);
      const py = Y(y);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    if (close) ctx.closePath();
    ctx.lineWidth = width;
    ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
    ctx.stroke();
  };

  const dot = (x: number, y: number, r: number, alpha: number) => {
    ctx.beginPath();
    ctx.arc(X(x), Y(y), Math.max(0.9, L(r)), 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.fill();
  };

  const ring = (x: number, y: number, r = 0.016, width = 3.0, alpha = 0.92) => {
    ctx.beginPath();
    ctx.arc(X(x), Y(y), L(r), 0, Math.PI * 2);
    ctx.lineWidth = width;
    ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
    ctx.stroke();
    dot(x, y, r * 0.26, alpha);
  };

  /* substrate dot grid */
  for (let gx = 0.055; gx <= 0.87; gx += 0.044) {
    for (let gy = -0.97; gy <= 0.97; gy += 0.044) {
      dot(gx, gy, 0.0034, 0.17);
    }
  }

  /* central processor */
  const cx = 0.34;
  const cy = 0.0;
  const square = (x: number, y: number, h: number, w: number, a: number, fill = false) => {
    if (fill) {
      ctx.fillStyle = `rgba(255,255,255,${a})`;
      ctx.fillRect(X(x - h), Y(y + h), L(2 * h), L(2 * h));
    } else {
      stroke(
        [
          [x - h, y - h],
          [x + h, y - h],
          [x + h, y + h],
          [x - h, y + h],
        ],
        w,
        a,
        true,
      );
    }
  };
  square(cx, cy, 0.098, 4.4, 0.96);
  square(cx, cy, 0.07, 3.2, 0.9);
  square(cx, cy, 0.038, 3.0, 0.94);
  square(cx, cy, 0.017, 2, 0.96, true);
  for (let k = -3; k <= 3; k += 0.85) {
    const off = k * 0.023;
    for (const side of [-1, 1]) {
      const x0 = cx + side * 0.098;
      const x1 = cx + side * 0.138;
      stroke(
        [
          [x0, cy + off],
          [x1, cy + off],
        ],
        2.8,
        0.92,
      );
      dot(x1, cy + off, 0.006, 0.92);
      const y0 = cy + side * 0.098;
      const y1 = cy + side * 0.138;
      stroke(
        [
          [cx + off, y0],
          [cx + off, y1],
        ],
        2.8,
        0.92,
      );
      dot(cx + off, y1, 0.006, 0.92);
    }
  }

  /* horizontal buses drifting right from the fissure */
  const hBands = [-0.86, -0.67, -0.49, -0.29, 0.25, 0.45, 0.65, 0.85];
  hBands.forEach((y0, bi) => {
    const n = 2 + Math.floor(rng() * 3);
    const station1 = 0.14 + rng() * 0.1;
    const station2 = 0.42 + rng() * 0.12;
    const station3 = 0.68 + rng() * 0.1;
    const jog = (0.05 + rng() * 0.09) * (bi % 2 === 0 ? -1 : 1);
    for (let k = 0; k < n; k += 1) {
      const y = y0 + (k - (n - 1) / 2) * 0.034;
      if (Math.abs(y) > 0.97) continue;
      const y1 = Math.max(-0.98, Math.min(0.98, y + jog));
      const y2 = Math.max(-0.98, Math.min(0.98, y1 - jog * 0.55));
      const x1 = station1 + k * 0.018;
      const x2 = station2 + k * 0.012;
      const x3 = station3 + (k - (n - 1) / 2) * 0.03 + rng() * 0.06;
      const pts: Array<[number, number]> = [
        [0.055, y],
        [x1, y],
        [x1 + Math.abs(y1 - y), y1],
        [x2, y1],
        [x2 + Math.abs(y2 - y1), y2],
        [Math.min(0.885, Math.max(x3, x2 + Math.abs(y2 - y1) + 0.05)), y2],
      ];
      stroke(pts, 3.1, 0.88);
      const [ex, ey] = pts[pts.length - 1];
      ring(ex, ey, 0.016, 2.9, 0.9);
    }
  });

  /* vertical buses from top / bottom bending toward the right edge */
  const vBands = [0.53, 0.62, 0.71, 0.8, 0.87];
  vBands.forEach((x0, bi) => {
    const n = 2 + Math.floor(rng() * 2);
    for (let k = 0; k < n; k += 1) {
      const x = x0 + (k - (n - 1) / 2) * 0.034;
      if (x < 0.48 || x > 0.9) continue;
      const top = bi % 2 === 0;
      const yStart = top ? 0.985 : -0.985;
      const yJog = (top ? 1 : -1) * (0.34 + rng() * 0.34);
      const d = 0.055 + rng() * 0.05;
      const xTurn = x + d;
      if (xTurn > 0.9) continue;
      const yAfter = yJog + (top ? -1 : 1) * d;
      const xEnd = Math.min(0.9, xTurn + 0.08 + rng() * 0.12);
      const pts: Array<[number, number]> = [
        [x, yStart],
        [x, yJog],
        [xTurn, yAfter],
        [xEnd, yAfter],
      ];
      stroke(pts, 3.0, 0.82);
      ring(xEnd, yAfter, 0.015, 2.8, 0.86);
    }
  });

  /* processor fan-out */
  for (const side of [-1, 1]) {
    for (let k = -2; k <= 2; k += 0.9) {
      const y = cy + k * 0.022;
      const x0 = cx + side * 0.138;
      const xJog = x0 + side * (0.05 + rng() * 0.05);
      const dy = (rng() < 0.5 ? -1 : 1) * (0.04 + rng() * 0.06);
      const yEnd = Math.max(-0.94, Math.min(0.94, y + dy));
      const xEnd = xJog + side * (0.05 + rng() * 0.08);
      if (xEnd < 0.05 || xEnd > 0.88) continue;
      const pts: Array<[number, number]> = [
        [x0, y],
        [xJog, y],
        [xJog + Math.abs(dy), yEnd],
        [xEnd, yEnd],
      ];
      stroke(pts, 2.9, 0.9);
      ring(xEnd, yEnd, 0.014, 2.7, 0.9);
    }
  }
  for (const side of [-1, 1]) {
    for (let k = -2; k <= 2; k += 0.9) {
      const x = cx + k * 0.022;
      const y0 = cy + side * 0.138;
      const yJog = y0 + side * (0.05 + rng() * 0.06);
      const dx = (rng() < 0.5 ? -1 : 1) * (0.05 + rng() * 0.07);
      const xEnd = Math.max(0.08, Math.min(0.86, x + dx));
      const yEnd = yJog + side * (0.05 + rng() * 0.1);
      if (Math.abs(yEnd) > 0.94) continue;
      const pts: Array<[number, number]> = [
        [x, y0],
        [x, yJog],
        [xEnd, yJog - side * 0 + (xEnd - x) * 0], // keep vertical then horizontal jog below
      ];
      /* diagonal leg then vertical finish */
      const pts2: Array<[number, number]> = [
        [x, y0],
        [x, yJog],
        [xEnd, yJog],
        [xEnd, yJog + (yEnd - yJog)],
      ];
      void pts;
      stroke(pts2, 2.9, 0.86);
      ring(xEnd, yEnd, 0.014, 2.7, 0.86);
    }
  }

  /* a few diagonal parallel runs for rhythm */
  for (let g = 0; g < 3; g += 1) {
    const x0 = 0.12 + g * 0.07;
    const y0 = 0.62 + g * 0.02;
    for (let k = 0; k < 3; k += 1) {
      const xx = x0 + k * 0.034;
      const yy = y0 + k * 0.034;
      const len = 0.16 + rng() * 0.1;
      const pts: Array<[number, number]> = [
        [xx, yy],
        [xx + len, yy + len],
        [Math.min(0.88, xx + len + 0.12 + rng() * 0.14), yy + len],
      ];
      stroke(pts, 3.0, 0.82);
      const [ex, ey] = pts[pts.length - 1];
      ring(ex, ey, 0.015, 2.8, 0.86);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.flipY = true;
  texture.colorSpace = THREE.NoColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/* --------------------------- brain shaders --------------------------- */

const BRAIN_VERTEX = `
uniform float uTime;

attribute float aCurv;

varying vec3 vNormalView;
varying vec3 vViewPos;
varying float vCurv;
varying vec2 vObj;

void main() {
  float ripple = sin(uTime * 0.55 + position.x * 2.2 + position.y * 2.4) * 0.0028
    + sin(uTime * 0.27 + position.y * 3.1 - position.x * 1.6) * 0.0014;
  vec3 pos = position + normal * ripple;

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;

  vNormalView = normalize(normalMatrix * normal);
  vViewPos = mv.xyz;
  vCurv = aCurv;
  vObj = position.xy;
}
`;

const BRAIN_FRAGMENT = `
uniform float uTime;
uniform float uAppear;
uniform vec3 uLight;
uniform sampler2D uPcb;

varying vec3 vNormalView;
varying vec3 vViewPos;
varying float vCurv;
varying vec2 vObj;

void main() {
  vec3 n = normalize(vNormalView);
  vec3 V = normalize(-vViewPos);
  vec3 L = normalize(uLight);

  float ndl = dot(n, L);
  float key = max(ndl, 0.0);
  vec3 Lfill = normalize(vec3(-L.x * 0.75, 0.3, 0.55));
  float fill = max(dot(n, Lfill), 0.0) * 0.16;

  float ndv = dot(n, V);
  float fres = pow(1.0 - clamp(abs(ndv), 0.0, 1.0), 2.4);
  // The rim highlight travels with the moving key light.
  vec3 rimDir = normalize(vec3(L.x, L.y + 0.2, 0.2));
  float rimShift = smoothstep(-0.35, 0.85, dot(n, rimDir));
  float rim = fres * mix(0.42, 1.0, rimShift)
    * mix(0.82, 1.0, smoothstep(-0.35, 0.65, n.y));

  float sulcus = smoothstep(0.55, 0.8, vCurv);
  float crest = 1.0 - smoothstep(0.3, 0.48, vCurv);

  // Split hemispheres along the longitudinal fissure.
  float right = smoothstep(-0.012, 0.022, vObj.x);
  float seam = smoothstep(0.06, 0.0, abs(vObj.x));

  /* -------- left hemisphere: matte charcoal, ivory rim light -------- */
  vec3 charDark = vec3(0.016, 0.019, 0.025);
  vec3 charMid = vec3(0.06, 0.072, 0.095);
  vec3 charHi = vec3(0.15, 0.17, 0.2);
  vec3 ivory = vec3(1.0, 0.95, 0.86);
  float wrap = clamp((ndl + 0.4) / 1.4, 0.0, 1.0);
  vec3 leftCol = mix(charDark, charMid, smoothstep(0.15, 0.85, wrap));
  leftCol = mix(leftCol, charHi, smoothstep(0.72, 1.0, wrap + crest * 0.12));
  leftCol *= mix(1.0, 0.5, sulcus * 0.85);

  // Studio key rakes across the folds: convex ridges catch it as it moves.
  float edge = smoothstep(0.82, 0.99, crest * 0.45 + key * 0.62);
  edge *= 1.0 - sulcus * 0.6;
  vec3 H2 = normalize(L + V);
  float sheen = pow(max(dot(n, H2), 0.0), 14.0);
  float sheenFill = pow(max(dot(n, normalize(Lfill + V)), 0.0), 22.0);
  leftCol += ivory * edge * 0.22;
  leftCol += charHi * sheen * 0.42;
  leftCol += charHi * sheenFill * 0.15;
  leftCol = mix(leftCol, ivory, rim * 0.54);
  float breath = 0.035 * sin(uTime * 0.9 + vObj.y * 3.6 + vObj.x * 2.8)
    + 0.02 * sin(uTime * 0.37 + vObj.x * 4.2 - vObj.y * 2.1);
  leftCol += ivory * edge * breath * 0.42;

  /* ---------------- right hemisphere: yellow PCB ---------------- */
  vec2 pcbUv = vObj * 0.5 + 0.5;
  float pcb = texture2D(uPcb, pcbUv).a;

  vec3 rightBase = mix(
    vec3(0.045, 0.038, 0.028),
    vec3(0.19, 0.155, 0.085),
    smoothstep(0.12, 0.9, key * 0.5 + crest * 0.3 + fill)
  );
  rightBase *= mix(1.0, 0.6, sulcus * 0.75);
  rightBase = mix(rightBase, vec3(0.5, 0.39, 0.1), rim * 0.35);

  vec3 yellow = vec3(0.95, 0.79, 0.15);
  float pulse = 0.8 + 0.2 * sin(uTime * 1.15 - vObj.y * 3.2 + vObj.x * 2.2);

  // A slow activity band sweeps through the PCB from the fissure outward.
  float sweepX = 0.5 + fract(uTime * 0.082 + 0.2) * 0.5;
  float band = exp(-pow((pcbUv.x - sweepX) / 0.085, 2.0));
  band *= 0.55 + 0.45 * sin(vObj.y * 7.0 + uTime * 0.9);
  float bandPos = clamp(band, 0.0, 1.0);

  // Light catching the copper as the key sweeps around the specimen.
  float pcbSpec = pow(max(dot(n, H2), 0.0), 22.0);

  vec3 rightCol = rightBase;
  rightCol = mix(rightCol, yellow, clamp(pcb * 1.15, 0.0, 1.0) * (0.86 + 0.14 * pulse));
  rightCol += yellow * pcb * (0.1 * pulse + bandPos * 0.26 + pcbSpec * 0.5);
  rightCol += yellow * rim * 0.4;
  rightCol *= 1.0 + pcb * 0.15;

  /* ---------------- combine + fissure seam ---------------- */
  vec3 col = mix(leftCol, rightCol, right);
  // A thin glint walks the fissure from top to bottom every ~13s.
  float fissure = 1.0 - fract(uTime * 0.078 + 0.12);
  float seamGlint = exp(-pow((vObj.y * 0.5 + 0.5 - fissure) / 0.075, 2.0));
  vec3 seamCol = mix(ivory, yellow, right);
  col += seamCol * seam * (0.24 + 0.06 * sin(uTime * 1.1) + seamGlint * 0.55);

  col *= clamp(uAppear * 1.15, 0.0, 1.0);
  gl_FragColor = vec4(col, 1.0);
}
`;

/* ------------------------- circuit trace shaders ---------------------- */

const CIRCUIT_VERTEX = `
uniform float uTraceScale;

attribute vec3 aColor;
attribute float aBase;
attribute float aAlong;
attribute float aPulse;
attribute float aSpeed;
attribute float aSeed;
attribute float aEdge;

varying vec3 vColor;
varying float vBase;
varying float vAlong;
varying float vPulse;
varying float vSpeed;
varying float vSeed;
varying float vEdge;
varying float vFade;

void main() {
  vec2 p = position.xy * uTraceScale;
  vec4 mv = modelViewMatrix * vec4(p, position.z, 1.0);
  gl_Position = projectionMatrix * mv;
  vColor = aColor;
  vBase = aBase;
  vAlong = aAlong;
  vPulse = aPulse;
  vSpeed = aSpeed;
  vSeed = aSeed;
  vEdge = aEdge;
  vFade = mix(1.0, 0.35, smoothstep(1.72, 2.35, length(p)));
}
`;

const CIRCUIT_FRAGMENT = `
uniform float uTime;
uniform float uAppear;
uniform float uTraceOpacity;

varying vec3 vColor;
varying float vBase;
varying float vAlong;
varying float vPulse;
varying float vSpeed;
varying float vSeed;
varying float vEdge;
varying float vFade;

void main() {
  float edge = 1.0 - abs(vEdge);
  float lineA = smoothstep(0.0, 0.55, edge);

  float seedRnd = fract(sin(vSeed * 71.3) * 43758.5453);
  float pulse = 0.0;
  if (vPulse > 0.5) {
    float speed = vSpeed * (0.78 + seedRnd * 0.5);
    float ph1 = fract(uTime * speed + vSeed);
    float d1 = vAlong - ph1;
    float head = exp(-d1 * d1 * 620.0)
      + 0.28 * exp(min(0.0, d1) * 18.0) * step(d1, 0.0);

    // A shorter companion packet trails on roughly half the live lines.
    float ph2 = fract(uTime * speed * 0.58 + vSeed * 1.73 + 0.37);
    float d2 = vAlong - ph2;
    float companion = exp(-d2 * d2 * 820.0) * step(0.42, seedRnd) * 0.65;
    pulse = head + companion;
  }

  // Every copper line carries a very soft current swell.
  float swell = 0.9 + 0.1 * sin(uTime * 0.42 + vAlong * 4.2 + vSeed * 6.28318);
  vec3 col = mix(vColor, vec3(1.0, 0.95, 0.78), clamp(pulse * vPulse, 0.0, 1.0) * 0.75);
  float appear = clamp(uAppear * 1.35, 0.0, 1.0);
  float alpha = vBase * lineA * vFade * appear * uTraceOpacity * (0.88 * swell + pulse * vPulse * 2.4);
  if (alpha < 0.003) discard;
  gl_FragColor = vec4(col * (1.0 + pulse * vPulse * 0.6), alpha);
}
`;

/* ----------------------- external circuit traces ---------------------- */

/* Standard PCB bus routing fanning out of the digital (right) hemisphere:
   aligned pad rows on the rim, parallel lanes at an even pitch, 45° chamfered
   elbows, staggered pad columns, no crossings, and density that falls away
   toward the edges. */
function buildCircuitGeometry() {
  const rng = mulberry32(0x51b0);
  const pos: number[] = [];
  const col: number[] = [];
  const base: number[] = [];
  const along: number[] = [];
  const pulse: number[] = [];
  const speed: number[] = [];
  const seed: number[] = [];
  const edge: number[] = [];
  const idx: number[] = [];

  const pushVertex = (
    x: number,
    y: number,
    color: [number, number, number],
    alpha: number,
    al: number,
    pl: number,
    sp: number,
    sd: number,
    ed: number,
  ) => {
    pos.push(x, y, 0);
    col.push(color[0], color[1], color[2]);
    base.push(alpha);
    along.push(al);
    pulse.push(pl);
    speed.push(sp);
    seed.push(sd);
    edge.push(ed);
    return base.length - 1;
  };

  const addRibbon = (
    pts: number[][],
    width: number,
    color: [number, number, number],
    alpha: number,
    pl: number,
    sp: number,
    sd: number,
  ) => {
    const hw = width / 2;
    const lens = [0];
    for (let i = 1; i < pts.length; i += 1) {
      lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    }
    const total = Math.max(1e-5, lens[lens.length - 1]);
    for (let i = 0; i < pts.length - 1; i += 1) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[i + 1];
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy);
      if (len < 1e-5) continue;
      const ux = dx / len;
      const uy = dy / len;
      const nx = -uy * hw;
      const ny = ux * hw;
      const ex1 = x1 - ux * hw;
      const ey1 = y1 - uy * hw;
      const ex2 = x2 + ux * hw;
      const ey2 = y2 + uy * hw;
      const a0 = lens[i] / total;
      const a1 = lens[i + 1] / total;
      const v0 = pushVertex(ex1 + nx, ey1 + ny, color, alpha, a0, pl, sp, sd, 1);
      const v1 = pushVertex(ex1 - nx, ey1 - ny, color, alpha, a0, pl, sp, sd, -1);
      const v2 = pushVertex(ex2 + nx, ey2 + ny, color, alpha, a1, pl, sp, sd, 1);
      const v3 = pushVertex(ex2 - nx, ey2 - ny, color, alpha, a1, pl, sp, sd, -1);
      idx.push(v0, v1, v2, v2, v1, v3);
    }
  };

  const addDot = (
    cx: number,
    cy: number,
    r: number,
    color: [number, number, number],
    alpha: number,
    sd: number,
  ) => {
    const v0 = pushVertex(cx, cy - r, color, alpha, 0, 0, 0, sd, 0);
    const v1 = pushVertex(cx + r, cy, color, alpha, 0, 0, 0, sd, 0);
    const v2 = pushVertex(cx, cy + r, color, alpha, 0, 0, 0, sd, 0);
    const v3 = pushVertex(cx - r, cy, color, alpha, 0, 0, 0, sd, 0);
    idx.push(v0, v1, v2, v0, v2, v3);
  };

  /* One ring style for every terminal pad: outer ring + small centre dot. */
  const addRing = (
    cx: number,
    cy: number,
    r: number,
    width: number,
    color: [number, number, number],
    alpha: number,
    sd: number,
  ) => {
    const pts: number[][] = [];
    const seg = 18;
    for (let i = 0; i < seg; i += 1) {
      const a = (i / seg) * Math.PI * 2;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    pts.push(pts[0]);
    addRibbon(pts, width, color, alpha, 0, 0, sd);
    addDot(cx, cy, 0.0046, color, Math.min(1, alpha * 1.15), sd);
  };

  const S = 0.0385; // parallel lane pitch (~11px on desktop)
  const LINEW = 0.00465; // single trace width (~1.25px on desktop)
  const PAD_R = 0.019;
  const PAD_W = 0.0042;
  const CH = 0.06; // 45° chamfer
  const RX = 0.802;
  const RY = 1.0;

  const IVORY: [number, number, number] = [0.86, 0.87, 0.84];
  const YELLOW_MID: [number, number, number] = [0.95, 0.78, 0.13];
  const YELLOW_LIVE: [number, number, number] = [0.98, 0.84, 0.36];

  let seedCounter = 0.17;
  const nextSeed = () => {
    seedCounter = (seedCounter + 0.137) % 1;
    return seedCounter;
  };

  type LineStyle = 'neutral' | 'medium' | 'live';

  const addLine = (pts: number[][], style: LineStyle) => {
    const color = style === 'live' ? YELLOW_LIVE : style === 'medium' ? YELLOW_MID : IVORY;
    const alpha =
      style === 'live'
        ? 0.8 + rng() * 0.1
        : style === 'medium'
          ? 0.5 + rng() * 0.08
          : 0.2 + rng() * 0.1;
    const pl = style === 'live' ? 1 : 0;
    const sp = style === 'live' ? 0.045 + rng() * 0.025 : 0;
    const sd = nextSeed();
    addRibbon(pts, LINEW, color, alpha, pl, sp, sd);
    const [ex, ey] = pts[pts.length - 1];
    addRing(
      ex,
      ey,
      PAD_R,
      PAD_W,
      color,
      Math.min(1, style === 'live' ? 0.95 : alpha * 1.15 + 0.04),
      sd,
    );
  };

  const rimX = (y: number) => {
    const c = Math.min(1, Math.abs(y) / RY);
    return RX * Math.sqrt(Math.max(0, 1 - c * c));
  };

  const addHorizontalBus = (
    rimYs: number[],
    styles: LineStyle[],
    shiftLanes: number,
    xJog: number,
    colX: number,
  ) => {
    rimYs.forEach((ry, i) => {
      const startX = rimX(ry) - 0.07;
      let pts: number[][];
      if (shiftLanes === 0) {
        pts = [
          [startX, ry],
          [colX, ry],
        ];
      } else {
        const dy = shiftLanes * S;
        const dx = Math.abs(dy);
        pts = [
          [startX, ry],
          [xJog, ry],
          [xJog + dx, ry + dy],
          [colX, ry + dy],
        ];
      }
      addLine(pts, styles[i]);
    });
  };

  const addVerticalTop = (rimYs: number[], lanesX: number[], styles: LineStyle[], endRowY: number) => {
    rimYs.forEach((ry, i) => {
      const lx = lanesX[i];
      const startX = rimX(ry) - 0.07;
      addLine(
        [
          [startX, ry],
          [lx - CH, ry],
          [lx, ry + CH],
          [lx, endRowY],
        ],
        styles[i],
      );
    });
  };

  const addVerticalBottom = (rimYs: number[], lanesX: number[], styles: LineStyle[], endRowY: number) => {
    rimYs.forEach((ry, i) => {
      const lx = lanesX[i];
      const startX = rimX(ry) - 0.07;
      addLine(
        [
          [startX, ry],
          [lx - CH, ry],
          [lx, ry - CH],
          [lx, endRowY],
        ],
        styles[i],
      );
    });
  };

  const lane = (n: number) => n * S;

  /* ---- middle band: horizontal buses fanning out from the right rim ---- */
  addHorizontalBus(
    [lane(-2), lane(-1), lane(0), lane(1), lane(2)],
    ['neutral', 'neutral', 'medium', 'neutral', 'neutral'],
    0,
    0.86,
    1.5,
  );
  addHorizontalBus(
    [lane(4), lane(5), lane(6), lane(7)],
    ['live', 'live', 'live', 'live'],
    2,
    0.84,
    1.36,
  );
  addHorizontalBus(
    [lane(11), lane(12), lane(13)],
    ['neutral', 'neutral', 'neutral'],
    0,
    0.86,
    1.5,
  );
  addHorizontalBus(
    [lane(-4), lane(-5), lane(-6), lane(-7)],
    ['medium', 'neutral', 'neutral', 'neutral'],
    -2,
    0.86,
    1.36,
  );
  addHorizontalBus(
    [lane(-11), lane(-12), lane(-13)],
    ['live', 'live', 'live'],
    -2,
    0.88,
    1.23,
  );

  /* ---- top-right group: nested L-buses rising above the hemisphere ---- */
  const topRim = Array.from({ length: 10 }, (_, i) => 0.9865 - i * S);
  const topLanes = Array.from({ length: 10 }, (_, i) => 1.03 + i * S);
  addVerticalTop(topRim.slice(0, 4), topLanes.slice(0, 4), ['live', 'live', 'live', 'live'], 1.28);
  addVerticalTop(
    topRim.slice(4, 8),
    topLanes.slice(4, 8),
    ['neutral', 'medium', 'neutral', 'neutral'],
    1.36,
  );
  addVerticalTop(topRim.slice(8, 10), topLanes.slice(8, 10), ['medium', 'neutral'], 1.18);

  /* ---- bottom-right group: mirrored vertical buses below ---- */
  const bottomRim = Array.from({ length: 10 }, (_, i) => -(0.9865 - i * S));
  const bottomLanes = Array.from({ length: 10 }, (_, i) => 1.03 + i * S);
  addVerticalBottom(
    bottomRim.slice(0, 4),
    bottomLanes.slice(0, 4),
    ['neutral', 'neutral', 'medium', 'neutral'],
    -1.28,
  );
  addVerticalBottom(
    bottomRim.slice(4, 8),
    bottomLanes.slice(4, 8),
    ['neutral', 'medium', 'neutral', 'neutral'],
    -1.36,
  );
  addVerticalBottom(bottomRim.slice(8, 10), bottomLanes.slice(8, 10), ['neutral', 'medium'], -1.18);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute('aColor', new THREE.Float32BufferAttribute(col, 3));
  geometry.setAttribute('aBase', new THREE.Float32BufferAttribute(base, 1));
  geometry.setAttribute('aAlong', new THREE.Float32BufferAttribute(along, 1));
  geometry.setAttribute('aPulse', new THREE.Float32BufferAttribute(pulse, 1));
  geometry.setAttribute('aSpeed', new THREE.Float32BufferAttribute(speed, 1));
  geometry.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 1));
  geometry.setAttribute('aEdge', new THREE.Float32BufferAttribute(edge, 1));
  geometry.setIndex(idx);
  return geometry;
}

/* ------------------------------- scene -------------------------------- */

export async function createNeuralBrain(
  canvas: HTMLCanvasElement,
  { reduced = false, light = false, appear = false }: NeuralBrainOptions = {},
): Promise<NeuralBrainScene> {
  const data = await loadBrainMesh();

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(0x050608, 1);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 40);

  const pcbTexture = createPcbTexture();
  pcbTexture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());

  const bgUniforms = {
    uCenter: { value: new THREE.Vector2(0.7, 0.5) },
    uRes: { value: new THREE.Vector2(1, 1) },
    uTime: { value: 0 },
    uMirror: { value: 1 },
  };
  const backdropGeometry = new THREE.PlaneGeometry(2, 2);
  const backdropMaterial = new THREE.ShaderMaterial({
    uniforms: bgUniforms,
    vertexShader: BG_VERTEX,
    fragmentShader: BG_FRAGMENT,
    depthTest: false,
    depthWrite: false,
  });
  const backdrop = new THREE.Mesh(backdropGeometry, backdropMaterial);
  backdrop.frustumCulled = false;
  backdrop.renderOrder = -10;
  scene.add(backdrop);

  const uniforms = {
    uTime: { value: 0 },
    uAppear: { value: appear && !reduced ? 0 : 1 },
    uLight: { value: new THREE.Vector3(-0.28, 0.55, 0.78).normalize() },
    uPcb: { value: pcbTexture },
    uTraceScale: { value: 1 },
    uTraceOpacity: { value: 1 },
  };

  /* Circuit traces fan out behind the digital (right) hemisphere. */
  const circuitGeometry = buildCircuitGeometry();
  const circuitMaterial = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: CIRCUIT_VERTEX,
    fragmentShader: CIRCUIT_FRAGMENT,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
  });
  const circuit = new THREE.Mesh(circuitGeometry, circuitMaterial);
  circuit.frustumCulled = false;
  circuit.renderOrder = 0;
  scene.add(circuit);

  /* Split-brain specimen (left organic, right PCB). */
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(data.positions, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(data.normals, 3));
  geometry.setAttribute('aCurv', new THREE.BufferAttribute(data.curv, 1));
  geometry.setIndex(new THREE.BufferAttribute(data.indices, 1));

  const brainMaterial = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: BRAIN_VERTEX,
    fragmentShader: BRAIN_FRAGMENT,
    depthWrite: false,
    depthTest: false,
  });

  const root = new THREE.Group();
  root.rotation.order = 'YXZ';
  const brain = new THREE.Mesh(geometry, brainMaterial);
  brain.frustumCulled = false;
  brain.renderOrder = 1;
  root.add(brain);
  scene.add(root);

  /* bloom pipeline: raw scene + additive glow, output straight to canvas */
  const composerTarget = new THREE.WebGLRenderTarget(1, 1, {
    type: THREE.HalfFloatType,
    samples: 4,
  });
  const composer = new EffectComposer(renderer, composerTarget);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.28, 0.42, 0.7);
  composer.addPass(bloom);

  /* --------------------- projected bounds at rest ----------------------- */

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < data.count; i += 1) {
    const x = data.positions[i * 3];
    const y = data.positions[i * 3 + 1];
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const fitWidth = (maxX - minX) * 1.06;
  const fitHeight = (maxY - minY) * 1.08;
  const FOV_TAN = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));

  /* --------------------------- pointer parallax ------------------------- */

  const pointer = { x: 0, y: 0 };
  const onPointerMove = (event: PointerEvent) => {
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -((event.clientY / window.innerHeight) * 2 - 1);
  };
  const onPointerLeave = () => {
    pointer.x = 0;
    pointer.y = 0;
  };
  if (!reduced && !light) {
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerLeave, { passive: true });
    window.addEventListener('blur', onPointerLeave);
  }

  /* ------------------------------- loop --------------------------------- */

  let raf = 0;
  let running = false;
  let disposed = false;
  let runningTime = 0;
  let lastFrame = 0;
  let appearStart = -1;
  let yaw = 0;
  let pitch = 0;
  let baseX = 0;
  let baseY = 0;
  let baseScaleX = 1;
  let mirror = false;

  /**
   * Idle "studio rig": layered motion with incommensurate periods so the
   * hero never freezes and never reads as a short loop.
   *  - key light orbits slowly (raking highlights on charcoal folds, specular
   *    catches on the yellow PCB);
   *  - the specimen floats, breathes and sways gently, while the external
   *    traces trail slightly behind for depth;
   *  - pointer parallax stays as a subtle extra on fine pointers.
   */
  function applyTransform(time: number, dt: number, immediate: boolean) {
    // In RTL the specimen is mirrored around its own centre: the charcoal
    // (creative) half faces the copy on the right, the yellow PCB half and
    // its circuit fan bleed toward the outer left edge — the exact mirror of
    // the English composition.
    const dir = mirror ? -1 : 1;

    if (reduced) {
      root.rotation.set(0, 0, 0);
      root.position.set(baseX, baseY, 0);
      root.scale.set(dir * baseScaleX, 1, 1);
      circuit.position.set(baseX, baseY, 0);
      circuit.scale.set(dir, 1, 1);
      uniforms.uLight.value
        .set(-0.28 * dir, 0.55, 0.78)
        .normalize();
      return;
    }

    const idleYaw =
      Math.sin(time * 0.19) * 0.065 + Math.sin(time * 0.073 + 1.3) * 0.034;
    const idlePitch =
      Math.sin(time * 0.15 + 0.6) * 0.032 + Math.sin(time * 0.061 + 2.1) * 0.017;
    const idleRoll =
      Math.sin(time * 0.12 + 1.1) * 0.012 + Math.sin(time * 0.047 + 0.4) * 0.005;

    const targetYaw = (idleYaw + pointer.x * 0.13) * dir;
    const targetPitch = idlePitch - pointer.y * 0.07;
    if (immediate) {
      yaw = targetYaw;
      pitch = targetPitch;
    } else {
      const ease = 1 - Math.exp(-dt * 3.2);
      yaw += (targetYaw - yaw) * ease;
      pitch += (targetPitch - pitch) * ease;
    }
    root.rotation.set(pitch, yaw, (idleRoll + pointer.x * 0.008) * dir);

    // Slow float and breath; the copper traces lag behind for micro-depth.
    const floatX =
      (Math.sin(time * 0.11 + 0.8) * 0.012 + Math.sin(time * 0.052 + 2.2) * 0.007) *
      dir;
    const floatY =
      Math.sin(time * 0.137 + 0.3) * 0.014 + Math.sin(time * 0.059 + 1.7) * 0.006;
    const breath =
      1 + Math.sin(time * 0.21) * 0.008 + Math.sin(time * 0.083 + 1.1) * 0.004;

    root.position.set(baseX + floatX, baseY + floatY, 0);
    root.scale.set(dir * baseScaleX * breath, breath, 1);
    circuit.position.set(baseX + floatX * 0.58, baseY + floatY * 0.58, 0);
    circuit.scale.set(
      dir * (1 + (breath - 1) * 0.45),
      1 + (breath - 1) * 0.45,
      1,
    );

    // Studio key light drifting slowly around the specimen.
    const lx =
      (-0.24 + Math.sin(time * 0.13) * 0.46 + Math.sin(time * 0.057) * 0.16) *
      dir;
    const ly = 0.55 + Math.sin(time * 0.097) * 0.1 + Math.sin(time * 0.041 + 1.0) * 0.04;
    uniforms.uLight.value.set(lx, ly, 0.78).normalize();
  }

  function resize() {
    const width = canvas.clientWidth || 1;
    const height = canvas.clientHeight || 1;
    const dpr = Math.min(window.devicePixelRatio || 1, light ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    composer.setPixelRatio(dpr);
    composer.setSize(width, height);

    const aspect = width / height;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();

    const canvasRect = canvas.getBoundingClientRect();
    const anchor = document.getElementById('hero-visual');
    const anchorRect = anchor?.getBoundingClientRect();
    const innerRect = document.getElementById('hero-inner')?.getBoundingClientRect();
    const titleEl = document.getElementById('hero-title');
    const bodyEl = document.getElementById('hero-body');
    const stacked = window.matchMedia('(max-width: 1023px)').matches;
    const isRtl = getComputedStyle(document.documentElement).direction === 'rtl';
    mirror = isRtl;
    bgUniforms.uMirror.value = isRtl ? 0 : 1;

    let rectW = width * 0.46;
    let rectH = height * 0.66;
    let centerX = width * 0.7;
    let centerY = height * 0.5;
    if (anchorRect && anchorRect.width > 4 && anchorRect.height > 4) {
      rectW = anchorRect.width;
      rectH = anchorRect.height;
      centerX = anchorRect.left + anchorRect.width / 2 - canvasRect.left;
      centerY = anchorRect.top + anchorRect.height / 2 - canvasRect.top;
    }

    let visibleHeight: number;
    let traceScale = 0.78;
    let traceOpacity = 1.35;
    let brainScaleX = 1;

    if (stacked) {
      const zoomW = 0.8;
      const zoomH = 0.98;
      const fillW = (rectW / width) * zoomW;
      const fillH = (rectH / height) * zoomH;
      visibleHeight = Math.max(fitHeight / fillH, fitWidth / (fillW * aspect));
    } else {
      /* Desktop composition is measured from the real DOM: the brain and its
         trace fan-out fill the zone between the longest headline line and the
         outer margin, keeping equal visual margins and staying inside the
         header / bottom safety area on any monitor. In RTL the cluster is
         mirrored, so the traces bleed toward the left gutter and the brain
         faces the copy on the right. */
      const rtl = isRtl;
      const gutterL = innerRect ? Math.max(0, innerRect.left - canvasRect.left) : width * 0.042;
      const gutterR = innerRect ? Math.max(0, canvasRect.right - innerRect.right) : gutterL;
      const gap = Math.min(40, Math.max(24, width * 0.025));

      // Real edge of the copy column (longest headline line / body block).
      let edge = rtl ? width : 0;
      const consider = (rect: DOMRect | undefined) => {
        if (!rect || rect.width < 2) return;
        if (rtl) edge = Math.min(edge, rect.left - canvasRect.left);
        else edge = Math.max(edge, rect.right - canvasRect.left);
      };
      if (titleEl) {
        for (const line of Array.from(titleEl.children)) consider(line.getBoundingClientRect());
      }
      if (bodyEl) {
        for (const child of Array.from(bodyEl.children)) consider(child.getBoundingClientRect());
      }
      if (edge === (rtl ? width : 0)) {
        edge = rtl ? width - gutterR - rectW : gutterL + rectW;
      }

      const safeTop = 92;
      const safeBottom = 18;
      const room = Math.max(120, Math.min(centerY - safeTop, height - safeBottom - centerY));

      let zoneLeft: number;
      let zoneRight: number;
      if (!rtl) {
        zoneLeft = edge + gap;
        zoneRight = width - gutterR;
      } else {
        zoneLeft = gutterL;
        zoneRight = edge - gap;
      }
      const zoneW = Math.max(160, zoneRight - zoneLeft);

      /* Brain height equals the left content block height exactly, with the
         same left and right page margins. */
      const pxTarget = rectH * 0.5;
      const pxCap = width * 0.213;
      const px0 = zoneW / 2.146;
      const pxPerWorld = Math.max(80, Math.min(pxTarget, pxCap, px0));
      const tFill = (zoneW - 0.838 * pxPerWorld) / (1.5 * pxPerWorld);
      const tRoom = room / (1.379 * pxPerWorld);
      const T = Math.max(0.4, Math.min(1, tFill, tRoom));
      const clusterW = (0.838 + 1.5 * T) * pxPerWorld;
      // Anchor the fan-out to the balanced right margin; any spare space (on
      // short, wide monitors) opens between the copy and the specimen.
      const clusterLeft = rtl ? zoneLeft : zoneRight - clusterW;
      const clusterRight = clusterLeft + clusterW;
      centerX = rtl
        ? clusterLeft + 1.5 * T * pxPerWorld
        : clusterRight - 1.5 * T * pxPerWorld;
      traceScale = T;
      traceOpacity = T < 0.98 ? 1.15 : 1;
      brainScaleX = 1.045;
      visibleHeight = height / pxPerWorld;
    }

    camera.position.set(0, 0, visibleHeight / (2 * FOV_TAN));
    camera.lookAt(0, 0, 0);

    const pxToWorld = visibleHeight / height;
    baseX = (centerX - width / 2) * pxToWorld;
    baseY = -(centerY - height / 2) * pxToWorld;
    baseScaleX = brainScaleX;

    uniforms.uTraceScale.value = traceScale;
    uniforms.uTraceOpacity.value = traceOpacity;

    bgUniforms.uRes.value.set(width, height);
    bgUniforms.uCenter.value.set(centerX / width, 1 - centerY / height);

    applyTransform(reduced ? 0 : runningTime, 0, true);
    if (reduced) composer.render();
  }

  function renderFrame(dt: number) {
    if (!reduced) {
      runningTime += dt;
      uniforms.uTime.value = runningTime;
      bgUniforms.uTime.value = runningTime;

      if (appearStart >= 0) {
        const progress = Math.min(1, (performance.now() / 1000 - appearStart) / 1.7);
        uniforms.uAppear.value = 1 - Math.pow(1 - progress, 3);
      }
      applyTransform(runningTime, dt, false);
    } else {
      uniforms.uTime.value = 0;
      bgUniforms.uTime.value = 0;
      uniforms.uAppear.value = 1;
      root.rotation.set(0, 0, 0);
    }
    composer.render();
  }

  function frame(now: number) {
    if (!running || disposed) return;
    const dt = lastFrame ? Math.min(0.05, (now - lastFrame) / 1000) : 0.016;
    lastFrame = now;
    renderFrame(dt);
    raf = requestAnimationFrame(frame);
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  const anchorHost = document.getElementById('hero-visual');
  if (anchorHost) resizeObserver.observe(anchorHost);
  window.addEventListener('resize', resize);
  document.fonts?.ready.then(() => resize()).catch(() => {});
  resize();
  renderFrame(0);

  return {
    appear() {
      if (reduced || appearStart >= 0) return;
      appearStart = performance.now() / 1000;
    },
    setRunning(next: boolean) {
      if (next === running) return;
      running = next;
      if (!next) {
        cancelAnimationFrame(raf);
      } else if (!reduced) {
        lastFrame = 0;
        raf = requestAnimationFrame(frame);
      }
    },
    snapshot(time = 1.2) {
      const previousTime = uniforms.uTime.value;
      const previousAppear = uniforms.uAppear.value;
      const previousRotation = root.rotation.clone();
      uniforms.uTime.value = time;
      uniforms.uAppear.value = 1;
      root.rotation.set(0, 0, 0);
      composer.render();
      const result = canvas.toDataURL('image/png');
      uniforms.uTime.value = previousTime;
      uniforms.uAppear.value = previousAppear;
      root.rotation.copy(previousRotation);
      return result;
    },
    freeze(time: number) {
      running = false;
      cancelAnimationFrame(raf);
      runningTime = time;
      uniforms.uTime.value = time;
      bgUniforms.uTime.value = time;
      uniforms.uAppear.value = 1;
      applyTransform(time, 0, true);
      composer.render();
    },
    dispose() {
      disposed = true;
      running = false;
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerLeave);
      window.removeEventListener('blur', onPointerLeave);
      geometry.dispose();
      brainMaterial.dispose();
      circuitGeometry.dispose();
      circuitMaterial.dispose();
      backdropGeometry.dispose();
      backdropMaterial.dispose();
      pcbTexture.dispose();
      composerTarget.dispose();
      composer.dispose();
      renderer.dispose();
    },
  };
}
