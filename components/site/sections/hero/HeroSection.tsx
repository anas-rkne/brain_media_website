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
      <HeroMedia />

      <div className={styles.inner} id="hero-inner">
        <HeroHeading hero={hero} />

        {/* Layout anchor for the stacked (mobile) brain composition. */}
        <div className={styles.visual} id="hero-visual" aria-hidden="true" />

        <div className={styles.meta} id="hero-body">
          <p className={styles.description}>
            <span className={styles.dash} aria-hidden="true" />
            <span>{hero.description}</span>
          </p>
        </div>

        <aside className={styles.aside}>
          <p className={styles.asideLead}>
            <span className={styles.dash} aria-hidden="true" />
            <span>{hero.asideLead}</span>
          </p>
          <p className={styles.asideStatement}>{hero.asideStatement}</p>
        </aside>

        <HeroActions hero={hero} locale={locale} />
      </div>
    </section>
  );
}
