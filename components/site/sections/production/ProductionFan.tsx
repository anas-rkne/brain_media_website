'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { Dictionary } from '@/lib/i18n';
import { PRODUCTION_RAIL, type ProductionSlug } from '@/lib/production';
import styles from './production.module.css';

type Props = { copy: Dictionary['production'] };

interface GalleryItem {
  slug: ProductionSlug;
  /** The brand the reel was shot for — also the stage title. */
  label: string;
  sector: string;
  poster: string;
  video: string;
  duration: number;
  description: string;
}

/* ------------------------------------------------------------------ */
/* The reference geometry, copied from the Vektor lab gallery.         */
/* ------------------------------------------------------------------ */

const CARD_W_RATIO = 0.174;
const GAP_RATIO = 0.0046;
const PITCH = CARD_W_RATIO + GAP_RATIO;
const COPIES = 3;
const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const BLOCKS = 35;

const pad = (value: number) => String(value).padStart(2, '0');

function randomCode(): string {
  const len1 = 2 + Math.floor(Math.random() * 2);
  const len2 = 3 + Math.floor(Math.random() * 2);
  let out = '';

  for (let i = 0; i < len1; i += 1) {
    out += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
  }

  out += ' ';

  for (let i = 0; i < len2; i += 1) {
    out += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
  }

  return out;
}

function wrapX(val: number, span: number): number {
  let r = ((val % span) + span) % span;
  if (r > span * 0.5) r -= span;
  return r;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Where a card's corner/centre lands, in the same pixels the vertex shader
 * uses. Needed for hit-testing and for pinning each DOM label to its card.
 */
function cardPoint(
  xNorm: number,
  u: number,
  v: number,
  scale: number,
  W: number,
  H: number,
): { x: number; y: number } {
  const isMobile = W < 760;
  const topBase = isMobile ? 0.26 : 0.217;
  const botBase = isMobile ? 0.6 : 0.659;
  const distMul = isMobile ? 1.6 : 1.0;

  const cardW = CARD_W_RATIO * W;
  const cx = (0.5 + xNorm) * W;
  const sx = cx + (u - 0.5) * cardW * scale;
  const dxn = (sx - 0.5 * W) / W;

  const topY = H * (topBase - 0.03 * smoothstep(0.3, 0.45, Math.abs(dxn) * distMul));
  const botY = H * (botBase - 0.135 * smoothstep(0.12, 0.39, Math.abs(xNorm) * distMul));

  const cy = 0.5 * (topY + botY);
  const cardH = (botY - topY) * scale;
  const sy = cy + (0.5 - v) * cardH;

  return { x: sx, y: sy };
}

/* ------------------------------------------------------------------ */
/* Shaders — the card vertex/dither pair is the reference's, verbatim. */
/* ------------------------------------------------------------------ */

const BG_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const BG_FRAGMENT_SHADER = `
  uniform vec3 uBase;
  varying vec2 vUv;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    float dist = clamp(length(vUv - 0.5) * 2.0, 0.0, 1.0);
    vec3 col = uBase * (1.0 + 0.25 * (1.0 - dist));
    float grain = (hash12(gl_FragCoord.xy) - 0.5) * 0.012;
    col += grain;
    gl_FragColor = vec4(col, 1.0);
  }
`;

const CARD_VERTEX_SHADER = `
  uniform float uX;
  uniform vec2 uRes;
  uniform float uS;
  uniform float uTopBase;
  uniform float uBotBase;
  uniform float uDistMul;

  varying vec2 vUv;
  varying vec2 vSize;

  void main() {
    float cardW = ${CARD_W_RATIO.toFixed(4)} * uRes.x;
    float cx = (0.5 + uX) * uRes.x;
    float sx = cx + (uv.x - 0.5) * cardW * uS;
    float dxn = (sx - 0.5 * uRes.x) / uRes.x;

    float topY = uRes.y * (uTopBase - 0.03 * smoothstep(0.30, 0.45, abs(dxn) * uDistMul));
    float botY = uRes.y * (uBotBase - 0.135 * smoothstep(0.12, 0.39, abs(uX) * uDistMul));

    float cy = 0.5 * (topY + botY);
    float cardH = (botY - topY) * uS;
    float sy = cy + (0.5 - uv.y) * cardH;

    vUv = uv;
    vSize = vec2(cardW * uS, cardH);

    float ndcX = (sx / uRes.x) * 2.0 - 1.0;
    float ndcY = 1.0 - (sy / uRes.y) * 2.0;
    gl_Position = vec4(ndcX, ndcY, 0.0, 1.0);
  }
`;

const CARD_FRAGMENT_SHADER = `
  uniform sampler2D uTex;
  uniform float uLoaded;
  uniform float uImgAspect;
  uniform float uRev;
  uniform float uSeed;
  uniform float uHover;
  uniform float uAlpha;

  varying vec2 vUv;
  varying vec2 vSize;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  vec2 coverUv(vec2 uv, float cardAsp, float imgAsp) {
    if (imgAsp <= 0.0) return uv;
    if (cardAsp > imgAsp) {
      float sc = imgAsp / cardAsp;
      return vec2(uv.x, (uv.y - 0.5) * sc + 0.5);
    } else {
      float sc = cardAsp / imgAsp;
      return vec2((uv.x - 0.5) * sc + 0.5, uv.y);
    }
  }

  void main() {
    vec2 p = (vUv - 0.5) * vSize;
    vec2 halfSize = 0.5 * vSize;
    float r = 0.048 * vSize.x;
    vec2 q = abs(p) - (halfSize - r);
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
    float alpha = (1.0 - smoothstep(-0.8, 0.8, d)) * uAlpha;
    if (alpha <= 0.001) discard;

    float cardAsp = vSize.x / max(vSize.y, 1.0);
    vec2 sampleUv = coverUv(vUv, cardAsp, uImgAspect);

    vec2 grid = vec2(5.0, 7.0);
    vec2 cell = floor(clamp(vUv, 0.0, 0.999) * grid);
    vec2 cellCenterUv = coverUv((cell + 0.5) / grid, cardAsp, uImgAspect);

    vec3 texCol = uLoaded > 0.5 ? texture2D(uTex, sampleUv).rgb : vec3(0.05);
    vec3 cellCol = uLoaded > 0.5 ? texture2D(uTex, cellCenterUv).rgb : vec3(0.05);

    float thresh = hash(cell + uSeed) * 0.92 + 0.04;
    vec3 col;
    if (thresh > uRev) {
      col = vec3(0.043, 0.043, 0.058);
    } else {
      float distOpen = uRev - thresh;
      float pixMask = step(distOpen, 0.12) * (1.0 - smoothstep(0.88, 1.0, uRev));
      vec3 pixCol = mix(texCol, cellCol * 0.8, 0.85);
      col = mix(texCol, pixCol, pixMask);
    }

    col *= 1.0 + 0.08 * uHover;
    gl_FragColor = vec4(col, alpha);
  }
`;

/**
 * §05 — production. A WebGL gallery: seven reels repeated on a ring, dragged
 * left and right like the reference. Cards dither into place, the nearest one
 * is named by the big stage title, and the small screen above the title is the
 * only thing that can play — never on its own, only when its button is pressed.
 */
export default function ProductionFan({ copy }: Props) {
  const items = useMemo<GalleryItem[]>(
    () =>
      PRODUCTION_RAIL.map((reel) => {
        const line = copy.items[reel.slug];

        return {
          slug: reel.slug,
          label: line.client,
          sector: line.sector,
          poster: reel.poster,
          video: reel.video,
          duration: reel.duration,
          description: `${line.sector} · 00:${pad(reel.duration)}`,
        };
      }),
    [copy.items],
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [detailIndex, setDetailIndex] = useState<number | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [blocksHidden, setBlocksHidden] = useState<boolean[]>(() => Array(BLOCKS).fill(false));
  const [crossPlaying, setCrossPlaying] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<Array<HTMLDivElement | null>>([]);
  const crossVideoRef = useRef<HTMLVideoElement>(null);

  const visibleRef = useRef(false);
  const reducedRef = useRef(false);
  const detailOpenRef = useRef(false);
  const blockTimers = useRef<number[]>([]);
  const openDetailRef = useRef<(index: number) => void>(() => {});

  const activeItem = items[activeIndex] ?? items[0];
  const detailItem = detailIndex !== null ? items[detailIndex] : null;

  useEffect(() => {
    detailOpenRef.current = detailOpen;
  }, [detailOpen]);

  const openDetail = useCallback((index: number) => {
    blockTimers.current.forEach((id) => window.clearTimeout(id));
    blockTimers.current = [];

    setDetailIndex(index);
    setBlocksHidden(Array(BLOCKS).fill(false));
    setDetailOpen(true);

    for (let i = 0; i < BLOCKS; i += 1) {
      const timer = window.setTimeout(
        () =>
          setBlocksHidden((prev) => {
            const next = [...prev];
            next[i] = true;
            return next;
          }),
        300 + Math.random() * 700,
      );
      blockTimers.current.push(timer);
    }
  }, []);

  openDetailRef.current = openDetail;

  const closeDetail = useCallback(() => {
    blockTimers.current.forEach((id) => window.clearTimeout(id));
    blockTimers.current = [];
    setDetailOpen(false);
  }, []);

  // Reduced motion: no dither reveal, no easing, no hover scale.
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      reducedRef.current = query.matches;
    };

    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  // The small screen is the reel player. Changing the nearest card stops it and
  // puts the new still back, so nothing is ever downloaded before a press.
  useEffect(() => {
    const video = crossVideoRef.current;
    if (!video) return;

    video.pause();
    video.removeAttribute('src');
    video.load();
    setCrossPlaying(false);
  }, [activeIndex]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) crossVideoRef.current?.pause();
    };

    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(
    () => () => {
      blockTimers.current.forEach((id) => window.clearTimeout(id));
    },
    [],
  );

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    let W = 1;
    let H = 1;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(dpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);

    const resVec = new THREE.Vector2(W, H);
    const baseVec = new THREE.Vector3(0.0275, 0.0275, 0.0275);

    const quadGeo = new THREE.PlaneGeometry(2, 2);
    const bgMat = new THREE.ShaderMaterial({
      uniforms: { uBase: { value: baseVec } },
      vertexShader: BG_VERTEX_SHADER,
      fragmentShader: BG_FRAGMENT_SHADER,
      depthTest: false,
      depthWrite: false,
    });
    const bgMesh = new THREE.Mesh(quadGeo, bgMat);
    bgMesh.renderOrder = 0;
    bgMesh.frustumCulled = false;
    scene.add(bgMesh);

    const texLoader = new THREE.TextureLoader();
    const loadedTex: Array<THREE.Texture | null> = Array(items.length).fill(null);
    const imgAspects: number[] = Array(items.length).fill(0.8);
    const cardGeo = new THREE.PlaneGeometry(1, 1, 48, 1);

    const totalCards = items.length * COPIES;
    const span = totalCards * PITCH;

    interface CardState {
      mesh: THREE.Mesh;
      mat: THREE.ShaderMaterial;
      expIdx: number;
      xNorm: number;
      hoverVal: number;
      scaleVal: number;
      alphaVal: number;
      revVal: number;
      revStart: number;
      revActive: boolean;
      wasVisible: boolean;
      introDone: boolean;
    }

    const cards: CardState[] = [];
    const posRef = { value: 0 };
    const targetRef = { value: 0 };

    const isMobileAt = (w: number) => w < 760;

    for (let i = 0; i < totalCards; i += 1) {
      const expIdx = i % items.length;
      const isMob = isMobileAt(W);

      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uX: { value: 0 },
          uRes: { value: resVec },
          uS: { value: 1 },
          uTopBase: { value: isMob ? 0.26 : 0.217 },
          uBotBase: { value: isMob ? 0.6 : 0.659 },
          uDistMul: { value: isMob ? 1.6 : 1.0 },
          uTex: { value: null },
          uLoaded: { value: 0 },
          uImgAspect: { value: 0.8 },
          uRev: { value: 0 },
          uSeed: { value: i * 1.37 + 0.23 },
          uHover: { value: 0 },
          uAlpha: { value: 1 },
        },
        vertexShader: CARD_VERTEX_SHADER,
        fragmentShader: CARD_FRAGMENT_SHADER,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      });

      const mesh = new THREE.Mesh(cardGeo, mat);
      mesh.renderOrder = 1;
      mesh.frustumCulled = false;
      scene.add(mesh);

      const initX = wrapX(i * PITCH - posRef.value, span);
      cards.push({
        mesh,
        mat,
        expIdx,
        xNorm: initX,
        hoverVal: 0,
        scaleVal: 1,
        alphaVal: 1,
        revVal: 0,
        revStart: 0,
        revActive: false,
        wasVisible: Math.abs(initX) < 0.62,
        introDone: false,
      });
    }

    items.forEach((item, idx) => {
      texLoader.load(
        item.poster,
        (tex) => {
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.generateMipmaps = false;
          loadedTex[idx] = tex;

          const img = tex.image as HTMLImageElement | undefined;
          if (img?.width && img?.height) imgAspects[idx] = img.width / img.height;

          for (const card of cards) {
            if (card.expIdx === idx) {
              card.mat.uniforms.uTex.value = tex;
              card.mat.uniforms.uLoaded.value = 1;
              card.mat.uniforms.uImgAspect.value = imgAspects[idx];
            }
          }
        },
        undefined,
        () => {
          // Keep the flat dark fallback.
        },
      );
    });

    const localPoint = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };

    let hoveredCardIdx = -1;
    let lastCenterIdx = 0;
    let scrambleCounter = 0;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragStartTarget = 0;
    let dragMoved = 0;

    const pickCard = (x: number, y: number): number => {
      for (let i = 0; i < cards.length; i += 1) {
        const card = cards[i];
        if (card.alphaVal < 0.25) continue;

        const tl = cardPoint(card.xNorm, 0, 1, card.scaleVal, W, H);
        const tr = cardPoint(card.xNorm, 1, 1, card.scaleVal, W, H);
        const bl = cardPoint(card.xNorm, 0, 0, card.scaleVal, W, H);

        if (x < tl.x || x > tr.x) continue;

        const u = (x - tl.x) / Math.max(1, tr.x - tl.x);
        const topY = tl.y + (tr.y - tl.y) * u;
        if (y >= topY && y <= bl.y) return i;
      }

      return -1;
    };

    const measure = () => {
      const rect = stage.getBoundingClientRect();
      W = Math.max(1, rect.width);
      H = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      renderer.setPixelRatio(dpr);
      renderer.setSize(W, H, false);
      resVec.set(W, H);
    };

    measure();

    const onResize = () => {
      measure();
      const isMob = isMobileAt(W);

      for (const card of cards) {
        card.mat.uniforms.uTopBase.value = isMob ? 0.26 : 0.217;
        card.mat.uniforms.uBotBase.value = isMob ? 0.6 : 0.659;
        card.mat.uniforms.uDistMul.value = isMob ? 1.6 : 1.0;
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;

      const point = localPoint(event);
      isDragging = true;
      dragStartX = point.x;
      dragStartY = point.y;
      dragStartTarget = targetRef.value;
      dragMoved = 0;
      crossVideoRef.current?.pause();
      canvas.style.cursor = 'grabbing';
    };

    const onPointerMove = (event: PointerEvent) => {
      if (detailOpenRef.current) {
        hoveredCardIdx = -1;
        canvas.style.cursor = 'default';
        return;
      }

      const point = localPoint(event);

      if (isDragging) {
        const dx = point.x - dragStartX;
        const dy = point.y - dragStartY;
        dragMoved = Math.max(dragMoved, Math.hypot(dx, dy));
        targetRef.value = dragStartTarget - (dx / Math.max(1, W)) * 1.1;
      }

      hoveredCardIdx =
        event.pointerType === 'touch' ? -1 : pickCard(point.x, point.y);
      canvas.style.cursor =
        hoveredCardIdx !== -1 ? 'pointer' : isDragging ? 'grabbing' : 'grab';
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!isDragging) return;

      isDragging = false;
      canvas.style.cursor = hoveredCardIdx !== -1 ? 'pointer' : 'grab';

      if (detailOpenRef.current) return;

      if (dragMoved < 6) {
        const point = localPoint(event);
        const picked = pickCard(point.x, point.y);
        if (picked !== -1) openDetailRef.current(cards[picked].expIdx);
      }
    };

    const onPointerCancel = () => {
      isDragging = false;
      canvas.style.cursor = 'grab';
    };

    const onPointerLeave = () => {
      isDragging = false;
      hoveredCardIdx = -1;
      canvas.style.cursor = 'grab';
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && detailOpenRef.current) {
        closeDetail();
        return;
      }

      if (detailOpenRef.current || !visibleRef.current) return;

      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        event.preventDefault();
        targetRef.value = Math.round(targetRef.value / PITCH + 1) * PITCH;
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        event.preventDefault();
        targetRef.value = Math.round(targetRef.value / PITCH - 1) * PITCH;
      }
    };

    const onContextLost = (event: Event) => {
      event.preventDefault();
    };

    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(stage);

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('pointercancel', onPointerCancel);
    canvas.addEventListener('webglcontextlost', onContextLost);

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
        if (!entry.isIntersecting) crossVideoRef.current?.pause();
      },
      { threshold: 0.2 },
    );
    visibilityObserver.observe(stage);

    let rafId = 0;
    let cancelled = false;
    let startTime = performance.now();
    let lastTime = startTime;

    const tick = (now: number) => {
      if (cancelled) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const elapsedSec = (now - startTime) / 1000;
      const reduced = reducedRef.current;

      const ease = reduced ? 1 : 1 - Math.pow(1 - 0.12, dt * 30);
      posRef.value += (targetRef.value - posRef.value) * ease;

      let bestCenterMesh = 0;
      let bestCenterAbs = Infinity;

      for (let i = 0; i < cards.length; i += 1) {
        const card = cards[i];
        const x = wrapX(i * PITCH - posRef.value, span);
        card.xNorm = x;

        const absX = Math.abs(x);
        if (absX < bestCenterAbs) {
          bestCenterAbs = absX;
          bestCenterMesh = i;
        }

        const isHovered = hoveredCardIdx === i ? 1 : 0;
        card.hoverVal += (isHovered - card.hoverVal) * Math.min(1, dt * 14);
        card.scaleVal = reduced ? 1 : 1 + 0.015 * card.hoverVal;

        const visible = absX < 0.62;
        if (reduced) {
          card.revVal = 1;
          card.introDone = true;
          card.wasVisible = visible;
        } else if (!card.introDone) {
          if (visible) {
            const intro = Math.max(0, Math.min(1, (elapsedSec - 0.2 - absX * 0.8) / 0.9));
            card.revVal = intro;
            if (intro >= 1) {
              card.introDone = true;
              card.wasVisible = true;
            }
          } else {
            card.introDone = true;
            card.wasVisible = false;
            card.revVal = 0;
          }
        } else if (visible && !card.wasVisible) {
          card.wasVisible = true;
          card.revVal = 0;
          card.revStart = now + Math.random() * 120;
          card.revActive = true;
        } else if (!visible && card.wasVisible) {
          card.wasVisible = false;
          card.revActive = false;
          card.revVal = 0;
        }

        if (card.revActive) {
          const progress = (now - card.revStart) / 750;
          if (progress >= 1) {
            card.revVal = 1;
            card.revActive = false;
          } else if (progress > 0) {
            card.revVal = progress;
          }
        }

        const u = card.mat.uniforms;
        u.uX.value = x;
        u.uS.value = card.scaleVal;
        u.uRev.value = card.revVal;
        u.uHover.value = card.hoverVal;
        u.uAlpha.value = card.alphaVal;

        const labelEl = labelRefs.current[i];
        if (labelEl) {
          const tl = cardPoint(x, 0, 1, card.scaleVal, W, H);
          const tr = cardPoint(x, 1, 1, card.scaleVal, W, H);
          const onScreen = tr.x > -80 && tl.x < W + 80 && card.alphaVal > 0.04;

          if (onScreen) {
            const angle = (Math.atan2(tr.y - tl.y, tr.x - tl.x) * 180) / Math.PI;
            labelEl.style.transform = `translate3d(${(tl.x + 2).toFixed(
              2,
            )}px, ${(tl.y - 0.006 * H).toFixed(2)}px, 0) translateY(-100%) rotate(${angle.toFixed(
              3,
            )}deg)`;
            labelEl.style.opacity = String(card.alphaVal);
          } else {
            labelEl.style.opacity = '0';
          }
        }
      }

      const centerExp = cards[bestCenterMesh].expIdx;
      if (centerExp !== lastCenterIdx) {
        lastCenterIdx = centerExp;
        setActiveIndex(centerExp);
      }

      const delta = Math.abs(targetRef.value - posRef.value);
      if (titleRef.current) {
        if (delta > 0.004) {
          if (scrambleCounter % 3 === 0) titleRef.current.textContent = randomCode();
          scrambleCounter += 1;
        } else {
          titleRef.current.textContent = items[centerExp].label;
          scrambleCounter = 0;
        }
      }

      if (visibleRef.current && !document.hidden) {
        renderer.render(scene, camera);
      }

      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (cancelled) return;
      startTime = performance.now();
      lastTime = startTime;
      if (titleRef.current) titleRef.current.textContent = items[0].label;
      rafId = requestAnimationFrame(tick);
    };

    if (document.fonts?.ready) {
      document.fonts.ready.then(startLoop);
    } else {
      startLoop();
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('pointercancel', onPointerCancel);
      canvas.removeEventListener('webglcontextlost', onContextLost);

      for (const card of cards) card.mat.dispose();
      for (const tex of loadedTex) {
        if (tex) tex.dispose();
      }
      cardGeo.dispose();
      quadGeo.dispose();
      bgMat.dispose();
      renderer.dispose();
    };
  }, [closeDetail, items]);

  const toggleCross = useCallback(() => {
    const video = crossVideoRef.current;
    if (!video) return;

    if (video.paused) {
      if (!video.getAttribute('src')) video.src = activeItem.video;
      void video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [activeItem.video]);

  useEffect(() => {
    const video = crossVideoRef.current;
    if (!video) return;

    const on = () => setCrossPlaying(true);
    const off = () => setCrossPlaying(false);

    video.addEventListener('play', on);
    video.addEventListener('pause', off);
    setCrossPlaying(!video.paused);

    return () => {
      video.removeEventListener('play', on);
      video.removeEventListener('pause', off);
    };
  }, []);

  return (
    <div
      className={styles.gallery}
      ref={stageRef}
      role="group"
      aria-roledescription="carousel"
      aria-label={copy.title}
    >
      <canvas ref={canvasRef} className={styles.canvas} />

      <div className={styles.labels} aria-hidden="true">
        {Array.from({ length: items.length * COPIES }).map((_, i) => (
          <div
            key={i}
            ref={(node) => {
              labelRefs.current[i] = node;
            }}
            className={styles.cardLabel}
            style={{ opacity: 0 }}
          >
            {items[i % items.length].label}
          </div>
        ))}
      </div>

      <button
        type="button"
        className={styles.cross}
        data-playing={crossPlaying ? 'true' : 'false'}
        aria-label={crossPlaying ? copy.pause : copy.play}
        onClick={toggleCross}
      >
        <video
          ref={crossVideoRef}
          className={styles.crossVideo}
          poster={activeItem.poster}
          muted
          loop
          playsInline
          preload="none"
          tabIndex={-1}
          aria-hidden="true"
        />
        <span className={styles.crossPlay} aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M8 5.2v13.6L19 12z" />
          </svg>
        </span>
      </button>

      <div ref={titleRef} className={styles.title} />

      <div className={styles.rule} aria-hidden="true">
        <span
          className={styles.tick}
          style={{ insetInlineStart: `${(activeIndex / Math.max(1, items.length - 1)) * 100}%` }}
        />
      </div>

      <footer className={styles.footer} aria-hidden="true">
        <span className={`${styles.footerItem} ${styles.footerLabel}`}>{copy.label}</span>

        <span className={`${styles.footerItem} ${styles.footerMeta}`}>
          {activeItem.sector}
          <span className={styles.sep}>·</span>
          {`00:${pad(activeItem.duration)}`}
        </span>

        <span className={`${styles.footerItem} ${styles.footerHub}`}>Brain Media</span>

        <span className={`${styles.footerItem} ${styles.footerCount}`}>
          <span className={styles.count}>{pad(activeIndex + 1)}</span>
          <span className={styles.countTotal}>{` / ${pad(items.length)}`}</span>
        </span>
      </footer>

      <p className={styles.srOnly} aria-live="polite">
        {activeItem.label} — {activeItem.sector}
      </p>

      <div
        className={`${styles.overlay} ${detailOpen ? styles.overlayOpen : ''}`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!detailOpen}
        aria-label={detailItem ? detailItem.label : copy.title}
        inert={!detailOpen}
      >
        <button type="button" className={styles.detailClose} onClick={closeDetail}>
          {copy.close}
        </button>

        <div className={styles.mediaWrap}>
          <div className={styles.mediaFrame}>
            {detailItem && (
              <img src={detailItem.poster} alt={detailItem.label} draggable={false} />
            )}

            <div className={styles.blocks} aria-hidden="true">
              {blocksHidden.map((hidden, i) => (
                <div
                  key={i}
                  className={styles.block}
                  style={{ opacity: hidden ? 0 : 1 }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className={styles.meta}>
          {detailIndex !== null && detailItem && (
            <>
              <div className={styles.kicker}>
                {copy.reel} {pad(detailIndex + 1)}
              </div>
              <h3 className={styles.detailTitle}>{detailItem.label}</h3>
              <p className={styles.detailDesc}>{detailItem.description}</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
