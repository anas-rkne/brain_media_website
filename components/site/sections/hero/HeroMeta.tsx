import type { Dictionary } from '@/lib/i18n';
import styles from './hero.module.css';

export default function HeroMeta({ hero }: { hero: Dictionary['hero'] }) {
  return (
    <div className={styles.foot}>
      <span className={styles.scroll}>
        <span className={styles.scrollTrack} aria-hidden="true" />
        {hero.scroll}
      </span>
      <span className={styles.footMeta}>
        {hero.location} · {hero.year}
      </span>
    </div>
  );
}
