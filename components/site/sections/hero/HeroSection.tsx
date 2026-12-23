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
  const hero = dict.hero;

  return (
    <section id="top" className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.inner} id="hero-inner">
        <HeroHeading hero={hero} />

        <div className={styles.visual} id="hero-visual">
          <HeroMedia />
        </div>

        <div className={styles.body} id="hero-body">
          <p className={styles.description}>{hero.description}</p>
          <HeroActions hero={hero} locale={locale} />
        </div>
      </div>
    </section>
  );
}
