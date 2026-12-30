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
        <div className={styles.copy}>
          <HeroHeading hero={hero} />
          <HeroActions hero={hero} locale={locale} />
        </div>

        {/* Layout anchor for the brain column, or the block between headline
            and actions on stacked layouts. */}
        <div className={styles.visual} id="hero-visual" aria-hidden="true" />
      </div>
    </section>
  );
}
