import HeroCanvas from '@/components/hero/HeroCanvas';
import styles from './hero.module.css';

export default function HeroMedia() {
  return (
    <div className={styles.media}>
      <div className={styles.mediaGlow} aria-hidden="true" />
      <div className={styles.mediaFrame} aria-hidden="true" />
      <HeroCanvas className={styles.canvas} />
    </div>
  );
}
