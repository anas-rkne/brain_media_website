'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import type { Dictionary } from '@/lib/i18n';
import { partnerLogos, type PartnerLogo } from '@/lib/partners';
import styles from './partners.module.css';

/* Three bands, alternating direction, split from the approved manifest. */
const ROWS: ReadonlyArray<{
  logos: readonly PartnerLogo[];
  duration: number;
  reverse: boolean;
}> = [
  { logos: partnerLogos.slice(0, 19), duration: 72, reverse: false },
  { logos: partnerLogos.slice(19, 37), duration: 86, reverse: true },
  { logos: partnerLogos.slice(37), duration: 76, reverse: false },
];

const easeOut = (p: number) => 1 - (1 - p) ** 3;
const easeInOut = (p: number) =>
  p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;

/**
 * Slows a CSS animation by easing its playbackRate instead of freezing
 * it, so hovering the wall never makes the track jump.
 */
function MarqueeRow({
  logos,
  duration,
  reverse,
}: {
  logos: readonly PartnerLogo[];
  duration: number;
  reverse: boolean;
}) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const track = root.querySelector<HTMLElement>('[data-track]');
    if (!track) return;

    let hovered = false;
    let frame = 0;

    const run = () => {
      cancelAnimationFrame(frame);
      const animation = track.getAnimations()[0];
      if (!animation) return;

      const from = animation.playbackRate;
      const to = hovered ? 0 : 1;
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min((now - start) / 450, 1);
        animation.playbackRate =
          from + (to - from) * (hovered ? easeOut(p) : easeInOut(p));
        if (p < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    const enter = () => {
      hovered = true;
      run();
    };
    const leave = () => {
      hovered = false;
      run();
    };

    root.addEventListener('mouseenter', enter);
    root.addEventListener('mouseleave', leave);
    root.addEventListener('focusin', enter);
    root.addEventListener('focusout', leave);

    return () => {
      cancelAnimationFrame(frame);
      root.removeEventListener('mouseenter', enter);
      root.removeEventListener('mouseleave', leave);
      root.removeEventListener('focusin', enter);
      root.removeEventListener('focusout', leave);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className={styles.row}
      data-reverse={reverse ? 'true' : undefined}
    >
      <div
        className={styles.track}
        data-track
        style={{ '--marquee-duration': `${duration}s` } as CSSProperties}
      >
        {[0, 1, 2].map((copy) => (
          <div
            key={copy}
            className={styles.copy}
            data-clone={copy > 0 ? 'true' : undefined}
            aria-hidden={copy > 0 || undefined}
          >
            {logos.map((logo) => (
              <img
                key={logo.src}
                className={styles.logo}
                src={logo.src}
                width={logo.width}
                height={logo.height}
                alt=""
                decoding="async"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * §10 — the partner wall. Every approved logo, moving slowly enough to
 * read as a living wall rather than a carousel: three bands, alternating
 * direction, easing to a stop under the cursor and under reduced motion.
 */
export default function PartnersSection({ dict }: { dict: Dictionary }) {
  const partners = dict.partners;

  return (
    <section
      id="partners"
      className={styles.root}
      aria-labelledby="partners-title"
    >
      <div className={styles.inner}>
        <header className={styles.head}>
          <p className={styles.eyebrow} data-reveal="up">
            <span className={styles.eyebrowDot} aria-hidden="true" />
            {partners.eyebrow}
          </p>
          <h2 id="partners-title" className={styles.title} data-reveal="up">
            <span className={styles.titleLead}>{partners.titleLead}</span>{' '}
            <span className={styles.accent}>{partners.titleAccent}</span>
          </h2>
          <p className={styles.aside} data-reveal="up">
            {partners.aside}
          </p>
        </header>
      </div>

      <div className={styles.wall} role="group" aria-label={partners.ariaLabel}>
        {ROWS.map((row, index) => (
          <MarqueeRow
            key={index}
            logos={row.logos}
            duration={row.duration}
            reverse={row.reverse}
          />
        ))}
      </div>
    </section>
  );
}
