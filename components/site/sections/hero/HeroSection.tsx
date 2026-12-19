import type { Dictionary, Locale } from '@/lib/i18n';
import HeroActions from './HeroActions';
import HeroHeading from './HeroHeading';
import HeroMedia from './HeroMedia';
import styles from './hero.module.css';

export default function HeroSection({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  return (
    <section id="top" className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.inner}>
        <div className={styles.content}>
          <HeroHeading hero={dict.hero} />
          <HeroActions hero={dict.hero} locale={locale} />
        </div>
        <HeroMedia />
      </div>
    </section>
  );
}
