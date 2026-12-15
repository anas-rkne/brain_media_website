'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Dictionary } from '@/lib/i18n';
import SectionHead from '../shared/SectionHead';
import styles from './MonolithSection.module.css';

/**
 * Horizontal drift of each plate, as a percentage of the plate's own width.
 * Alternating signs are what make the stack read as mis-seated machinery
 * rather than a shuffled deck — every plate is off in a different direction.
 */
const DRIFT_X = [-8, 12, -6, 10, -5];

/** The same drift expressed on the calibration readout, in millimetres. */
const DRIFT_MM = [-14.2, 21.0, -10.5, 17.5, -8.8];

const DARK_BG = '#1c1c1c';
const DARK_SEAM = 'rgba(255, 255, 255, 0.12)';
const LIT_BG = '#f0c519';
const LIT_SEAM = 'rgba(7, 7, 7, 0.22)';

/** Signed one-decimal readout, e.g. "+21.0" / "−14.2". */
function formatDrift(value: number) {
  const sign = value < 0 ? '−' : '+';
  return `${sign}${Math.abs(value).toFixed(1)}`;
}

/**
 * "The Interlocking Monolith" — five tectonic plates, machined out of tolerance
 * and sitting proud of their caliper rails. As the reader scrolls, each plate
 * travels on its own horizontal axis only (a percentage of its own width, so
 * the motion is immune to viewport size and to the page zoom), the drift
 * readouts count down to zero, and the plates light up one by one until the
 * five vendors lock into a single solid brand block.
 *
 * The locked block is the natural layout. Nothing in the static markup depends
 * on JavaScript having run: on mobile, under reduced motion, or without
 * scripts, the reader simply gets the finished monolith.
 */
export default function MonolithSection({ value }: { value: Dictionary['value'] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const monolithRef = useRef<HTMLOListElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const statusBeforeRef = useRef<HTMLSpanElement>(null);
  const statusAfterRef = useRef<HTMLSpanElement>(null);
  const toleranceRef = useRef<HTMLSpanElement>(null);
  const captionRef = useRef<HTMLElement>(null);
  const beforeRef = useRef<HTMLDivElement>(null);
  const afterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const monolith = monolithRef.current;
    if (!section || !stage || !monolith) return;

    gsap.registerPlugin(ScrollTrigger);

    /* Lenis drives the window natively but does not notify ScrollTrigger by
       itself; this keeps the scrub perfectly in step with the smooth scroll. */
    const onScroll = () => ScrollTrigger.update();
    window.addEventListener('scroll', onScroll, { passive: true });

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const frame = frameRef.current;
      if (!frame) return;

      section.classList.add(styles.isAnimated);

      const plates = gsap.utils.toArray<HTMLElement>(
        `.${styles.plate}`,
        monolith,
      );
      if (!plates.length) return;

      /* Logical direction mirrored: in Arabic the start edge is the right one,
         so a plate that sat proud on the start side must travel the other way. */
      const dir = document.documentElement.dir === 'rtl' ? -1 : 1;

      const paint = (
        plate: HTMLElement,
        bg: string,
        seam: string,
        step: string,
        stepBorder: string,
        title: string,
        line: string,
        drift: string,
      ) => {
        gsap.set(plate, { backgroundColor: bg, borderColor: seam });
        const stepEl = plate.querySelector<HTMLElement>(`.${styles.plateStep}`);
        const titleEl = plate.querySelector<HTMLElement>(`.${styles.plateTitle}`);
        const lineEl = plate.querySelector<HTMLElement>(`.${styles.plateLine}`);
        const driftEl = plate.querySelector<HTMLElement>(`.${styles.driftValue}`);
        if (stepEl) gsap.set(stepEl, { color: step, borderColor: stepBorder });
        if (titleEl) gsap.set(titleEl, { color: title });
        if (lineEl) gsap.set(lineEl, { color: line });
        if (driftEl) gsap.set(driftEl, { color: drift });
      };

      plates.forEach((plate, i) => {
        gsap.set(plate, {
          xPercent: (DRIFT_X[i] ?? 0) * dir,
          y: (i - 2) * 6,
        });
        paint(
          plate,
          DARK_BG,
          DARK_SEAM,
          'rgba(237, 237, 237, 0.55)',
          'rgba(255, 255, 255, 0.14)',
          '#ededed',
          'rgba(237, 237, 237, 0.55)',
          'rgba(240, 197, 25, 0.8)',
        );
        const locked = plate.querySelector<HTMLElement>(`.${styles.lockedLabel}`);
        if (locked) gsap.set(locked, { opacity: 0 });
        const driftEl = plate.querySelector<HTMLElement>(`.${styles.driftValue}`);
        if (driftEl) {
          driftEl.textContent = `Δ ${formatDrift((DRIFT_MM[i] ?? 0) * dir)} MM`;
        }
      });

      gsap.set(frame, { borderColor: 'rgba(240, 197, 25, 0.16)' });
      if (captionRef.current) {
        gsap.set(captionRef.current, { color: 'var(--bm-muted)' });
      }
      if (toleranceRef.current) {
        toleranceRef.current.textContent = '±42.0';
      }

      const tl = gsap.timeline({
        defaults: { ease: 'power4.inOut' },
        scrollTrigger: {
          trigger: stage,
          start: 'top 85%',
          end: 'bottom 45%',
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });

      /* The tolerance readout counts the whole travel down to zero. */
      const tolerance = { v: 42 };
      tl.to(
        tolerance,
        {
          v: 0,
          duration: 0.88,
          ease: 'power3.inOut',
          onUpdate: () => {
            if (!toleranceRef.current) return;
            const v = tolerance.v;
            toleranceRef.current.textContent =
              v < 0.05 ? '0.0' : `±${v.toFixed(1)}`;
          },
        },
        0.04,
      );

      plates.forEach((plate, i) => {
        const at = 0.05 + i * 0.07;
        const move = 0.52;
        const tintAt = at + move * 0.62;
        const tintDur = 0.24;

        tl.to(plate, { xPercent: 0, y: 0, duration: move }, at);

        /* Drift readout follows the plate home. */
        const drift = { v: (DRIFT_MM[i] ?? 0) * dir };
        const driftEl = plate.querySelector<HTMLElement>(`.${styles.driftValue}`);
        tl.to(
          drift,
          {
            v: 0,
            duration: move,
            onUpdate: () => {
              if (driftEl) {
                driftEl.textContent = `Δ ${formatDrift(drift.v)} MM`;
              }
            },
          },
          at,
        );

        /* Colour lands last: dark machined plate first, yellow brand block on
           contact — the same beat as the frame closing around the stack. */
        tl.to(
          plate,
          {
            backgroundColor: LIT_BG,
            borderColor: LIT_SEAM,
            duration: tintDur,
          },
          tintAt,
        );
        const stepEl = plate.querySelector<HTMLElement>(`.${styles.plateStep}`);
        const titleEl = plate.querySelector<HTMLElement>(`.${styles.plateTitle}`);
        const lineEl = plate.querySelector<HTMLElement>(`.${styles.plateLine}`);
        const driftText = plate.querySelector<HTMLElement>(`.${styles.driftValue}`);
        const lockedEl = plate.querySelector<HTMLElement>(`.${styles.lockedLabel}`);
        if (stepEl) {
          tl.to(
            stepEl,
            {
              color: 'rgba(7, 7, 7, 0.55)',
              borderColor: 'rgba(7, 7, 7, 0.25)',
              duration: tintDur,
            },
            tintAt,
          );
        }
        if (titleEl) {
          tl.to(titleEl, { color: '#070707', duration: tintDur }, tintAt);
        }
        if (lineEl) {
          tl.to(lineEl, { color: 'rgba(7, 7, 7, 0.62)', duration: tintDur }, tintAt);
        }
        if (driftText) {
          tl.to(driftText, { color: 'rgba(7, 7, 7, 0.6)', duration: tintDur }, tintAt);
        }
        if (lockedEl) {
          tl.to(lockedEl, { opacity: 1, duration: tintDur }, tintAt);
        }
      });

      tl.to(frame, { borderColor: 'rgba(240, 197, 25, 0.5)', duration: 0.3 }, 0.66);
      if (captionRef.current) {
        tl.to(captionRef.current, { color: '#f0c519', duration: 0.3 }, 0.68);
      }

      /* Status and copy cross over once the stack is seated, never before. */
      if (statusBeforeRef.current) {
        tl.to(
          statusBeforeRef.current,
          { opacity: 0, y: -6, duration: 0.16, ease: 'power2.out' },
          0.64,
        );
      }
      if (statusAfterRef.current) {
        tl.fromTo(
          statusAfterRef.current,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.2, ease: 'power2.out' },
          0.72,
        );
      }
      if (beforeRef.current) {
        tl.to(
          beforeRef.current,
          { opacity: 0, y: -10, duration: 0.18, ease: 'power2.out' },
          0.6,
        );
      }
      if (afterRef.current) {
        tl.fromTo(
          afterRef.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.22, ease: 'power2.out' },
          0.68,
        );
      }

      return () => {
        section.classList.remove(styles.isAnimated);
      };
    });

    document.fonts?.ready.then(() => ScrollTrigger.refresh()).catch(() => {});

    return () => {
      window.removeEventListener('scroll', onScroll);
      mm.revert();
    };
  }, []);

  return (
    <section id="value" ref={sectionRef} className={styles.value} aria-labelledby="value-title">
      <div className={styles.inner}>
        <SectionHead label={value.label} aside={value.aside} />

        <div className={styles.heading}>
          <h2 id="value-title" className={styles.title} data-reveal="up">
            {value.titleLead} <span className={styles.accent}>{value.titleAccent}</span>
          </h2>
        </div>

        <div className={styles.stage} ref={stageRef}>
          <div className={styles.telemetry} aria-hidden="true">
            <p className={styles.telemetryStatus}>
              <span className={styles.statusBefore} ref={statusBeforeRef}>
                <span className={styles.statusMark} />
                {value.telemetry.statusBefore}
              </span>
              <span className={styles.statusAfter} ref={statusAfterRef}>
                <span className={styles.statusMark} />
                {value.telemetry.statusAfter}
              </span>
            </p>
            <p className={styles.telemetryTol}>
              <span className={styles.tolLabel}>{value.telemetry.toleranceLabel}</span>
              <span className={styles.tolValue} ref={toleranceRef}>
                0.0
              </span>
              <span className={styles.tolUnit}>MM</span>
            </p>
          </div>

          <figure className={styles.bay}>
            <span className={`${styles.rail} ${styles.railStart}`} aria-hidden="true" />
            <span className={`${styles.rail} ${styles.railEnd}`} aria-hidden="true" />

            <div className={styles.frame} ref={frameRef}>
              <ol className={styles.plates} ref={monolithRef}>
                {value.cards.map((card) => (
                  <li className={styles.plate} key={card.step}>
                    <span className={styles.plateStep} aria-hidden="true">
                      [{card.step}]
                    </span>
                    <div className={styles.plateBody}>
                      <h3 className={styles.plateTitle}>{card.title}</h3>
                      <p className={styles.plateLine}>{card.line}</p>
                    </div>
                    <span className={styles.readout} aria-hidden="true">
                      <span className={styles.driftValue}>Δ +0.0 MM</span>
                      <span className={styles.lockedLabel}>{value.telemetry.locked}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            <figcaption className={styles.caption} ref={captionRef}>
              {value.frameCaption}
            </figcaption>
          </figure>

          <div className={styles.copy}>
            <div className={`${styles.copyBlock} ${styles.copyBefore}`} ref={beforeRef}>
              <p className={styles.kicker}>{value.before.kicker}</p>
              <p className={styles.copyTitle}>{value.before.title}</p>
              <p className={styles.copyLine}>{value.before.line}</p>
            </div>
            <div className={styles.copyBlock} ref={afterRef}>
              <p className={`${styles.kicker} ${styles.kickerAfter}`}>{value.after.kicker}</p>
              <p className={styles.copyTitle}>{value.after.title}</p>
              <p className={styles.copyLine}>{value.after.line}</p>
            </div>
          </div>
        </div>

        <p className={styles.quote} data-reveal="up">
          {value.quote}
        </p>
      </div>
    </section>
  );
}
