/* ------------------------------------------------------------------ */
/* Services processor — a rounded yellow tile with a lightning bolt,   */
/* drawn as SDFs in a single fragment pass. Dust orbits it in yellow   */
/* and white so the section keeps the hero's particle language.        */
/* ------------------------------------------------------------------ */

const QUAD_VERTEX = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const PLATE_FRAGMENT = `
precision highp float;

uniform vec2 uRes;
uniform vec2 uCenter;
uniform float uPlate;
uniform float uTime;
uniform float uAppear;
uniform vec2 uPointer;

const vec3 YELLOW = vec3(0.95, 0.75, 0.05);
const vec3 DARK = vec3(0.05, 0.05, 0.05);

/* Rounded box: exact SDF, the corner radius does the App-icon read. */
float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

/* Superellipse, kept for the softer plate silhouette. */
float sdSquircle(vec2 p, float s) {
  vec2 q = abs(p) / s;
  float v = pow(pow(q.x, 5.0) + pow(q.y, 5.0), 0.2);
  return (v - 1.0) * s * 0.5;
}

/* Lightning bolt as a six-vertex polygon, signed distance (iq's method). */
float sdBolt(vec2 p) {
  vec2 v[7];
  v[0] = vec2( 0.040,  0.286);
  v[1] = vec2(-0.158, -0.008);
  v[2] = vec2(-0.012, -0.008);
  v[3] = vec2(-0.040, -0.286);
  v[4] = vec2( 0.158,  0.008);
  v[5] = vec2( 0.012,  0.008);
  v[6] = v[0];

  float d = dot(p - v[0], p - v[0]);
  float s = 1.0;

  /* v[i] and v[i + 1] are the only index forms GLSL ES 1.0 accepts here. */
  for (int i = 0; i < 6; i++) {
    vec2 a = v[i];
    vec2 b = v[i + 1];
    vec2 e = b - a;
    vec2 w = p - a;
    vec2 q = w - e * clamp(dot(w, e) / dot(e, e), 0.0, 1.0);
    d = min(d, dot(q, q));

    bvec3 c = bvec3(p.y >= a.y, p.y < b.y, e.x * w.y > e.y * w.x);
    if (all(c) || all(not(c))) {
      s *= -1.0;
    }
  }

  return s * sqrt(d);
}

void main() {
  vec2 p = (gl_FragCoord.xy - uCenter) / (0.5 * uPlate);
  p.y = -p.y;
  p += uPointer * 0.010;

  float t = uTime;

  /* --- silhouette ------------------------------------------------- */
  float dChip = sdRoundBox(p, vec2(0.60), 0.20);
  float chip = smoothstep(0.006, -0.006, dChip);

  /* --- bolt ------------------------------------------------------- */
  float dBolt = sdBolt(p);
  float bolt = smoothstep(0.005, -0.005, dBolt);

  /* --- face: yellow with a slow horizontal scan ------------------- */
  float scan = 0.5 + 0.5 * sin(p.y * 128.0 - t * 2.4);
  vec3 chipCol = YELLOW * (0.87 + 0.13 * scan);
  chipCol *= 0.98 + 0.02 * sin(t * 0.9);
  chipCol = mix(chipCol, DARK, bolt);

  /* an inset hairline just inside the edge, and a soft edge vignette */
  float dInset = sdRoundBox(p, vec2(0.60), 0.20) + 0.085;
  chipCol = mix(chipCol, DARK, smoothstep(0.007, 0.0, abs(dInset)) * 0.22);
  chipCol *= mix(1.0, 0.94, smoothstep(0.06, 0.0, -dChip));

  /* --- glow ------------------------------------------------------- */
  float glow = exp(-max(dChip, 0.0) * 7.0) * 0.40;
  glow += exp(-length(p) * 2.4) * 0.10;
  glow = clamp(glow, 0.0, 1.0);

  vec3 col = mix(YELLOW * 1.08, chipCol, chip);
  float alpha = max(chip, glow * 0.9);

  /* --- reveal: a wipe that drops from the top --------------------- */
  float edge = mix(1.35, -1.35, uAppear);
  alpha *= smoothstep(edge - 0.18, edge + 0.04, p.y);

  if (alpha < 0.003) discard;
  gl_FragColor = vec4(col, alpha);
}
`;

const DUST_VERTEX = `
attribute vec2 aDir;
attribute vec3 aSeed;
attribute float aSize;

uniform float uTime;
uniform float uPix;
uniform float uPlate;
uniform vec2 uRes;
uniform vec2 uCenter;
uniform vec2 uPointer;

varying float vAlpha;
varying vec3 vColor;

void main() {
  float rate = 0.034 + 0.038 * aSeed.x;
  float t = fract(uTime * rate + aSeed.y);

  float radius = 0.62 + 0.52 * t;
  vec2 pos = normalize(aDir + vec2(1e-4)) * radius;
  pos += vec2(
    sin(t * 6.0 + aSeed.y * 31.0),
    cos(t * 5.0 + aSeed.x * 27.0)
  ) * 0.026 * t;

  pos += uPointer * 0.024;

  vec2 px = uCenter + vec2(pos.x, -pos.y) * (0.5 * uPlate);
  vec2 ndc = (px / uRes) * 2.0 - 1.0;
  gl_Position = vec4(ndc, 0.0, 1.0);
  gl_PointSize = aSize * uPix * (0.85 + 0.5 * aSeed.z);

  float fade = smoothstep(0.0, 0.14, t) * (1.0 - smoothstep(0.58, 1.0, t));
  vAlpha = fade * (0.24 + 0.48 * aSeed.z);

  vColor = aSeed.z < 0.26 ? vec3(0.95, 0.75, 0.05) : vec3(1.0);
}
`;

const DUST_FRAGMENT = `
precision mediump float;

varying float vAlpha;
varying vec3 vColor;

void main() {
  float r = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.18, r);
  if (a < 0.02) discard;
  gl_FragColor = vec4(vColor, a * vAlpha);
}
`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('shader');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(log ?? 'shader compile');
  }
  return shader;
}

function program(gl: WebGLRenderingContext, vertex: string, fragment: string) {
  const p = gl.createProgram();
  if (!p) throw new Error('program');
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vertex));
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(p) ?? 'link');
  }
  return p;
}

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export interface BrainScene {
  start: () => void;
  setRunning: (running: boolean) => void;
  dispose: () => void;
}

export function createBrain(
  canvas: HTMLCanvasElement,
  options: { reduced?: boolean } = {},
): BrainScene {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    depth: false,
    premultipliedAlpha: false,
    powerPreference: 'high-performance',
  });

  if (!gl) throw new Error('webgl unavailable');

  const plate = program(gl, QUAD_VERTEX, PLATE_FRAGMENT);
  const dust = program(gl, DUST_VERTEX, DUST_FRAGMENT);

  const plateUniforms = {
    res: gl.getUniformLocation(plate, 'uRes'),
    center: gl.getUniformLocation(plate, 'uCenter'),
    plate: gl.getUniformLocation(plate, 'uPlate'),
    time: gl.getUniformLocation(plate, 'uTime'),
    appear: gl.getUniformLocation(plate, 'uAppear'),
    pointer: gl.getUniformLocation(plate, 'uPointer'),
  };

  const dustUniforms = {
    time: gl.getUniformLocation(dust, 'uTime'),
    pix: gl.getUniformLocation(dust, 'uPix'),
    plate: gl.getUniformLocation(dust, 'uPlate'),
    res: gl.getUniformLocation(dust, 'uRes'),
    center: gl.getUniformLocation(dust, 'uCenter'),
    pointer: gl.getUniformLocation(dust, 'uPointer'),
  };

  const quadBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const quadPos = gl.getAttribLocation(plate, 'aPos');

  const dustCount = options.reduced ? 0 : window.innerWidth < 700 ? 700 : 1300;
  const dustBuffer = gl.createBuffer();
  const dustData = new Float32Array(dustCount * 6);
  const random = rng(0x9e3779b9);

  for (let i = 0; i < dustCount; i += 1) {
    const angle = random() * Math.PI * 2;
    const seedZ = random();
    dustData[i * 6] = Math.cos(angle);
    dustData[i * 6 + 1] = Math.sin(angle);
    dustData[i * 6 + 2] = random();
    dustData[i * 6 + 3] = random();
    dustData[i * 6 + 4] = seedZ;
    dustData[i * 6 + 5] = seedZ < 0.26 ? 2.5 : 1.4;
  }

  gl.bindBuffer(gl.ARRAY_BUFFER, dustBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, dustData, gl.STATIC_DRAW);

  const dustDir = gl.getAttribLocation(dust, 'aDir');
  const dustSeed = gl.getAttribLocation(dust, 'aSeed');
  const dustSize = gl.getAttribLocation(dust, 'aSize');

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let width = 0;
  let height = 0;
  let platePx = 1;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const nextWidth = Math.max(1, Math.round(rect.width * dpr));
    const nextHeight = Math.max(1, Math.round(rect.height * dpr));
    if (nextWidth === width && nextHeight === height) return;

    width = nextWidth;
    height = nextHeight;
    platePx = Math.min(width, height);
    canvas.width = width;
    canvas.height = height;
    gl.viewport(0, 0, width, height);
  };

  const pointer = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };

  const onPointer = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    target.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    target.y = -((event.clientY - rect.top) / rect.height - 0.5) * 2;
  };

  let running = true;
  let raf = 0;
  let startedAt = 0;

  const start = () => {
    startedAt = performance.now();
  };

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    if (!running) return;

    resize();
    if (!width || !height) return;

    pointer.x += (target.x - pointer.x) * 0.06;
    pointer.y += (target.y - pointer.y) * 0.06;

    const elapsed = startedAt ? (now - startedAt) / 1000 : 0;
    const appear = options.reduced ? 1 : Math.min(1, elapsed / 1.1);
    const cx = width / 2;
    const cy = height / 2;

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    gl.useProgram(plate);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
    gl.enableVertexAttribArray(quadPos);
    gl.vertexAttribPointer(quadPos, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(plateUniforms.res, width, height);
    gl.uniform2f(plateUniforms.center, cx, cy);
    gl.uniform1f(plateUniforms.plate, platePx);
    gl.uniform1f(plateUniforms.time, elapsed);
    gl.uniform1f(plateUniforms.appear, appear);
    gl.uniform2f(plateUniforms.pointer, pointer.x, pointer.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disableVertexAttribArray(quadPos);

    if (dustCount > 0) {
      gl.useProgram(dust);
      gl.bindBuffer(gl.ARRAY_BUFFER, dustBuffer);
      gl.enableVertexAttribArray(dustDir);
      gl.vertexAttribPointer(dustDir, 2, gl.FLOAT, false, 24, 0);
      gl.enableVertexAttribArray(dustSeed);
      gl.vertexAttribPointer(dustSeed, 3, gl.FLOAT, false, 24, 8);
      gl.enableVertexAttribArray(dustSize);
      gl.vertexAttribPointer(dustSize, 1, gl.FLOAT, false, 24, 20);
      gl.uniform1f(dustUniforms.time, elapsed);
      gl.uniform1f(dustUniforms.pix, dpr);
      gl.uniform1f(dustUniforms.plate, platePx);
      gl.uniform2f(dustUniforms.res, width, height);
      gl.uniform2f(dustUniforms.center, cx, cy);
      gl.uniform2f(dustUniforms.pointer, pointer.x, pointer.y);
      gl.drawArrays(gl.POINTS, 0, dustCount);
      gl.disableVertexAttribArray(dustDir);
      gl.disableVertexAttribArray(dustSeed);
      gl.disableVertexAttribArray(dustSize);
    }

    gl.disable(gl.BLEND);
  };

  window.addEventListener('pointermove', onPointer);
  raf = requestAnimationFrame(frame);

  return {
    start,
    setRunning: (next: boolean) => {
      running = next;
    },
    dispose: () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointer);
      gl.deleteBuffer(quadBuffer);
      gl.deleteBuffer(dustBuffer);
      gl.deleteProgram(plate);
      gl.deleteProgram(dust);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
