import type { Dictionary } from '@/lib/i18n';
import HeroActions from './HeroActions';
import HeroFloor from './HeroFloor';
import HeroHeading from './HeroHeading';
import HeroMedia from './HeroMedia';
import styles from './hero.module.css';

export default function HeroSection({ dict }: { dict: Dictionary }) {
  return (
    <section id="top" className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.inner}>
        <div className={styles.content}>
          <HeroHeading hero={dict.hero} />
          <HeroActions hero={dict.hero} />
        </div>
        <HeroMedia />
        <HeroFloor hero={dict.hero} />
      </div>
    </section>
  );
}
