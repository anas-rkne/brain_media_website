'use client';

import { useEffect, useRef, useState } from 'react';
import type { Dictionary } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n/config';
import OriginMap from './OriginMap';
import styles from './intro.module.css';

type Phase = 'idle' | 'armed' | 'in';

/**
 * ORIGIN — one short editorial band.
 *
 * The statement sits on the start side; the UAE map is drawn as a matte
 * black PCB plate on the other, with Abu Dhabi as the source the traces
 * fan out from. The whole reveal is armed on mount and fired once when the
 * band enters the viewport; with reduced motion (or no JS) everything is
 * simply visible and still.
 */
export default function IntroSection({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  const intro = dict.intro;
  const rootRef = useRef<HTMLElement>(null);
  const [phase, setPhase] = useState<Phase>('idle');

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) {
      setPhase('in');
      return;
    }

    setPhase('armed');

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        // Two frames so the armed state has painted before the transition
        // starts when the band is already on screen (deep link to #intro).
        requestAnimationFrame(() =>
          requestAnimationFrame(() => setPhase('in')),
        );
      },
      { threshold: 0.18 },
    );

    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={rootRef}
      id="intro"
      className={styles.section}
      data-phase={phase}
      aria-labelledby="intro-title"
    >
      <div className={styles.inner}>
        <div className={styles.grid}>
          <div className={styles.copy}>
            <h2 id="intro-title" className={styles.title}>
              <span className={styles.titleMask}>
                <span className={styles.titleLead}>{intro.titleLead}</span>
              </span>
              <span
                className={`${styles.titleMask} ${styles.titleMaskAccent}`}
              >
                <span className={styles.accent}>{intro.titleAccent}</span>
              </span>
            </h2>

            <p className={styles.lead}>{intro.lead}</p>

            <p className={styles.note}>{intro.note}</p>
          </div>

          <OriginMap intro={intro} locale={locale} />
        </div>
      </div>
    </section>
  );
}
