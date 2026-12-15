'use client';

import { useEffect, useRef } from 'react';

const COLORS = [
  [18, 18, 18],
  [38, 47, 0],
  [166, 201, 0],
  [213, 254, 0],
]
  .map((color) => color.map((value) => value / 255))
  .flat();

const VERTEX = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() { v_uv = a_pos * 0.5 + 0.5; gl_Position = vec4(a_pos, 0.0, 1.0); }`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_pixelRatio;
uniform vec3 u_colors[4];
uniform vec3 u_seed1;
uniform vec3 u_seed2;

const float TAU = 6.28318530;
const float SCALE = 0.4, TURB_AMP = 0.6, TURB_FREQ = 0.1, WAVE_FREQ = 2.4;
// Exposure and contrast at 1: Framer's 1.1 pushed the brand lime toward white
const float DITHER = 0.2, EXPOSURE = 1.0, CONTRAST = 1.0;
const int TURB_ITER = 4;

vec3 toLinear(vec3 c) { return pow(c, vec3(2.2)); }
vec3 toSrgb(vec3 c) { return pow(clamp(c, 0.0, 1.0), vec3(0.4545)); }
vec3 linearToOklab(vec3 c) {
  float l = pow(max(0.4122214708*c.r + 0.5363325363*c.g + 0.0514459929*c.b, 0.0), 1.0/3.0);
  float m = pow(max(0.2119034982*c.r + 0.6806995451*c.g + 0.1073969566*c.b, 0.0), 1.0/3.0);
  float s = pow(max(0.0883024619*c.r + 0.2817188376*c.g + 0.6299787005*c.b, 0.0), 1.0/3.0);
  return vec3(0.2104542553*l + 0.7936177850*m - 0.0040720468*s,
              1.9779984951*l - 2.4285922050*m + 0.4505937099*s,
              0.0259040371*l + 0.7827717662*m - 0.8086757660*s);
}
vec3 oklabToLinear(vec3 c) {
  float l = c.x + 0.3963377774*c.y + 0.2158037573*c.z;
  float m = c.x - 0.1055613458*c.y - 0.0638541728*c.z;
  float s = c.x - 0.0894841775*c.y - 1.2914855480*c.z;
  l = l*l*l; m = m*m*m; s = s*s*s;
  return vec3( 4.0767416621*l - 3.3077115913*m + 0.2309699292*s,
              -1.2684380046*l + 2.6097574011*m - 0.3413193965*s,
              -0.0041960863*l - 0.7034186147*m + 1.7076147010*s);
}
// Blend two Oklab colours through LCh, taking the short way round the hue circle
vec3 mixLch(vec3 a, vec3 b, float t) {
  vec3 p = vec3(a.x, length(a.yz), atan(a.z, a.y));
  vec3 q = vec3(b.x, length(b.yz), atan(b.z, b.y));
  if (p.y < 0.05) p.z = q.z;
  if (q.y < 0.05) q.z = p.z;
  float dh = q.z - p.z;
  if (dh > 3.14159265) dh -= TAU;
  if (dh < -3.14159265) dh += TAU;
  float h = p.z + dh * t, C = mix(p.y, q.y, t);
  return vec3(mix(p.x, q.x, t), C * cos(h), C * sin(h));
}
vec3 palette(float t) {
  t = clamp(t, 0.0, 1.0) * 3.0;
  int i = min(int(floor(t)), 2);
  return oklabToLinear(mixLch(linearToOklab(toLinear(u_colors[i])), linearToOklab(toLinear(u_colors[i + 1])), t - float(i)));
}
// Interleaved gradient noise: an even, fine dither that hides banding
float ign(vec2 uv) { return fract(52.9829189 * fract(dot(uv, vec2(0.06711056, 0.00583715)))); }
vec3 gamutMap(vec3 rgb) {
  if (min(rgb.r, min(rgb.g, rgb.b)) >= 0.0 && max(rgb.r, max(rgb.g, rgb.b)) <= 1.0) return rgb;
  vec3 lab = linearToOklab(max(rgb, 0.0));
  float L = clamp(lab.x, 0.0, 1.0), C = length(lab.yz), h = atan(lab.z, lab.y);
  float maxC = 0.4 * (1.0 - pow(abs(2.0 * L - 1.0), 2.0)), knee = maxC * 0.7;
  if (C > knee) C = knee + (maxC - knee) * tanh((C - knee) / (maxC - knee + 0.001));
  return clamp(oklabToLinear(vec3(L, C * cos(h), C * sin(h))), 0.0, 1.0);
}

void main() {
  vec2 frag = v_uv * u_resolution;
  vec2 p = (frag * 2.0 - u_resolution) / u_resolution.y;
  float ang = 76.798822;
  p = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * p;
  vec2 phase = (u_seed2.xy - 0.5) * TAU;
  float t = u_time * 0.3 * 1.60;
  float freq = 1.0 / TURB_FREQ;

  float total = 0.0, weights = 0.0;
  for (float i = 0.0; i < 4.0; i++) {
    float e = i / 4.0;
    vec2 q = p * SCALE;
    float a = phase.x, d = phase.y;
    for (int j = 2; j < TURB_ITER; j++) {
      float fj = float(j);
      q += TURB_AMP * sin(q.yx / freq * fj + t + vec2(a, d) + u_seed1.xy * fj) / fj;
      a += cos(fj + d * 1.2 + q.x * 2.0 - t + u_seed2.z);
      d += sin(fj * q.y + a + u_seed1.z + t + u_seed2.y);
    }
    float v = 0.5 + 0.5 * sin(length(q.yx + vec2(a, d) * 0.2) * WAVE_FREQ + i * i + u_seed1.x);
    float w = smoothstep(0.0, 0.5, e) * smoothstep(1.0, 0.5, e);
    total += v * w;
    weights += w;
  }
  float val = clamp((total / weights - 0.3) / 0.4, 0.0, 1.0);
  val = clamp(val + (ign(floor(frag / u_pixelRatio)) - 0.5) * DITHER, 0.0, 1.0);

  vec3 lab = linearToOklab(palette(val) * EXPOSURE);
  lab.x = clamp((lab.x - 0.5) * CONTRAST + 0.5, 0.0, 1.0);
  fragColor = vec4(toSrgb(gamutMap(oklabToLinear(lab))), 1.0);
}`;

function seedSrgb(value: number) {
  const floats = new Float32Array(3);
  const ints = new Uint32Array(floats.buffer);
  floats[0] = value;
  floats[1] = 1.5 * value + 7.31;
  floats[2] = 2.7 * value + 13.37;

  const state = Array.from(ints);
  const mul = (a: number, b: number) => Math.imul(a, b) >>> 0;
  const round = () => {
    state[0] = (state[0] + mul(state[1], state[2])) >>> 0;
    state[1] = (state[1] + mul(state[2], state[0])) >>> 0;
    state[2] = (state[2] + mul(state[0], state[1])) >>> 0;
  };

  for (let i = 0; i < 3; i++) state[i] = (mul(state[i], 1664525) + 0x3c6ef35f) >>> 0;
  round();
  for (let i = 0; i < 3; i++) state[i] = (state[i] ^ (state[i] >>> 16)) >>> 0;
  round();

  return state.map((entry) => entry / 0xffffffff);
}

export default function ButtonShader() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let visible = false;
    const start = 100 * Math.random();
    const born = performance.now();

    let program: WebGLProgram | null = null;
    let gl: WebGL2RenderingContext | null = null;
    let uTime: WebGLUniformLocation | null = null;
    let uResolution: WebGLUniformLocation | null = null;
    let uPixelRatio: WebGLUniformLocation | null = null;

    const draw = (now: number) => {
      if (!gl || !program) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
      gl.uniform2f(uResolution, width, height);
      gl.uniform1f(uPixelRatio, dpr);
      gl.uniform1f(uTime, start + (now - born) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = (now: number) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };

    const init = () => {
      gl = canvas.getContext('webgl2', {
        antialias: false,
        alpha: false,
        powerPreference: 'low-power',
      });
      if (!gl) return false;

      const compile = (type: number, source: string) => {
        const shader = gl!.createShader(type);
        if (!shader) return null;
        gl!.shaderSource(shader, source);
        gl!.compileShader(shader);
        return shader;
      };

      const nextProgram = gl.createProgram();
      if (!nextProgram) return false;
      const vertex = compile(gl.VERTEX_SHADER, VERTEX);
      const fragment = compile(gl.FRAGMENT_SHADER, FRAGMENT);
      if (!vertex || !fragment) return false;

      gl.attachShader(nextProgram, vertex);
      gl.attachShader(nextProgram, fragment);
      gl.linkProgram(nextProgram);
      if (!gl.getProgramParameter(nextProgram, gl.LINK_STATUS)) return false;

      gl.useProgram(nextProgram);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 3, -1, -1, 3]),
        gl.STATIC_DRAW,
      );

      const position = gl.getAttribLocation(nextProgram, 'a_pos');
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

      gl.uniform3fv(gl.getUniformLocation(nextProgram, 'u_colors'), COLORS);
      gl.uniform3fv(gl.getUniformLocation(nextProgram, 'u_seed1'), seedSrgb(32));
      gl.uniform3fv(gl.getUniformLocation(nextProgram, 'u_seed2'), seedSrgb(132));

      program = nextProgram;
      uTime = gl.getUniformLocation(nextProgram, 'u_time');
      uResolution = gl.getUniformLocation(nextProgram, 'u_resolution');
      uPixelRatio = gl.getUniformLocation(nextProgram, 'u_pixelRatio');
      return true;
    };

    const update = () => {
      const shouldRun = visible && !document.hidden;
      if (shouldRun && !gl) {
        if (init()) canvas.dataset.ready = '';
      }
      cancelAnimationFrame(raf);
      raf = 0;
      if (!shouldRun || !gl) return;
      if (reduced) draw(performance.now());
      else raf = requestAnimationFrame(loop);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(canvas);
    document.addEventListener('visibilitychange', update);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
      cancelAnimationFrame(raf);
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="btn-shader" />;
}
