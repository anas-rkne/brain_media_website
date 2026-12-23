import type { Dictionary } from '@/lib/i18n';
import styles from './hero.module.css';

/** The editorial hero headline. Each line is its own mask-revealed block,
    with the closing line carrying the single brand-yellow accent. */
export default function HeroHeading({ hero }: { hero: Dictionary['hero'] }) {
  return (
    <h1 id="hero-title" className={styles.headline}>
      {hero.titleLines.map((line, index) => (
        <span
          key={line}
          className={index === hero.accentLine ? styles.headlineAccent : styles.headlineLine}
        >
          {line}
        </span>
      ))}
    </h1>
  );
}
