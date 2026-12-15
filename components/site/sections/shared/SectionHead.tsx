import type { SectionHeadCopy } from '@/lib/i18n';
import styles from './section-head.module.css';

/**
 * The rule that opens a section: the section name on one edge, a short aside
 * on the other. No index — the page is one continuous argument, and numbering
 * it made it read like a list of services rather than a point of view.
 */
export default function SectionHead({ label, aside }: SectionHeadCopy) {
  return (
    <header className={styles.head} data-reveal="fade">
      <p className={styles.kicker}>{label}</p>
      <p className={styles.aside}>{aside}</p>
    </header>
  );
}
