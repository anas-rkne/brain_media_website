import type { CSSProperties } from 'react';
import type { Dictionary } from '@/lib/i18n';
import styles from './hero.module.css';

export default function HeroHeading({ hero }: { hero: Dictionary['hero'] }) {
  return (
    <>
      <p className={styles.eyebrow}>{hero.eyebrow}</p>

      <h1 id="hero-title" className={styles.title}>
        {hero.titleLines.map((line, index) => (
          <span
            key={line}
            className={index === hero.accentLine ? `${styles.line} ${styles.lineAccent}` : styles.line}
            style={{ '--i': index } as CSSProperties}
          >
            {line}
          </span>
        ))}
      </h1>

      <p className={styles.description}>{hero.description}</p>
    </>
  );
}
