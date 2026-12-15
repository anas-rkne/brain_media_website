/* ------------------------------------------------------------------ */
/* Hero silhouette — exact port of the reference Three.js scene        */
/* ------------------------------------------------------------------ */

import * as THREE from 'three';
import {
  MESH_FRAGMENT,
  PARTICLE_FRAGMENT,
  PARTICLE_VERTEX,
  POST_FRAGMENT,
} from './hero-shaders';

export type SilhouetteMesh = {
  pos: Float32Array;
  nrm: Int8Array;
  crv: Int8Array;
  idx: Uint16Array;
};

export type SilhouetteFrame = {
  halfH: number;
  target: [number, number];
  boxAspect: number | null;
};

export type SilhouetteOptions = {
  reduced?: boolean;
  light?: boolean;
  frame?: SilhouetteFrame;
  appear?: boolean;
  glitch?: boolean;
  onGlitch?: (on: boolean) => void;
};

export function parseMesh(buffer: ArrayBuffer): SilhouetteMesh {
  const view = new DataView(buffer);
  const vertexCount = view.getUint32(4, true);
  const indexCount = view.getUint32(8, true);
  const min = [view.getFloat32(12, true), view.getFloat32(16, true), view.getFloat32(20, true)];
  const max = [view.getFloat32(24, true), view.getFloat32(28, true), view.getFloat32(32, true)];
  let offset = 36;

  const packedPos = new Uint16Array(buffer.slice(offset, offset + 6 * vertexCount));
  offset += 6 * vertexCount;
  const nrm = new Int8Array(buffer.slice(offset, offset + 3 * vertexCount));
  offset += 3 * vertexCount;
  const crv = new Int8Array(buffer.slice(offset, offset + vertexCount));
  offset += vertexCount;
  if (offset % 2) offset++;

  const idx = new Uint16Array(buffer.slice(offset, offset + 2 * indexCount));
  const pos = new Float32Array(3 * vertexCount);

  for (let i = 0; i < 3 * vertexCount; i++) {
    const axis = i % 3;
    pos[i] = min[axis] + (packedPos[i] / 65535) * (max[axis] - min[axis]);
  }

  return { pos, nrm, crv, idx };
}

const CONFIG = {
  frameHalfH: 0.325,
  target: [0.06, 0.667] as [number, number],
  boxAspect: 658 / 911,
  baseYaw: -0.7,
  headMaxYaw: 0.85,
  lookYaw: 1,
  lookPitch: 0.5,
  bodyFollow: 0.22,
  headSpeed: 3.2,
  idleAfter: 2.8,
  particles: 79200,
  cornerAim: [1, 1] as [number, number],
  dustAngle: 0,
  dustFan: 28,
  dustBirthEdge: 0.3,
  dustZones: [0.68, 0.2, 0.12],
  shoulderShare: 0.1,
  shoulderFlakes: 0.06,
  leftDust: 7000,
  leftAngle: 165,
  leftFan: 50,
  leftReach: 0.55,
  leftY: [0.38, 0.62] as [number, number],
  leftFlakes: 0.04,
  faceShare: 0.22,
  faceY: [0.72, 0.93] as [number, number],
  flakes: 1328,
  pecFlakes: 700,
  pecBox: [0.04, 0.26, 0.4, 0.62] as [number, number, number, number],
  lime: [0.871, 0.559, 0.01] as [number, number, number],
  limeShare: 0.05,
  mouseRepel: 1,
  particleSize: 1.1,
  dustReach: 0.45,
  dustFade: 0.65,
  keyDir: [0.75, 0.35, -0.55] as [number, number, number],
  key: 1,
  fillDir: [-0.85, 0.25, 0.45] as [number, number, number],
  fill: 0.45,
  frontDir: [-0.7, 0.62, 0.35] as [number, number, number],
  front: 0.85,
  frontGrain: 1.15,
  topDir: [0.1, 1, 0.15] as [number, number, number],
  top: 0.8,
  lightAlpha: 0.75,
  rimAlpha: 1,
  neckLo: 0.56,
  neckHi: 0.76,
  spec: 0.07,
  grainPx: 3.4,
  ridge: 1.25,
  chestGrain: 0.45,
  tone: 0.06,
  shade: 1.35,
  flakeShare: 0.00455,
  flakeSpeed: 0.585,
  flakeTravel: 1.8,
  flakeGap: 0.016,
};

const HEAD_CHUNK = `#define CFG_NECK_LO ${CONFIG.neckLo.toFixed(3)}
#define CFG_NECK_HI ${CONFIG.neckHi.toFixed(3)}
uniform float uYaw;
uniform float uPitch;
const vec3 PIVOT = vec3(0.0, 0.66, 0.012);
vec3 rotY(vec3 v, float a){ float c=cos(a), s=sin(a); return vec3(c*v.x + s*v.z, v.y, -s*v.x + c*v.z); }
vec3 rotX(vec3 v, float a){ float c=cos(a), s=sin(a); return vec3(v.x, c*v.y - s*v.z, s*v.y + c*v.z); }
float headW(vec3 p){
  float wy = smoothstep(CFG_NECK_LO, CFG_NECK_HI, p.y);
  float wx = mix(1.0 - smoothstep(0.05, 0.11, abs(p.x)), 1.0, smoothstep(0.69, 0.74, p.y));
  return wy * wx;
}
vec3 headDeform(vec3 p, float w){ vec3 q = p - PIVOT; q = rotY(rotX(q, uPitch * w), uYaw * w); return PIVOT + q; }
vec3 headNormal(vec3 n, float w){ return rotY(rotX(n, uPitch * w), uYaw * w); }`;

const MESH_VERTEX = `${HEAD_CHUNK}
attribute float aCrv;
varying vec3 vN; varying vec3 vObj; varying vec3 vView; varying float vCrv;
void main(){
  vCrv = aCrv;
  float w = headW(position);
  vec3 p = headDeform(position, w);
  vObj = position;
  vN = normalize(normalMatrix * normalize(headNormal(normal, w)));
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vView = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;

const PARTICLE_VERTEX_SOURCE = `${HEAD_CHUNK}${PARTICLE_VERTEX}`;

export function createSilhouette(
  canvas: HTMLCanvasElement,
  mesh: SilhouetteMesh,
  {
    reduced = false,
    light = false,
    frame,
    appear = false,
    glitch = false,
    onGlitch,
  }: SilhouetteOptions = {},
) {
  const view = frame ?? {
    halfH: CONFIG.frameHalfH,
    target: [CONFIG.target[0], CONFIG.target[1]] as [number, number],
    boxAspect: CONFIG.boxAspect as number | null,
  };
  const quality = light ? 0.45 : 1;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !light,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(0, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.05, 10);
  const target = new THREE.Vector3(view.target[0], view.target[1], 0);
  const root = new THREE.Group();
  scene.add(root);

  const uniforms = {
    uTime: { value: 0 },
    uYaw: { value: 0 },
    uPitch: { value: 0 },
    uScale: { value: 1000 },
    uMouse: { value: new THREE.Vector2(9, 9) },
    uMouseOn: { value: 0 },
    uCellFreq: { value: 800 },
    uCorner: { value: new THREE.Vector2(0.5, 0.25) },
    uFanR: { value: (CONFIG.dustFan * Math.PI) / 180 },
  };

  const { pos, nrm, crv, idx } = mesh;
  const vertexCount = pos.length / 3;

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(nrm, 3, true));
  geometry.setAttribute('aCrv', new THREE.BufferAttribute(crv, 1, true));
  geometry.setIndex(new THREE.BufferAttribute(idx, 1));

  const vec3 = (value: [number, number, number]) =>
    new THREE.Vector3(value[0], value[1], value[2]).normalize();

  const material = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      uTime: uniforms.uTime,
      uYaw: uniforms.uYaw,
      uPitch: uniforms.uPitch,
      uCellFreq: uniforms.uCellFreq,
      uLime: { value: new THREE.Vector3(...CONFIG.lime) },
      uKeyDir: { value: vec3(CONFIG.keyDir) },
      uKey: { value: CONFIG.key },
      uFillDir: { value: vec3(CONFIG.fillDir) },
      uFill: { value: CONFIG.fill },
      uTopDir: { value: vec3(CONFIG.topDir) },
      uTop: { value: CONFIG.top },
      uSpec: { value: CONFIG.spec },
      uTone: { value: CONFIG.tone },
      uShade: { value: CONFIG.shade },
      uFrontDir: { value: vec3(CONFIG.frontDir) },
      uFront: { value: CONFIG.front },
      uRidge: { value: CONFIG.ridge },
      uFrontGrain: { value: CONFIG.frontGrain },
      uChest: { value: CONFIG.chestGrain },
      uLightA: { value: CONFIG.lightAlpha },
      uRimA: { value: CONFIG.rimAlpha },
    },
    vertexShader: MESH_VERTEX,
    fragmentShader: MESH_FRAGMENT,
  });

  const body = new THREE.Mesh(geometry, material);
  body.frustumCulled = false;
  root.add(body);

  const speed = reduced ? 0.3 : 1;
  const lime = new THREE.Vector3(...CONFIG.lime);

  type ParticleOptions = {
    repel: number;
    limeShare: number;
    flakes?: number;
    allFlakes?: number;
  };

  function addPoints(
    count: number,
    fill: (
      index: number,
      position: Float32Array,
      direction: Float32Array,
      seed: Float32Array,
      size: Float32Array,
    ) => void,
    options: ParticleOptions,
  ) {
    const total = Math.round(count * quality);
    const position = new Float32Array(3 * total);
    const direction = new Float32Array(3 * total);
    const seed = new Float32Array(4 * total);
    const size = new Float32Array(total);

    for (let i = 0; i < total; i++) {
      fill(i, position, direction, seed, size);
      size[i] *= CONFIG.particleSize;
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
    particleGeometry.setAttribute('aDir', new THREE.BufferAttribute(direction, 3));
    particleGeometry.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
    particleGeometry.setAttribute('aSize', new THREE.BufferAttribute(size, 1));

    const particleMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: uniforms.uTime,
        uYaw: uniforms.uYaw,
        uPitch: uniforms.uPitch,
        uScale: uniforms.uScale,
        uMouse: uniforms.uMouse,
        uMouseOn: uniforms.uMouseOn,
        uCorner: uniforms.uCorner,
        uFanR: uniforms.uFanR,
        uSpeed: { value: speed },
        uSpread: { value: 1 },
        uAlphaMul: { value: 1 },
        uRepel: { value: options.repel },
        uFlakes: { value: options.flakes ?? 0 },
        uAllFlakes: { value: options.allFlakes ?? 0 },
        uFlakeShare: { value: CONFIG.flakeShare },
        uFlakeSpeed: { value: CONFIG.flakeSpeed },
        uFlakeTravel: { value: CONFIG.flakeTravel },
        uReach: { value: CONFIG.dustReach },
        uFadeEnd: { value: CONFIG.dustFade },
        uLime: { value: lime },
        uLimeShare: { value: options.limeShare },
      },
      vertexShader: PARTICLE_VERTEX_SOURCE,
      fragmentShader: PARTICLE_FRAGMENT,
      transparent: true,
      depthTest: true,
      depthWrite: false,
    });

    const points = new THREE.Points(particleGeometry, particleMaterial);
    points.frustumCulled = false;
    points.renderOrder = 2;
    root.add(points);
    return points;
  }

  const cumulative = new Float32Array(vertexCount);
  {
    const weights = new Float32Array(vertexCount);
    for (let i = 0; i < idx.length; i += 3) {
      const a = 3 * idx[i];
      const b = 3 * idx[i + 1];
      const c = 3 * idx[i + 2];
      const abx = pos[b] - pos[a];
      const aby = pos[b + 1] - pos[a + 1];
      const abz = pos[b + 2] - pos[a + 2];
      const acx = pos[c] - pos[a];
      const acy = pos[c + 1] - pos[a + 1];
      const acz = pos[c + 2] - pos[a + 2];
      const cx = aby * acz - abz * acy;
      const cy = abz * acx - abx * acz;
      const cz = abx * acy - aby * acx;
      const weight = Math.sqrt(cx * cx + cy * cy + cz * cz) / 6;
      weights[idx[i]] += weight;
      weights[idx[i + 1]] += weight;
      weights[idx[i + 2]] += weight;
    }
    let sum = 0;
    for (let i = 0; i < vertexCount; i++) cumulative[i] = sum += weights[i];
  }

  const totalWeight = cumulative[vertexCount - 1];

  const pickVertex = () => {
    const value = Math.random() * totalWeight;
    let low = 0;
    let high = vertexCount - 1;
    while (low < high) {
      const mid = (low + high) >> 1;
      if (cumulative[mid] < value) low = mid + 1;
      else high = mid;
    }
    return low;
  };

  const dustDirection = (out: Float32Array, index: number, reach: number) => {
    const angle = ((CONFIG.dustAngle + (Math.random() - 0.5) * CONFIG.dustFan) * Math.PI) / 180;
    out[3 * index] = Math.cos(angle) * reach;
    out[3 * index + 1] = Math.sin(angle) * reach;
    out[3 * index + 2] = (Math.random() - 0.5) * 0.25 * reach;
  };

  const cosBase = Math.cos(CONFIG.baseYaw);
  const sinBase = Math.sin(CONFIG.baseYaw);

  const visibleFromDust = (vertex: number, edge: number) =>
    (cosBase * nrm[3 * vertex]) / 127 + (sinBase * nrm[3 * vertex + 2]) / 127 > edge;

  const particleSizeFor = (seed: number) =>
    seed < CONFIG.flakeShare
      ? 0.0009 + 0.0012 * Math.random()
      : 0.0005 + 0.0011 * Math.pow(Math.random(), 2);

  const writeSeed = (out: Float32Array, index: number, value: number) => {
    out[4 * index] = Math.random();
    out[4 * index + 1] = Math.random();
    out[4 * index + 2] = Math.random();
    out[4 * index + 3] = value;
  };

  const writeVertex = (out: Float32Array, index: number, vertex: number, snap = 0) => {
    for (let axis = 0; axis < 3; axis++) {
      out[3 * index + axis] = snap
        ? Math.round(pos[3 * vertex + axis] / snap) * snap
        : pos[3 * vertex + axis];
    }
  };

  /* Main dust drifting off the head / shoulders. */
  addPoints(
    CONFIG.particles,
    (index, position, direction, seed, size) => {
      const random = Math.random();
      const zones = CONFIG.dustZones;
      const shoulder = Math.random() < CONFIG.shoulderShare;
      let vertex = 0;
      let attempts = 0;

      if (shoulder) {
        do {
          vertex = pickVertex();
          attempts++;
        } while (
          (pos[3 * vertex + 1] < 0.54 ||
            pos[3 * vertex + 1] > 0.67 ||
            0.08 > Math.abs(pos[3 * vertex]) ||
            nrm[3 * vertex + 1] < 50) &&
          attempts < 600
        );
      } else {
        const low =
          random < zones[0] ? 0.3 : random < zones[0] + zones[1] ? 0.6 : 0.76;
        const high =
          random < zones[0] ? 0.66 : random < zones[0] + zones[1] ? 0.78 : 0.97;
        do {
          vertex = pickVertex();
          attempts++;
        } while (
          (pos[3 * vertex + 1] < low ||
            pos[3 * vertex + 1] > high ||
            !visibleFromDust(vertex, CONFIG.dustBirthEdge)) &&
          attempts < 400
        );
      }

      writeVertex(position, index, vertex);
      dustDirection(direction, index, 0.6 + 0.8 * Math.random());

      let flake = Math.random();
      if (shoulder && Math.random() < CONFIG.shoulderFlakes) {
        flake = Math.random() * CONFIG.flakeShare * 0.99;
      }
      writeSeed(seed, index, flake);
      size[index] = particleSizeFor(flake);
    },
    { repel: CONFIG.mouseRepel, limeShare: CONFIG.limeShare },
  );

  /* Left side plume. */
  addPoints(
    CONFIG.leftDust,
    (index, position, direction, seed, size) => {
      const range = Math.random() < CONFIG.faceShare ? CONFIG.faceY : CONFIG.leftY;
      let vertex = 0;
      let attempts = 0;
      do {
        vertex = pickVertex();
        attempts++;
      } while (
        (pos[3 * vertex + 1] < range[0] ||
          pos[3 * vertex + 1] > range[1] ||
          visibleFromDust(vertex, -0.35)) &&
        attempts < 600
      );
      writeVertex(position, index, vertex);

      const angle =
        ((CONFIG.leftAngle + (Math.random() - 0.5) * CONFIG.leftFan) * Math.PI) / 180;
      const reach = (0.6 + 0.8 * Math.random()) * CONFIG.leftReach;
      direction[3 * index] = Math.cos(angle) * reach;
      direction[3 * index + 1] = Math.sin(angle) * reach;
      direction[3 * index + 2] = (Math.random() - 0.5) * 0.25 * reach;

      let flake = Math.random();
      if (Math.random() < CONFIG.leftFlakes) flake = Math.random() * CONFIG.flakeShare * 0.99;
      writeSeed(seed, index, flake);
      size[index] = particleSizeFor(flake);
    },
    { repel: CONFIG.mouseRepel, limeShare: 0 },
  );

  const used = new Set<string>();
  const cellKey = (vertex: number, gap: number) =>
    `${Math.round(pos[3 * vertex] / gap)},${Math.round(pos[3 * vertex + 1] / gap)},${Math.round(
      pos[3 * vertex + 2] / gap,
    )}`;

  /* Surface flakes. */
  addPoints(
    CONFIG.flakes,
    (index, position, direction, seed, size) => {
      let vertex = 0;
      let attempts = 0;
      let key = '';
      let density = 0;
      do {
        vertex = pickVertex();
        const x = pos[3 * vertex];
        const y = pos[3 * vertex + 1];
        const side = 0.35 + 0.65 * Math.min(Math.max((x + 0.05) / 0.3, 0), 1);
        density =
          y < 0.8
            ? side * Math.min(Math.max((0.8 - y) / 0.35, 0), 1)
            : 0.35 * Math.min(Math.max((x - 0.02) / 0.06, 0), 1);
        attempts++;
        key = cellKey(vertex, CONFIG.flakeGap);
      } while ((Math.random() > density + 0.04 || used.has(key)) && attempts < 400);

      used.add(key);
      writeVertex(position, index, vertex, 0.0035);
      dustDirection(direction, index, 0.6 + 0.6 * Math.random());
      writeSeed(seed, index, Math.random());
      size[index] = 0.001 + 0.0015 * Math.random();
    },
    { repel: 0.5 * CONFIG.mouseRepel, limeShare: 0, flakes: 1, allFlakes: 1 },
  );

  /* Pectoral flakes. */
  const chest = CONFIG.pecBox;
  addPoints(
    CONFIG.pecFlakes,
    (index, position, direction, seed, size) => {
      let vertex = 0;
      let attempts = 0;
      let key = '';
      let inside = false;
      let density = 0;
      do {
        vertex = pickVertex();
        attempts++;
        const x = pos[3 * vertex];
        const y = pos[3 * vertex + 1];
        inside =
          x > chest[0] &&
          x < chest[1] &&
          y > chest[2] &&
          y < chest[3] &&
          nrm[3 * vertex + 2] > 20;
        density = inside
          ? 0.35 +
            0.65 *
              ((x - chest[0]) / (chest[1] - chest[0])) *
              ((y - chest[2]) / (chest[3] - chest[2]))
          : 0;
        key = cellKey(vertex, 0.4 * CONFIG.flakeGap);
      } while ((!inside || Math.random() > density || used.has(key)) && attempts < 2000);

      used.add(key);
      writeVertex(position, index, vertex, 0.0035);
      dustDirection(direction, index, 0.6 + 0.6 * Math.random());
      writeSeed(seed, index, Math.random());
      size[index] = 0.001 + 0.0015 * Math.random();
    },
    { repel: 0.5 * CONFIG.mouseRepel, limeShare: 0, flakes: 1, allFlakes: 1 },
  );

  /* Post-process blur / grain / glitch. */
  const post = {
    blur: 200,
    angle: Math.PI / 4,
    falloff: 1,
    dispersion: 0.2,
    noise: 1,
    origin: [0, 0.5] as [number, number],
  };
  let blurAmount = appear && !reduced ? 1 : 0;
  let appearStart = -1;
  const canGlitch = glitch && !reduced && !light;
  const renderTarget =
    blurAmount || canGlitch ? new THREE.WebGLRenderTarget(1, 1, { samples: 4 }) : null;
  const postScene = new THREE.Scene();
  const postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const postMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uTexture: { value: renderTarget?.texture ?? null },
      uSize: { value: new THREE.Vector2(1, 1) },
      uBlur: { value: post.blur },
      uAngle: { value: post.angle },
      uFalloff: { value: post.falloff },
      uDispersion: { value: post.dispersion },
      uNoise: { value: post.noise },
      uOrigin: { value: new THREE.Vector2(post.origin[0], post.origin[1]) },
      uGlitch: { value: 0 },
      uBands: {
        value: Array.from({ length: 4 }, () => new THREE.Vector3()),
      },
      uSplit: { value: new THREE.Vector3() },
    },
    vertexShader:
      'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: POST_FRAGMENT,
    depthTest: false,
    depthWrite: false,
    blending: THREE.NoBlending,
  });
  postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMaterial));

  let halfH = 0.3;
  let halfW = 0.3;

  function resize() {
    const width = canvas.clientWidth || 1;
    const height = canvas.clientHeight || 1;
    const dpr = Math.min(window.devicePixelRatio || 1, light ? 1.5 : 2);

    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    if (renderTarget) {
      renderTarget.setSize(Math.round(width * dpr), Math.round(height * dpr));
      postMaterial.uniforms.uSize.value.set(
        Math.round(width * dpr),
        Math.round(height * dpr),
      );
    }

    const aspect = width / height;
    camera.aspect = aspect;
    const tan = Math.tan(THREE.MathUtils.degToRad(14));
    const distance = view.halfH / tan;

    target.x =
      view.target[0] - (view.boxAspect === null ? 0 : view.halfH * (aspect - view.boxAspect));
    camera.position.set(target.x, target.y, distance);
    camera.lookAt(target);
    camera.updateProjectionMatrix();

    halfW = (halfH = distance * tan) * aspect;
    uniforms.uScale.value = (height * dpr) / (2 * tan);
    uniforms.uCellFreq.value = uniforms.uScale.value / distance / CONFIG.grainPx;
    uniforms.uCorner.value.set(tan * aspect * CONFIG.cornerAim[0], tan * CONFIG.cornerAim[1]);
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  resize();

  const pointer = { x: 0, y: 0, active: false, last: -999 };

  const onPointer = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
    pointer.active = true;
    pointer.last = performance.now() / 1000;
  };
  const onPointerLeave = () => {
    pointer.active = false;
  };

  window.addEventListener('pointermove', onPointer, { passive: true });
  window.addEventListener('pointerdown', onPointer, { passive: true });
  document.addEventListener('pointerleave', onPointerLeave);
  window.addEventListener('blur', onPointerLeave);

  let glitchOn = false;
  let glitchSampleAt = 0;
  let glitchUpdateAt = 0;
  let mouseMoved = false;
  const sample = new Uint8Array(324);
  const onGlitchPointer = (event: PointerEvent) => {
    if (event.pointerType === 'mouse') mouseMoved = true;
  };
  if (canGlitch) window.addEventListener('pointermove', onGlitchPointer, { passive: true });

  const setGlitch = (next: boolean) => {
    if (next === glitchOn) return;
    glitchOn = next;
    if (!next) postMaterial.uniforms.uGlitch.value = 0;
    onGlitch?.(next);
  };

  let headYaw = CONFIG.baseYaw;
  let bodyYaw = CONFIG.baseYaw;
  let headPitch = 0;
  let mouseOn = 0;
  let time = 0;
  let lastTime = 0;
  let running = false;
  let raf = 0;
  const projected = new THREE.Vector3();
  const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

  function frameLoop(now: number) {
    const delta = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0.016;
    lastTime = now;
    time += delta;
    uniforms.uTime.value = time;

    const looking = pointer.active && now / 1000 - pointer.last < CONFIG.idleAfter;
    let yaw: number;
    let pitch: number;

    if (looking && !reduced) {
      projected.set(0, 0.8, 0).project(camera);
      yaw = clamp((pointer.x - projected.x) * CONFIG.lookYaw, -0.85, 0.85);
      pitch = clamp(-(pointer.y - projected.y) * CONFIG.lookPitch, -0.35, 0.35);
    } else {
      const idle = +!reduced;
      yaw =
        CONFIG.baseYaw +
        idle * (0.14 * Math.sin(0.45 * time) + 0.05 * Math.sin(0.9 * time + 1));
      pitch = 0.035 * idle * Math.sin(0.33 * time);
    }

    const headLerp = 1 - Math.exp(-delta * CONFIG.headSpeed);
    const bodyLerp = 1 - Math.exp(-(1.8 * delta));

    headYaw += (yaw - headYaw) * headLerp;
    headPitch += (pitch - headPitch) * headLerp;
    bodyYaw +=
      (CONFIG.baseYaw + CONFIG.bodyFollow * (yaw - CONFIG.baseYaw) - bodyYaw) * bodyLerp;

    root.rotation.y = bodyYaw;
    uniforms.uYaw.value = clamp(headYaw - bodyYaw, -CONFIG.headMaxYaw, CONFIG.headMaxYaw);
    uniforms.uPitch.value = headPitch;

    mouseOn += (+looking - mouseOn) * (1 - Math.exp(-(4 * delta)));
    uniforms.uMouseOn.value = mouseOn;
    uniforms.uMouse.value.set(pointer.x * halfW, pointer.y * halfH);

    if (canGlitch) {
      if (glitchOn && now - glitchUpdateAt >= 1000 / 31) {
        glitchUpdateAt = now;
        const glitchUniforms = postMaterial.uniforms;
        const width = Math.max(1, canvas.clientWidth);
        const band = (span: number) => {
          const start = Math.random();
          return [start, Math.min(1, start + (Math.random() * span + 0.005))];
        };

        glitchUniforms.uBands.value.forEach((value: THREE.Vector3) => {
          const [from, to] = band(1 / 8);
          value.set(from, to, ((Math.random() - 0.5) * 50) / width);
        });

        if (0.3 > Math.random()) {
          const [from, to] = band(1 / 6);
          glitchUniforms.uSplit.value.set(from, to, 5 / width);
        } else {
          glitchUniforms.uSplit.value.set(0, 0, 0);
        }
        glitchUniforms.uGlitch.value = 1;
      }
    }

    if ((blurAmount > 0 || canGlitch) && renderTarget) {
      if (appearStart >= 0) {
        blurAmount = Math.max(0, 1 - (now - appearStart) / 2000);
      }
      postMaterial.uniforms.uBlur.value = post.blur * blurAmount;
      postMaterial.uniforms.uNoise.value = post.noise * blurAmount;

      renderer.setRenderTarget(renderTarget);
      renderer.clear();
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.render(postScene, postCamera);

      if (canGlitch) {
        if (
          !renderTarget ||
          blurAmount > 0 ||
          !pointer.active ||
          Math.abs(pointer.x) > 1 ||
          Math.abs(pointer.y) > 1
        ) {
          setGlitch(false);
        } else if (mouseMoved && now - glitchSampleAt >= 80) {
          mouseMoved = false;
          glitchSampleAt = now;
          const x = Math.round(((pointer.x + 1) / 2) * renderTarget.width) - 4;
          const y = Math.round(((pointer.y + 1) / 2) * renderTarget.height) - 4;
          if (x < 0 || y < 0 || x + 9 > renderTarget.width || y + 9 > renderTarget.height) {
            setGlitch(false);
          } else {
            renderer.readRenderTargetPixels(renderTarget, x, y, 9, 9, sample);
            let max = 0;
            for (let i = 3; i < sample.length; i += 4) max = Math.max(max, sample[i]);
            setGlitch(max > 110);
          }
        }
      }
    } else {
      renderer.render(scene, camera);
    }

    raf = requestAnimationFrame(frameLoop);
  }

  return {
    appear() {
      if (blurAmount > 0 && appearStart < 0) appearStart = performance.now();
    },
    setRunning(next: boolean) {
      if (next === running) return;
      running = next;
      if (!next) {
        setGlitch(false);
        cancelAnimationFrame(raf);
      } else {
        lastTime = 0;
        raf = requestAnimationFrame(frameLoop);
      }
    },
    dispose() {
      cancelAnimationFrame(raf);
      running = false;
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('blur', onPointerLeave);
      window.removeEventListener('pointermove', onGlitchPointer);
      if (glitchOn) onGlitch?.(false);
      scene.traverse((object) => {
        const target = object as THREE.Mesh;
        target.geometry?.dispose();
        const material = target.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(material)) material.forEach((entry) => entry.dispose());
        else material?.dispose();
      });
      renderTarget?.dispose();
      postScene.traverse((object) => {
        (object as THREE.Mesh).geometry?.dispose();
      });
      postMaterial.dispose();
      renderer.dispose();
    },
  };
}
