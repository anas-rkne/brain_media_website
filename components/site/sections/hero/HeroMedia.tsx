import HeroCanvas from '@/components/hero/HeroCanvas';
import styles from './hero.module.css';

export default function HeroMedia() {
  return <HeroCanvas className={styles.canvas} fallbackClassName={styles.fallback} />;
}
