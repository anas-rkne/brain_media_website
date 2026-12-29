'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export interface ExperimentItem {
  id: string;
  label: string;
  description: string;
  /** Still frame shown until the reel is pressed. */
  poster: string;
  /** Vertical reel played inside the card when its play control is pressed. */
  video?: string;
}

export interface VektorLabGalleryProps {
  experiments?: ExperimentItem[];
  brandName?: string;
  copyrightText?: string;
  className?: string;
  /** Accessible name of a card's play control while its reel is stopped. */
  playLabel?: string;
  /** Accessible name of the same control while its reel is running. */
  pauseLabel?: string;
  /** Footer label for the section itself. */
  sectionLabel?: string;
  /** Footer link that opens the reel library; drawn only when both are set. */
  allReelsHref?: string;
  allReelsLabel?: string;
}

/** The default reel set, exactly as `public/reels/` names it. */
export const DEFAULT_EXPERIMENTS: ExperimentItem[] = [
  {
    id: 'reel-08',
    label: 'Paresh Joshi',
    description: 'TEDx Talk · 00:26',
    poster: '/reels/reel-08/poster.webp',
    video: '/reels/reel-08/reel.mp4',
  },
  {
    id: 'reel-09',
    label: 'Vedant Gupta',
    description: 'TEDx Talk · 00:26',
    poster: '/reels/reel-09/poster.webp',
    video: '/reels/reel-09/reel.mp4',
  },
  {
    id: 'reel-03',
    label: 'Reel 03',
    description: 'Production · 00:33',
    poster: '/reels/reel-03/poster.webp',
    video: '/reels/reel-03/reel.mp4',
  },
  {
    id: 'reel-04',
    label: 'Reel 04',
    description: 'Production · 00:08',
    poster: '/reels/reel-04/poster.webp',
    video: '/reels/reel-04/reel.mp4',
  },
  {
    id: 'reel-05',
    label: 'The Team Behind the Coverage',
    description: 'TEDx Al Falah Youth · 00:16',
    poster: '/reels/reel-05/poster.webp',
    video: '/reels/reel-05/reel.mp4',
  },
  {
    id: 'reel-06',
    label: 'Behind the Lens',
    description: 'TEDx Al Falah Youth · 00:17',
    poster: '/reels/reel-06/poster.webp',
    video: '/reels/reel-06/reel.mp4',
  },
  {
    id: 'reel-07',
    label: 'Hareth Saeed',
    description: 'TEDx Talk · 00:27',
    poster: '/reels/reel-07/poster.webp',
    video: '/reels/reel-07/reel.mp4',
  },
];

const MOBILE_BREAK = 760;
const CARD_W_RATIO = 0.182;
const GAP_RATIO = 0.0046;

/**
 * Phones show the same rail with fewer, larger prints: roughly three across
 * instead of five or six, so each reel keeps its portrait crop and its label
 * has room to breathe. Tablet and desktop keep the desktop rail geometry.
 */
const MOBILE_CARD_W_RATIO = 0.37;
const MOBILE_GAP_RATIO = 0.012;

/* Vertical layout is derived from the stage width, not the viewport height,
   so the section is only as tall as its content. All ratios match the CSS
   block-size and title/rule/footer offsets in gallery.css / production.css. */
const CARD_H_RATIO = 1.56;
const MOBILE_CARD_H_RATIO = 2.0;
const TOP_RATIO = 0.078;
const MOBILE_TOP_RATIO = 0.19;
const TOP_LIFT_DESKTOP = 0.068;
const BOT_LIFT_DESKTOP = 0.305;
const TOP_LIFT_MOBILE = 0.088;
const BOT_LIFT_MOBILE = 0.4;

const isMobileStage = (width: number) => width < MOBILE_BREAK;
const cardRatioFor = (width: number) =>
  isMobileStage(width) ? MOBILE_CARD_W_RATIO : CARD_W_RATIO;
const gapRatioFor = (width: number) =>
  isMobileStage(width) ? MOBILE_GAP_RATIO : GAP_RATIO;
const pitchFor = (width: number) => cardRatioFor(width) + gapRatioFor(width);

type StageMetrics = {
  isMobile: boolean;
  cardW: number;
  cardH: number;
  top: number;
  topLift: number;
  botLift: number;
  distMul: number;
};

function stageMetrics(W: number): StageMetrics {
  const isMobile = isMobileStage(W);
  const cardW = cardRatioFor(W) * W;
  const cardH = cardW * (isMobile ? MOBILE_CARD_H_RATIO : CARD_H_RATIO);
  return {
    isMobile,
    cardW,
    cardH,
    top: W * (isMobile ? MOBILE_TOP_RATIO : TOP_RATIO),
    topLift: isMobile ? TOP_LIFT_MOBILE : TOP_LIFT_DESKTOP,
    botLift: isMobile ? BOT_LIFT_MOBILE : BOT_LIFT_DESKTOP,
    distMul: isMobile ? 0.9 : 1.0,
  };
}

const COPIES = 3;
const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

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

function cardPt(
  xNorm: number,
  u: number,
  v: number,
  scale: number,
  W: number,
): { x: number; y: number } {
  const m = stageMetrics(W);
  const cx = (0.5 + xNorm) * W;
  const sx = cx + (u - 0.5) * m.cardW * scale;
  const dxn = (sx - 0.5 * W) / W;

  const topY =
    m.top - m.cardH * m.topLift * smoothstep(0.3, 0.45, Math.abs(dxn) * m.distMul);
  const botY =
    m.top +
    m.cardH *
      (1 - m.botLift * smoothstep(0.12, 0.39, Math.abs(xNorm) * m.distMul));

  const cy = 0.5 * (topY + botY);
  const cardH = (botY - topY) * scale;
  const sy = cy + (0.5 - v) * cardH;

  return { x: sx, y: sy };
}

/** Half-size of the play square drawn on a card, in canvas pixels. */
function iconHalf(cardWidth: number): number {
  return Math.max(cardWidth * 0.08, 13);
}

/* ------------------------------------------------------------------ */
/* Shaders                                                            */
/* ------------------------------------------------------------------ */

const CARD_VERTEX_SHADER = `
  uniform float uX;
  uniform vec2 uRes;
  uniform float uCardW;
  uniform float uCardH;
  uniform float uTop;
  uniform float uTopLift;
  uniform float uBotLift;
  uniform float uS;
  uniform float uDistMul;

  varying vec2 vUv;
  varying vec2 vSize;

  void main() {
    float cardW = uCardW * uRes.x;
    float cx = (0.5 + uX) * uRes.x;
    float sx = cx + (uv.x - 0.5) * cardW * uS;
    float dxn = (sx - 0.5 * uRes.x) / uRes.x;

    float fullH = uCardH * uRes.x;
    float topY = uRes.x * (
      uTop - uCardH * uTopLift * smoothstep(0.30, 0.45, abs(dxn) * uDistMul)
    );
    float botY = uRes.x * (
      uTop + uCardH * (1.0 - uBotLift * smoothstep(0.12, 0.39, abs(uX) * uDistMul))
    );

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
  uniform float uPlay;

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

    if (uPlay > 0.5) {
      float hs = max(vSize.x * 0.08, 13.0);
      float square = 1.0 - smoothstep(hs - 1.0, hs, max(abs(p.x), abs(p.y)));

      float halfY = 0.5 * hs * clamp((0.52 * hs - p.x) / (0.82 * hs), 0.0, 1.0);
      float tri = step(abs(p.y), halfY) * step(-0.30 * hs, p.x) * step(p.x, 0.52 * hs);

      vec3 yellow = vec3(0.941, 0.773, 0.098);
      vec3 ink = vec3(0.027, 0.027, 0.027);
      col = mix(col, mix(yellow, ink, tri), square);
    }

    gl_FragColor = vec4(col, alpha);
  }
`;

/** True when the browser can actually hand out a WebGL2 context. */
function hasWebGL2(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/**
 * The Vektor lab gallery, ported as-is. The reels × three copies on a ring;
 * drag or arrow keys to spin; every card dithers in; the centre card names the
 * stage. The cards hold the reels themselves: each one rests on its still and
 * plays once with sound when its play square is pressed.
 */
export default function VektorLabGallery({
  experiments = DEFAULT_EXPERIMENTS,
  brandName = 'Brain Media',
  copyrightText = '©2026',
  className = '',
  playLabel = 'Play this reel',
  pauseLabel = 'Pause this reel',
  sectionLabel = 'Production',
  allReelsHref,
  allReelsLabel,
}: VektorLabGalleryProps) {
  const totalCards = experiments.length * COPIES;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLDivElement | null>(null);
  const mediaRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<Array<HTMLDivElement | null>>([]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [sfxOn, setSfxOn] = useState(false);
  const [playingExp, setPlayingExp] = useState<number | null>(null);
  const [glFailed, setGlFailed] = useState(false);

  const sfxRef = useRef(false);
  const reducedRef = useRef(false);
  const visibleRef = useRef(false);
  const targetRef = useRef(0);
  const posRef = useRef(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const playApiRef = useRef<{ toggle: (index: number) => void } | null>(null);

  const activeItem = experiments[activeIndex] ?? experiments[0];

  useEffect(() => {
    sfxRef.current = sfxOn;
  }, [sfxOn]);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      reducedRef.current = query.matches;
    };

    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  const playBlip = useCallback((freq: number, force = false) => {
    if (!force && !sfxRef.current) return;

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();

      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') void ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.038, ctx.currentTime + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.065);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.07);
    } catch {
      // Audio unavailable.
    }
  }, []);

  const handleToggleSfx = useCallback(() => {
    setSfxOn((prev) => {
      const next = !prev;
      sfxRef.current = next;
      if (next) playBlip(660, true);
      return next;
    });
  }, [playBlip]);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const media = mediaRef.current;
    if (!stage || !canvas || !media) return;

    let W = Math.max(1, stage.getBoundingClientRect().width);
    let H = Math.max(1, stage.getBoundingClientRect().height);
    let zoom = W / Math.max(1, stage.offsetWidth);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    /* Card pitch depends on the viewport: three large prints on phones, the
       reference spacing everywhere else. Kept in sync with `cardPt`. */
    let pitch = pitchFor(W);
    let span = totalCards * pitch;

    if (!hasWebGL2()) {
      // No WebGL available (disabled GPU / sandboxed preview): fall back
      // to the DOM poster rail instead of crashing the whole page.
      setGlFailed(true);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        premultipliedAlpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          antialias: false,
          alpha: true,
          premultipliedAlpha: false,
        });
      } catch {
        setGlFailed(true);
        return;
      }
    }
    /* Transparent canvas: no background quad is drawn, so the fixed copper
       field and neural dust stay visible behind the reel cards. */
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);

    const scene = new THREE.Scene();
    const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);

    const resVec = new THREE.Vector2(W, H);

    const texLoader = new THREE.TextureLoader();
    texLoader.setCrossOrigin('anonymous');

    const loadedTex: Array<THREE.Texture | null> = Array(experiments.length).fill(null);
    const imgAspects: number[] = Array(experiments.length).fill(0.8);
    const cardGeo = new THREE.PlaneGeometry(1, 1, 48, 1);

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

    for (let i = 0; i < totalCards; i += 1) {
      const expIdx = i % experiments.length;
      const isMob = isMobileStage(W);

      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uX: { value: 0 },
          uRes: { value: resVec },
          uCardW: { value: cardRatioFor(W) },
          uCardH: {
            value: cardRatioFor(W) * (isMob ? MOBILE_CARD_H_RATIO : CARD_H_RATIO),
          },
          uTop: { value: isMob ? MOBILE_TOP_RATIO : TOP_RATIO },
          uTopLift: { value: isMob ? TOP_LIFT_MOBILE : TOP_LIFT_DESKTOP },
          uBotLift: { value: isMob ? BOT_LIFT_MOBILE : BOT_LIFT_DESKTOP },
          uS: { value: 1 },
          uDistMul: { value: isMob ? 0.9 : 1.0 },
          uTex: { value: null },
          uLoaded: { value: 0 },
          uImgAspect: { value: 0.8 },
          uRev: { value: 0 },
          uSeed: { value: i * 1.37 + 0.23 },
          uHover: { value: 0 },
          uAlpha: { value: 1 },
          uPlay: { value: 1 },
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

      const initX = wrapX(i * pitch - posRef.current, span);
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

    experiments.forEach((item, idx) => {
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

    /* One hidden video per reel. Nothing loads until a play square is pressed,
       so the section never fires every reel on mount. Playback starts on that
       press (a user gesture), which lets the reel play with its sound on. */
    const videos: HTMLVideoElement[] = [];
    const videoTex: THREE.VideoTexture[] = [];
    let playingIdx: number | null = null;

    const setCardPlayIcon = (idx: number, playing: boolean) => {
      for (const card of cards) {
        if (card.expIdx === idx) card.mat.uniforms.uPlay.value = playing ? 0 : 1;
      }
    };

    const useVideoFrame = (idx: number) => {
      const video = videos[idx];
      const tex = videoTex[idx];
      if (!video || !tex) return;

      for (const card of cards) {
        if (card.expIdx !== idx) continue;
        card.mat.uniforms.uTex.value = tex;
        card.mat.uniforms.uLoaded.value = 1;
        card.mat.uniforms.uImgAspect.value =
          video.videoWidth && video.videoHeight ? video.videoWidth / video.videoHeight : 0.8;
      }
    };

    const restorePoster = (idx: number) => {
      const posterTex = loadedTex[idx];
      for (const card of cards) {
        if (card.expIdx !== idx) continue;
        if (posterTex) {
          card.mat.uniforms.uTex.value = posterTex;
          card.mat.uniforms.uLoaded.value = 1;
          card.mat.uniforms.uImgAspect.value = imgAspects[idx];
        }
      }
    };

    const pauseOthers = (idx: number) => {
      videos.forEach((other, otherIdx) => {
        if (otherIdx !== idx && !other.paused) other.pause();
      });
    };

    experiments.forEach((item) => {
      const video = document.createElement('video');
      video.muted = false;
      video.volume = 1;
      video.loop = false;
      video.playsInline = true;
      video.preload = 'none';
      video.setAttribute('playsinline', '');
      video.setAttribute('webkit-playsinline', '');
      video.setAttribute('aria-hidden', 'true');
      if (item.video) video.dataset.src = item.video;
      media.appendChild(video);
      videos.push(video);

      const tex = new THREE.VideoTexture(video);
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      videoTex.push(tex);
    });

    videos.forEach((video, idx) => {
      video.addEventListener('play', () => {
        playingIdx = idx;
        setCardPlayIcon(idx, true);
        setPlayingExp(idx);
      });
      video.addEventListener('pause', () => {
        if (playingIdx === idx) playingIdx = null;
        setCardPlayIcon(idx, false);
        setPlayingExp((prev) => (prev === idx ? null : prev));
      });
      video.addEventListener('ended', () => {
        if (playingIdx === idx) playingIdx = null;
        setCardPlayIcon(idx, false);
        restorePoster(idx);
        setPlayingExp((prev) => (prev === idx ? null : prev));
      });
    });

    const toggleReel = (idx: number) => {
      const video = videos[idx];
      const item = experiments[idx];
      if (!video || !item) return;

      if (!video.paused) {
        video.pause();
        return;
      }

      pauseOthers(idx);

      if (!video.getAttribute('src') && item.video) {
        video.src = item.video;
        video.load();
      }

      if (video.ended) video.currentTime = 0;

      const onFrame = () => useVideoFrame(idx);
      if (video.readyState >= 2) onFrame();
      else video.addEventListener('loadeddata', onFrame, { once: true });

      playBlip(520);
      video.muted = false;
      void video.play().catch((error: unknown) => {
        // A press while the reel is still loading pauses it and rejects the
        // pending play promise; that is a deliberate stop, not a failure.
        if ((error as { name?: string } | null)?.name === 'AbortError') return;
        // Sound may be blocked in rare embedded contexts; keep the reel
        // playable muted rather than leaving the card on its still.
        if (video.muted) return;
        video.muted = true;
        void video.play().catch(() => {
          // Decode failure — the card stays on its still.
        });
      });
    };
    playApiRef.current = { toggle: toggleReel };

    const measure = () => {
      const rect = stage.getBoundingClientRect();
      W = Math.max(1, rect.width);
      H = Math.max(1, rect.height);
      zoom = W / Math.max(1, stage.offsetWidth);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      renderer.setPixelRatio(dpr);
      renderer.setSize(W, H, false);
      resVec.set(W, H);

      const prevPitch = pitch;
      pitch = pitchFor(W);
      span = totalCards * pitch;

      /* Keep the ring where it was across a breakpoint resize. */
      if (Math.abs(prevPitch - pitch) > 0.0001) {
        const factor = pitch / prevPitch;
        posRef.current *= factor;
        targetRef.current *= factor;
      }

      const isMob = isMobileStage(W);
      const cardW = cardRatioFor(W);
      for (const card of cards) {
        card.mat.uniforms.uCardW.value = cardW;
        card.mat.uniforms.uCardH.value =
          cardW * (isMob ? MOBILE_CARD_H_RATIO : CARD_H_RATIO);
        card.mat.uniforms.uTop.value = isMob ? MOBILE_TOP_RATIO : TOP_RATIO;
        card.mat.uniforms.uTopLift.value = isMob
          ? TOP_LIFT_MOBILE
          : TOP_LIFT_DESKTOP;
        card.mat.uniforms.uBotLift.value = isMob
          ? BOT_LIFT_MOBILE
          : BOT_LIFT_DESKTOP;
        card.mat.uniforms.uDistMul.value = isMob ? 0.9 : 1.0;
      }
    };

    measure();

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

        const tl = cardPt(card.xNorm, 0, 1, card.scaleVal, W);
        const tr = cardPt(card.xNorm, 1, 1, card.scaleVal, W);
        const bl = cardPt(card.xNorm, 0, 0, card.scaleVal, W);

        if (x < tl.x || x > tr.x) continue;

        const u = (x - tl.x) / Math.max(1, tr.x - tl.x);
        const topY = tl.y + (tr.y - tl.y) * u;
        if (y >= topY && y <= bl.y) return i;
      }

      return -1;
    };

    const overIcon = (cardIdx: number, x: number, y: number): boolean => {
      if (cardIdx === -1) return false;
      const card = cards[cardIdx];
      const center = cardPt(card.xNorm, 0.5, 0.5, card.scaleVal, W);
      const half = iconHalf(cardRatioFor(W) * W * card.scaleVal) + 8;
      return Math.hypot(x - center.x, y - center.y) <= half;
    };

    const localPoint = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };

    const onResize = () => measure();

    /* Horizontal wheel/trackpad spins the fan; vertical wheel is left to the
       page, so the visitor can always scroll past the section. */
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      const mult = W < 760 ? 2 : 1;
      targetRef.current += event.deltaX * 0.00042 * mult;
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;

      const point = localPoint(event);
      isDragging = true;
      dragStartX = point.x;
      dragStartY = point.y;
      dragStartTarget = targetRef.current;
      dragMoved = 0;
      canvas.style.cursor = 'grabbing';
    };

    const onPointerMove = (event: PointerEvent) => {
      const point = localPoint(event);

      if (isDragging) {
        const dx = point.x - dragStartX;
        const dy = point.y - dragStartY;
        dragMoved = Math.max(dragMoved, Math.hypot(dx, dy));
        targetRef.current = dragStartTarget - (dx / Math.max(1, W)) * 1.1;
      }

      hoveredCardIdx = event.pointerType === 'touch' ? -1 : pickCard(point.x, point.y);
      const onPlay = hoveredCardIdx !== -1 && overIcon(hoveredCardIdx, point.x, point.y);
      canvas.style.cursor = onPlay ? 'pointer' : isDragging ? 'grabbing' : 'grab';
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!isDragging) return;

      isDragging = false;
      canvas.style.cursor = 'grab';

      if (dragMoved >= 6) return;

      const point = localPoint(event);
      const picked = pickCard(point.x, point.y);
      if (picked === -1) return;
      if (cards[picked].alphaVal < 0.5) return;
      if (!overIcon(picked, point.x, point.y)) return;

      toggleReel(cards[picked].expIdx);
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
      if (!visibleRef.current) return;

      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        event.preventDefault();
        targetRef.current = Math.round(targetRef.current / pitch + 1) * pitch;
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        event.preventDefault();
        targetRef.current = Math.round(targetRef.current / pitch - 1) * pitch;
      }
    };

    const onContextLost = (event: Event) => {
      event.preventDefault();
    };

    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(stage);

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKeyDown);
    canvas.addEventListener('wheel', onWheel, { passive: true });
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('pointercancel', onPointerCancel);
    canvas.addEventListener('webglcontextlost', onContextLost);

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
        if (!entry.isIntersecting) videos.forEach((video) => video.pause());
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
      posRef.current += (targetRef.current - posRef.current) * ease;

      let bestCenterMesh = 0;
      let bestCenterAbs = Infinity;

      for (let i = 0; i < cards.length; i += 1) {
        const card = cards[i];
        const x = wrapX(i * pitch - posRef.current, span);
        card.xNorm = x;

        const absX = Math.abs(x);
        if (absX < bestCenterAbs) {
          bestCenterAbs = absX;
          bestCenterMesh = i;
        }

        const isHovered = hoveredCardIdx === i ? 1 : 0;
        card.hoverVal += (isHovered - card.hoverVal) * Math.min(1, dt * 14);
        card.scaleVal = reduced ? 1 : 1 + 0.015 * card.hoverVal;

        card.alphaVal += (1 - card.alphaVal) * Math.min(1, dt * 12);

        const visible = absX < 0.62;

        if (reduced) {
          card.revVal = 1;
          card.introDone = true;
          card.wasVisible = visible;
          card.revActive = false;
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
          const tl = cardPt(x, 0, 1, card.scaleVal, W);
          const tr = cardPt(x, 1, 1, card.scaleVal, W);
          const onScreen = tr.x > -80 && tl.x < W + 80 && card.alphaVal > 0.04;

          if (onScreen) {
            const angle = (Math.atan2(tr.y - tl.y, tr.x - tl.x) * 180) / Math.PI;
            const inv = zoom > 0 ? 1 / zoom : 1;
            const labelLift = W * (isMobileStage(W) ? 0.024 : 0.008);
            labelEl.style.transform = `translate3d(${((tl.x + 2) * inv).toFixed(
              2,
            )}px, ${((tl.y - labelLift) * inv).toFixed(2)}px, 0) translateY(-100%) rotate(${angle.toFixed(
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
        playBlip(1400);
      }

      const delta = Math.abs(targetRef.current - posRef.current);
      if (titleRef.current) {
        if (reduced) {
          titleRef.current.textContent = experiments[centerExp].label;
          scrambleCounter = 0;
        } else if (delta > 0.004) {
          if (scrambleCounter % 3 === 0) titleRef.current.textContent = randomCode();
          scrambleCounter += 1;
        } else {
          titleRef.current.textContent = experiments[centerExp].label;
          scrambleCounter = 0;
        }
      }

      if (visibleRef.current && !document.hidden) {
        renderer.render(scene, orthoCam);
      }

      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (cancelled) return;
      startTime = performance.now();
      lastTime = startTime;
      if (titleRef.current) titleRef.current.textContent = experiments[0].label;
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
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('pointercancel', onPointerCancel);
      canvas.removeEventListener('webglcontextlost', onContextLost);

      playApiRef.current = null;

      for (const video of videos) {
        video.pause();
        video.removeAttribute('src');
        video.load();
        video.remove();
      }

      for (const card of cards) card.mat.dispose();
      for (const tex of loadedTex) {
        if (tex) tex.dispose();
      }
      for (const tex of videoTex) tex.dispose();
      cardGeo.dispose();
      renderer.dispose();
    };
  }, [experiments, playBlip, totalCards]);

  const maxRuleIdx = Math.max(1, experiments.length - 1);

  return (
    <div
      ref={stageRef}
      className={`vektor-stage ${className}`}
      role="group"
      aria-roledescription="carousel"
      aria-label={`${brandName} reel gallery`}
    >
      {!glFailed && (
        <canvas ref={canvasRef} className="gl-canvas" aria-hidden="true" />
      )}

      {/* The top band is empty on purpose: reserved for the studio chrome. */}
      <div className="stage-top-space" aria-hidden="true" />

      {!glFailed && (
        <div className="card-labels-layer" aria-hidden="true">
          {Array.from({ length: totalCards }).map((_, i) => (
            <div
              key={i}
              ref={(el) => {
                labelRefs.current[i] = el;
              }}
              className="card-label"
              style={{ opacity: 0 }}
            >
              {experiments[i % experiments.length].label}
            </div>
          ))}
        </div>
      )}

      {glFailed && (
        <div className="fallback-rail">
          {experiments.map((item, i) => (
            <button
              key={item.id}
              type="button"
              className={`fallback-card${i === activeIndex ? ' is-active' : ''}`}
              onClick={() => setActiveIndex(i)}
              aria-label={`${item.label} — ${item.description}`}
              aria-pressed={i === activeIndex}
            >
              <span className="fallback-card-media">
                <img src={item.poster} alt="" loading="lazy" decoding="async" />
              </span>
              <span className="fallback-card-label">{item.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Hidden players; each card draws its own reel from these. */}
      {!glFailed && (
        <div ref={mediaRef} className="stage-media" aria-hidden="true" />
      )}

      <div ref={titleRef} className="stage-title" aria-live="polite">
        {glFailed ? (activeItem?.label ?? '') : (experiments[0]?.label ?? '')}
      </div>

      <div className="stage-rule" aria-hidden="true">
        <div
          className="stage-rule-tick"
          style={{ left: `${(activeIndex / maxRuleIdx) * 100}%` }}
        />
      </div>

      <footer>
        <div className="footer-item footer-sfx ui-small">
          <button
            type="button"
            className="ui-link"
            onClick={handleToggleSfx}
            aria-pressed={sfxOn}
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M2.5 6H5.5L9.5 2.8V13.2L5.5 10H2.5V6Z"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              {sfxOn && (
                <>
                  <path
                    d="M11.5 5.8C12.2 6.5 12.6 7.2 12.6 8C12.6 8.8 12.2 9.5 11.5 10.2"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M13.3 4.1C14.4 5.2 15 6.5 15 8C15 9.5 14.4 10.8 13.3 11.9"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                </>
              )}
            </svg>
            <span>SFX</span>
          </button>
        </div>

        {allReelsHref && allReelsLabel && (
          <div className="footer-item footer-all ui-small">
            <a className="ui-link footer-all-link" href={allReelsHref}>
              <span>{allReelsLabel}</span>
              <svg
                className="footer-all-arrow"
                width="11"
                height="11"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M4.5 11.5 11.5 4.5M5.8 4.5h5.7v5.7"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </div>
        )}

        <div className="footer-item footer-hub ui-small">{sectionLabel}</div>
        <div className="footer-item footer-vektor ui-small">{brandName}</div>
        <div className="footer-item footer-copy ui-small">{copyrightText}</div>
      </footer>

      <p
        style={{
          position: 'absolute',
          width: 1,
          height: 1,
          margin: -1,
          overflow: 'hidden',
          clip: 'rect(0,0,0,0)',
          whiteSpace: 'nowrap',
        }}
        aria-live="polite"
      >
        {activeItem.label} — {activeItem.description}
      </p>

      {/* Keyboard control for the canvas play squares. */}
      {!glFailed && (
        <div className="stage-sr">
          {experiments.map((item, i) => {
            const isPlaying = playingExp === i;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isPlaying}
                aria-label={`${isPlaying ? pauseLabel : playLabel} — ${item.label}`}
                onClick={() => playApiRef.current?.toggle(i)}
              >
                {pad(i + 1)} {item.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
