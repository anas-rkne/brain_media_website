import type { CSSProperties, ReactNode } from 'react';
import type { Dictionary } from '@/lib/i18n';
import SectionHead from '../shared/SectionHead';
import styles from './ValueSection.module.css';

/**
 * Five disciplines, five abstract line marks — drawn, not imported. Each one
 * is a piece of pure geometry (a diamond in a ring, a window with a cross, two
 * orbits, a frame with its play triangle, rising bars) so the row reads as a
 * set of engineering symbols rather than a row of stock icons.
 */
const ICONS: ReactNode[] = [
  <svg
    key="identity"
    className={styles.icon}
    viewBox="0 0 32 32"
    width="32"
    height="32"
    fill="none"
    stroke="currentColor"
    strokeWidth="1"
    aria-hidden="true"
    focusable="false"
  >
    <circle cx="16" cy="16" r="12.5" />
    <path d="M16 8.5 21.5 16 16 23.5 10.5 16Z" />
    <circle cx="16" cy="16" r="1.4" />
  </svg>,
  <svg
    key="website"
    className={styles.icon}
    viewBox="0 0 32 32"
    width="32"
    height="32"
    fill="none"
    stroke="currentColor"
    strokeWidth="1"
    aria-hidden="true"
    focusable="false"
  >
    <rect x="5" y="7" width="22" height="18" />
    <path d="M5 12.5H27" />
    <path d="M16 15.5V22M12.75 18.75H19.25" />
  </svg>,
  <svg
    key="social"
    className={styles.icon}
    viewBox="0 0 32 32"
    width="32"
    height="32"
    fill="none"
    stroke="currentColor"
    strokeWidth="1"
    aria-hidden="true"
    focusable="false"
  >
    <circle cx="12.5" cy="12" r="6" />
    <circle cx="20.5" cy="20" r="6" />
    <circle cx="16" cy="16" r="1.5" />
  </svg>,
  <svg
    key="video"
    className={styles.icon}
    viewBox="0 0 32 32"
    width="32"
    height="32"
    fill="none"
    stroke="currentColor"
    strokeWidth="1"
    aria-hidden="true"
    focusable="false"
  >
    <rect x="5" y="8" width="22" height="16" />
    <path d="M13.5 11.8 20.5 16 13.5 20.2Z" />
  </svg>,
  <svg
    key="marketing"
    className={styles.icon}
    viewBox="0 0 32 32"
    width="32"
    height="32"
    fill="none"
    stroke="currentColor"
    strokeWidth="1"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M5 26H27" />
    <path d="M10 26V18M16 26V12M22 26V6" />
  </svg>,
];

/**
 * Value — the argument for one partner, set like an editorial page. A massive
 * two-tone headline states the problem and the standard; two quiet paragraphs
 * carry the reasoning; below a single ruled line, the five disciplines stand
 * in a row of equal columns — one system, five parts, no hierarchy. Nothing
 * moves here except the page's own reveal; the discipline is in the grid.
 */
export default function ValueSection({ dict }: { dict: Dictionary }) {
  const value = dict.value;

  return (
    <section id="value" className={styles.value} aria-labelledby="value-title">
      <div className={styles.inner}>
        <SectionHead label={value.label} aside={value.aside} />

        <div className={styles.top}>
          <h2 id="value-title" className={styles.headline} data-reveal="up">
            <span className={styles.muted}>{value.titleLead}</span>{' '}
            <span className={styles.accent}>{value.titleAccent}</span>
          </h2>

          <div className={styles.paras} data-reveal="fade">
            {value.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>

        <ul className={styles.columns}>
          {value.cards.map((card, index) => (
            <li
              key={card.step}
              className={styles.item}
              data-reveal="up"
              style={{ '--reveal-delay': `${index * 0.08}s` } as CSSProperties}
            >
              {ICONS[index]}
              <h3 className={styles.itemTitle}>{card.title}</h3>
              <p className={styles.itemText}>{card.line}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
