/* ------------------------------------------------------------------ */
/* Neural wire brain — glowing connectome specimen for the hero        */
/*                                                                     */
/* Built from the baked cortical surface (brain-mesh.bin). Thousands    */
/* of sampled cortical edges form a faint mesh, curved neural tracts    */
/* sweep across the volume, a handful of thick ribbons carry travelling */
/* pulses, and bright nodes glint on the surface. Brand palette:       */
/* ivory / white cores, brand-yellow fibres and warm copper accents,   */
/* glowing additively over a solid, sculpted charcoal core. A spark    */
/* loop climbs the stem, sweeps the cortex and releases a brand star.  */
/* ------------------------------------------------------------------ */

import * as THREE from 'three';

export type ParticleBrainOptions = {
  reduced?: boolean;
  light?: boolean;
  appear?: boolean;
};

export type ParticleBrainScene = {
  appear(): void;
  setRunning(next: boolean): void;
  snapshot(time?: number): string;
  freeze(time: number): void;
  dispose(): void;
};

type BrainMesh = {
  count: number;
  tris: number;
  positions: Float32Array;
  normals: Float32Array;
  curv: Float32Array;
  indices: Uint16Array;
  prefix: Float64Array;
  totalArea: number;
};

const MESH_URL = '/assets/01-hero/brain-mesh.bin';
const FOV = 24;

const EDGE_COUNT_DESKTOP = 46000;
const EDGE_COUNT_LIGHT = 17000;
const FILAMENT_COUNT_DESKTOP = 130;
const FILAMENT_COUNT_LIGHT = 62;
const RIBBON_COUNT_DESKTOP = 12;
const RIBBON_COUNT_LIGHT = 7;
const NODE_COUNT_DESKTOP = 820;
const NODE_COUNT_LIGHT = 420;

const IVORY = new THREE.Color(1.0, 0.95, 0.84);
const WHITE = new THREE.Color(1.0, 0.985, 0.94);
const YELLOW = new THREE.Color(0.97, 0.79, 0.12);
const GOLD = new THREE.Color(1.0, 0.72, 0.22);
const COPPER = new THREE.Color(1.0, 0.5, 0.18);

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function makeRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function toWorld(x: number, y: number, z: number): [number, number, number] {
  return [y, z, x];
}

async function loadBrainMesh(): Promise<BrainMesh> {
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

  const rawPos = new Float32Array(count * 3);
  const rawNorm = new Float32Array(count * 3);
  const curv = new Float32Array(count);
  for (let i = 0; i < count; i += 1) {
    rawPos[i * 3] = view.getInt16(posBase + i * 6, true) / 32767;
    rawPos[i * 3 + 1] = view.getInt16(posBase + i * 6 + 2, true) / 32767;
    rawPos[i * 3 + 2] = view.getInt16(posBase + i * 6 + 4, true) / 32767;
    rawNorm[i * 3] = view.getInt8(normBase + i * 3) / 127;
    rawNorm[i * 3 + 1] = view.getInt8(normBase + i * 3 + 1) / 127;
    rawNorm[i * 3 + 2] = view.getInt8(normBase + i * 3 + 2) / 127;
    curv[i] = view.getUint8(curvBase + i) / 255;
  }
  const indices = new Uint16Array(buffer.slice(idxBase, idxBase + tris * 3 * 2));

  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const p = toWorld(rawPos[i * 3], rawPos[i * 3 + 1], rawPos[i * 3 + 2]);
    positions[i * 3] = p[0];
    positions[i * 3 + 1] = p[1];
    positions[i * 3 + 2] = p[2];

    /* Baked normals face inward (negative signed volume); flip outward. */
    const n = toWorld(rawNorm[i * 3], rawNorm[i * 3 + 1], rawNorm[i * 3 + 2]);
    const len = Math.hypot(n[0], n[1], n[2]) || 1;
    normals[i * 3] = -n[0] / len;
    normals[i * 3 + 1] = -n[1] / len;
    normals[i * 3 + 2] = -n[2] / len;
  }

  /* Triangle area prefix for area-weighted surface sampling. */
  const prefix = new Float64Array(tris + 1);
  for (let t = 0; t < tris; t += 1) {
    const ia = indices[t * 3] * 3;
    const ib = indices[t * 3 + 1] * 3;
    const ic = indices[t * 3 + 2] * 3;
    const e1x = positions[ib] - positions[ia];
    const e1y = positions[ib + 1] - positions[ia + 1];
    const e1z = positions[ib + 2] - positions[ia + 2];
    const e2x = positions[ic] - positions[ia];
    const e2y = positions[ic + 1] - positions[ia + 1];
    const e2z = positions[ic + 2] - positions[ia + 2];
    const cx = e1y * e2z - e1z * e2y;
    const cy = e1z * e2x - e1x * e2z;
    const cz = e1x * e2y - e1y * e2x;
    prefix[t + 1] = prefix[t] + 0.5 * Math.hypot(cx, cy, cz);
  }

  return { count, tris, positions, normals, curv, indices, prefix, totalArea: prefix[tris] };
}

/* ----------------------------- shaders ------------------------------- */

const SPARK_FIELD_GLSL = `
uniform float uSpark;
uniform float uSparkAmp;

float sparkField(vec3 p) {
  float w = clamp(length(p - vec3(0.13, -1.0, -0.14)) / 1.8, 0.0, 1.0);
  float d = (w - uSpark) / 0.06;
  float front = exp(-d * d);
  float tail = exp(-max(-d, 0.0) * 1.7) * 0.22 * step(d, 0.0);
  return clamp((front + tail) * uSparkAmp, 0.0, 2.2);
}
`;

const SHIMMER_GLSL = `
uniform float uShim;
uniform float uTime;
uniform vec2 uPointer;

float shimmerAt(vec3 p) {
  float sweep = dot(p, vec3(0.58, 0.72, 0.34)) * 2.3 - uTime * 0.55 + dot(uPointer, vec2(1.5, 1.0));
  float band = 0.5 + 0.5 * sin(sweep);
  return pow(band, 4.2) * uShim;
}
`;

const EDGE_VERTEX = `
attribute vec3 aColor;
attribute float aSeed;

uniform float uAppear;
uniform float uCamDist;
${SPARK_FIELD_GLSL}
${SHIMMER_GLSL}

varying vec3 vColor;
varying float vAlpha;

void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  float depthMul = mix(0.6, 1.12, smoothstep(-0.85, 0.85, mv.z + uCamDist));

  vec3 nView = normalize(normalMatrix * normal);
  vec3 viewDir = normalize(-mv.xyz);
  float facing = dot(nView, viewDir);
  float front = smoothstep(-0.25, 0.4, facing);
  float vis = mix(0.05, 1.0, front);
  float rim = pow(1.0 - abs(facing), 2.3);

  float shimmer = 0.72 + 0.28 * sin(
    uTime * (0.55 + aSeed * 1.7) + aSeed * 6.2831 + position.y * 2.0
  );
  float shim = shimmerAt(position);
  float gate = smoothstep(0.2, 0.8, 0.5 + 0.5 * sin(aSeed * 41.0 + 1.3));
  float spark = sparkField(position) * (0.18 + 0.82 * gate);
  vec3 sparkCol = vec3(1.0, 0.82, 0.36);

  vec3 col = aColor * depthMul * (shimmer + rim * 0.72);
  col += sparkCol * (shim * 0.14 + spark * 0.26) * (0.3 + 0.7 * front);
  vColor = col;
  vAlpha = uAppear * (
    vis * (0.55 + 0.45 * shimmer)
    + rim * 0.42
    + vis * (shim * 0.1 + spark * 0.22)
  );
}
`;

const EDGE_FRAGMENT = `
varying vec3 vColor;
varying float vAlpha;

void main() {
  gl_FragColor = vec4(vColor, vAlpha);
}
`;

const FILAMENT_VERTEX = `
attribute vec3 aColor;
attribute float aSeed;
attribute float aT;

uniform float uAppear;
uniform float uCamDist;
uniform float uPulseRate;
${SPARK_FIELD_GLSL}
${SHIMMER_GLSL}

varying vec3 vColor;
varying float vAlpha;
varying float vT;
varying float vSeed;

void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  float depthMul = mix(0.62, 1.12, smoothstep(-0.85, 0.85, mv.z + uCamDist));

  float pulse = smoothstep(
    0.86, 1.0,
    sin(
      aT * 16.0
      - uTime * (1.5 + aSeed * 1.3) * uPulseRate
      + aSeed * 6.2831
      + dot(uPointer, vec2(1.4, 0.8))
    ) * 0.5 + 0.5
  );
  float twinkle = 0.82 + 0.18 * sin(uTime * 0.85 + aSeed * 6.2831 + aT * 9.0);
  float shim = shimmerAt(position);
  float spark = sparkField(position);
  vec3 base = aColor * depthMul * twinkle * (0.86 + 0.62 * pulse);
  vColor = base * (1.0 + shim * 0.4) + vec3(1.0, 0.84, 0.4) * spark * 0.55;
  vAlpha = uAppear * (1.0 + shim * 0.08 + spark * 0.24);
  vT = aT;
  vSeed = aSeed;
}
`;

const FILAMENT_FRAGMENT = `
uniform float uReveal;
uniform float uTime;

varying vec3 vColor;
varying float vAlpha;
varying float vT;
varying float vSeed;

void main() {
  if (vT > uReveal) discard;
  gl_FragColor = vec4(vColor, vAlpha * 0.86);
}
`;

const RIBBON_VERTEX = `
attribute vec3 aColor;
attribute float aSeed;
attribute float aT;
attribute float aSide;

uniform float uCamDist;
uniform float uPulseRate;
${SPARK_FIELD_GLSL}
${SHIMMER_GLSL}

varying vec3 vColor;
varying float vAlpha;
varying float vT;
varying float vSide;

void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  float depthMul = mix(0.62, 1.12, smoothstep(-0.85, 0.85, mv.z + uCamDist));

  float pulse = smoothstep(
    0.88, 1.0,
    sin(
      aT * 13.0
      - uTime * (1.35 + aSeed * 1.2) * uPulseRate
      + aSeed * 6.2831
      + dot(uPointer, vec2(1.2, 0.7))
    ) * 0.5 + 0.5
  );
  float twinkle = 0.88 + 0.12 * sin(uTime * 0.7 + aSeed * 6.2831 + aT * 7.0);
  float shim = shimmerAt(position);
  float spark = sparkField(position);
  vColor = aColor * depthMul * twinkle * (0.88 + 0.6 * pulse) * (1.0 + shim * 0.36)
    + vec3(1.0, 0.84, 0.4) * spark * 0.62;
  vAlpha = 1.0 + shim * 0.07 + spark * 0.18;
  vT = aT;
  vSide = aSide;
}
`;

const RIBBON_FRAGMENT = `
uniform float uReveal;
uniform float uAppear;

varying vec3 vColor;
varying float vAlpha;
varying float vT;
varying float vSide;

void main() {
  if (vT > uReveal) discard;
  float profile = exp(-vSide * vSide * 4.2);
  float core = exp(-vSide * vSide * 12.0);
  float a = profile * uAppear * vAlpha;
  if (a < 0.012) discard;
  vec3 col = vColor * (0.72 + 0.45 * core);
  gl_FragColor = vec4(col, clamp(a, 0.0, 1.6));
}
`;

const NODE_VERTEX = `
attribute vec3 aColor;
attribute float aSeed;
attribute float aSize;

uniform float uAppear;
uniform float uDpr;
uniform float uSizeScale;
uniform float uCamDist;
${SPARK_FIELD_GLSL}
${SHIMMER_GLSL}

varying vec3 vColor;
varying float vAlpha;

void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  float depthMul = mix(0.66, 1.12, smoothstep(-0.85, 0.85, mv.z + uCamDist));

  float tw = 0.62 + 0.38 * sin(uTime * (0.75 + aSeed * 1.7) + aSeed * 6.2831);
  float shim = shimmerAt(position);
  float gate = step(0.32, fract(aSeed * 13.7));
  float spark = clamp(sparkField(position), 0.0, 1.4) * gate;
  float attn = smoothstep(-0.1, 0.85, dot(position.xy, uPointer) * 0.9) * length(uPointer);

  float grow = 1.0 + shim * 0.16 + attn * 0.3 + spark * 0.85;
  gl_PointSize = clamp(
    aSize * uDpr * uSizeScale * (0.78 + 0.32 * tw) * grow
      * mix(0.82, 1.0, (depthMul - 0.66) / 0.46),
    2.0,
    64.0
  );
  vec3 col = aColor * depthMul * (0.7 + 0.65 * tw + attn * 0.5) * (1.0 + shim * 0.3);
  col = mix(col, vec3(1.0, 0.88, 0.5) * 1.22, clamp(spark * 0.55, 0.0, 0.65));
  vColor = col;
  vAlpha = uAppear * (0.55 + 0.45 * tw + attn * 0.28 + spark * 0.2);
}
`;

const NODE_FRAGMENT = `
varying vec3 vColor;
varying float vAlpha;

void main() {
  vec2 q = gl_PointCoord - 0.5;
  float d = length(q) * 2.0;
  if (d > 1.0) discard;
  float core = smoothstep(1.0, 0.22, d);
  float halo = pow(max(0.0, 1.0 - d), 2.4) * 0.5;
  gl_FragColor = vec4(vColor, (core * 0.9 + halo) * vAlpha);
}
`;

const AURA_VERTEX = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const AURA_FRAGMENT = `
varying vec2 vUv;
uniform float uAppear;
uniform float uTime;
uniform float uAuraKick;

void main() {
  vec2 p = (vUv - 0.5) * 2.0;
  float d = length(p);
  float a = pow(max(0.0, 1.0 - d), 2.6) * 0.16;
  float breathe = 0.87 + 0.13 * sin(uTime * 0.5);
  vec3 col = mix(vec3(0.95, 0.58, 0.16), vec3(0.98, 0.78, 0.2), smoothstep(0.2, 0.9, d));
  gl_FragColor = vec4(col * a * breathe * (1.0 + uAuraKick * 0.9) * uAppear, 1.0);
}
`;

const CORE_VERTEX = `
attribute vec3 aBary;
attribute float aCurv;

varying vec3 vNormal;
varying vec3 vViewPos;
varying vec3 vLocal;
varying vec3 vBary;
varying float vCurv;

void main() {
  vLocal = position;
  vBary = aBary;
  vCurv = aCurv;
  vNormal = normalize(normalMatrix * normal);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vViewPos = mv.xyz;
  gl_Position = projectionMatrix * mv;
}
`;

const CORE_FRAGMENT = `
uniform float uAppear;
uniform float uAuraKick;
${SPARK_FIELD_GLSL}
${SHIMMER_GLSL}

varying vec3 vNormal;
varying vec3 vViewPos;
varying vec3 vLocal;
varying vec3 vBary;
varying float vCurv;

void main() {
  vec3 n = normalize(vNormal);
  vec3 viewDir = normalize(-vViewPos);
  float key = max(dot(n, normalize(vec3(-0.42, 0.52, 0.74))), 0.0);
  float fill = max(dot(n, normalize(vec3(0.55, -0.25, 0.8))), 0.0);
  float ndv = max(dot(n, viewDir), 0.0);
  float crest = 1.0 - smoothstep(0.28, 0.7, vCurv);

  /* deep ceramic core: near-black charcoal with warm copper undertones */
  vec3 deepCol = vec3(0.02, 0.019, 0.028);
  vec3 litCol = vec3(0.085, 0.058, 0.04);
  vec3 warmCol = vec3(0.18, 0.11, 0.05);
  vec3 base = mix(deepCol, litCol, 0.18 + 0.82 * key);
  base += warmCol * (0.3 + 0.7 * key) * mix(0.22, 1.0, crest) * 0.62;
  base *= mix(0.4, 1.15, crest);
  base += vec3(0.018, 0.016, 0.018) * fill;

  float pulse = 0.5 + 0.5 * sin(vLocal.y * 3.6 + vLocal.x * 2.2 - uTime * 0.65);
  base *= 0.92 + 0.12 * pulse;

  /* warm translucent rim along the cortex edge */
  float rim = pow(1.0 - ndv, 2.4);
  vec3 rimCol = mix(vec3(0.95, 0.55, 0.16), vec3(0.98, 0.8, 0.24), crest);
  vec3 col = base + rimCol * rim * 0.55;

  /* travelling light: slow cortical sheen + spark wave + release kick */
  float shim = shimmerAt(vLocal);
  float spark = sparkField(vLocal);
  vec3 lightCol = vec3(1.0, 0.8, 0.32);
  col += lightCol * shim * 0.06 * (0.35 + 0.65 * crest) * (0.45 + 0.55 * key);
  col += lightCol * spark * (0.08 + 0.22 * crest) * (0.4 + 0.6 * key);
  col += vec3(1.0, 0.72, 0.26) * uAuraKick * 0.1 * (0.35 + 0.65 * crest);

  /* fine cortical micro-wire traced along the mesh edges */
  float edgeMin = min(min(vBary.x, vBary.y), vBary.z);
  float wire = 1.0 - smoothstep(0.0, 0.115, edgeMin);
  float face = key * 0.75 + 0.25;
  vec3 wireCol = mix(vec3(0.82, 0.46, 0.16), vec3(0.98, 0.8, 0.28), crest);
  col += wireCol * wire * (0.08 + 0.38 * rim + 0.2 * crest + spark * 0.42 + shim * 0.18) * face;

  gl_FragColor = vec4(col * uAppear, uAppear);
}
`;

const QUAD_VERTEX = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const BRIGHT_FRAGMENT = `
uniform sampler2D tScene;
uniform float uThreshold;
uniform float uKnee;
varying vec2 vUv;

void main() {
  vec3 c = texture2D(tScene, vUv).rgb;
  float lum = max(c.r, max(c.g, c.b));
  float w = smoothstep(uThreshold, uThreshold + uKnee, lum);
  gl_FragColor = vec4(c * w, 1.0);
}
`;

const BLUR_FRAGMENT = `
uniform sampler2D tDiffuse;
uniform vec2 uDir;
varying vec2 vUv;

void main() {
  vec3 sum = texture2D(tDiffuse, vUv).rgb * 0.227027;
  sum += texture2D(tDiffuse, vUv + uDir * 1.384615).rgb * 0.316216;
  sum += texture2D(tDiffuse, vUv - uDir * 1.384615).rgb * 0.316216;
  sum += texture2D(tDiffuse, vUv + uDir * 3.230769).rgb * 0.070270;
  sum += texture2D(tDiffuse, vUv - uDir * 3.230769).rgb * 0.070270;
  gl_FragColor = vec4(sum, 1.0);
}
`;

const COMPOSITE_FRAGMENT = `
uniform sampler2D tScene;
uniform sampler2D tBloom;
uniform float uBloom;
varying vec2 vUv;

void main() {
  vec4 s = texture2D(tScene, vUv);
  vec3 b = texture2D(tBloom, vUv).rgb * uBloom;
  vec3 col = s.rgb + b;
  float lum = max(col.r, max(col.g, col.b));
  /* Premultiplied output: the solid core stays opaque, the glow adds light
     over whatever sits behind the transparent canvas. */
  float a = clamp(max(s.a, lum), 0.0, 1.0);
  gl_FragColor = vec4(col, a);
}
`;

const SPARK_VERTEX = `
attribute float aLag;
attribute float aSeed;
attribute float aSize;
attribute float aHead;

uniform float uTime;
uniform float uDpr;
uniform float uSizeScale;
uniform vec3 uSparkP0;
uniform vec3 uSparkP1;
uniform vec3 uSparkP2;
uniform float uSparkT;
uniform float uSparkEnergy;

varying vec3 vColor;
varying float vAlpha;
varying float vHead;
varying float vSeed;

vec3 sparkBezier(float u) {
  float v = 1.0 - u;
  return v * v * uSparkP0 + 2.0 * v * u * uSparkP1 + u * u * uSparkP2;
}

void main() {
  float u = clamp(uSparkT - aLag, 0.0, 1.0);
  float ease = 1.0 - pow(1.0 - u, 2.1);
  vec3 pos = sparkBezier(ease);
  pos.y += sin(uTime * 2.1 + aSeed * 6.2831 + u * 9.0) * 0.016 * (1.0 - aHead);

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;

  float born = smoothstep(0.0, 0.05, uSparkT);
  float emitted = aHead > 0.5 ? 1.0 : smoothstep(aLag, aLag + 0.045, uSparkT);
  float fadeOut = 1.0 - smoothstep(0.76, 1.02, uSparkT);
  float lagFade = aHead > 0.5 ? 1.0 : clamp(1.0 - aLag / 0.3, 0.0, 1.0);
  float twinkle = 0.72 + 0.28 * sin(uTime * 5.0 + aSeed * 31.0 + aLag * 40.0);

  vec3 headCol = vec3(1.0, 0.94, 0.76);
  vec3 midCol = vec3(1.0, 0.79, 0.26);
  vec3 tailCol = vec3(1.0, 0.5, 0.16);
  vec3 trailCol = mix(tailCol, midCol, smoothstep(0.02, 0.14, 1.0 - aLag / 0.26));
  vColor = aHead > 0.5 ? headCol : trailCol * twinkle;
  vAlpha = uSparkEnergy * born * emitted * fadeOut * lagFade * (aHead > 0.5 ? 1.0 : 0.9);
  vHead = aHead;
  vSeed = aSeed;

  float headLife = (0.84 + 0.16 * sin(uTime * 2.6))
    * smoothstep(0.0, 0.07, uSparkT)
    * (1.0 - 0.4 * smoothstep(0.7, 1.0, uSparkT));
  float size = aHead > 0.5 ? aSize * headLife : aSize;
  gl_PointSize = clamp(size * uDpr * uSizeScale, 2.0, 96.0);
}
`;

const SPARK_FRAGMENT = `
uniform float uTime;

varying vec3 vColor;
varying float vAlpha;
varying float vHead;
varying float vSeed;

void main() {
  vec2 q = (gl_PointCoord - 0.5) * 2.0;
  float r = length(q);
  if (r > 1.0) discard;

  if (vHead > 0.5) {
    float ang = uTime * 0.55 + vSeed * 6.2831;
    float c = cos(ang);
    float s = sin(ang);
    vec2 p = vec2(c * q.x - s * q.y, s * q.x + c * q.y);
    float ax = abs(p.x);
    float ay = abs(p.y);
    float dStar = sqrt(ax) + sqrt(ay);
    float star = 1.0 - smoothstep(0.4, 1.08, dStar);
    float core = exp(-r * r * 9.0);
    float halo = pow(max(0.0, 1.0 - r), 3.0) * 0.42;
    float shape = clamp(star * 1.05 + core * 0.95 + halo, 0.0, 1.35);
    if (shape < 0.008) discard;
    vec3 col = mix(vec3(1.0, 0.78, 0.3), vec3(1.0, 0.98, 0.92), clamp(core + star * 0.3, 0.0, 1.0));
    gl_FragColor = vec4(col * vColor, shape * vAlpha);
  } else {
    float dotShape = exp(-r * r * 5.5);
    float halo = pow(max(0.0, 1.0 - r), 2.2) * 0.4;
    float shape = clamp(dotShape + halo, 0.0, 1.0);
    if (shape < 0.01) discard;
    gl_FragColor = vec4(vColor, shape * vAlpha);
  }
}
`;

/* -------------------------- geometry builders ------------------------- */

type SamplePoint = {
  pos: THREE.Vector3;
  normal: THREE.Vector3;
  curv: number;
};

function sampleSurface(mesh: BrainMesh, rng: () => number): SamplePoint {
  const { tris, positions, normals, curv, indices, prefix, totalArea } = mesh;
  const pick = rng() * totalArea;
  let lo = 0;
  let hi = tris;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (prefix[mid] <= pick) lo = mid;
    else hi = mid;
  }
  const t = lo;
  const a = indices[t * 3];
  const b = indices[t * 3 + 1];
  const c = indices[t * 3 + 2];
  const r1 = Math.sqrt(rng());
  const r2 = rng();
  const w1 = 1 - r1;
  const w2 = r1 * (1 - r2);
  const w3 = r1 * r2;

  const pos = new THREE.Vector3(
    positions[a * 3] * w1 + positions[b * 3] * w2 + positions[c * 3] * w3,
    positions[a * 3 + 1] * w1 + positions[b * 3 + 1] * w2 + positions[c * 3 + 1] * w3,
    positions[a * 3 + 2] * w1 + positions[b * 3 + 2] * w2 + positions[c * 3 + 2] * w3,
  );
  const normal = new THREE.Vector3(
    normals[a * 3] * w1 + normals[b * 3] * w2 + normals[c * 3] * w3,
    normals[a * 3 + 1] * w1 + normals[b * 3 + 1] * w2 + normals[c * 3 + 1] * w3,
    normals[a * 3 + 2] * w1 + normals[b * 3 + 2] * w2 + normals[c * 3 + 2] * w3,
  );
  if (normal.lengthSq() < 1e-6) normal.set(0, 0, 1);
  normal.normalize();
  const cv = curv[a] * w1 + curv[b] * w2 + curv[c] * w3;
  return { pos, normal, curv: cv };
}

/** Pick a coherent brand colour for a point on the cortex. */
function regionColor(p: THREE.Vector3, curv: number, rng: () => number): THREE.Color {
  const nx = p.x / 0.95;
  const ny = p.y / 0.72;
  const nz = p.z / 0.78;
  const field =
    0.55 * Math.sin(nx * 2.2 + Math.sin(ny * 1.9 + 0.3) * 1.2 + 0.4) +
    0.45 * Math.sin(ny * 2.8 - nz * 1.5 + 1.3);
  const crest = 1 - smoothstep(0.32, 0.72, curv);
  const f = field + 0.42 * (crest - 0.5);

  if (f > 0.42) return YELLOW.clone().lerp(GOLD, rng() * 0.9);
  if (f < -0.62) return COPPER.clone().lerp(GOLD, rng() * 0.6);
  return IVORY.clone().lerp(WHITE, rng());
}

function filamentColor(rng: () => number): THREE.Color {
  const pick = rng();
  if (pick < 0.42) return YELLOW.clone().lerp(IVORY, rng() * 0.35);
  if (pick < 0.72) return IVORY.clone().lerp(WHITE, rng());
  if (pick < 0.9) return GOLD.clone().lerp(YELLOW, rng() * 0.6);
  return COPPER.clone().lerp(GOLD, rng() * 0.4);
}

type BuiltScene = {
  edges: THREE.BufferGeometry;
  contours: THREE.BufferGeometry;
  filaments: THREE.BufferGeometry;
  ribbons: THREE.BufferGeometry;
  nodes: THREE.BufferGeometry;
};

function buildAdjacency(mesh: BrainMesh): number[][] {
  const adj: number[][] = Array.from({ length: mesh.count }, () => []);
  for (let t = 0; t < mesh.tris; t += 1) {
    const a = mesh.indices[t * 3];
    const b = mesh.indices[t * 3 + 1];
    const c = mesh.indices[t * 3 + 2];
    adj[a].push(b, c);
    adj[b].push(c, a);
    adj[c].push(a, b);
  }
  for (let i = 0; i < adj.length; i += 1) {
    if (adj[i].length > 1) adj[i] = Array.from(new Set(adj[i]));
  }
  return adj;
}

function buildSceneGeometry(mesh: BrainMesh, light: boolean): BuiltScene {
  const rng = makeRng(0x9e3779b1);

  /* ---- 1. cortical edge mesh (faint connectome scaffold) ---- */
  const edgeTarget = light ? EDGE_COUNT_LIGHT : EDGE_COUNT_DESKTOP;
  const edgeProb = 1 - Math.sqrt(1 - edgeTarget / (mesh.tris * 1.5));
  const seen = new Set<number>();
  const ePos: number[] = [];
  const eNor: number[] = [];
  const eCol: number[] = [];
  const eSeed: number[] = [];
  let edgeCount = 0;

  for (let t = 0; t < mesh.tris && edgeCount < edgeTarget; t += 1) {
    for (let e = 0; e < 3; e += 1) {
      if (rng() > edgeProb) continue;
      const va = mesh.indices[t * 3 + e];
      const vb = mesh.indices[t * 3 + ((e + 1) % 3)];
      const lo = Math.min(va, vb);
      const hi = Math.max(va, vb);
      const key = lo * 65536 + hi;
      if (seen.has(key)) continue;
      seen.add(key);

      const mid = new THREE.Vector3(
        (mesh.positions[va * 3] + mesh.positions[vb * 3]) * 0.5,
        (mesh.positions[va * 3 + 1] + mesh.positions[vb * 3 + 1]) * 0.5,
        (mesh.positions[va * 3 + 2] + mesh.positions[vb * 3 + 2]) * 0.5,
      );
      const cv = (mesh.curv[va] + mesh.curv[vb]) * 0.5;
      const crest = 1 - smoothstep(0.32, 0.72, cv);
      const col = regionColor(mid, cv, rng);
      const bright = 0.12 + crest * 0.17 + rng() * 0.07;
      const seed = rng();

      for (const vi of [va, vb]) {
        ePos.push(mesh.positions[vi * 3], mesh.positions[vi * 3 + 1], mesh.positions[vi * 3 + 2]);
        eNor.push(mesh.normals[vi * 3], mesh.normals[vi * 3 + 1], mesh.normals[vi * 3 + 2]);
        eCol.push(col.r * bright, col.g * bright, col.b * bright);
        eSeed.push(seed);
      }
      edgeCount += 1;
      if (edgeCount >= edgeTarget) break;
    }
  }

  const edges = new THREE.BufferGeometry();
  edges.setAttribute('position', new THREE.Float32BufferAttribute(ePos, 3));
  edges.setAttribute('normal', new THREE.Float32BufferAttribute(eNor, 3));
  edges.setAttribute('aColor', new THREE.Float32BufferAttribute(eCol, 3));
  edges.setAttribute('aSeed', new THREE.Float32BufferAttribute(eSeed, 1));

  /* ---- 1b. curvature iso-lines: glowing gyri / sulci contours ---- */
  const contourLevels = [0.42, 0.57, 0.71, 0.85];
  const contourProb = light ? 0.06 : 0.125;
  const cParts: Array<{ p: THREE.Vector3; n: THREE.Vector3 }> = [];
  const cPos: number[] = [];
  const cNor: number[] = [];
  const cCol: number[] = [];
  const cSeed: number[] = [];

  const edgeCross = (
    ia: number,
    ib: number,
    ca: number,
    cb: number,
    level: number,
  ): { p: THREE.Vector3; n: THREE.Vector3 } | null => {
    if ((ca < level) === (cb < level)) return null;
    const t = clamp((level - ca) / (cb - ca || 1e-6), 0, 1);
    const p = new THREE.Vector3(
      mesh.positions[ia * 3] + (mesh.positions[ib * 3] - mesh.positions[ia * 3]) * t,
      mesh.positions[ia * 3 + 1] +
        (mesh.positions[ib * 3 + 1] - mesh.positions[ia * 3 + 1]) * t,
      mesh.positions[ia * 3 + 2] +
        (mesh.positions[ib * 3 + 2] - mesh.positions[ia * 3 + 2]) * t,
    );
    const n = new THREE.Vector3(
      mesh.normals[ia * 3] + (mesh.normals[ib * 3] - mesh.normals[ia * 3]) * t,
      mesh.normals[ia * 3 + 1] +
        (mesh.normals[ib * 3 + 1] - mesh.normals[ia * 3 + 1]) * t,
      mesh.normals[ia * 3 + 2] +
        (mesh.normals[ib * 3 + 2] - mesh.normals[ia * 3 + 2]) * t,
    );
    if (n.lengthSq() < 1e-8) n.set(0, 0, 1);
    n.normalize();
    return { p, n };
  };

  for (let li = 0; li < contourLevels.length; li += 1) {
    const level = contourLevels[li];
    for (let t = 0; t < mesh.tris; t += 1) {
      const ia = mesh.indices[t * 3];
      const ib = mesh.indices[t * 3 + 1];
      const ic = mesh.indices[t * 3 + 2];
      const ca = mesh.curv[ia];
      const cb = mesh.curv[ib];
      const cc = mesh.curv[ic];
      const mn = Math.min(ca, cb, cc);
      const mx = Math.max(ca, cb, cc);
      if (mn >= level || mx < level) continue;
      if (rng() > contourProb) continue;
      cParts.length = 0;
      const e1 = edgeCross(ia, ib, ca, cb, level);
      if (e1) cParts.push(e1);
      const e2 = edgeCross(ib, ic, cb, cc, level);
      if (e2) cParts.push(e2);
      const e3 = edgeCross(ic, ia, cc, ca, level);
      if (e3) cParts.push(e3);
      if (cParts.length !== 2) continue;
      const mid = cParts[0].p.clone().add(cParts[1].p).multiplyScalar(0.5);
      const col = regionColor(mid, level, rng);
      const bright = (li < 2 ? 0.23 : 0.15) + rng() * 0.11;
      const seed = rng();
      for (const part of cParts) {
        cPos.push(part.p.x, part.p.y, part.p.z);
        cNor.push(part.n.x, part.n.y, part.n.z);
        cCol.push(col.r * bright, col.g * bright, col.b * bright);
        cSeed.push(seed);
      }
    }
  }

  const contours = new THREE.BufferGeometry();
  contours.setAttribute('position', new THREE.Float32BufferAttribute(cPos, 3));
  contours.setAttribute('normal', new THREE.Float32BufferAttribute(cNor, 3));
  contours.setAttribute('aColor', new THREE.Float32BufferAttribute(cCol, 3));
  contours.setAttribute('aSeed', new THREE.Float32BufferAttribute(cSeed, 1));

  /* ---- 2. neural tracts: thin luminous curves + thick ribbons ---- */
  const filamentCount = light ? FILAMENT_COUNT_LIGHT : FILAMENT_COUNT_DESKTOP;
  const ribbonCount = light ? RIBBON_COUNT_LIGHT : RIBBON_COUNT_DESKTOP;
  const fPos: number[] = [];
  const fCol: number[] = [];
  const fSeed: number[] = [];
  const fT: number[] = [];

  const rPos: number[] = [];
  const rCol: number[] = [];
  const rSeed: number[] = [];
  const rT: number[] = [];
  const rSide: number[] = [];

  const curvePoints: THREE.Vector3[][] = [];

  const adj = buildAdjacency(mesh);

  const traceWalk = (walkSteps: number): THREE.Vector3[] => {
    let cur = Math.floor(rng() * mesh.count);
    let prev = -1;
    const ctrl: THREE.Vector3[] = [];
    const dir = new THREE.Vector3();
    let hasDir = false;
    for (let sIdx = 0; sIdx < walkSteps; sIdx += 1) {
      const px = mesh.positions[cur * 3];
      const py = mesh.positions[cur * 3 + 1];
      const pz = mesh.positions[cur * 3 + 2];
      const nx = mesh.normals[cur * 3];
      const ny = mesh.normals[cur * 3 + 1];
      const nz = mesh.normals[cur * 3 + 2];
      ctrl.push(new THREE.Vector3(px + nx * 0.012, py + ny * 0.012, pz + nz * 0.012));
      const neighbours = adj[cur];
      let chosen = -1;
      let bestScore = -Infinity;
      for (let j = 0; j < neighbours.length; j += 1) {
        const nb = neighbours[j];
        if (nb === prev) continue;
        const vx = mesh.positions[nb * 3] - px;
        const vy = mesh.positions[nb * 3 + 1] - py;
        const vz = mesh.positions[nb * 3 + 2] - pz;
        const len = Math.hypot(vx, vy, vz) || 1;
        let score = rng() * 0.82;
        if (hasDir) score += (vx * dir.x + vy * dir.y + vz * dir.z) / len;
        if (score > bestScore) {
          bestScore = score;
          chosen = nb;
        }
      }
      if (chosen < 0) break;
      dir
        .set(
          mesh.positions[chosen * 3] - px,
          mesh.positions[chosen * 3 + 1] - py,
          mesh.positions[chosen * 3 + 2] - pz,
        )
        .normalize();
      hasDir = true;
      prev = cur;
      cur = chosen;
    }
    return ctrl;
  };

  for (let i = 0; i < filamentCount; i += 1) {
    const isRibbon = i < ribbonCount;
    const useWalk = isRibbon ? rng() < 0.92 : rng() < 0.84;
    let ctrl: THREE.Vector3[];

    if (useWalk) {
      const walkSteps = isRibbon
        ? 25 + Math.floor(rng() * 16)
        : 14 + Math.floor(rng() * 14);
      ctrl = traceWalk(walkSteps);
      if (ctrl.length < 4) {
        const s = sampleSurface(mesh, rng);
        ctrl = [
          s.pos.clone(),
          s.pos.clone().add(new THREE.Vector3(0.08, 0.05, 0)),
          s.pos.clone().add(new THREE.Vector3(0.16, -0.02, 0)),
        ];
      }
    } else {
      const a = sampleSurface(mesh, rng);
      let b = sampleSurface(mesh, rng);
      let guard = 0;
      while (guard < 12 && a.pos.distanceTo(b.pos) < 0.6) {
        b = sampleSurface(mesh, rng);
        guard += 1;
      }
      const A = a.pos.clone();
      const B = b.pos.clone();
      const mid = A.clone().add(B).multiplyScalar(0.5);
      const inward = mid.clone().multiplyScalar(-1);
      const pull = 0.46 + rng() * 0.3;
      inward.normalize().multiplyScalar(pull);
      const jitter = () =>
        new THREE.Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).multiplyScalar(0.14);
      const c1 = A.clone().lerp(B, 0.33).add(inward).add(jitter());
      const c2 = A.clone().lerp(B, 0.67).add(inward.clone().multiplyScalar(1.06)).add(jitter());
      ctrl = [A, c1, c2, B];
    }

    const curve = new THREE.CatmullRomCurve3(ctrl, false, 'centripetal');
    const sampleCount = isRibbon ? 48 : 32;
    const pts = curve.getPoints(sampleCount);
    curvePoints.push(pts);

    const baseCol = isRibbon
      ? rng() < 0.6
        ? YELLOW.clone().lerp(rng() < 0.42 ? WHITE : IVORY, rng() * 0.34)
        : IVORY.clone().lerp(WHITE, rng())
      : filamentColor(rng);
    const bright = isRibbon ? 0.5 + rng() * 0.26 : 0.25 + rng() * 0.3;
    const seed = rng();

    if (!isRibbon) {
      for (let s = 0; s < pts.length - 1; s += 1) {
        for (const idx of [s, s + 1]) {
          const p = pts[idx];
          fPos.push(p.x, p.y, p.z);
          fCol.push(baseCol.r * bright, baseCol.g * bright, baseCol.b * bright);
          fSeed.push(seed);
          fT.push(idx / (pts.length - 1));
        }
      }
    } else {
      const width = 0.0034 + rng() * 0.0044;
      for (let s = 0; s < pts.length - 1; s += 1) {
        const p0 = pts[s];
        const p1 = pts[s + 1];
        const tan = p1.clone().sub(p0).normalize();
        const perp = new THREE.Vector3(-tan.y, tan.x, 0);
        if (perp.lengthSq() < 1e-6) perp.set(0, 1, 0);
        perp.normalize();
        const t0 = s / (pts.length - 1);
        const t1 = (s + 1) / (pts.length - 1);
        const taper = (t: number) => Math.pow(Math.sin(Math.PI * clamp(t, 0, 1)), 0.32);
        const w0 = width * taper(t0);
        const w1 = width * taper(t1);
        const a0 = p0.clone().addScaledVector(perp, -w0);
        const b0 = p0.clone().addScaledVector(perp, w0);
        const a1 = p1.clone().addScaledVector(perp, -w1);
        const b1 = p1.clone().addScaledVector(perp, w1);
        const verts: Array<[THREE.Vector3, number, number]> = [
          [a0, -1, t0],
          [b0, 1, t0],
          [a1, -1, t1],
          [b0, 1, t0],
          [b1, 1, t1],
          [a1, -1, t1],
        ];
        for (const [pt, side, tt] of verts) {
          rPos.push(pt.x, pt.y, pt.z);
          rCol.push(baseCol.r * bright, baseCol.g * bright, baseCol.b * bright);
          rSeed.push(seed);
          rT.push(tt);
          rSide.push(side);
        }
      }
    }
  }

  /* ---- 2b. cerebellum folia + brain stem ---- */
  const stemCurves: THREE.Vector3[][] = [];
  const pushFilLine = (
    pts: THREE.Vector3[],
    baseCol: THREE.Color,
    bright: number,
    seed: number,
  ) => {
    for (let sIdx = 0; sIdx < pts.length - 1; sIdx += 1) {
      for (const idx of [sIdx, sIdx + 1]) {
        const p = pts[idx];
        fPos.push(p.x, p.y, p.z);
        fCol.push(baseCol.r * bright, baseCol.g * bright, baseCol.b * bright);
        fSeed.push(seed);
        fT.push(idx / (pts.length - 1));
      }
    }
  };

  /* Cerebellum: stacked horizontal folia sweeping across the lower-back lobe. */
  const cbCenter = new THREE.Vector3(0.42, -0.44, -0.18);
  const cbRad = new THREE.Vector3(0.27, 0.16, 0.2);
  const foliaCount = light ? 10 : 18;
  for (let i = 0; i < foliaCount; i += 1) {
    const yBand = -1 + (i / Math.max(1, foliaCount - 1)) * 2;
    const y0 = cbCenter.y + yBand * cbRad.y * 0.86 + (rng() - 0.5) * 0.02;
    const phase = rng() * 6.28;
    const pts: THREE.Vector3[] = [];
    const segs = 22;
    for (let sIdx = 0; sIdx <= segs; sIdx += 1) {
      const u = -1 + (sIdx / segs) * 2;
      const ang = u * 1.18;
      const x = cbCenter.x + Math.sin(ang) * cbRad.x * (0.86 + 0.06 * Math.cos(yBand * 3));
      const z = cbCenter.z - Math.cos(ang) * cbRad.z * 0.9;
      const y = y0 + Math.sin(u * 3.2 + phase) * 0.025 - Math.abs(u) * 0.04;
      pts.push(new THREE.Vector3(x, y, z));
    }
    const warm = rng() < 0.45;
    const col = warm
      ? YELLOW.clone().lerp(IVORY, rng() * 0.35)
      : COPPER.clone().lerp(GOLD, rng() * 0.55);
    pushFilLine(pts, col, 0.3 + rng() * 0.2, rng());
    curvePoints.push(pts);
  }

  /* Brain stem: a tapered cord of fibres descending from the base. */
  const stemTop = new THREE.Vector3(0.22, -0.62, -0.26);
  const stemBot = new THREE.Vector3(0.11, -1.0, -0.14);
  const stemFibers = light ? 5 : 8;
  for (let i = 0; i <= stemFibers; i += 1) {
    const u = i / stemFibers - 0.5;
    const spread = 0.07 * (1 - Math.abs(u) * 0.5);
    const ang = u * 2.4 + 0.4;
    const A = stemTop.clone().add(new THREE.Vector3(Math.cos(ang) * spread, 0.04, Math.sin(ang) * spread));
    const B = stemTop.clone().add(new THREE.Vector3(Math.cos(ang) * spread * 0.8 - 0.03, -0.17, Math.sin(ang) * spread * 0.72 + 0.035));
    const C = stemBot.clone().add(new THREE.Vector3(Math.cos(ang) * spread * 0.5 + 0.06, 0.22, Math.sin(ang) * spread * 0.45 - 0.03));
    const D = stemBot.clone().add(new THREE.Vector3(Math.cos(ang) * spread * 0.24, 0, Math.sin(ang) * spread * 0.2));
    const curve = new THREE.CatmullRomCurve3([A, B, C, D], false, 'centripetal');
    const pts = curve.getPoints(26);
    stemCurves.push(pts);
    const col =
      i % 3 === 0
        ? COPPER.clone().lerp(GOLD, rng() * 0.4)
        : i % 2 === 0
          ? YELLOW.clone().lerp(IVORY, rng() * 0.3)
          : IVORY.clone().lerp(WHITE, rng());
    pushFilLine(pts, col, 0.3 + rng() * 0.2, rng());
    curvePoints.push(pts);
  }
  for (let ring = 2; ring < 22; ring += 3) {
    for (let fi = 0; fi < stemCurves.length - 1; fi += 1) {
      const pts = stemCurves[fi];
      const other = stemCurves[fi + 1];
      if (!pts[ring] || !other[ring]) continue;
      const col = GOLD.clone().lerp(COPPER, rng() * 0.5);
      const seed = rng();
      for (const p of [pts[ring], other[ring]]) {
        fPos.push(p.x, p.y, p.z);
        fCol.push(col.r * 0.26, col.g * 0.26, col.b * 0.26);
        fSeed.push(seed);
        fT.push(0.94);
      }
    }
  }

  const filaments = new THREE.BufferGeometry();
  filaments.setAttribute('position', new THREE.Float32BufferAttribute(fPos, 3));
  filaments.setAttribute('aColor', new THREE.Float32BufferAttribute(fCol, 3));
  filaments.setAttribute('aSeed', new THREE.Float32BufferAttribute(fSeed, 1));
  filaments.setAttribute('aT', new THREE.Float32BufferAttribute(fT, 1));

  const ribbons = new THREE.BufferGeometry();
  ribbons.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3));
  ribbons.setAttribute('aColor', new THREE.Float32BufferAttribute(rCol, 3));
  ribbons.setAttribute('aSeed', new THREE.Float32BufferAttribute(rSeed, 1));
  ribbons.setAttribute('aT', new THREE.Float32BufferAttribute(rT, 1));
  ribbons.setAttribute('aSide', new THREE.Float32BufferAttribute(rSide, 1));

  /* ---- 3. glowing nodes on the cortex & along the main ribbons ---- */
  const nodeTarget = light ? NODE_COUNT_LIGHT : NODE_COUNT_DESKTOP;
  const nPos: number[] = [];
  const nCol: number[] = [];
  const nSeed: number[] = [];
  const nSize: number[] = [];

  const surfaceNodeCount = Math.floor(nodeTarget * 0.72);
  for (let i = 0; i < surfaceNodeCount; i += 1) {
    const s = sampleSurface(mesh, rng);
    const crest = 1 - smoothstep(0.32, 0.72, s.curv);
    const col = regionColor(s.pos, s.curv, rng);
    const bright = 0.78 + crest * 0.35 + rng() * 0.28;
    const p = s.pos.clone().addScaledVector(s.normal, 0.008);
    nPos.push(p.x, p.y, p.z);
    nCol.push(col.r * bright, col.g * bright, col.b * bright);
    nSeed.push(rng());
    nSize.push(1.8 + Math.pow(rng(), 2.2) * 4.8);
  }
  const curveNodeCount = nodeTarget - surfaceNodeCount;
  for (let i = 0; i < curveNodeCount; i += 1) {
    const pts = curvePoints[Math.floor(rng() * curvePoints.length)];
    const p = pts[Math.floor(rng() * pts.length)];
    const warm = rng() < 0.55;
    const col = warm ? IVORY.clone().lerp(WHITE, rng()) : YELLOW.clone().lerp(GOLD, rng() * 0.7);
    const bright = 0.95 + rng() * 0.48;
    nPos.push(p.x, p.y, p.z);
    nCol.push(col.r * bright, col.g * bright, col.b * bright);
    nSeed.push(rng());
    nSize.push(2.2 + Math.pow(rng(), 2) * 5.2);
  }

  const stemNodeCount = light ? 6 : 12;
  for (let i = 0; i < stemNodeCount; i += 1) {
    const pts = stemCurves[Math.floor(rng() * stemCurves.length)];
    const p = pts[Math.floor(rng() * pts.length)];
    const col = rng() < 0.55 ? IVORY.clone().lerp(WHITE, rng()) : YELLOW.clone().lerp(GOLD, rng() * 0.6);
    const bright = 0.9 + rng() * 0.42;
    nPos.push(p.x, p.y, p.z);
    nCol.push(col.r * bright, col.g * bright, col.b * bright);
    nSeed.push(rng());
    nSize.push(1.8 + Math.pow(rng(), 2) * 3.6);
  }

  const nodes = new THREE.BufferGeometry();
  nodes.setAttribute('position', new THREE.Float32BufferAttribute(nPos, 3));
  nodes.setAttribute('aColor', new THREE.Float32BufferAttribute(nCol, 3));
  nodes.setAttribute('aSeed', new THREE.Float32BufferAttribute(nSeed, 1));
  nodes.setAttribute('aSize', new THREE.Float32BufferAttribute(nSize, 1));

  return { edges, contours, filaments, ribbons, nodes };
}

function buildCoreGeometry(mesh: BrainMesh): THREE.BufferGeometry {
  const tris = mesh.tris;
  const pos = new Float32Array(tris * 9);
  const nor = new Float32Array(tris * 9);
  const bary = new Float32Array(tris * 9);
  const curv = new Float32Array(tris * 3);
  const baryVals = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ];
  let o = 0;
  for (let t = 0; t < tris; t += 1) {
    const ia = mesh.indices[t * 3];
    const ib = mesh.indices[t * 3 + 1];
    const ic = mesh.indices[t * 3 + 2];
    /* Baked winding is inward; swap two corners so the outer cortex is front. */
    const order = [ia, ic, ib];
    for (let k = 0; k < 3; k += 1) {
      const vi = order[k];
      const nx = mesh.normals[vi * 3];
      const ny = mesh.normals[vi * 3 + 1];
      const nz = mesh.normals[vi * 3 + 2];
      /* Pull the solid core a hair inside the glow surface so every edge and
         contour sits cleanly in front of it. */
      const shrink = 0.012;
      pos[o * 3] = mesh.positions[vi * 3] - nx * shrink;
      pos[o * 3 + 1] = mesh.positions[vi * 3 + 1] - ny * shrink;
      pos[o * 3 + 2] = mesh.positions[vi * 3 + 2] - nz * shrink;
      nor[o * 3] = nx;
      nor[o * 3 + 1] = ny;
      nor[o * 3 + 2] = nz;
      bary[o * 3] = baryVals[k][0];
      bary[o * 3 + 1] = baryVals[k][1];
      bary[o * 3 + 2] = baryVals[k][2];
      curv[t * 3 + k] = mesh.curv[vi];
      o += 1;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setAttribute('aBary', new THREE.BufferAttribute(bary, 3));
  geo.setAttribute('aCurv', new THREE.BufferAttribute(curv, 1));
  return geo;
}

/* ------------------------------ scene -------------------------------- */

export async function createNeuralWireBrain(
  canvas: HTMLCanvasElement,
  { reduced = false, light = false, appear = false }: ParticleBrainOptions = {},
): Promise<ParticleBrainScene> {
  const mesh = await loadBrainMesh();
  const built = buildSceneGeometry(mesh, light);
  const coreGeo = buildCoreGeometry(mesh);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    premultipliedAlpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.autoClear = false;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 40);

  /* shared animation uniforms, updated once per frame in updateScene */
  const shared = {
    spark: { value: -0.3 },
    sparkAmp: { value: 0 },
    shim: { value: 1 },
    pointer: { value: new THREE.Vector2(0, 0) },
    pulseRate: { value: 1 },
    auraKick: { value: 0 },
  };

  const coreMaterial = new THREE.ShaderMaterial({
    vertexShader: CORE_VERTEX,
    fragmentShader: CORE_FRAGMENT,
    uniforms: {
      uTime: { value: 0 },
      uAppear: { value: appear && !reduced ? 0 : 1 },
      uSpark: shared.spark,
      uSparkAmp: shared.sparkAmp,
      uShim: shared.shim,
      uPointer: shared.pointer,
      uAuraKick: shared.auraKick,
    },
    transparent: true,
    depthTest: true,
    depthWrite: true,
    side: THREE.FrontSide,
    polygonOffset: true,
    polygonOffsetFactor: 1.5,
    polygonOffsetUnits: 2,
  });

  const edgeMaterial = new THREE.ShaderMaterial({
    vertexShader: EDGE_VERTEX,
    fragmentShader: EDGE_FRAGMENT,
    uniforms: {
      uTime: { value: 0 },
      uAppear: { value: appear && !reduced ? 0 : 1 },
      uCamDist: { value: 6 },
      uSpark: shared.spark,
      uSparkAmp: shared.sparkAmp,
      uShim: shared.shim,
      uPointer: shared.pointer,
    },
    transparent: true,
    depthTest: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.SrcAlphaFactor,
    blendDst: THREE.OneFactor,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneFactor,
  });

  const filamentMaterial = new THREE.ShaderMaterial({
    vertexShader: FILAMENT_VERTEX,
    fragmentShader: FILAMENT_FRAGMENT,
    uniforms: {
      uTime: { value: 0 },
      uAppear: { value: appear && !reduced ? 0 : 1 },
      uReveal: { value: appear && !reduced ? 0 : 1 },
      uCamDist: { value: 6 },
      uSpark: shared.spark,
      uSparkAmp: shared.sparkAmp,
      uShim: shared.shim,
      uPointer: shared.pointer,
      uPulseRate: shared.pulseRate,
    },
    transparent: true,
    depthTest: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.SrcAlphaFactor,
    blendDst: THREE.OneFactor,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneFactor,
  });

  const ribbonMaterial = new THREE.ShaderMaterial({
    vertexShader: RIBBON_VERTEX,
    fragmentShader: RIBBON_FRAGMENT,
    uniforms: {
      uTime: { value: 0 },
      uAppear: { value: appear && !reduced ? 0 : 1 },
      uReveal: { value: appear && !reduced ? 0 : 1 },
      uCamDist: { value: 6 },
      uSpark: shared.spark,
      uSparkAmp: shared.sparkAmp,
      uShim: shared.shim,
      uPointer: shared.pointer,
      uPulseRate: shared.pulseRate,
    },
    transparent: true,
    depthTest: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.SrcAlphaFactor,
    blendDst: THREE.OneFactor,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneFactor,
  });

  const nodeMaterial = new THREE.ShaderMaterial({
    vertexShader: NODE_VERTEX,
    fragmentShader: NODE_FRAGMENT,
    uniforms: {
      uTime: { value: 0 },
      uAppear: { value: appear && !reduced ? 0 : 1 },
      uDpr: { value: 1 },
      uSizeScale: { value: 1 },
      uCamDist: { value: 6 },
      uSpark: shared.spark,
      uSparkAmp: shared.sparkAmp,
      uShim: shared.shim,
      uPointer: shared.pointer,
    },
    transparent: true,
    depthTest: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.SrcAlphaFactor,
    blendDst: THREE.OneFactor,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneFactor,
  });

  const auraMaterial = new THREE.ShaderMaterial({
    vertexShader: AURA_VERTEX,
    fragmentShader: AURA_FRAGMENT,
    uniforms: {
      uTime: { value: 0 },
      uAppear: { value: appear && !reduced ? 0 : 1 },
      uAuraKick: shared.auraKick,
    },
    transparent: true,
    depthTest: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.SrcAlphaFactor,
    blendDst: THREE.OneFactor,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneFactor,
  });

  const root = new THREE.Group();
  scene.add(root);

  const pivot = new THREE.Group();
  root.add(pivot);

  const core = new THREE.Mesh(coreGeo, coreMaterial);
  core.frustumCulled = false;
  core.renderOrder = 0;
  pivot.add(core);

  const aura = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 2.5), auraMaterial);
  aura.position.set(0, 0, -0.8);
  aura.renderOrder = 1;
  aura.frustumCulled = false;
  pivot.add(aura);

  const edges = new THREE.LineSegments(built.edges, edgeMaterial);
  edges.frustumCulled = false;
  edges.renderOrder = 2;
  pivot.add(edges);

  const contours = new THREE.LineSegments(built.contours, edgeMaterial);
  contours.frustumCulled = false;
  contours.renderOrder = 3;
  pivot.add(contours);

  const filaments = new THREE.LineSegments(built.filaments, filamentMaterial);
  filaments.frustumCulled = false;
  filaments.renderOrder = 4;
  pivot.add(filaments);

  const ribbons = new THREE.Mesh(built.ribbons, ribbonMaterial);
  ribbons.frustumCulled = false;
  ribbons.renderOrder = 5;
  pivot.add(ribbons);

  const nodes = new THREE.Points(built.nodes, nodeMaterial);
  nodes.frustumCulled = false;
  nodes.renderOrder = 6;
  pivot.add(nodes);

  /* ---------- brand spark + ember trail (lives in root space) ---------- */
  const trailCount = light ? 12 : 22;
  const sparkCount = trailCount + 1;
  const sPos = new Float32Array(sparkCount * 3);
  const sLag = new Float32Array(sparkCount);
  const sSeed = new Float32Array(sparkCount);
  const sSize = new Float32Array(sparkCount);
  const sHead = new Float32Array(sparkCount);
  const srng = makeRng(0x51a7c0de);
  sHead[0] = 1;
  sLag[0] = 0;
  sSeed[0] = 0.17;
  sSize[0] = light ? 34 : 40;
  for (let i = 1; i < sparkCount; i += 1) {
    const k = (i - 1) / Math.max(1, trailCount - 1);
    sLag[i] = 0.03 + k * 0.24 + (srng() - 0.5) * 0.016;
    sSeed[i] = srng();
    sSize[i] = 5 + Math.pow(srng(), 1.4) * 6.5;
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  sparkGeo.setAttribute('aLag', new THREE.BufferAttribute(sLag, 1));
  sparkGeo.setAttribute('aSeed', new THREE.BufferAttribute(sSeed, 1));
  sparkGeo.setAttribute('aSize', new THREE.BufferAttribute(sSize, 1));
  sparkGeo.setAttribute('aHead', new THREE.BufferAttribute(sHead, 1));
  const sparkMaterial = new THREE.ShaderMaterial({
    vertexShader: SPARK_VERTEX,
    fragmentShader: SPARK_FRAGMENT,
    uniforms: {
      uTime: { value: 0 },
      uDpr: { value: 1 },
      uSizeScale: { value: 1 },
      uSparkP0: { value: new THREE.Vector3() },
      uSparkP1: { value: new THREE.Vector3() },
      uSparkP2: { value: new THREE.Vector3() },
      uSparkT: { value: 0 },
      uSparkEnergy: { value: 0 },
    },
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.SrcAlphaFactor,
    blendDst: THREE.OneFactor,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneFactor,
  });
  const sparkPoints = new THREE.Points(sparkGeo, sparkMaterial);
  sparkPoints.frustumCulled = false;
  sparkPoints.renderOrder = 8;
  root.add(sparkPoints);
  const sparkBaseP0 = new THREE.Vector3();
  const sparkBaseP1 = new THREE.Vector3();
  const sparkBaseP2 = new THREE.Vector3();

  /* ---------- custom HDR bloom + alpha-preserving composite ---------- */
  const makeTarget = (samples: number) => {
    const rt = new THREE.WebGLRenderTarget(1, 1, {
      type: THREE.HalfFloatType,
      format: THREE.RGBAFormat,
      depthBuffer: samples > 0 || samples === -1,
      samples: Math.max(0, samples),
    });
    rt.texture.minFilter = THREE.LinearFilter;
    rt.texture.magFilter = THREE.LinearFilter;
    rt.texture.generateMipmaps = false;
    return rt;
  };
  const sceneRT = makeTarget(light ? -1 : 4);
  const bloomA = makeTarget(0);
  const bloomB = makeTarget(0);

  const quadScene = new THREE.Scene();
  const quadCamera = new THREE.Camera();
  const quadGeo = new THREE.PlaneGeometry(2, 2);
  const brightMat = new THREE.ShaderMaterial({
    vertexShader: QUAD_VERTEX,
    fragmentShader: BRIGHT_FRAGMENT,
    uniforms: {
      tScene: { value: null },
      uThreshold: { value: 0.42 },
      uKnee: { value: 0.6 },
    },
    depthTest: false,
    depthWrite: false,
  });
  const blurMat = new THREE.ShaderMaterial({
    vertexShader: QUAD_VERTEX,
    fragmentShader: BLUR_FRAGMENT,
    uniforms: {
      tDiffuse: { value: null },
      uDir: { value: new THREE.Vector2() },
    },
    depthTest: false,
    depthWrite: false,
  });
  const compositeMat = new THREE.ShaderMaterial({
    vertexShader: QUAD_VERTEX,
    fragmentShader: COMPOSITE_FRAGMENT,
    uniforms: {
      tScene: { value: null },
      tBloom: { value: null },
      uBloom: { value: 0.8 },
    },
    depthTest: false,
    depthWrite: false,
  });
  const quadMesh = new THREE.Mesh(quadGeo, brightMat);
  quadMesh.frustumCulled = false;
  quadScene.add(quadMesh);

  let bloomStrength = light ? 0.72 : 0.86;

  const renderQuad = (
    material: THREE.ShaderMaterial,
    target: THREE.WebGLRenderTarget | null,
  ) => {
    quadMesh.material = material;
    renderer.setRenderTarget(target);
    renderer.render(quadScene, quadCamera);
  };

  const renderPipeline = () => {
    renderer.setRenderTarget(sceneRT);
    renderer.setClearColor(0x000000, 0);
    renderer.clear(true, true, true);
    renderer.render(scene, camera);

    brightMat.uniforms.tScene.value = sceneRT.texture;
    renderQuad(brightMat, bloomA);

    const bw = bloomA.width;
    const bh = bloomA.height;
    for (let pass = 0; pass < 2; pass += 1) {
      blurMat.uniforms.tDiffuse.value = bloomA.texture;
      blurMat.uniforms.uDir.value.set(1 / bw, 0);
      renderQuad(blurMat, bloomB);
      blurMat.uniforms.tDiffuse.value = bloomB.texture;
      blurMat.uniforms.uDir.value.set(0, 1 / bh);
      renderQuad(blurMat, bloomA);
    }

    compositeMat.uniforms.tScene.value = sceneRT.texture;
    compositeMat.uniforms.tBloom.value = bloomA.texture;
    compositeMat.uniforms.uBloom.value = bloomStrength;
    renderQuad(compositeMat, null);
  };

  /* layout state */
  let aspect = 1;
  let visibleHeight = 4;
  let baseX = 0;
  let baseY = 0;
  let baseScale = 1;

  const pointer = { x: 0, y: 0 };
  let smoothPX = 0;
  let smoothPY = 0;
  let scrollProgress = 0;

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

  const resize = () => {
    const width = canvas.clientWidth || 1;
    const height = canvas.clientHeight || 1;
    const dpr = Math.min(window.devicePixelRatio || 1, light ? 1.5 : 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);

    const rtW = Math.max(1, Math.round(width * dpr));
    const rtH = Math.max(1, Math.round(height * dpr));
    sceneRT.setSize(rtW, rtH);
    const halfW = Math.max(1, rtW >> 1);
    const halfH = Math.max(1, rtH >> 1);
    bloomA.setSize(halfW, halfH);
    bloomB.setSize(halfW, halfH);

    aspect = width / height;

    const stacked = window.matchMedia('(max-width: 1023px)').matches;
    const phone = window.matchMedia('(max-width: 767px)').matches;
    const canvasRect = canvas.getBoundingClientRect();
    const anchorRect = document.getElementById('hero-visual')?.getBoundingClientRect();

    /* Between 1024 and 1439px the layout is CSS-zoomed (.page zoom: var(--z)),
       so DOM rects come back in screen px while the canvas draws in its own
       layout px. Convert rects into canvas space, otherwise the anchor column
       lands in the wrong place on those desktop widths. */
    const rectScaleX = width / Math.max(1, canvasRect.width);
    const rectScaleY = height / Math.max(1, canvasRect.height);
    const toLocalX = (x: number) => (x - canvasRect.left) * rectScaleX;
    const toLocalY = (y: number) => (y - canvasRect.top) * rectScaleY;

    /* The brain keeps the same orientation in both languages; only its anchor
       column changes (text start, specimen end in LTR; the reverse in RTL).
       Its visible bounds sit ~0.355×target above and ~0.442×target below the
       root (stem + bloom included), so the root is lifted to centre that
       footprint on the copy block and it always stays whole inside the canvas. */
    let centerX = width * 0.515;
    let centerY = height * 0.5;
    let targetWidthPx = Math.min(width * 0.54, height * 0.96, 1080);
    const deskCheck = !stacked;

    if (stacked) {
      if (anchorRect && anchorRect.width > 4 && anchorRect.height > 4) {
        const anchorW = anchorRect.width * rectScaleX;
        const anchorH = anchorRect.height * rectScaleY;
        centerX = toLocalX(anchorRect.left + anchorRect.width / 2);
        centerY = toLocalY(anchorRect.top + anchorRect.height / 2);
        if (phone) {
          targetWidthPx = Math.min(anchorW * 1.06, width * 0.94, anchorH * 1.5);
        } else {
          /* Stacked tablet: fit the whole brain inside its block with a
             small margin so it never touches the headline or the buttons. */
          targetWidthPx = Math.min(anchorW * 1.06, width * 0.94, (anchorH / 0.797) * 0.96);
          centerY -= targetWidthPx * 0.0435;
        }
      } else {
        centerX = width * 0.5;
        centerY = height * 0.45;
        targetWidthPx = Math.min(width * 0.86, height * 0.5);
      }
    } else if (anchorRect && anchorRect.width > 4) {
      centerX = toLocalX(anchorRect.left + anchorRect.width / 2);
    }

    if (deskCheck) {
      const halfUp = targetWidthPx * 0.355;
      const halfDown = targetWidthPx * 0.442;
      centerY = clamp(
        centerY - targetWidthPx * 0.0435,
        halfUp + 8,
        height - halfDown - 8,
      );
    }

    const worldSpan = 2.16;
    const pxPerWorld = targetWidthPx / worldSpan;
    visibleHeight = height / pxPerWorld;

    camera.aspect = aspect;
    camera.position.set(
      0,
      0,
      visibleHeight / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2))),
    );
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();

    const pxToWorld = visibleHeight / height;
    baseX = (centerX - width / 2) * pxToWorld;
    baseY = -(centerY - height / 2) * pxToWorld;
    baseScale = 1;

    root.position.set(baseX, baseY, 0);
    root.scale.set(baseScale, baseScale, baseScale);

    const camDist = camera.position.z;
    const sizeScale = clamp(pxPerWorld / 360, 0.7, 1.25);
    nodeMaterial.uniforms.uDpr.value = dpr;
    nodeMaterial.uniforms.uSizeScale.value = sizeScale;
    sparkMaterial.uniforms.uDpr.value = dpr;
    sparkMaterial.uniforms.uSizeScale.value = sizeScale;
    edgeMaterial.uniforms.uCamDist.value = camDist;
    filamentMaterial.uniforms.uCamDist.value = camDist;
    ribbonMaterial.uniforms.uCamDist.value = camDist;
    nodeMaterial.uniforms.uCamDist.value = camDist;
    bloomStrength = (light ? 0.7 : 0.84) * clamp(targetWidthPx / 800, 0.85, 1.1);

    /* spark launch path, kept inside the visible canvas on every layout */
    const worldRight = (width - centerX) / pxPerWorld;
    const worldTop = centerY / pxPerWorld;
    const sparkScaleX = clamp((worldRight - 0.72 - 0.14) / 0.8, 0.18, 1);
    const sparkScaleY = clamp((worldTop - 0.36 - 0.14) / 0.66, 0.18, 1);
    sparkBaseP0.set(0.72, 0.36, 0);
    sparkBaseP1.set(
      sparkBaseP0.x + 0.28 * sparkScaleX,
      sparkBaseP0.y + 0.48 * sparkScaleY,
      0,
    );
    sparkBaseP2.set(
      sparkBaseP0.x + 0.8 * sparkScaleX,
      sparkBaseP0.y + 0.66 * sparkScaleY,
      0,
    );

    updateScene(reduced ? 0 : runningTime, appearValue(), true);
    if (reduced) renderPipeline();
  };

  /* animation state */
  let raf = 0;
  let running = false;
  let disposed = false;
  let runningTime = 0;
  let lastNow = performance.now();
  let appearStart = appear && !reduced ? -1 : -1;
  let appearValueCached = appear && !reduced ? 0 : 1;

  /* spark loop timeline, in seconds within one cycle */
  const LOOP_CYCLE = 7.6;
  const WAVE_START = 0.2;
  const WAVE_DURATION = 2.75;
  const SPARK_LAUNCH = WAVE_START + WAVE_DURATION + 0.12;
  const SPARK_FLIGHT = 2.5;

  function appearValue() {
    return appearValueCached;
  }

  function updateScene(time: number, alpha: number, immediate: boolean) {
    const dir = 1;
    const motion = reduced ? 0 : 1;

    if (reduced) {
      smoothPX = 0;
      smoothPY = 0;
    } else if (immediate) {
      smoothPX = pointer.x;
      smoothPY = pointer.y;
    } else {
      smoothPX += (pointer.x - smoothPX) * 0.05;
      smoothPY += (pointer.y - smoothPY) * 0.05;
    }

    const px = smoothPX * dir;
    const py = smoothPY;

    const baseYaw = -0.22 * dir;
    const yaw =
      baseYaw +
      (Math.sin(time * 0.12) * 0.085 + smoothPX * 0.11 - scrollProgress * 0.06) * dir;
    const pitch = 0.05 + Math.sin(time * 0.16 + 0.5) * 0.03 - smoothPY * 0.085;
    const roll = Math.sin(time * 0.18 + 1.0) * 0.02 + smoothPX * 0.012 * dir;

    const settle = 1 - scrollProgress * 0.045;
    pivot.rotation.set(pitch, yaw, roll);
    pivot.position.y = Math.sin(time * 0.42) * 0.013;
    root.position.set(
      baseX,
      baseY + Math.sin(time * 0.34 + 0.4) * 0.007 - scrollProgress * 0.14,
      0,
    );
    const breath = 1 + Math.sin(time * 0.3) * 0.012;
    root.scale.set(
      baseScale * breath * settle,
      baseScale * breath * settle,
      baseScale * settle,
    );

    /* ---- continuous cortical shimmer + pointer attention ---- */
    shared.shim.value = motion;
    shared.pointer.value.set(px * motion, py * motion);
    shared.pulseRate.value = 1 + scrollProgress * 0.9;

    /* ---- spark loop: stem climb -> cortical sweep -> release ---- */
    const local = ((time % LOOP_CYCLE) + LOOP_CYCLE) % LOOP_CYCLE;
    let wavePos = -0.3;
    let waveAmp = 0;
    if (local >= WAVE_START && local <= WAVE_START + WAVE_DURATION) {
      const u = (local - WAVE_START) / WAVE_DURATION;
      const travel = 1 - Math.pow(1 - u, 1.65);
      wavePos = travel * 1.06;
      waveAmp = smoothstep(0, 0.12, u) * (1 - smoothstep(0.86, 1, u));
    }
    shared.spark.value = wavePos;
    shared.sparkAmp.value = waveAmp * motion;

    const kickDt = (local - SPARK_LAUNCH) / 0.55;
    shared.auraKick.value = Math.exp(-kickDt * kickDt) * motion;

    const flightRaw = (local - SPARK_LAUNCH) / SPARK_FLIGHT;
    const flying = flightRaw > 0 && flightRaw < 1.02;
    const uSparkT = flying ? flightRaw : flightRaw <= 0 ? 0 : 1.02;
    sparkMaterial.uniforms.uTime.value = time;
    sparkMaterial.uniforms.uSparkT.value = uSparkT * motion;
    sparkMaterial.uniforms.uSparkEnergy.value = flying ? motion : 0;
    sparkMaterial.uniforms.uSparkP0.value.copy(sparkBaseP0);
    sparkMaterial.uniforms.uSparkP1.value.set(
      sparkBaseP1.x + px * 0.05,
      sparkBaseP1.y + py * 0.04,
      0,
    );
    sparkMaterial.uniforms.uSparkP2.value.set(
      sparkBaseP2.x + px * 0.2,
      sparkBaseP2.y + py * 0.14,
      0,
    );

    edgeMaterial.uniforms.uTime.value = time;
    edgeMaterial.uniforms.uAppear.value = alpha;
    filamentMaterial.uniforms.uTime.value = time;
    filamentMaterial.uniforms.uAppear.value = alpha;
    filamentMaterial.uniforms.uReveal.value = alpha;
    ribbonMaterial.uniforms.uTime.value = time;
    ribbonMaterial.uniforms.uAppear.value = alpha;
    ribbonMaterial.uniforms.uReveal.value = alpha;
    nodeMaterial.uniforms.uTime.value = time;
    nodeMaterial.uniforms.uAppear.value = alpha;
    auraMaterial.uniforms.uTime.value = time;
    auraMaterial.uniforms.uAppear.value = alpha;
    coreMaterial.uniforms.uTime.value = time;
    coreMaterial.uniforms.uAppear.value = alpha;
  }

  function frame(now: number) {
    if (!running || disposed) return;
    const dt = lastNow ? Math.min(0.05, (now - lastNow) / 1000) : 0.016;
    lastNow = now;
    runningTime += dt;

    if (appearStart >= 0) {
      const progress = Math.min(1, (performance.now() / 1000 - appearStart) / 2.1);
      appearValueCached = 1 - Math.pow(1 - progress, 3);
    }

    const heroH = canvas.clientHeight || 1;
    scrollProgress = clamp(window.scrollY / (heroH * 0.9), 0, 1);

    updateScene(runningTime, appearValue(), false);
    renderPipeline();
    raf = requestAnimationFrame(frame);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  const anchor = document.getElementById('hero-visual');
  if (anchor) observer.observe(anchor);
  const innerEl = document.getElementById('hero-inner');
  if (innerEl) observer.observe(innerEl);
  window.addEventListener('resize', resize);
  document.fonts?.ready.then(() => resize()).catch(() => {});

  resize();
  if (reduced) {
    appearValueCached = 1;
    updateScene(2.4, 1, true);
    renderPipeline();
  } else {
    updateScene(0, appearValue(), true);
    renderPipeline();
  }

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
        lastNow = 0;
        raf = requestAnimationFrame(frame);
      }
    },
    snapshot(time = 2.4) {
      const prevTime = runningTime;
      const prevAlpha = appearValueCached;
      const prevAppear = appearStart;
      runningTime = time;
      appearStart = -1;
      appearValueCached = 1;
      updateScene(time, 1, true);
      renderPipeline();
      const result = canvas.toDataURL('image/png');
      runningTime = prevTime;
      appearValueCached = prevAlpha;
      appearStart = prevAppear;
      if (running) {
        updateScene(runningTime, appearValue(), false);
        renderPipeline();
      }
      return result;
    },
    freeze(time: number) {
      running = false;
      cancelAnimationFrame(raf);
      runningTime = time;
      appearStart = -1;
      appearValueCached = 1;
      updateScene(time, 1, true);
      renderPipeline();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerLeave);
      window.removeEventListener('blur', onPointerLeave);
      built.edges.dispose();
      built.contours.dispose();
      built.filaments.dispose();
      built.ribbons.dispose();
      built.nodes.dispose();
      sparkGeo.dispose();
      coreGeo.dispose();
      aura.geometry.dispose();
      coreMaterial.dispose();
      sparkMaterial.dispose();
      edgeMaterial.dispose();
      filamentMaterial.dispose();
      ribbonMaterial.dispose();
      nodeMaterial.dispose();
      auraMaterial.dispose();
      sceneRT.dispose();
      bloomA.dispose();
      bloomB.dispose();
      quadGeo.dispose();
      brightMat.dispose();
      blurMat.dispose();
      compositeMat.dispose();
      renderer.dispose();
    },
  };
}
