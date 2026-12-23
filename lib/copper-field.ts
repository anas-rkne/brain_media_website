/* ------------------------------------------------------------------ */
/* Copper Field — procedural PCB plate + one-pass WebGL shader.        */
/*                                                                     */
/* The board is painted once into a 1024 × 4096 offscreen canvas with  */
/* three channel masks:                                                */
/*   R — copper traces, pour hatch and board etchings                  */
/*   G — the signal path that carries the gold packets                 */
/*   B — vias and pads (they glint as a packet passes)                 */
/*                                                                     */
/* The plate is seamless vertically (every shape is drawn at y-H, y    */
/* and y+H) so the shader can pan with REPEAT wrap without a seam.     */
/* ------------------------------------------------------------------ */

export type CopperFieldHandle = {
  dispose: () => void;
};

const TEX_W = 1024;
const TEX_H = 4096;
const MIN_SCALE = 0.62;
/* CSS pixels per second the plate drifts upward — loops seamlessly. */
const DRIFT_SPEED = 4.4;

type Channel = 'r' | 'g' | 'b';
type Point = readonly [number, number];

const CHANNEL_RGB: Record<Channel, string> = {
  r: '255,0,0',
  g: '0,255,0',
  b: '0,0,255',
};

function channelColor(channel: Channel, alpha: number) {
  return `rgba(${CHANNEL_RGB[channel]},${alpha})`;
}

function shiftX(points: readonly Point[], dx: number): Point[] {
  return points.map(([x, y]) => [x + dx, y] as const);
}

function trace(
  ctx: CanvasRenderingContext2D,
  points: readonly Point[],
  channel: Channel,
  width: number,
  alpha = 1,
) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let index = 1; index < points.length; index += 1) {
    ctx.lineTo(points[index][0], points[index][1]);
  }
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = channelColor(channel, alpha);
  ctx.stroke();
}

function ring(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  width = 1.35,
) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.lineWidth = width;
  ctx.strokeStyle = channelColor('b', 1);
  ctx.stroke();
}

/* Main signal bus — two copper lanes, signal path on the first. */
const BUS_A: readonly Point[] = [
  [300, -120],
  [300, 340],
  [220, 420],
  [220, 760],
  [360, 900],
  [360, 1340],
  [270, 1430],
  [270, 1860],
  [400, 1990],
  [400, 2420],
  [300, 2520],
  [300, 2960],
  [430, 3090],
  [430, 3500],
  [330, 3600],
  [330, 4220],
];

/* Second signal run on the right edge. */
const SIGNAL_B: readonly Point[] = [
  [936, 160],
  [936, 560],
  [886, 610],
  [886, 980],
  [944, 1038],
  [944, 1520],
  [880, 1584],
  [880, 1960],
];

/* Four-lane copper bus on the right half. */
const BUS_B: readonly Point[] = [
  [680, -120],
  [680, 500],
  [800, 620],
  [800, 1080],
  [670, 1210],
  [670, 1660],
  [830, 1820],
  [830, 2260],
  [700, 2390],
  [700, 2860],
  [820, 2980],
  [820, 3480],
  [720, 3580],
  [720, 4220],
];

const SINGLES: readonly { points: readonly Point[]; width: number; alpha: number }[] = [
  {
    points: [
      [120, 80],
      [120, 520],
      [178, 578],
      [178, 980],
    ],
    width: 0.95,
    alpha: 0.72,
  },
  {
    points: [
      [70, 1240],
      [70, 1660],
      [132, 1722],
      [132, 2100],
      [72, 2160],
      [72, 2600],
    ],
    width: 0.9,
    alpha: 0.6,
  },
  {
    points: [
      [520, 220],
      [520, 620],
      [596, 696],
      [596, 1020],
    ],
    width: 0.95,
    alpha: 0.68,
  },
  {
    points: [
      [480, 2080],
      [480, 2520],
      [556, 2596],
      [556, 3040],
      [500, 3096],
      [500, 3380],
    ],
    width: 0.92,
    alpha: 0.62,
  },
  {
    points: [
      [936, 2320],
      [936, 2760],
      [870, 2826],
      [870, 3240],
      [940, 3310],
      [940, 3680],
    ],
    width: 0.98,
    alpha: 0.7,
  },
  {
    points: [
      [150, 2820],
      [150, 3240],
      [236, 3326],
      [236, 3760],
      [180, 3816],
    ],
    width: 0.9,
    alpha: 0.62,
  },
  {
    points: [
      [590, 1160],
      [590, 1600],
      [636, 1646],
      [636, 1900],
    ],
    width: 0.85,
    alpha: 0.55,
  },
];

/* Subtle copper-pour hatch blocks — wide quiet rectangles, never busy. */
const POURS: readonly [number, number, number, number][] = [
  [64, 1330, 148, 280],
  [842, 2500, 132, 320],
  [452, 3680, 136, 300],
  [560, 150, 126, 240],
];

const PADS: readonly { x: number; y: number; r: number }[] = [
  // main bus junctions
  { x: 300, y: 340, r: 5.1 },
  { x: 360, y: 900, r: 5.1 },
  { x: 360, y: 1340, r: 5.1 },
  { x: 270, y: 1860, r: 5.1 },
  { x: 400, y: 2420, r: 5.1 },
  { x: 430, y: 3090, r: 5.1 },
  { x: 330, y: 3600, r: 5.1 },
  // copper bus junctions
  { x: 680, y: 500, r: 4.4 },
  { x: 800, y: 1080, r: 4.4 },
  { x: 670, y: 1660, r: 4.4 },
  { x: 830, y: 2260, r: 4.4 },
  { x: 700, y: 2860, r: 4.4 },
  { x: 820, y: 3480, r: 4.4 },
  // trace endpoints
  { x: 178, y: 980, r: 6.2 },
  { x: 72, y: 2600, r: 6.2 },
  { x: 596, y: 1020, r: 6.2 },
  { x: 500, y: 3380, r: 6.2 },
  { x: 940, y: 3680, r: 6.2 },
  { x: 180, y: 3816, r: 6.2 },
  { x: 636, y: 1900, r: 5.8 },
  { x: 880, y: 1960, r: 6.2 },
  { x: 936, y: 160, r: 5.6 },
  { x: 520, y: 220, r: 5.2 },
  // extra vias
  { x: 314, y: 900, r: 3.9 },
  { x: 694, y: 1820, r: 3.9 },
  { x: 734, y: 3580, r: 3.9 },
  { x: 358, y: 2960, r: 3.9 },
];

function drawBoard(ctx: CanvasRenderingContext2D) {
  ctx.globalCompositeOperation = 'lighter';

  // 1 — faint copper pour hatch blocks
  for (const [x, y, w, h] of POURS) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.lineWidth = 0.65;
    ctx.strokeStyle = channelColor('r', 0.13);
    for (let d = -h; d < w + h; d += 9) {
      ctx.beginPath();
      ctx.moveTo(x + d, y);
      ctx.lineTo(x + d + h, y + h);
      ctx.stroke();
    }
    ctx.restore();
    ctx.beginPath();
    ctx.rect(x + 0.5, y + 0.5, w - 1, h - 1);
    ctx.lineWidth = 0.9;
    ctx.strokeStyle = channelColor('r', 0.22);
    ctx.stroke();
  }

  // 2 — copper buses and singles
  trace(ctx, BUS_A, 'r', 1.25, 1);
  trace(ctx, shiftX(BUS_A, 16), 'r', 0.95, 0.72);
  trace(ctx, shiftX(BUS_A, 32), 'r', 0.95, 0.52);

  trace(ctx, BUS_B, 'r', 1.1, 0.92);
  trace(ctx, shiftX(BUS_B, 14), 'r', 0.92, 0.78);
  trace(ctx, shiftX(BUS_B, 28), 'r', 0.92, 0.68);
  trace(ctx, shiftX(BUS_B, 42), 'r', 0.92, 0.56);

  trace(ctx, SIGNAL_B, 'r', 1.1, 0.86);

  for (const single of SINGLES) {
    trace(ctx, single.points, 'r', single.width, single.alpha);
  }

  // 3 — signal paths (the shader sends packets along this mask)
  trace(ctx, BUS_A, 'g', 1.55, 1);
  trace(ctx, SIGNAL_B, 'g', 1.45, 1);

  // 4 — vias and pads
  for (const pad of PADS) ring(ctx, pad.x, pad.y, pad.r);
}

function buildBoardTexture() {
  const board = document.createElement('canvas');
  board.width = TEX_W;
  board.height = TEX_H;
  const ctx = board.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  // Draw the board three times so the top and bottom edges meet seamlessly.
  for (const offset of [-TEX_H, 0, TEX_H]) {
    ctx.save();
    ctx.translate(0, offset);
    drawBoard(ctx);
    ctx.restore();
  }

  return board;
}

const VERTEX_SHADER = /* glsl */ `
  attribute vec2 aPos;
  varying vec2 vUv;

  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform sampler2D uTex;
  uniform vec2 uRes;
  uniform float uScale;
  uniform float uTime;
  uniform float uDrift;

  varying vec2 vUv;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    vec2 screen = vec2(vUv.x * uRes.x, (1.0 - vUv.y) * uRes.y);
    float boardW = 1024.0 * uScale;
    float boardH = 4096.0 * uScale;
    float boardLeft = (uRes.x - boardW) * 0.5;
    // Slow endless drift, independent of scroll. The plate is seamless
    // vertically, so the wrap point is invisible.
    vec2 tuv = vec2(
      (screen.x - boardLeft) / boardW,
      (screen.y + uDrift) / boardH
    );

    vec3 masks = texture2D(uTex, tuv).rgb;

    // Matte black solder mask (#050608) with fine static grain.
    vec3 col = vec3(5.0, 6.0, 8.0) / 255.0;
    vec2 pixel = floor(tuv * vec2(1024.0, 4096.0) * 0.75);
    float grain = hash12(pixel) - 0.5;
    col += grain * 0.008;

    float tone = sin(tuv.y * 21.0 + sin(tuv.x * 5.0) * 1.4);
    col += vec3(0.0022, 0.0024, 0.0028) * tone;

    // Slow metallic sheen — a light catch, not a glow.
    float sheenWave = sin(
      (tuv.y * 3.0 + tuv.x * 1.4) * 6.28318 - uTime * 0.16
    );
    float sheen = smoothstep(-0.35, 0.85, sheenWave);
    float lift = 0.8 + 0.45 * sheen;

    vec3 copperCol = vec3(0.80, 0.79, 0.74);
    vec3 goldCol = vec3(0.94, 0.77, 0.10);

    col += copperCol * masks.r * 0.085 * lift;
    col += goldCol * masks.b * 0.11 * lift;

    // Small packets travelling along the G mask at a constant calm pace.
    float phase = (tuv.y * 13.0 + tuv.x * 1.6) * 6.28318;
    float travel = uTime * 1.45;
    float wave = sin(phase + travel);
    float packets = smoothstep(0.86, 0.995, wave);
    float tail = smoothstep(0.45, 1.0, wave) * 0.2;
    float signal = masks.g * (packets + tail) * 0.36;
    col += vec3(0.96, 0.80, 0.20) * signal;

    // Pads catch a glint as a packet passes.
    col += goldCol * masks.b * packets * 0.18;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function createCopperField(
  canvas: HTMLCanvasElement,
  options: { reduced?: boolean } = {},
): CopperFieldHandle | null {
  const attrs: WebGLContextAttributes = {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
    failIfMajorPerformanceCaveat: true,
  };
  const gl = (canvas.getContext('webgl2', attrs) ??
    canvas.getContext('webgl', attrs)) as
    | WebGLRenderingContext
    | WebGL2RenderingContext
    | null;
  if (!gl) return null;

  const reduced = Boolean(options.reduced);
  let disposed = false;

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  };

  const vertex = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!vertex || !fragment) {
    if (vertex) gl.deleteShader(vertex);
    if (fragment) gl.deleteShader(fragment);
    return null;
  }

  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  const board = buildBoardTexture();
  if (!board) {
    gl.deleteProgram(program);
    return null;
  }

  const texture = gl.createTexture();
  const buffer = gl.createBuffer();
  if (!texture || !buffer) {
    gl.deleteProgram(program);
    return null;
  }

  gl.useProgram(program);

  // One fullscreen triangle.
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const aPos = gl.getAttribLocation(program, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  // Upload the board masks as one RGB texture.
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    board,
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  const uTex = gl.getUniformLocation(program, 'uTex');
  const uRes = gl.getUniformLocation(program, 'uRes');
  const uScale = gl.getUniformLocation(program, 'uScale');
  const uTime = gl.getUniformLocation(program, 'uTime');
  const uDrift = gl.getUniformLocation(program, 'uDrift');

  gl.uniform1i(uTex, 0);
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.BLEND);
  gl.clearColor(5 / 255, 6 / 255, 8 / 255, 1);

  let cssW = 1;
  let cssH = 1;
  let scale = 1;
  let time = 0;
  let lastNow = performance.now();
  let lastDraw = 0;
  let raf = 0;
  let running = false;
  let resizeTimer = 0;

  const draw = () => {
    if (disposed) return;
    gl.uniform2f(uRes, cssW, cssH);
    gl.uniform1f(uScale, scale);
    gl.uniform1f(uTime, time);
    gl.uniform1f(uDrift, time * DRIFT_SPEED);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const resize = () => {
    if (disposed) return;
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const pixelWidth = Math.max(1, Math.round(width * dpr));
    const pixelHeight = Math.max(1, Math.round(height * dpr));

    cssW = width;
    cssH = height;
    scale = Math.max(width / TEX_W, MIN_SCALE);

    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    gl.viewport(0, 0, pixelWidth, pixelHeight);
    draw();
  };

  const frame = (now: number) => {
    if (disposed) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;
    time += dt;

    // Ambient motion is slow, so a steady 30fps keeps the GPU almost idle
    // while the packets, sheen and drift stay fluid.
    if (now - lastDraw >= 31) {
      draw();
      lastDraw = now;
    }

    raf = requestAnimationFrame(frame);
  };

  const ensureRunning = () => {
    if (reduced || disposed || running || document.hidden) return;
    running = true;
    lastNow = performance.now();
    lastDraw = 0;
    raf = requestAnimationFrame(frame);
  };

  const onVisibility = () => {
    if (reduced) return;
    if (document.hidden) {
      cancelAnimationFrame(raf);
      running = false;
    } else {
      ensureRunning();
    }
  };

  const onResize = () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      resize();
      ensureRunning();
    }, 140);
  };

  window.addEventListener('resize', onResize);
  if (reduced) {
    time = 0;
    resize();
  } else {
    document.addEventListener('visibilitychange', onVisibility);
    resize();
    ensureRunning();
  }

  if (process.env.NODE_ENV !== 'production') {
    (window as unknown as { __copperField?: unknown }).__copperField = {
      board,
      getState: () => ({ time, scale, cssW, cssH, drift: time * DRIFT_SPEED }),
    };
  }

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    running = false;
    cancelAnimationFrame(raf);
    window.clearTimeout(resizeTimer);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVisibility);
    gl.deleteTexture(texture);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    if (process.env.NODE_ENV !== 'production') {
      delete (window as unknown as { __copperField?: unknown }).__copperField;
    }
  };

  return { dispose };
}
