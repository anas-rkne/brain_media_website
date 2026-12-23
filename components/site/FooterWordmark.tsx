'use client';

import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import { BRAIN_PATHS, MEDIA_PATHS } from './wordmarkPaths';
import styles from './footer.module.css';

/**
 * The letters of BRAIN MEDIA, assembled as the footer scrolls in: each path
 * starts below the baseline, tilted and faint, and settles into place with an
 * ease-out as `--e` runs 0 → 1. The wordmark is letters only — the brain mark
 * that used to close the line is gone.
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

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

function easeOut(t: number) {
  return 1 - (1 - t) ** 2;
}

export default function FooterWordmark() {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      svg.style.setProperty('--e', '1');
      return;
    }

    let debut = 0;
    let fin = 1;
    let rafScroll = 0;

    const measure = () => {
      fin = document.documentElement.scrollHeight - window.innerHeight;
      debut = svg.getBoundingClientRect().top + window.scrollY - window.innerHeight;
    };

    const apply = () => {
      const t = fin > debut ? clamp((window.scrollY - debut) / (fin - debut), 0, 1) : 1;
      svg.style.setProperty('--e', easeOut(t).toFixed(3));
    };

    const update = () => {
      measure();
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
      apply();
    };

    svg.style.setProperty('--e', '0');
    measure();
    update();

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    const observer =
      'ResizeObserver' in window ? new ResizeObserver(onResize) : null;
    observer?.observe(document.body);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      observer?.disconnect();
      if (rafScroll) cancelAnimationFrame(rafScroll);
    };
  }, []);

  return (
    <div className={styles.wordmark}>
      <svg
        ref={svgRef}
        className={styles.wordmarkSvg}
        viewBox="198 862 1604 276"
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
      </svg>
    </div>
  );
}
