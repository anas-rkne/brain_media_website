import type { Dictionary } from '@/lib/i18n';
import { whatsappHref } from '@/lib/site';
import { ArrowIcon, WhatsAppIcon } from '@/components/site/icons';
import styles from './hero.module.css';

export default function HeroActions({ hero }: { hero: Dictionary['hero'] }) {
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
    </div>
  );
}
