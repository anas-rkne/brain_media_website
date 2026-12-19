import type { Dictionary, Locale } from '@/lib/i18n';
import { whatsappHref } from '@/lib/site';
import { ArrowIcon, WhatsAppIcon } from '@/components/site/icons';
import styles from './hero.module.css';

export default function HeroActions({
  hero,
  locale,
}: {
  hero: Dictionary['hero'];
  locale: Locale;
}) {
  return (
    <div className={styles.actions}>
      <a
        className={styles.primary}
        href={whatsappHref(hero.whatsappMessage)}
        target="_blank"
        rel="noopener noreferrer"
        data-cursor-skip="true"
      >
        <WhatsAppIcon className={styles.icon} />
        <span>{hero.primaryCta}</span>
        <ArrowIcon className={styles.arrow} />
      </a>

      <a
        className={styles.secondary}
        href={`/${locale}/work`}
        data-cursor-skip="true"
      >
        <span className={styles.fill} aria-hidden="true" />
        <span className={styles.label}>{hero.workCta}</span>
        <ArrowIcon className={styles.arrow} />
      </a>
    </div>
  );
}
