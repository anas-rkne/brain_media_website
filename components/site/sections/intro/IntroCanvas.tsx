'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

type ProgressRef = { current: number };

type PointTarget = Float32Array;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

const smoothstep = (value: number) => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    const context =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true }) ??
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: true });
    if (!context) return false;
    const info = context.getExtension('WEBGL_debug_renderer_info');
    const renderer = info ? String(context.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
    context.getExtension('WEBGL_lose_context')?.loseContext();
    return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer);
  } catch {
    return false;
  }
}

function shuffledIndices(length: number) {
  const order = new Uint32Array(length);
  for (let index = 0; index < length; index += 1) order[index] = index;
  for (let index = length - 1; index > 0; index -= 1) {
    const swap = (Math.random() * (index + 1)) | 0;
    const value = order[index];
    order[index] = order[swap];
    order[swap] = value;
  }
  return order;
}

/**
 * Turn a flat list of sampled page pixels into exactly `count` 3D positions.
 * The camera is centre-origin, so pixels are recentred and the Y axis flipped.
 */
function toTarget(
  points: number[],
  count: number,
  width: number,
  height: number,
  jitter = 0.45,
): PointTarget {
  const target = new Float32Array(count * 3);
  const total = Math.floor(points.length / 2);

  if (total === 0) {
    for (let index = 0; index < count; index += 1) {
      target[index * 3] = (Math.random() - 0.5) * 60;
      target[index * 3 + 1] = (Math.random() - 0.5) * 40;
      target[index * 3 + 2] = (Math.random() - 0.5) * 40;
    }
    return target;
  }

  const order = shuffledIndices(total);

  for (let index = 0; index < count; index += 1) {
    const pick = order[index % total];
    const repeat = index >= total;
    target[index * 3] =
      points[pick * 2] -
      width / 2 +
      (repeat ? (Math.random() - 0.5) * jitter : 0);
    target[index * 3 + 1] =
      height / 2 -
      points[pick * 2 + 1] +
      (repeat ? (Math.random() - 0.5) * jitter : 0);
    target[index * 3 + 2] = (Math.random() - 0.5) * 2.4;
  }

  return target;
}

function sampleAlpha(canvas: HTMLCanvasElement, step: number) {
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return [];

  const { width, height } = canvas;
  const { data } = context.getImageData(0, 0, width, height);
  const points: number[] = [];

  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      if (data[(y * width + x) * 4 + 3] > 96) points.push(x, y);
    }
  }

  return points;
}

/**
 * Sample the real opening title. Each dictionary line is a block span, so the
 * canvas can mirror the DOM's line positions exactly without splitting Arabic
 * into letters. Only layout offsets are read, never transforms.
 */
function titleTarget(titleId: string, width: number, height: number) {
  const title = document.getElementById(titleId);
  if (!title) return [];

  const spans = Array.from(title.querySelectorAll('span'));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return [];

  const titleHeight = title.offsetHeight || 1;

  context.fillStyle = '#ffffff';
  context.textAlign = 'center';
  context.textBaseline = 'middle';

  for (const span of spans) {
    const text = span.textContent?.trim();
    if (!text) continue;

    const computed = window.getComputedStyle(span);
    context.font =
      computed.font || `${computed.fontWeight} ${computed.fontSize} ${computed.fontFamily}`;

    const spacing = computed.letterSpacing;
    const withSpacing = context as CanvasRenderingContext2D & { letterSpacing?: string };
    if ('letterSpacing' in withSpacing) {
      withSpacing.letterSpacing = spacing === 'normal' ? '0px' : spacing;
    }

    const y =
      height / 2 + (span.offsetTop + span.offsetHeight / 2 - titleHeight / 2);
    context.fillText(text, width / 2, y);
  }

  return sampleAlpha(canvas, 1);
}

function scatterTarget(width: number, height: number, count: number): PointTarget {
  const target = new Float32Array(count * 3);
  for (let index = 0; index < count; index += 1) {
    target[index * 3] = (Math.random() - 0.5) * width * 0.96;
    target[index * 3 + 1] = (Math.random() - 0.5) * height * 0.82;
    target[index * 3 + 2] = (Math.random() - 0.5) * 120;
  }
  return target;
}

/**
 * Draw dust inside the real six-column rack so the particles reinforce the
 * DOM rules instead of floating between them. The lower edge stops above the
 * discipline labels, keeping the type on a clean surface.
 */
function columnsTarget(
  width: number,
  height: number,
  count: number,
  canvas: HTMLCanvasElement,
): PointTarget {
  const target = new Float32Array(count * 3);
  const stage = canvas.getBoundingClientRect();
  const nodes = Array.from(
    document.querySelectorAll<HTMLElement>('[data-el="column"]'),
  );
  const rects = nodes
    .map((node) => {
      // The entrance tween translates each column; sample its settled layout
      // so the dust sits on the final rules, not on the pre-animation offset.
      const offsetX = Number(gsap.getProperty(node, 'x')) || 0;
      const offsetY = Number(gsap.getProperty(node, 'y')) || 0;
      const rect = node.getBoundingClientRect();
      return {
        left: rect.left - offsetX,
        right: rect.right - offsetX,
        top: rect.top - offsetY,
        bottom: rect.bottom - offsetY,
        width: rect.width,
        height: rect.height,
      };
    })
    .filter((rect) => rect.width > 0 && rect.height > 0);

  for (let index = 0; index < count; index += 1) {
    const column = index % 6;
    const rect = rects[column];

    if (rect) {
      const top = rect.top - stage.top + rect.height * 0.06;
      const bottom = rect.bottom - stage.top - rect.height * 0.2;
      target[index * 3] =
        rect.left + rect.width / 2 - stage.left - width / 2 +
        (Math.random() - 0.5) * 7;
      target[index * 3 + 1] =
        height / 2 - (top + Math.random() * Math.max(1, bottom - top));
    } else {
      const band = width * 0.9;
      target[index * 3] =
        ((column + 0.5) / 6 - 0.5) * band + (Math.random() - 0.5) * 7;
      target[index * 3 + 1] = (Math.random() - 0.5) * height * 0.58;
    }

    target[index * 3 + 2] = (Math.random() - 0.5) * 12;
  }

  return target;
}

/**
 * Two receding side curtains, never an X. The middle third of the stage stays
 * empty so the note can sit over clean background.
 */
function corridorTarget(width: number, height: number, count: number): PointTarget {
  const target = new Float32Array(count * 3);

  for (let index = 0; index < count; index += 1) {
    const side = index % 2 === 0 ? -1 : 1;
    const depth = Math.random();
    const x = side * (width * 0.47 - depth * width * 0.19);
    const half = height * (0.23 + depth * 0.16);

    target[index * 3] = x + (Math.random() - 0.5) * width * 0.035;
    target[index * 3 + 1] = (Math.random() - 0.5) * 2 * half;
    target[index * 3 + 2] = (Math.random() - 0.5) * 90;
  }

  return target;
}

function dubaiTarget(width: number, height: number, count: number): PointTarget {
  const target = new Float32Array(count * 3);
  const radius = Math.min(width, height);
  const inner = radius * 0.065;
  const outer = radius * 0.27;
  const centreY = -height * 0.1;

  for (let index = 0; index < count; index += 1) {
    const arm = index % 6;
    const t = Math.random();
    const angle = -Math.PI / 2 + (arm * Math.PI) / 3 + t * 0.46;
    const r = inner + t * (outer - inner);

    target[index * 3] = Math.cos(angle) * r;
    target[index * 3 + 1] = centreY - Math.sin(angle) * r * 0.78;
    target[index * 3 + 2] = (Math.random() - 0.5) * 20;
  }

  return target;
}

/**
 * Sample the real UAE outline and turn it into the navigation target. The
 * path is already in the DOM, so line and dust share exactly the same shape.
 * A few interior points keep the silhouette from reading as a hollow stroke.
 */
function mapTarget(
  width: number,
  height: number,
  count: number,
  canvas: HTMLCanvasElement,
): PointTarget {
  const path = document.querySelector<SVGPathElement>('[data-el="uae-outline"]');
  const matrix = path?.getScreenCTM();
  if (!path || !matrix) return dubaiTarget(width, height, count);

  const target = new Float32Array(count * 3);
  const stage = canvas.getBoundingClientRect();
  const total = path.getTotalLength();
  const box = path.getBBox();
  const canTestFill =
    typeof (path as SVGPathElement & { isPointInFill?: unknown }).isPointInFill ===
    'function';

  for (let index = 0; index < count; index += 1) {
    let screenX: number;
    let screenY: number;
    let jitter = 0.9;

    if (canTestFill && index % 84 === 71) {
      let inside = false;
      let localX = box.x;
      let localY = box.y;

      for (let attempt = 0; attempt < 8 && !inside; attempt += 1) {
        localX = box.x + Math.random() * box.width;
        localY = box.y + Math.random() * box.height;
        inside = path.isPointInFill(new DOMPoint(localX, localY));
      }

      const point = new DOMPoint(localX, localY).matrixTransform(matrix);
      screenX = point.x;
      screenY = point.y;
      jitter = 1.9;
    } else {
      const point = path
        .getPointAtLength(((index + Math.random()) / count) * total)
        .matrixTransform(matrix);
      screenX = point.x;
      screenY = point.y;
    }

    target[index * 3] =
      screenX - stage.left - width / 2 + (Math.random() - 0.5) * jitter;
    target[index * 3 + 1] =
      height / 2 - (screenY - stage.top) + (Math.random() - 0.5) * jitter;
    target[index * 3 + 2] = (Math.random() - 0.5) * 10;
  }

  return target;
}

async function markTarget(
  width: number,
  height: number,
  count: number,
): Promise<PointTarget> {
  const fallback = dubaiTarget(width, height, count);

  try {
    const response = await fetch('/brand/brain-mark.svg');
    if (!response.ok) return fallback;

    const source = (await response.text()).replaceAll('currentColor', '#ffffff');
    const objectUrl = URL.createObjectURL(
      new Blob([source], { type: 'image/svg+xml' }),
    );

    const image = new Image();
    image.decoding = 'async';

    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error('mark'));
      image.src = objectUrl;
    });

    // Sized to the poster's reserved centre column (`min(32vw, 50svh, 520px)`
    // in introScene.module.css) and centred on the stage so it sits exactly
    // between the two poster text columns.
    const size = Math.min(width * 0.32, height * 0.5, 520);
    const markWidth = Math.max(1, Math.round(size));
    const markHeight = Math.max(1, Math.round((markWidth * 480) / 468));

    const canvas = document.createElement('canvas');
    canvas.width = markWidth;
    canvas.height = markHeight;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) {
      URL.revokeObjectURL(objectUrl);
      return fallback;
    }

    context.drawImage(image, 0, 0, markWidth, markHeight);
    const points = sampleAlpha(canvas, 2);
    URL.revokeObjectURL(objectUrl);

    if (points.length < 400) return fallback;

    const offsetX = width / 2 - markWidth / 2;
    const offsetY = height / 2 - markHeight / 2;

    for (let index = 0; index < points.length; index += 2) {
      points[index] += offsetX;
      points[index + 1] += offsetY;
    }

    return toTarget(points, count, width, height, 0.5);
  } catch {
    return fallback;
  }
}

async function buildTargets(
  width: number,
  height: number,
  count: number,
  titleId: string,
  canvas: HTMLCanvasElement,
) {
  // Sample the real webfont, not the fallback that is briefly active on load.
  await document.fonts?.ready;

  const title = titleTarget(titleId, width, height);
  const mark = await markTarget(width, height, count);

  return [
    title.length > 220
      ? toTarget(title, count, width, height)
      : scatterTarget(width, height, count),
    scatterTarget(width, height, count),
    columnsTarget(width, height, count, canvas),
    corridorTarget(width, height, count),
    mapTarget(width, height, count, canvas),
    mark,
  ] as const;
}

/**
 * Keyframes for the shared particle buffer. Repeated targets create holds;
 * between two different targets the shader interpolates on scroll progress.
 */
const KEYS = [
  // The gallery owns the opening title, so the dust enters already scattered
  // and only gathers into the six columns once the wall has handed off.
  { at: 0, target: 1 },
  { at: 0.2, target: 1 },
  { at: 0.26, target: 1 },
  { at: 0.305, target: 2 },
  { at: 0.4, target: 2 },
  { at: 0.49, target: 3 },
  { at: 0.555, target: 3 },
  { at: 0.615, target: 4 },
  { at: 0.7, target: 4 },
  { at: 0.845, target: 4 },
  { at: 0.9, target: 5 },
  { at: 0.96, target: 5 },
  { at: 1, target: 5 },
] as const;

const DRIFT = [0, 1.5, 0.32, 0.36, 0.22, 0] as const;
const SCENE_ALPHA = [0.82, 0.3, 0.36, 0.32, 0.58, 0.9] as const;

function segmentFor(progress: number) {
  for (let index = 1; index < KEYS.length; index += 1) {
    const previous = KEYS[index - 1];
    const current = KEYS[index];
    if (progress <= current.at) {
      const span = current.at - previous.at;
      const t = span <= 0 ? 0 : clamp01((progress - previous.at) / span);
      return {
        from: previous.target,
        to: current.target,
        mix: t,
      };
    }
  }

  const last = KEYS[KEYS.length - 1];
  return { from: last.target, to: last.target, mix: 0 };
}

/**
 * The discipline chapter is deliberately type-and-icon only: the dust clears
 * out as the map leaves, stays gone behind the six marks, then returns as the
 * brain mark once the rack has fully exited. The brain stays through the final
 * poster, in the open centre column between the two text columns.
 */
function particlesGate(progress: number) {
  const hideForMarks = 1 - smoothstep((progress - 0.695) / 0.045);
  const showForMark = smoothstep((progress - 0.845) / 0.045);
  return Math.max(hideForMarks, showForMark);
}

function opacityFor(progress: number) {
  return smoothstep((progress - 0.072) / 0.05) * particlesGate(progress);
}

const VERTEX = /* glsl */ `
  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute float aSeed;
  attribute float aTint;

  uniform float uMix;
  uniform float uSize;
  uniform float uDpr;
  uniform float uTime;
  uniform float uDrift;

  varying float vAlpha;
  varying float vTint;

  void main() {
    vec3 pos = mix(aFrom, aTo, uMix);
    float drift = uDrift * (2.0 + aSeed * 11.0);

    pos.x += sin(uTime * 0.34 + aSeed * 31.0) * drift;
    pos.y += cos(uTime * 0.29 + aSeed * 23.0) * drift;
    pos.z += sin(uTime * 0.23 + aSeed * 17.0) * drift;

    vec4 view = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = uSize * uDpr * (0.72 + aSeed * 0.56);

    vAlpha = (0.3 + aSeed * 0.56) * 0.9;
    vTint = aTint;
  }
`;

const FRAGMENT = /* glsl */ `
  uniform float uOpacity;

  varying float vAlpha;
  varying float vTint;

  void main() {
    vec3 ink = vec3(0.856);
    vec3 gold = vec3(0.871, 0.564, 0.0087);
    vec3 color = mix(ink, gold, vTint);

    gl_FragColor = vec4(color, vAlpha * uOpacity);
    #include <colorspace_fragment>
  }
`;

export default function IntroCanvas({
  className = '',
  titleId,
  progressRef,
}: {
  className?: string;
  titleId: string;
  progressRef: ProgressRef;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'off'>('loading');

  useEffect(() => {
    if (!supportsWebGL()) {
      setState('off');
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    let cleanUp = () => {};

    (async () => {
      const THREE = await import('three');
      if (cancelled) return;

      const width = Math.max(1, canvas.clientWidth);
      const height = Math.max(1, canvas.clientHeight);
      let currentWidth = width;
      let currentHeight = height;
      const count = Math.round(
        Math.min(56000, Math.max(30000, (width * height) / 34)),
      );

      const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: false,
        powerPreference: 'high-performance',
      });
      renderer.setClearColor(0x000000, 0);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(width, height, false);

      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(
        -width / 2,
        width / 2,
        height / 2,
        -height / 2,
        -2000,
        2000,
      );
      camera.position.z = 10;

      const material = new THREE.ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        uniforms: {
          uMix: { value: 0 },
          uSize: { value: 1.12 },
          uDpr: { value: renderer.getPixelRatio() },
          uTime: { value: 0 },
          uDrift: { value: 0 },
          uOpacity: { value: 0 },
        },
        transparent: true,
        depthTest: false,
        depthWrite: false,
        blending: THREE.NormalBlending,
      });

      let targets: readonly PointTarget[] = [];
      let geometry: InstanceType<typeof THREE.BufferGeometry> | null = null;
      let points: InstanceType<typeof THREE.Points> | null = null;

      let fromArray = new Float32Array(count * 3);
      let toArray = new Float32Array(count * 3);
      let fromAttribute: InstanceType<typeof THREE.BufferAttribute> | null = null;
      let toAttribute: InstanceType<typeof THREE.BufferAttribute> | null = null;
      let segmentFrom = -1;
      let segmentTo = -1;

      const seed = new Float32Array(count);
      const tint = new Float32Array(count);
      for (let index = 0; index < count; index += 1) {
        seed[index] = Math.random();
        tint[index] = Math.random() < 0.016 ? 1 : 0;
      }

      const applySegment = (from: number, to: number) => {
        if (!fromAttribute || !toAttribute) return;
        if (from === segmentFrom && to === segmentTo) return;

        segmentFrom = from;
        segmentTo = to;
        fromArray.set(targets[from]);
        toArray.set(targets[to]);
        fromAttribute.needsUpdate = true;
        toAttribute.needsUpdate = true;
      };

      const mount = async () => {
        targets = await buildTargets(width, height, count, titleId, canvas);
        if (cancelled) return false;

        fromArray = new Float32Array(count * 3);
        toArray = new Float32Array(count * 3);
        fromArray.set(targets[0]);
        toArray.set(targets[0]);

        geometry = new THREE.BufferGeometry();
        fromAttribute = new THREE.BufferAttribute(fromArray, 3);
        toAttribute = new THREE.BufferAttribute(toArray, 3);
        const seedAttribute = new THREE.BufferAttribute(seed, 1);
        const tintAttribute = new THREE.BufferAttribute(tint, 1);

        geometry.setAttribute('position', fromAttribute);
        geometry.setAttribute('aFrom', fromAttribute);
        geometry.setAttribute('aTo', toAttribute);
        geometry.setAttribute('aSeed', seedAttribute);
        geometry.setAttribute('aTint', tintAttribute);

        points = new THREE.Points(geometry, material);
        points.frustumCulled = false;
        scene.add(points);

        segmentFrom = 0;
        segmentTo = 0;
        setState('ready');
        return true;
      };

      const mounted = await mount();
      if (!mounted) {
        material.dispose();
        renderer.dispose();
        return;
      }

      (window as unknown as { __introDebug?: () => unknown }).__introDebug = () => {
        const rect = canvas.getBoundingClientRect();
        const bounds = targets.map((target) => {
          let minX = Infinity;
          let maxX = -Infinity;
          let minY = Infinity;
          let maxY = -Infinity;
          for (let index = 0; index < target.length; index += 3) {
            minX = Math.min(minX, target[index]);
            maxX = Math.max(maxX, target[index]);
            minY = Math.min(minY, target[index + 1]);
            maxY = Math.max(maxY, target[index + 1]);
          }
          return [Math.round(minX), Math.round(maxX), Math.round(minY), Math.round(maxY)];
        });
        return {
          progress: progressRef.current,
          width,
          height,
          clientWidth: canvas.clientWidth,
          clientHeight: canvas.clientHeight,
          rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
          camera: camera.position.toArray(),
          bounds,
        };
      };

      let visible = true;
      let active = false;
      const syncActive = () => {
        active = visible && !document.hidden;
      };
      const onVisibility = () => syncActive();
      const intersection = new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting;
          // Re-sync here as well: if the tab became visible while the canvas
          // was off-screen, `active` would otherwise stay false and the
          // ticker would keep showing its last frame when scrolling back.
          syncActive();
        },
        { rootMargin: '15% 0px' },
      );
      intersection.observe(canvas);
      document.addEventListener('visibilitychange', onVisibility);
      syncActive();

      const tick = (time: number) => {
        if (!active) return;

        const progress = clamp01(progressRef.current);
        const segment = segmentFor(progress);
        applySegment(segment.from, segment.to);

        const sceneAlpha =
          SCENE_ALPHA[segment.from] +
          (SCENE_ALPHA[segment.to] - SCENE_ALPHA[segment.from]) * segment.mix;

        material.uniforms.uMix.value = smoothstep(segment.mix);
        material.uniforms.uOpacity.value = opacityFor(progress) * sceneAlpha;
        material.uniforms.uTime.value = time;
        material.uniforms.uDrift.value =
          DRIFT[segment.from] +
          (DRIFT[segment.to] - DRIFT[segment.from]) * segment.mix;

        renderer.render(scene, camera);
      };

      gsap.ticker.add(tick);

      let resizeTimer = 0;
      const resize = () => {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(async () => {
          if (cancelled) return;
          const nextWidth = Math.max(1, canvas.clientWidth);
          const nextHeight = Math.max(1, canvas.clientHeight);
          if (nextWidth === currentWidth && nextHeight === currentHeight) return;

          currentWidth = nextWidth;
          currentHeight = nextHeight;
          renderer.setSize(nextWidth, nextHeight, false);
          camera.left = -nextWidth / 2;
          camera.right = nextWidth / 2;
          camera.top = nextHeight / 2;
          camera.bottom = -nextHeight / 2;
          camera.updateProjectionMatrix();

          const next = await buildTargets(
            nextWidth,
            nextHeight,
            count,
            titleId,
            canvas,
          );
          if (cancelled) return;

          targets = next;
          fromArray.set(targets[segmentFrom] ?? targets[0]);
          toArray.set(targets[segmentTo] ?? targets[0]);
          fromAttribute && (fromAttribute.needsUpdate = true);
          toAttribute && (toAttribute.needsUpdate = true);
        }, 220);
      };

      const observer = new ResizeObserver(resize);
      observer.observe(canvas);

      cleanUp = () => {
        window.clearTimeout(resizeTimer);
        observer.disconnect();
        intersection.disconnect();
        document.removeEventListener('visibilitychange', onVisibility);
        gsap.ticker.remove(tick);
        geometry?.dispose();
        material.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
      };
    })();

    return () => {
      cancelled = true;
      cleanUp();
    };
  }, [progressRef, titleId]);

  if (state === 'off') return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-ready={state === 'ready' ? 'true' : 'false'}
      className={`${className} intro-canvas`}
    />
  );
}
