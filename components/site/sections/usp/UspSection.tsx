'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Dictionary } from '@/lib/i18n';
import { ActionArt, AssetsArt, ConnectArt, FlowArt, GaugeArt } from './arts';
import styles from './usp.module.css';

/** The four readings the gauge cycles through, in order. */
const READINGS = [0.74, 0.52, 0.88, 0.63] as const;

/**
 * §07 — why the work holds up. Five claims as five small machines: a
 * conveyor of disciplines feeding one mark, a gauge that settles on a
 * reading, a single decisive press, value compounding out of the vault,
 * and the local market wired back to the centre.
 *
 * The section owns its own IntersectionObserver: entry plays once, loops
 * run only while it is on screen, and everything stops under reduced motion.
 */
export default function UspSection({ dict }: { dict: Dictionary }) {
  const usp = dict.usp;
  const ref = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);
  const [seen, setSeen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setSeen(true);
      },
      { threshold: 0.12 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let index = 0;
    const first = window.setTimeout(() => setStep(0), 350);
    const timer = window.setInterval(() => {
      index = (index + 1) % READINGS.length;
      setStep(index);
    }, 2700);

    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, [inView]);

  const readout = usp.gauge.readouts[step];

  const cards = [
    { key: 'integrated' as const, wide: false, art: <ConnectArt /> },
    {
      key: 'strategy' as const,
      wide: false,
      art: (
        <GaugeArt
          value={READINGS[step]}
          live={usp.gauge.live}
          readout={readout}
        />
      ),
    },
    {
      key: 'delivery' as const,
      wide: false,
      art: <ActionArt label={usp.action.label} />,
    },
    { key: 'partnership' as const, wide: true, art: <AssetsArt seen={seen} /> },
    {
      key: 'market' as const,
      wide: true,
      art: <FlowArt labels={usp.flow.labels} />,
    },
  ];

  const enter = (index: number): CSSProperties => ({
    opacity: seen ? 1 : 0,
    transform: seen ? 'none' : 'translateY(18px)',
    filter: seen ? 'none' : 'blur(6px)',
    transition: `opacity .7s ease ${index * 0.08}s, transform .8s cubic-bezier(.2,.7,.2,1) ${
      index * 0.08
    }s, filter .7s ease ${index * 0.08}s`,
  });

  return (
    <section
      ref={ref}
      id="usp"
      className={styles.root}
      data-inview={inView}
      aria-labelledby="usp-title"
    >
      <div className={styles.panel}>
        <h2
          id="usp-title"
          className={styles.title}
          style={enter(0)}
          data-bf-enter
        >
          {usp.titleLead}{' '}
          <span className={styles.accent}>{usp.titleAccent}</span>
        </h2>

        <div className={styles.grid}>
          {cards.map((card, index) => (
            <article
              key={card.key}
              className={`${styles.card} ${card.wide ? styles.cardWide : ''}`}
              style={enter(index + 1)}
              data-bf-enter
            >
              <span aria-hidden="true" className={styles.sheen} />

              <div
                aria-hidden="true"
                className={`${styles.art} ${card.wide ? styles.artWide : ''}`}
              >
                {card.art}
              </div>

              <div className={styles.copy}>
                <h3 className={styles.cardTitle}>
                  {usp.cards[card.key].title}
                </h3>
                <p className={styles.cardText}>
                  {usp.cards[card.key].description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
