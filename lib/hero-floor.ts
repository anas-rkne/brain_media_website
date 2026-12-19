/* ------------------------------------------------------------------ */
/* Hero Thought Field — an infinite dark ink/glass floor where the     */
/* plotter grid turns into live topographic contours around the bust.  */
/* Wave ripples are analytic (interactive sources), contours are true   */
/* iso-lines of the same height field, and the floor samples a planar  */
/* reflection pass of the figure.                                       */
/* ------------------------------------------------------------------ */

import * as THREE from 'three';

/** World height of the floor plane (cuts the jacket just above its hem). */
export const FLOOR_Y = 0.285;

export const FLOOR_RIPPLE_COUNT = 6;

export type HeroFloorUniforms = {
  uTime: THREE.IUniform<number>;
  uResolution: THREE.IUniform<THREE.Vector2>;
  uReflection: THREE.IUniform<THREE.Texture | null>;
  uHasReflection: THREE.IUniform<number>;
  uRipples: THREE.IUniform<THREE.Vector4[]>;
  uMotion: THREE.IUniform<number>;
  uYellow: THREE.IUniform<THREE.Vector3>;
};

export type HeroFloor = {
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
  uniforms: HeroFloorUniforms;
};

const FLOOR_VERTEX = `
varying vec3 vWorld;
void main(){
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

const FLOOR_FRAGMENT = `
precision highp float;
uniform float uTime, uHasReflection, uMotion;
uniform vec2 uResolution;
uniform sampler2D uReflection;
uniform vec4 uRipples[${FLOOR_RIPPLE_COUNT}];
uniform vec3 uYellow;
varying vec3 vWorld;

float hash21(vec2 p){
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm(vec2 p){
  return vnoise(p) * 0.55 + vnoise(p * 2.03 + 7.1) * 0.28 + vnoise(p * 4.07 + 3.3) * 0.17;
}

/* Scalar height field: slow organic terrain + radial thought waves +
 * opening bloom front + interactive pointer ripples. */
float field(vec2 p, float t){
  float r = length(p);
  float h = 0.0;

  h += (fbm(p * 2.55 + vec2(t * 0.016, -t * 0.011)) - 0.5) * 0.52;
  h += (fbm(p * 5.1 - vec2(t * 0.022, t * 0.018)) - 0.5) * 0.20;

  h += sin(r * 22.0 - t * 2.15) * exp(-r * 2.35) * 0.58;
  h += sin(r * 12.0 - t * 1.35 + 1.2) * exp(-r * 1.65) * 0.30;

  float frontR = min(t * 0.62, 2.1);
  float front = exp(-pow((r - frontR) * 3.6, 2.0)) * exp(-t * 0.30);
  h += sin((r - frontR) * 29.0) * front * 1.35;

  for (int i = 0; i < ${FLOOR_RIPPLE_COUNT}; i++) {
    vec4 rp = uRipples[i];
    float age = t - rp.z;
    if (age > 0.0 && age < 4.5 && rp.w > 0.001) {
      float d = distance(p, rp.xy);
      float ring = sin(d * 27.0 - age * 9.2);
      float env = exp(-d * 3.0) * exp(-age * 1.12)
        * smoothstep(0.0, 0.08, age) * (1.0 - smoothstep(3.3, 4.5, age));
      h += ring * env * rp.w;
    }
  }
  return h;
}

float contourLines(float v, float minW, float maxW){
  float w = fwidth(v);
  float d = abs(fract(v - 0.5) - 0.5) / max(w, 1e-5);
  return 1.0 - smoothstep(minW, maxW, d);
}

void main(){
  vec2 p = vWorld.xz;
  float r = length(p);
  float t = mix(2.6, uTime, uMotion);

  float h0 = field(p, t);
  float hx = field(p + vec2(0.012, 0.0), t);
  float hz = field(p + vec2(0.0, 0.012), t);
  vec2 grad = vec2(hx - h0, hz - h0) / 0.012;

  float farNoise = (fbm(p * 1.7 + 11.0) - 0.5) * 0.32;
  float surface = 1.0 - smoothstep(1.05, 1.95, r + farNoise);
  if (surface < 0.004) discard;

  // Obsidian / ink base with a faint sheen.
  vec3 col = vec3(0.012, 0.015, 0.021) * (0.60 + 0.40 * exp(-r * 1.2));

  // Dark pool + soft seat directly under the emerging bust.
  float contact = 1.0 - smoothstep(0.02, 0.46, r);
  col *= mix(1.0, 0.42, contact);

  // Perspective world grid (continues the page plotter grid).
  vec2 gc = p / 0.135;
  vec2 gw = fwidth(gc);
  vec2 gd = abs(fract(gc - 0.5) - 0.5) / max(gw, vec2(1e-5));
  float grid = 1.0 - min(min(gd.x, gd.y), 1.0);

  // Topographic contours: true iso-lines of the wave field.
  float vMinor = h0 * 4.6;
  float vMajor = h0 * 2.3;
  float cMinor = contourLines(vMinor, 0.55, 1.55);
  float cMajor = contourLines(vMajor, 0.45, 1.35);

  // Morph from straight grid near the edge to contours around the bust.
  float morph = smoothstep(0.98, 0.34, r + farNoise * 0.35);
  float contourVis = 1.0 - smoothstep(1.05, 1.75, r + farNoise);
  float gridVis = 1.0 - smoothstep(1.15, 2.05, r + farNoise);

  float gridLine = grid * gridVis * (1.0 - morph * 0.94);
  float contour = cMinor * 0.42 + cMajor * 0.9;
  float contourAlpha = contour * contourVis * (0.26 + 0.74 * morph);

  vec3 lineCol = vec3(0.66, 0.69, 0.72);
  col += lineCol * gridLine * 0.14;
  col += lineCol * contourAlpha * 0.22;

  // One restrained brand-yellow contour close to the intersection.
  float accentBand = exp(-pow((r - 0.43) / 0.085, 2.0));
  float accent = cMajor * accentBand * contourVis * morph;
  col = mix(col, uYellow * 0.62, accent * 0.42);

  // Subtle rim sheen where the field is disturbed.
  col += vec3(0.10, 0.12, 0.15) * clamp(length(grad) * 1.6, 0.0, 1.0) * exp(-r * 1.8) * 0.10;

  // Planar reflection of the figure, distorted by the wave gradient.
  if (uHasReflection > 0.5) {
    vec2 screenUV = gl_FragCoord.xy / uResolution;
    vec2 distort = vec2(grad.x, -grad.y) * 0.008;
    vec2 ruv = clamp(screenUV + distort, vec2(0.001), vec2(0.999));
    vec3 refl = texture2D(uReflection, ruv).rgb;
    col += refl * 0.42 * surface;
  }

  gl_FragColor = vec4(col, surface);
}`;

export function createHeroFloor({
  time,
  reduced,
}: {
  time: THREE.IUniform<number>;
  reduced: boolean;
}): HeroFloor {
  const ripples: THREE.Vector4[] = Array.from(
    { length: FLOOR_RIPPLE_COUNT },
    () => new THREE.Vector4(0, 0, -99, 0),
  );

  const uniforms: HeroFloorUniforms = {
    uTime: time,
    uResolution: { value: new THREE.Vector2(1, 1) },
    uReflection: { value: null },
    uHasReflection: { value: 0 },
    uRipples: { value: ripples },
    uMotion: { value: reduced ? 0 : 1 },
    uYellow: { value: new THREE.Vector3(0.941, 0.773, 0.098) },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: FLOOR_VERTEX,
    fragmentShader: FLOOR_FRAGMENT,
    transparent: true,
    depthTest: true,
    depthWrite: true,
  });
  (material.extensions as { derivatives?: boolean }).derivatives = true;

  const geometry = new THREE.PlaneGeometry(9, 9, 1, 1);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(0, FLOOR_Y, -1.7);
  mesh.frustumCulled = false;
  mesh.renderOrder = 1;

  return { mesh, material, uniforms };
}
