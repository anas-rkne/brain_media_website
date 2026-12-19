/* ------------------------------------------------------------------ */
/* Hero figure — translucent cranium with a yellow brain inside and a  */
/* single clean dark jacket. The original face and head silhouette stay */
/* untouched; every addition is procedural, so no generated art enters  */
/* the bundle.                                                          */
/* ------------------------------------------------------------------ */

import * as THREE from 'three';
import type { SilhouetteMesh } from './silhouette';
import { FLOOR_Y } from './hero-floor';

/** Skin below this line is hidden by the jacket. */
export const COLLAR_Y = 0.684;
/** Jacket shell limits in object space. */
export const JACKET_TOP = 0.69;
export const JACKET_HEM = 0.28;
export const JACKET_OFFSET = 0.03;

export type FigureUniforms = {
  uTime: { value: number };
  uYaw: { value: number };
  uPitch: { value: number };
};

export type HeroFigure = {
  group: THREE.Group;
  extraPoints: Float32Array;
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
};

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Extra cloth over the front chest so anatomy does not read through it. */
function chestLift(x: number, y: number, z: number) {
  return (
    0.012 *
    smoothstep(0.025, 0.08, z) *
    smoothstep(0.34, 0.41, y) *
    (1 - smoothstep(0.55, 0.61, y)) *
    (1 - smoothstep(0.12, 0.18, Math.abs(x)))
  );
}

/* ------------------------------------------------------------------ */
/* GLSL                                                                */
/* ------------------------------------------------------------------ */

const LIGHT_CHUNK = `
#define L_FRONT normalize(vec3(-0.38, 0.62, 0.72))
#define L_KEY   normalize(vec3( 0.62, 0.58, 0.30))
#define L_TOP   normalize(vec3( 0.05, 0.96, 0.28))
#define L_FILL  normalize(vec3(-0.70,-0.25, 0.60))
float hash31(vec3 p){ p = fract(p * 0.3183099 + vec3(0.1,0.2,0.3)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vnoise(vec3 p){
  vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  float a=hash31(i), b=hash31(i+vec3(1,0,0)), c=hash31(i+vec3(0,1,0)), d=hash31(i+vec3(1,1,0));
  float e=hash31(i+vec3(0,0,1)), g=hash31(i+vec3(1,0,1)), h=hash31(i+vec3(0,1,1)), k=hash31(i+vec3(1,1,1));
  return mix(mix(mix(a,b,f.x), mix(c,d,f.x), f.y), mix(mix(e,g,f.x), mix(h,k,f.x), f.y), f.z);
}
`;

function brainVertex(headChunk: string) {
  return `${headChunk}
attribute float aShade;
varying vec3 vN; varying vec3 vObj; varying vec3 vView; varying float vShade;
void main(){
  vObj = position;
  vShade = aShade;
  float w = headW(position);
  vec3 p = headDeform(position, w);
  vN = normalize(normalMatrix * normalize(headNormal(normal, w)));
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vView = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;
}

function shellVertex(headChunk: string) {
  return `${headChunk}
uniform float uOffset;
varying vec3 vN; varying vec3 vObj; varying vec3 vView; varying float vWorldY;
float chestLift(vec3 p){
  return 0.012
    * smoothstep(0.025, 0.08, p.z)
    * smoothstep(0.34, 0.41, p.y)
    * (1.0 - smoothstep(0.55, 0.61, p.y))
    * (1.0 - smoothstep(0.12, 0.18, abs(p.x)));
}
void main(){
  vObj = position;
  float w = headW(position);
  vec3 n0 = normalize(normal);
  vec3 q = position + n0 * (uOffset + chestLift(position));
  vec3 p = headDeform(q, w);
  vWorldY = p.y;
  vN = normalize(normalMatrix * normalize(headNormal(n0, w)));
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vView = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;
}

const BRAIN_FRAGMENT = `
${LIGHT_CHUNK}
varying vec3 vN; varying vec3 vObj; varying vec3 vView; varying float vShade;
void main(){
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(vView);
  float front = max(dot(N, L_FRONT), 0.0);
  float key = max(dot(N, L_KEY), 0.0);
  float top = max(dot(N, L_TOP), 0.0);
  float fill = max(dot(N, L_FILL), 0.0);
  float ao = mix(0.42, 1.0, smoothstep(0.0, 0.70, vShade));
  float diffuse = 0.20 + 0.56 * front + 0.34 * key + 0.30 * top + 0.10 * fill;
  float light = diffuse * ao;
  vec3 deep = vec3(0.25, 0.13, 0.010);
  vec3 mid = vec3(0.79, 0.56, 0.040);
  vec3 hot = vec3(0.965, 0.790, 0.115);
  vec3 col = mix(deep, mid, smoothstep(0.16, 0.56, light));
  col = mix(col, hot, smoothstep(0.50, 0.90, light));
  float fres = pow(1.0 - max(dot(N, V), 0.0), 2.4);
  col += vec3(0.96, 0.74, 0.16) * fres * 0.15 * ao;
  col += mid * 0.10;
  float grain = hash31(floor(vObj * 880.0));
  col *= 0.93 + 0.14 * grain;
  gl_FragColor = vec4(col, 1.0);
}`;

const JACKET_FRAGMENT = `
${LIGHT_CHUNK}
varying vec3 vN; varying vec3 vObj; varying vec3 vView; varying float vWorldY;
void main(){
  if (vObj.y < ${JACKET_HEM.toFixed(3)} || vObj.y > ${JACKET_TOP.toFixed(3)}) discard;
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(vView);
  float front = max(dot(N, L_FRONT), 0.0);
  float key = max(dot(N, L_KEY), 0.0);
  float top = max(dot(N, L_TOP), 0.0);
  float fill = max(dot(N, L_FILL), 0.0);
  float rim = pow(1.0 - max(dot(N, V), 0.0), 2.6);
  float lum = 0.20 + 0.72 * front + 0.36 * top + 0.30 * key + 0.14 * fill;

  // Matte dark cloth with a fine diagonal twill.
  vec3 base = vec3(0.080, 0.083, 0.094);
  float twill = 0.5 + 0.5 * sin((vObj.x * 1.15 - vObj.z * 0.8 + vObj.y) * 640.0);
  float grain = vnoise(vObj * 520.0);
  vec3 col = base * lum * (0.90 + 0.12 * twill + 0.10 * (grain - 0.5));

  float frontOn = smoothstep(0.0, 0.05, vObj.z);
  float ax = abs(vObj.x);

  // Clean front placket and zip, kept quiet so the jacket reads as one piece.
  float belowCollar = 1.0 - smoothstep(0.660, 0.668, vObj.y);
  float placket = (1.0 - smoothstep(0.0075, 0.0115, ax)) * frontOn * belowCollar;
  float placketEdge = (1.0 - smoothstep(0.0, 0.0024, abs(ax - 0.0105))) * frontOn * belowCollar;
  float zipper = (1.0 - smoothstep(0.0012, 0.0026, ax)) * frontOn * belowCollar * smoothstep(${JACKET_HEM.toFixed(3)}, ${(JACKET_HEM + 0.012).toFixed(3)}, vObj.y);
  col = mix(col, col * 1.14 + vec3(0.010, 0.011, 0.014), placket * 0.55);
  col *= 1.0 - 0.34 * placketEdge;
  col = mix(col, vec3(0.32, 0.33, 0.37) * (0.45 + 0.55 * lum), zipper * 0.6);

  // Stand-collar seam, soft roll at the top edge and a hem seam.
  float collarSeam = 1.0 - smoothstep(0.0, 0.0026, abs(vObj.y - 0.668));
  col *= 1.0 - 0.26 * collarSeam;
  float collarTop = smoothstep(0.679, 0.690, vObj.y);
  col += vec3(0.045, 0.047, 0.055) * collarTop * (0.35 + 0.65 * top);
  float hemSeam = 1.0 - smoothstep(0.0, 0.0028, abs(vObj.y - 0.298));
  col *= 1.0 - 0.18 * hemSeam;

  // Shoulder / side seams used sparingly to keep the tailoring legible.
  float sideSeam = (1.0 - smoothstep(0.0, 0.004, abs(ax - 0.118))) * smoothstep(0.47, 0.53, vObj.y) * (1.0 - smoothstep(0.63, 0.67, vObj.y));
  col *= 1.0 - 0.14 * sideSeam * smoothstep(0.02, 0.08, abs(vObj.z));

  col += vec3(0.55, 0.58, 0.65) * rim * (0.10 + 0.10 * top + 0.08 * key);
  col *= 0.94 + 0.12 * hash31(floor(vObj * 900.0));

  // The lower jacket is absorbed by the dark ink floor at FLOOR_Y. The
  // irregular dissolve front hides the geometric cut and makes the bust
  // read as emerging from the field itself.
  float meltNoise = vnoise(vec3(vObj.x * 46.0 + 2.7, vObj.y * 54.0, vObj.z * 46.0 - 1.4));
  float meltEdge = vWorldY + (meltNoise - 0.5) * 0.055;
  float melt = 1.0 - smoothstep(${(FLOOR_Y - 0.004).toFixed(3)}, ${(FLOOR_Y + 0.072).toFixed(3)}, meltEdge);
  if (melt > 0.001) {
    vec3 ink = vec3(0.010, 0.012, 0.017) * (0.72 + 0.35 * exp(-max(vObj.y, 0.0) * 1.2));
    // A broken wet edge catches the key light right at the dissolve front.
    float wet = smoothstep(0.0, 0.22, melt) * (1.0 - smoothstep(0.22, 0.55, melt));
    col = mix(col, ink, melt * 0.97);
    col += vec3(0.16, 0.18, 0.21) * wet * (0.35 + 0.65 * key) * 0.35;
  }
  gl_FragColor = vec4(col, 1.0);
}`;

/* ------------------------------------------------------------------ */
/* Geometry helpers                                                    */
/* ------------------------------------------------------------------ */

/** Smooth procedural brain built from two subdivided icospheres. */
function buildBrainGeometry(): THREE.BufferGeometry {
  const base = new THREE.IcosahedronGeometry(1, 4);
  const basePos = base.getAttribute('position');
  const unique: number[][] = [];
  const lookup = new Map<string, number>();
  const baseIndices: number[] = [];

  for (let i = 0; i < basePos.count; i++) {
    const x = basePos.getX(i);
    const y = basePos.getY(i);
    const z = basePos.getZ(i);
    const len = Math.hypot(x, y, z) || 1;
    const key = `${Math.round((x / len) * 2000)},${Math.round((y / len) * 2000)},${Math.round((z / len) * 2000)}`;
    let index = lookup.get(key);
    if (index === undefined) {
      index = unique.length;
      lookup.set(key, index);
      unique.push([x / len, y / len, z / len]);
    }
    baseIndices.push(index);
  }
  base.dispose();

  const foldAt = (dx: number, dy: number, dz: number, side: number) => {
    const wobble =
      Math.sin(dz * 3.7 + dy * 4.6 + dx * 2.1 + side * 1.3) +
      0.55 * Math.sin(dy * 6.9 - dx * 4.3 + dz * 2.4 + 0.7);
    const warp =
      0.5 * Math.sin(dz * 6.8 - dy * 5.2 + dx * 3.8 + side * 0.9) +
      0.32 * Math.sin(dx * 8.1 + dy * 7.3 + dz * 3.1);
    const phase = dz * 16.5 + dy * 4.2 + 3.1 * wobble + 2.2 * warp + side * 0.9;
    const mainWave = Math.sin(phase);
    const main = 1 - Math.exp(-(mainWave * mainWave) / (2 * 0.17 * 0.17));
    const crossWarp =
      0.55 * Math.sin(dx * 4.6 + dz * 4.0 + side * 2.1) +
      0.35 * Math.sin(dy * 5.8 - dx * 3.0 + 1.4);
    const crossWave = Math.sin(dy * 6.4 + dx * 5.2 + dz * 2.2 + 2.4 * crossWarp + side * 0.5 + 0.6);
    const cross = 1 - Math.exp(-(crossWave * crossWave) / (2 * 0.13 * 0.13));
    return clamp(main * (0.72 + 0.28 * cross), 0, 1);
  };

  const positions: number[] = [];
  const shades: number[] = [];
  const indices: number[] = [];
  const rx = 0.0355;
  const ry = 0.055;
  const rz = 0.08;
  const centerY = 0.862;
  const centerZ = 0.008;
  const amp = 0.008;

  for (const side of [1, -1]) {
    const offset = positions.length / 3;
    const centerX = 0.001 + side * 0.036;
    for (const [dx, dy, dz] of unique) {
      const inner = Math.max(0, -dx * side);
      const sx = 1 - 0.04 * inner * inner;
      const width = 1 - 0.055 * Math.max(0, dz) + 0.035 * Math.max(0, -dz);
      const lx = dx * rx * sx * width;
      const ly = dy * ry * (1 - 0.035 * dz * dz);
      const lz = dz * rz;
      const fold = foldAt(dx, dy, dz, side);
      const nx = dx / rx;
      const ny = dy / ry;
      const nz = dz / rz;
      const nl = Math.hypot(nx, ny, nz) || 1;
      const push = (fold - 0.72) * amp;
      positions.push(
        centerX + lx + (nx / nl) * push,
        centerY + ly + (ny / nl) * push,
        centerZ + lz + (nz / nl) * push,
      );
      shades.push(smoothstep(0.08, 0.86, fold));
    }
    for (const index of baseIndices) indices.push(offset + index);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('aShade', new THREE.Float32BufferAttribute(shades, 1));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/* ------------------------------------------------------------------ */
/* Assembly                                                            */
/* ------------------------------------------------------------------ */

export function createHeroFigure(
  mesh: SilhouetteMesh,
  shared: { geometry: THREE.BufferGeometry; uniforms: FigureUniforms; light: boolean },
  headChunk: string,
): HeroFigure {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const extra: number[] = [];

  const makeMaterial = (
    vertexShader: string,
    fragmentShader: string,
    extraUniforms: Record<string, THREE.IUniform> = {},
  ) => {
    const material = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: {
        uTime: shared.uniforms.uTime,
        uYaw: shared.uniforms.uYaw,
        uPitch: shared.uniforms.uPitch,
        ...extraUniforms,
      },
      vertexShader,
      fragmentShader,
    });
    materials.push(material);
    return material;
  };

  const addMesh = (geometry: THREE.BufferGeometry, material: THREE.Material, renderOrder = 0) => {
    const object = new THREE.Mesh(geometry, material);
    object.frustumCulled = false;
    object.renderOrder = renderOrder;
    group.add(object);
    return object;
  };

  /* ---- yellow brain inside the untouched skull ---- */
  const brainGeometry = buildBrainGeometry();
  geometries.push(brainGeometry);
  addMesh(brainGeometry, makeMaterial(brainVertex(headChunk), BRAIN_FRAGMENT), 0);

  /* ---- one clean dark jacket over the scan torso ---- */
  const jacketMaterial = makeMaterial(shellVertex(headChunk), JACKET_FRAGMENT, {
    uOffset: { value: JACKET_OFFSET },
  });
  addMesh(shared.geometry, jacketMaterial, 1);

  // Include the visible outer figure envelope in the no-clipping frame:
  // the brain and only the jacket vertices that survive the hem/top discard
  // (matching JACKET_FRAGMENT), so discarded geometry cannot inflate the frame.
  const posAttr = brainGeometry.getAttribute('position');
  for (let i = 0; i < posAttr.count; i++) {
    extra.push(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i));
  }
  const { pos, nrm } = mesh;
  for (let i = 0; i < pos.length / 3; i++) {
    const y = pos[3 * i + 1];
    if (y < JACKET_HEM || y > JACKET_TOP) continue;
    const x = pos[3 * i];
    const z = pos[3 * i + 2];
    const offset = JACKET_OFFSET + chestLift(x, y, z);
    extra.push(
      x + (nrm[3 * i] / 127) * offset,
      y + (nrm[3 * i + 1] / 127) * offset,
      z + (nrm[3 * i + 2] / 127) * offset,
    );
  }

  return {
    group,
    extraPoints: new Float32Array(extra),
    geometries,
    materials,
  };
}
