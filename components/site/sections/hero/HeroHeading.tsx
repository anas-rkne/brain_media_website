import type { Dictionary } from '@/lib/i18n';
import styles from './hero.module.css';

/**
 * The editorial hero headline. Each line reveals on its own; the closing line
 * is drawn as an outline so the glowing brain reads through it.
 */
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
