'use client';

import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import { BRAIN_PATHS, MARK_PATHS, MEDIA_PATHS } from './wordmarkPaths';
import styles from './footer.module.css';

/**
 * The letters of BRAIN MEDIA, assembled as the footer scrolls in: each path
 * starts below the baseline, tilted and faint, and settles into place with an
 * ease-out as `--e` runs 0 → 1. The brain mark closes the line and can be
 * spun and thrown — the same physics the reference footer uses: drag tracks
 * the pointer, release keeps the momentum, and it settles on a 36° step.
 */

type Letter = {
  d: string;
  tone: 'brain' | 'media';
  x: number;
  y: number;
  r: number;
};

const LETTERS: Letter[] = [
  ...BRAIN_PATHS.map((d) => ({ d, tone: 'brain' as const })),
  ...MEDIA_PATHS.map((d) => ({ d, tone: 'media' as const })),
].map((letter, index) => ({
  ...letter,
  x: (index % 2 === 0 ? -1 : 1) * (16 + (index % 4) * 10),
  y: 150 + (index % 5) * 42,
  r: (index % 2 === 0 ? -1 : 1) * (6 + (index % 3) * 4),
}));

/** Degrees the mark turns on hover; a whole 36° step is its resting grid. */
const SETTLE_STEP = 36;
const SETTLE_MS = 450;
const SHOCK_MS = 1400;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

function easeOut(t: number) {
  return 1 - (1 - t) ** 2;
}

export default function FooterWordmark() {
  const svgRef = useRef<SVGSVGElement>(null);
  const markRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const mark = markRef.current;
    if (!svg || !mark) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      svg.style.setProperty('--e', '1');
      return;
    }

    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let debut = 0;
    let fin = 1;
    let baseE = 0;
    let shownE = 0;
    let shockStart = 0;
    let rafScroll = 0;
    let rafShock = 0;
    let rafSpin = 0;

    let spin = 0;
    let velocity = 0;
    let dragging = false;
    let pointerId = -1;
    let pointerAngle = 0;
    let pointerTime = 0;
    let gestureStart = 0;
    let gestureAngle = 0;
    let lastFrame = 0;
    let hoverSide = 1;

    const renderMark = () => {
      const assembly = 1 - shownE;
      const rotation = assembly * -200 + spin;
      const scale = 1 + assembly * 1.6;
      mark.style.transform = `scale(${scale.toFixed(3)}) rotate(${rotation.toFixed(2)}deg)`;
    };

    const apply = () => {
      shownE = baseE;
      if (shockStart) {
        const progress = Math.min(1, (performance.now() - shockStart) / SHOCK_MS);
        shownE *= 1 - 0.26 * Math.sin(Math.PI * progress ** 0.45);
        if (progress >= 1) shockStart = 0;
      }
      svg.style.setProperty('--e', shownE.toFixed(3));
      renderMark();
    };

    const measure = () => {
      fin = document.documentElement.scrollHeight - window.innerHeight;
      debut = svg.getBoundingClientRect().top + window.scrollY - window.innerHeight;
    };

    const update = () => {
      measure();
      const t = fin > debut ? clamp((window.scrollY - debut) / (fin - debut), 0, 1) : 1;
      baseE = easeOut(t);
      apply();
    };

    const onScroll = () => {
      if (rafScroll) return;
      rafScroll = requestAnimationFrame(() => {
        rafScroll = 0;
        update();
      });
    };

    const onResize = () => {
      measure();
      update();
    };

    const triggerShock = () => {
      shockStart = performance.now();
      if (!rafShock) rafShock = requestAnimationFrame(shockTick);
    };

    const shockTick = () => {
      apply();
      rafShock = shockStart ? requestAnimationFrame(shockTick) : 0;
    };

    /* ----------------------------- spin physics ----------------------------- */

    const settle = () => {
      const from = spin;
      const to = Math.round(spin / SETTLE_STEP) * SETTLE_STEP;
      if (Math.abs(to - from) < 0.01) {
        spin = to;
        renderMark();
        return;
      }
      const started = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, (now - started) / SETTLE_MS);
        spin = from + (to - from) * (1 - (1 - progress) ** 3);
        renderMark();
        rafSpin = progress < 1 ? requestAnimationFrame(tick) : 0;
      };
      rafSpin = requestAnimationFrame(tick);
    };

    const spinTick = (now: number) => {
      const dt = Math.min(50, now - lastFrame || 16.7);
      lastFrame = now;
      spin += velocity * (dt / 16.7);
      velocity *= 0.965 ** (dt / 16.7);
      if (Math.abs(velocity) < 0.02) {
        velocity = 0;
        rafSpin = 0;
        settle();
        return;
      }
      renderMark();
      rafSpin = requestAnimationFrame(spinTick);
    };

    const startSpin = () => {
      if (rafSpin) return;
      lastFrame = performance.now();
      rafSpin = requestAnimationFrame(spinTick);
    };

    const stopSpin = () => {
      if (rafSpin) cancelAnimationFrame(rafSpin);
      rafSpin = 0;
    };

    /* ------------------------------ drag input ------------------------------ */

    const angleAt = (clientX: number, clientY: number) => {
      const box = mark.getBoundingClientRect();
      return (
        (Math.atan2(
          clientY - (box.top + box.height / 2),
          clientX - (box.left + box.width / 2),
        ) *
          180) /
        Math.PI
      );
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      stopSpin();
      dragging = true;
      velocity = 0;
      pointerId = event.pointerId;
      pointerAngle = angleAt(event.clientX, event.clientY);
      pointerTime = performance.now();
      gestureStart = pointerTime;
      gestureAngle = 0;
      mark.setPointerCapture(event.pointerId);
      mark.classList.add(styles.markDragging);
      event.preventDefault();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!dragging || event.pointerId !== pointerId) return;
      const now = performance.now();
      const angle = angleAt(event.clientX, event.clientY);
      let delta = angle - pointerAngle;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      const dt = Math.max(8, now - pointerTime);
      spin += delta;
      gestureAngle += delta;
      velocity = (delta / dt) * 16.7;
      pointerAngle = angle;
      pointerTime = now;
      renderMark();
    };

    const endDrag = (event: PointerEvent) => {
      if (!dragging || event.pointerId !== pointerId) return;
      dragging = false;
      if (mark.hasPointerCapture(pointerId)) mark.releasePointerCapture(pointerId);
      mark.classList.remove(styles.markDragging);

      const now = performance.now();
      const tap = now - gestureStart < 180 && Math.abs(gestureAngle) < 14;
      if (tap) velocity = (hoverSide > 0 ? 1 : -1) * 1.6;
      if (Math.abs(gestureAngle) > 1080) triggerShock();

      if (Math.abs(velocity) > 0.04) startSpin();
      else settle();
    };

    const onPointerEnter = () => {
      if (dragging || rafSpin || shownE < 0.97) return;
      hoverSide = -hoverSide;
      velocity = hoverSide * 0.9;
      startSpin();
    };

    /* -------------------------------- wiring -------------------------------- */

    svg.style.setProperty('--e', '0');
    measure();
    update();

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    const observer =
      'ResizeObserver' in window ? new ResizeObserver(onResize) : null;
    observer?.observe(document.body);

    if (fine) {
      mark.addEventListener('pointerdown', onPointerDown);
      mark.addEventListener('pointermove', onPointerMove);
      mark.addEventListener('pointerup', endDrag);
      mark.addEventListener('pointercancel', endDrag);
      mark.addEventListener('pointerenter', onPointerEnter);
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      observer?.disconnect();
      if (fine) {
        mark.removeEventListener('pointerdown', onPointerDown);
        mark.removeEventListener('pointermove', onPointerMove);
        mark.removeEventListener('pointerup', endDrag);
        mark.removeEventListener('pointercancel', endDrag);
        mark.removeEventListener('pointerenter', onPointerEnter);
      }
      if (rafScroll) cancelAnimationFrame(rafScroll);
      if (rafShock) cancelAnimationFrame(rafShock);
      if (rafSpin) cancelAnimationFrame(rafSpin);
    };
  }, []);

  return (
    <div className={styles.wordmark}>
      <svg
        ref={svgRef}
        className={styles.wordmarkSvg}
        viewBox="198 862 1855 276"
        aria-hidden="true"
        focusable="false"
      >
        {LETTERS.map((letter, index) => (
          <path
            key={index}
            className={styles.letter}
            d={letter.d}
            fill={letter.tone === 'brain' ? 'var(--bm-ink)' : 'var(--bm-yellow)'}
            style={
              {
                '--tx': String(letter.x),
                '--ty': String(letter.y),
                '--rot': `${letter.r}deg`,
              } as CSSProperties
            }
          />
        ))}

        <g transform="translate(1805 895) scale(0.5) translate(-308 -756)">
          <g ref={markRef} className={styles.mark} fill="var(--bm-yellow)">
            {MARK_PATHS.map((d, index) => (
              <path key={index} d={d} />
            ))}
          </g>
        </g>
      </svg>
    </div>
  );
}
