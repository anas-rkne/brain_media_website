import type { Dictionary, Locale } from '@/lib/i18n';
import { whatsappHref } from '@/lib/site';
import { ArrowIcon, WhatsAppIcon } from '@/components/site/icons';
import styles from './hero.module.css';

/** The hero's bottom chrome: WhatsApp on the start edge and the work link
    with its yellow rule on the end edge. */
export default function HeroActions({
  hero,
  locale,
}: {
  hero: Dictionary['hero'];
  locale: Locale;
}) {
  return (
    <div className={styles.bottom}>
      <a
        className={styles.ctaPrimary}
        href={whatsappHref(hero.whatsappMessage)}
        target="_blank"
        rel="noopener noreferrer"
        data-cursor-skip="true"
      >
        <WhatsAppIcon className={styles.ctaIcon} />
        <span>{hero.primaryCta}</span>
        <ArrowIcon className={styles.ctaArrow} />
      </a>

      <a
        className={styles.ctaWork}
        href={`/${locale}/work`}
        data-cursor-skip="true"
      >
        <span className={styles.ctaRule} aria-hidden="true" />
        <span>{hero.workCta}</span>
        <ArrowIcon className={styles.ctaArrow} />
      </a>
    </div>
  );
}
