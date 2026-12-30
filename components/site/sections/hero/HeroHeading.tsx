import type { Dictionary } from '@/lib/i18n';
import styles from './hero.module.css';

/**
 * The editorial hero headline. Tablet and desktop get the four-line stack;
 * phones get a tighter two-line composition centred under the header. Each
 * line reveals on its own and the closing line is filled in brand yellow.
 */
export default function HeroHeading({ hero }: { hero: Dictionary['hero'] }) {
  return (
    <h1 id="hero-title" className={styles.headline}>
      <span className={styles.headlineWide}>
        {hero.titleLines.map((line, index) => (
          <span
            key={line}
            className={index === hero.accentLine ? styles.headlineAccent : styles.headlineLine}
          >
            {line}
          </span>
        ))}
      </span>
      <span className={styles.headlineNarrow}>
        {hero.titleLinesMobile.map((line, index) => (
          <span
            key={line}
            className={
              index === hero.accentLineMobile ? styles.headlineAccent : styles.headlineLine
            }
          >
            {line}
          </span>
        ))}
      </span>
    </h1>
  );
}
