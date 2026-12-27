'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const QUERY =
  '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

/* Two ideas folded into one quiet layer:
   1. Synaptic Thread — a single hair-thin golden filament trails the pointer
      on soft springs. It curls slightly while moving, collapses to a small
      ember when still, and carries a light pulse along its length.
   2. Idea Spark — a click blooms a tiny neuron of 6–8 motes joined by thin
      filaments, pulses once and dissolves inside a second.
   It lives on a fixed z-index -1 canvas behind all page content, in the
   brand's ivory, yellow and copper. */

const TAU = Math.PI * 2;
const THREAD_NODES = 12;
const THREAD_MAX_SEG = 9.5;
const SPARK_LIFE = 1000;
const MAX_SPARKS = 4;

const PALETTE = [
  { glow: '238, 232, 218', core: '255, 250, 238' }, // ivory
  { glow: '240, 197, 25', core: '255, 238, 160' }, // brand yellow
  { glow: '226, 140, 70', core: '255, 190, 128' }, // copper
] as const;

type ThreadNode = { x: number; y: number; vx: number; vy: number };

type SparkNode = {
  x: number;
  y: number;
  size: number;
  kind: number;
  delay: number;
  star: boolean;
  starLen: number;
};

type Spark = {
  born: number;
  x: number;
  y: number;
  nodes: SparkNode[];
  links: Array<[number, number]>;
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

function createSpark(now: number, x: number, y: number): Spark {
  const count = 6 + Math.floor(Math.random() * 3); // 6–8 motes
  const base = Math.random() * TAU;
  const nodes: SparkNode[] = [];
  const positions: Array<{ x: number; y: number }> = [{ x: 0, y: 0 }];

  for (let i = 0; i < count; i += 1) {
    const angle = base + i * 2.39996 + (Math.random() - 0.5) * 0.7;
    const radius = 11 + Math.sqrt(Math.random()) * 31; // 11–42px
    const dx = Math.cos(angle) * radius;
    const dy = Math.sin(angle) * radius * 0.92;
    const roll = Math.random();

    nodes.push({
      x: dx,
      y: dy,
      size: 0.9 + Math.random() * 0.9,
      kind: roll < 0.62 ? 0 : roll < 0.86 ? 1 : 2,
      delay: i * 16 + Math.random() * 30,
      star: Math.random() < 0.38,
      starLen: 2.6 + Math.random() * 2.8,
    });
    positions.push({ x: dx, y: dy });
  }

  /* Each mote links to the nearest point already placed (the click point or
     an earlier mote), which reads as a small neuron rather than a mesh. */
  const links: Array<[number, number]> = [];
  for (let i = 0; i < count; i += 1) {
    const p = positions[i + 1];
    let best = 0; // 0 = the click point, j + 1 = earlier mote j
    let bestDist = Math.hypot(p.x, p.y);
    for (let j = 0; j < i; j += 1) {
      const q = positions[j + 1];
      const d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d < bestDist) {
        bestDist = d;
        best = j + 1;
      }
    }
    if (best === 0 || bestDist < 38) links.push([best - 1, i]);
  }

  return { born: now, x, y, nodes, links };
}

/* Catmull-Rom sampling through the thread's control points. */
function sampleThread(
  ctrl: Array<{ x: number; y: number }>,
  samplesPerSegment: number,
  out: Array<{ x: number; y: number }>,
) {
  out.length = 0;
  const last = ctrl.length - 1;
  for (let i = 0; i < last; i += 1) {
    const p0 = ctrl[Math.max(0, i - 1)];
    const p1 = ctrl[i];
    const p2 = ctrl[i + 1];
    const p3 = ctrl[Math.min(last, i + 2)];
    for (let s = 0; s < samplesPerSegment; s += 1) {
      const t = s / samplesPerSegment;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push({
        x:
          0.5 *
          (2 * p1.x +
            (-p0.x + p2.x) * t +
            (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
            (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        y:
          0.5 *
          (2 * p1.y +
            (-p0.y + p2.y) * t +
            (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
            (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
      });
    }
  }
  out.push(ctrl[last]);
}

export default function SynapticCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const query = window.matchMedia(QUERY);
    const update = () => setEnabled(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    /* Pre-rendered soft glow stamps, one per palette tone. */
    const sprites = PALETTE.map(({ glow }) => {
      const sprite = document.createElement('canvas');
      sprite.width = 64;
      sprite.height = 64;
      const sctx = sprite.getContext('2d');
      if (sctx) {
        const g = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, `rgba(${glow}, 1)`);
        g.addColorStop(0.16, `rgba(${glow}, 0.88)`);
        g.addColorStop(0.4, `rgba(${glow}, 0.26)`);
        g.addColorStop(1, `rgba(${glow}, 0)`);
        sctx.fillStyle = g;
        sctx.fillRect(0, 0, 64, 64);
      }
      return sprite;
    });

    const nodes: ThreadNode[] = Array.from({ length: THREAD_NODES }, () => ({
      x: -10000,
      y: -10000,
      vx: 0,
      vy: 0,
    }));
    const ctrl: Array<{ x: number; y: number }> = nodes.map(() => ({
      x: 0,
      y: 0,
    }));
    const curve: Array<{ x: number; y: number }> = [];
    const cumulative: number[] = [];
    const sparks: Spark[] = [];

    let pointerX = -10000;
    let pointerY = -10000;
    let lastEventX = -10000;
    let lastEventY = -10000;
    let lastEventAt = 0;
    let lastMoveAt = -10000;
    let speedTarget = 0;
    let speedSmooth = 0;
    let placed = false;
    let active = false;
    let presence = 0;
    let time = 0;
    let last = 0;
    let raf = 0;

    const seedAt = (x: number, y: number) => {
      for (const n of nodes) {
        n.x = x;
        n.y = y;
        n.vx = 0;
        n.vy = 0;
      }
      placed = true;
    };

    const glow = (
      kind: number,
      x: number,
      y: number,
      diameter: number,
      alpha: number,
    ) => {
      if (alpha < 0.004) return;
      ctx.globalAlpha = Math.min(1, alpha);
      ctx.drawImage(
        sprites[kind],
        x - diameter / 2,
        y - diameter / 2,
        diameter,
        diameter,
      );
      ctx.globalAlpha = 1;
    };

    const drawSpark = (spark: Spark, now: number) => {
      const age = now - spark.born;
      const t = age / SPARK_LIFE;
      if (t >= 1) return;

      const env = smoothstep(0, 0.14, t) * (1 - smoothstep(0.56, 1, t));
      const flash = Math.exp(-Math.pow((t - 0.27) / 0.07, 2));

      /* One quiet ring expanding out of the click. */
      const ringT = clamp((age - 60) / 620, 0, 1);
      if (ringT > 0 && ringT < 1) {
        const ringR = 6 + 28 * easeOutCubic(ringT);
        ctx.strokeStyle = `rgba(247, 220, 128, ${(1 - ringT) * (1 - ringT) * 0.32})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(spark.x, spark.y, ringR, 0, TAU);
        ctx.stroke();
      }

      const placedNodes = spark.nodes.map((n) => {
        const inT = clamp((age - n.delay) / (0.34 * SPARK_LIFE), 0, 1);
        const grow = easeOutCubic(inT);
        const spread = (0.5 + 0.5 * grow) * (1 + 0.12 * t);
        return {
          x: spark.x + n.x * spread,
          y: spark.y + n.y * spread,
          grow,
          alpha: env * grow,
        };
      });

      /* Thin filaments between the motes. */
      ctx.lineWidth = 0.85;
      for (const [a, b] of spark.links) {
        const pa = a < 0 ? { x: spark.x, y: spark.y, grow: 1 } : placedNodes[a];
        const pb = placedNodes[b];
        const alpha =
          0.26 * env * Math.min(pa.grow, pb.grow) * (1 + 1.1 * flash);
        if (alpha < 0.004) continue;
        ctx.strokeStyle = `rgba(240, 214, 128, ${Math.min(1, alpha)})`;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      }

      /* Warm centre at the click point. */
      glow(1, spark.x, spark.y, 22 * (0.9 + 0.5 * flash), env * (0.22 + 0.35 * flash));
      ctx.fillStyle = `rgba(255, 246, 214, ${Math.min(1, env * (0.55 + 0.45 * flash))})`;
      ctx.beginPath();
      ctx.arc(spark.x, spark.y, 1.6 * (0.9 + 0.35 * flash), 0, TAU);
      ctx.fill();

      /* Motes, glow and the occasional four-point spark. */
      spark.nodes.forEach((n, i) => {
        const p = placedNodes[i];
        const a = Math.min(1, p.alpha * (0.72 + 0.55 * flash));
        if (a < 0.004) return;
        const diameter = (9.5 + n.size * 5.5) * (0.85 + 0.35 * flash) * (0.7 + 0.3 * p.grow);
        glow(n.kind, p.x, p.y, diameter, a * 0.78);

        ctx.fillStyle = `rgba(${PALETTE[n.kind].core}, ${Math.min(1, a * 1.05)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, n.size * (0.82 + 0.28 * flash), 0, TAU);
        ctx.fill();

        if (n.star) {
          const arm = (n.starLen + 1) * (0.8 + 0.5 * flash);
          ctx.strokeStyle = `rgba(247, 220, 114, ${Math.min(1, a * (0.5 + 0.45 * flash))})`;
          ctx.lineWidth = 0.75;
          ctx.beginPath();
          ctx.moveTo(p.x - arm, p.y);
          ctx.lineTo(p.x + arm, p.y);
          ctx.moveTo(p.x, p.y - arm);
          ctx.lineTo(p.x, p.y + arm);
          ctx.stroke();
        }
      });
    };

    const frame = (now: number) => {
      const dt = Math.min(Math.max(now - last, 0) / 1000, 0.033);
      last = now;
      time += dt;

      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        if (now - sparks[i].born >= SPARK_LIFE) sparks.splice(i, 1);
      }

      presence +=
        ((active ? 1 : 0) - presence) *
        (1 - Math.exp(-dt * (active ? 6 : 3.4)));

      if (!active && presence < 0.004 && sparks.length === 0) {
        presence = 0;
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        placed = false;
        raf = 0;
        return;
      }

      const targetSpeed = now - lastMoveAt > 90 ? 0 : speedTarget;
      speedTarget *= Math.exp(-dt * 7);
      speedSmooth +=
        (targetSpeed - speedSmooth) * (1 - Math.exp(-dt * 9));
      const motion = clamp(speedSmooth / 760, 0, 1);

      if (placed && nodes.length > 0) {
        const head = nodes[0];
        const kHead = 380;
        const dHead = 2 * Math.sqrt(kHead) * 0.82;
        head.vx += ((pointerX - head.x) * kHead - head.vx * dHead) * dt;
        head.vy += ((pointerY - head.y) * kHead - head.vy * dHead) * dt;
        head.x += head.vx * dt;
        head.y += head.vy * dt;

        for (let i = 1; i < THREAD_NODES; i += 1) {
          const prev = nodes[i - 1];
          const n = nodes[i];
          const k = 170 - i * 6;
          const d = 2 * Math.sqrt(k) * 0.8;
          n.vx += ((prev.x - n.x) * k - n.vx * d) * dt;
          n.vy += ((prev.y - n.y) * k - n.vy * d) * dt;
          n.x += n.vx * dt;
          n.y += n.vy * dt;

          const dx = n.x - prev.x;
          const dy = n.y - prev.y;
          const dist = Math.hypot(dx, dy);
          if (dist > THREAD_MAX_SEG) {
            const pull = (dist - THREAD_MAX_SEG) / dist;
            n.x -= dx * pull;
            n.y -= dy * pull;
          }
        }
      }

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.globalCompositeOperation = 'lighter';

      if (placed && presence > 0.004) {
        /* Control points: the chain plus a faint travelling curl that only
           appears while the pointer is moving, so a resting thread collapses
           into a single ember. */
        const curlAmp = 2.8 * motion;
        for (let i = 0; i < THREAD_NODES; i += 1) {
          const n = nodes[i];
          let tx = 0;
          let ty = 0;
          if (i === 0) {
            tx = nodes[0].x - nodes[1].x;
            ty = nodes[0].y - nodes[1].y;
          } else if (i === THREAD_NODES - 1) {
            tx = nodes[i - 1].x - n.x;
            ty = nodes[i - 1].y - n.y;
          } else {
            tx = nodes[i - 1].x - nodes[i + 1].x;
            ty = nodes[i - 1].y - nodes[i + 1].y;
          }
          const len = Math.hypot(tx, ty) || 1;
          const nx = -ty / len;
          const ny = tx / len;
          const wave =
            Math.sin(time * 1.7 - i * 0.62) *
            curlAmp *
            (i / (THREAD_NODES - 1));
          ctrl[i].x = n.x + nx * wave;
          ctrl[i].y = n.y + ny * wave;
        }

        sampleThread(ctrl, 4, curve);
        cumulative.length = 0;
        let totalLen = 0;
        let prevX = curve[0].x;
        let prevY = curve[0].y;
        cumulative.push(0);
        for (let i = 1; i < curve.length; i += 1) {
          totalLen += Math.hypot(curve[i].x - prevX, curve[i].y - prevY);
          cumulative.push(totalLen);
          prevX = curve[i].x;
          prevY = curve[i].y;
        }

        const threadFade =
          presence * clamp(totalLen / 20, 0, 1) * clamp(totalLen / 6, 0, 1);

        if (totalLen > 2.5 && threadFade > 0.004) {
          const head = curve[0];
          const tail = curve[curve.length - 1];

          /* Warm halo pass, then the crisp 1.15px filament. */
          const halo = ctx.createLinearGradient(head.x, head.y, tail.x, tail.y);
          halo.addColorStop(0, `rgba(240, 197, 25, ${0.16 * threadFade})`);
          halo.addColorStop(0.5, `rgba(226, 140, 70, ${0.09 * threadFade})`);
          halo.addColorStop(1, 'rgba(226, 140, 70, 0)');
          ctx.strokeStyle = halo;
          ctx.lineWidth = 4.2;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(curve[0].x, curve[0].y);
          for (let i = 1; i < curve.length; i += 1) {
            ctx.lineTo(curve[i].x, curve[i].y);
          }
          ctx.stroke();

          const core = ctx.createLinearGradient(head.x, head.y, tail.x, tail.y);
          core.addColorStop(0, `rgba(255, 238, 172, ${0.82 * threadFade})`);
          core.addColorStop(0.45, `rgba(240, 197, 25, ${0.52 * threadFade})`);
          core.addColorStop(1, 'rgba(226, 140, 70, 0)');
          ctx.strokeStyle = core;
          ctx.lineWidth = 1.15;
          ctx.beginPath();
          ctx.moveTo(curve[0].x, curve[0].y);
          for (let i = 1; i < curve.length; i += 1) {
            ctx.lineTo(curve[i].x, curve[i].y);
          }
          ctx.stroke();

          /* A light pulse travels from the tail toward the pointer. */
          if (totalLen > 18) {
            const cycle = (time % 2.1) / 2.1;
            const s = 1 - cycle; // 1 = tail, 0 = head
            const wantDist = s * totalLen;
            let seg = 0;
            while (
              seg < cumulative.length - 2 &&
              cumulative[seg + 1] < wantDist
            ) {
              seg += 1;
            }
            const segLen = cumulative[seg + 1] - cumulative[seg] || 1;
            const local = (wantDist - cumulative[seg]) / segLen;
            const px = curve[seg].x + (curve[seg + 1].x - curve[seg].x) * local;
            const py = curve[seg].y + (curve[seg + 1].y - curve[seg].y) * local;
            const pulseEnv =
              Math.pow(Math.sin(cycle * Math.PI), 0.55) *
              (0.35 + 0.65 * (1 - s));
            const pulseAlpha = presence * clamp(totalLen / 24, 0, 1) * pulseEnv;
            glow(1, px, py, 15, pulseAlpha * 0.62);
            ctx.fillStyle = `rgba(255, 247, 216, ${Math.min(1, pulseAlpha * 0.95)})`;
            ctx.beginPath();
            ctx.arc(px, py, 1.45, 0, TAU);
            ctx.fill();
          }
        }

        /* The ember that always sits on the pointer. */
        const breathe = 0.42 + 0.1 * Math.sin(time * 2.4);
        glow(1, nodes[0].x, nodes[0].y, 17, presence * breathe);
        ctx.fillStyle = `rgba(255, 245, 208, ${0.82 * presence})`;
        ctx.beginPath();
        ctx.arc(nodes[0].x, nodes[0].y, 1.85, 0, TAU);
        ctx.fill();
      }

      for (const spark of sparks) drawSpark(spark, now);

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      raf = requestAnimationFrame(frame);
    };

    const ensureLoop = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const now = performance.now();
      pointerX = event.clientX;
      pointerY = event.clientY;

      if (lastEventAt > 0) {
        const moveDt = Math.max(8, now - lastEventAt);
        const raw =
          (Math.hypot(pointerX - lastEventX, pointerY - lastEventY) / moveDt) *
          1000;
        speedTarget = Math.min(1400, raw);
      }
      lastEventX = pointerX;
      lastEventY = pointerY;
      lastEventAt = now;
      lastMoveAt = now;

      if (!active) {
        active = true;
        seedAt(pointerX, pointerY);
      }
      ensureLoop();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      const now = performance.now();
      if (!active) {
        active = true;
        pointerX = event.clientX;
        pointerY = event.clientY;
        seedAt(pointerX, pointerY);
      }
      sparks.push(createSpark(now, event.clientX, event.clientY));
      if (sparks.length > MAX_SPARKS) sparks.shift();
      ensureLoop();
    };

    const onLeave = (event: MouseEvent) => {
      if (event.relatedTarget) return;
      active = false;
      ensureLoop();
    };

    const onBlur = () => {
      if (!active) return;
      active = false;
      ensureLoop();
    };

    const onResize = () => {
      resize();
      ensureLoop();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('mouseout', onLeave);
    window.addEventListener('blur', onBlur);
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('mouseout', onLeave);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('resize', onResize);
    };
  }, [enabled]);

  if (!enabled) return null;

  return createPortal(
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 size-full"
      style={{ zIndex: -1 }}
    />,
    document.body,
  );
}
