'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Dictionary } from '@/lib/i18n';
import SectionHead from '../shared/SectionHead';
import styles from './CalibrationSection.module.css';

/** Per-row misregistration: horizontal shift in px, rotation in degrees. */
const ROW_OFF = [-34, 42, -22, 30, -16];
const ROW_ROT = [-1.4, 1.0, -0.8, 1.3, -0.5];

/** The ghost echo behind each name — its own smaller misregistration. */
const GHOST_OFF = [12, -14, 9, -11, 7];
const GHOST_Y = [-5, 4, -3, 5, -2];

/** Scattered rows are printed at unequal strengths, like mismatched plates. */
const ROW_OP = [0.62, 0.9, 0.72, 0.85, 0.58];

const FIELD_DARK = '#0d0d0d';
const FIELD_LIT = '#f0c519';

/**
 * "The Calibration Grid" — the five services set as a typographic poster that
 * starts out of register: every line shifted, tilted and printed through a
 * ghost plate, the registration crosses scattered down the side. As the
 * reader scrolls, the field lights to brand yellow, the ghosts burn off, and
 * the lines snap one by one onto a strict Swiss grid — step, name, reading
 * and cross in perfect columns.
 *
 * The aligned poster is the natural layout. GSAP only misregisters it (fixed
 * pixel offsets and rotations, never measured coordinates), so the motion is
 * identical at every viewport size and under the page zoom, and mobile,
 * reduced-motion and script-free readers simply get the finished poster.
 */
export default function CalibrationSection({ value }: { value: Dictionary['value'] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const rowsRef = useRef<HTMLOListElement>(null);
  const statusBeforeRef = useRef<HTMLSpanElement>(null);
  const statusAfterRef = useRef<HTMLSpanElement>(null);
  const toleranceRef = useRef<HTMLSpanElement>(null);
  const beforeRef = useRef<HTMLDivElement>(null);
  const afterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const frame = frameRef.current;
    const rowsWrap = rowsRef.current;
    if (!section || !stage || !frame || !rowsWrap) return;

    gsap.registerPlugin(ScrollTrigger);

    /* Lenis drives the window natively but does not notify ScrollTrigger by
       itself; this keeps the scrub perfectly in step with the smooth scroll. */
    const onScroll = () => ScrollTrigger.update();
    window.addEventListener('scroll', onScroll, { passive: true });

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      section.classList.add(styles.isAnimated);

      const rows = gsap.utils.toArray<HTMLElement>(`.${styles.row}`, rowsWrap);
      if (!rows.length) return;

      /* Rotate around the reading edge so lines pivot like mis-hung type. */
      const origin =
        document.documentElement.dir === 'rtl' ? '100% 50%' : '0% 50%';

      const all = (cls: string) =>
        gsap.utils.toArray<HTMLElement>(`.${cls}`, frame);

      /* --- misregister everything --- */
      gsap.set(frame, {
        backgroundColor: FIELD_DARK,
        borderColor: 'rgba(255, 255, 255, 0.12)',
      });

      rows.forEach((row, i) => {
        gsap.set(row, {
          x: ROW_OFF[i] ?? 0,
          rotation: ROW_ROT[i] ?? 0,
          transformOrigin: origin,
          borderColor: 'rgba(255, 255, 255, 0.08)',
        });
        const ghost = row.querySelector<HTMLElement>(`.${styles.ghostEcho}`);
        if (ghost) {
          gsap.set(ghost, {
            x: GHOST_OFF[i] ?? 0,
            y: GHOST_Y[i] ?? 0,
            opacity: 0.9,
          });
          ghost.style.setProperty(
            '-webkit-text-stroke-color',
            'rgba(237, 237, 237, 0.38)',
          );
        }
      });

      const names = all(styles.linkName);
      names.forEach((name, i) => {
        gsap.set(name, { color: '#ededed', opacity: ROW_OP[i] ?? 1 });
      });
      gsap.set(all(styles.rowStep), {
        color: 'rgba(237, 237, 237, 0.5)',
        borderColor: 'rgba(255, 255, 255, 0.12)',
      });
      gsap.set(all(styles.rowDesc), {
        color: 'rgba(237, 237, 237, 0.45)',
        opacity: 0.75,
      });
      gsap.set(all(styles.regMark), { color: 'rgba(237, 237, 237, 0.45)' });
      gsap.set(all(styles.cornerMark), { color: 'rgba(237, 237, 237, 0.4)' });

      if (toleranceRef.current) toleranceRef.current.textContent = '36.0';

      const tl = gsap.timeline({
        defaults: { ease: 'power3.inOut' },
        scrollTrigger: {
          trigger: stage,
          start: 'top 85%',
          end: 'bottom 45%',
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });

      /* The misregistration readout counts down with the travel. */
      const drift = { v: 36 };
      tl.to(
        drift,
        {
          v: 0,
          duration: 0.82,
          ease: 'power3.inOut',
          onUpdate: () => {
            if (toleranceRef.current) {
              toleranceRef.current.textContent =
                drift.v < 0.05 ? '0.0' : drift.v.toFixed(1);
            }
          },
        },
        0.06,
      );

      /* The field lights first — a yellow poster takes over the dark bay,
         dragging every ink colour with it in one synchronized pass. */
      const tint = { at: 0.1, dur: 0.34, ease: 'power2.inOut' };
      tl.to(
        frame,
        {
          backgroundColor: FIELD_LIT,
          borderColor: 'rgba(7, 7, 7, 0.35)',
          duration: tint.dur,
        },
        tint.at,
      );
      tl.to(names, { color: '#070707', opacity: 1, duration: tint.dur }, tint.at);
      tl.to(
        all(styles.rowStep),
        {
          color: 'rgba(7, 7, 7, 0.55)',
          borderColor: 'rgba(7, 7, 7, 0.18)',
          duration: tint.dur,
        },
        tint.at,
      );
      tl.to(
        all(styles.rowDesc),
        { color: 'rgba(7, 7, 7, 0.62)', opacity: 1, duration: tint.dur },
        tint.at,
      );
      tl.to(all(styles.regMark), { color: 'rgba(7, 7, 7, 0.7)', duration: tint.dur }, tint.at);
      tl.to(
        all(styles.cornerMark),
        { color: 'rgba(7, 7, 7, 0.5)', duration: tint.dur },
        tint.at,
      );
      tl.to(rows, { borderColor: 'rgba(7, 7, 7, 0.18)', duration: tint.dur }, tint.at);

      /* Then each line travels home and its ghost burns off — staggered, like
         plates being pulled into register one at a time. */
      rows.forEach((row, i) => {
        const at = 0.18 + i * 0.055;
        tl.to(row, { x: 0, rotation: 0, duration: 0.5 }, at);
        const ghost = row.querySelector<HTMLElement>(`.${styles.ghostEcho}`);
        if (ghost) {
          tl.to(ghost, { x: 0, y: 0, duration: 0.5 }, at);
          tl.to(ghost, { opacity: 0, duration: 0.3, ease: 'power2.out' }, at + 0.12);
        }
      });

      /* Status and copy cross over once the poster is in register. */
      if (statusBeforeRef.current) {
        tl.to(
          statusBeforeRef.current,
          { opacity: 0, y: -6, duration: 0.16, ease: 'power2.out' },
          0.66,
        );
      }
      if (statusAfterRef.current) {
        tl.fromTo(
          statusAfterRef.current,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.2, ease: 'power2.out' },
          0.74,
        );
      }
      if (beforeRef.current) {
        tl.to(
          beforeRef.current,
          { opacity: 0, y: -10, duration: 0.18, ease: 'power2.out' },
          0.62,
        );
      }
      if (afterRef.current) {
        tl.fromTo(
          afterRef.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.22, ease: 'power2.out' },
          0.7,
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
              <span className={styles.tolUnit}>PX</span>
            </p>
          </div>

          <figure className={styles.poster}>
            <div className={styles.frame} ref={frameRef}>
              <span className={`${styles.cornerMark} ${styles.cTL}`} aria-hidden="true" />
              <span className={`${styles.cornerMark} ${styles.cTR}`} aria-hidden="true" />
              <span className={`${styles.cornerMark} ${styles.cBL}`} aria-hidden="true" />
              <span className={`${styles.cornerMark} ${styles.cBR}`} aria-hidden="true" />

              <ol className={styles.rows} ref={rowsRef}>
                {value.cards.map((card) => (
                  <li className={styles.row} key={card.step}>
                    <span className={styles.rowStep} aria-hidden="true">
                      [{card.step}]
                    </span>
                    <div className={styles.linkCell}>
                      <div className={styles.nameWrap}>
                        <span className={`${styles.linkName} ${styles.ghostEcho}`} aria-hidden="true">
                          {card.title}
                        </span>
                        <h3 className={styles.linkName}>{card.title}</h3>
                      </div>
                    </div>
                    <p className={styles.rowDesc}>{card.line}</p>
                    <span className={styles.regCell} aria-hidden="true">
                      <span className={styles.regMark} />
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            <figcaption className={styles.caption}>{value.frameCaption}</figcaption>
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
