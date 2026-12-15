import type { Dictionary } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n/config';
import ProcessBoard from '@/components/process/ProcessBoard';
import ProcessList from '@/components/process/ProcessList';
import styles from './process.module.css';

/**
 * §08 — the end-to-end journey. The board mechanic is reused as-is: a key
 * at the centre, three paths drawn in sequence, four cards the line passes
 * through. Only the content and the brand skin are new; in Arabic the whole
 * picture is mirrored and the cards read right to left.
 */
export default function ProcessSection({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  const process = dict.process;
  const rtl = locale === 'ar';

  return (
    <section
      id="process"
      className={styles.root}
      aria-labelledby="process-title"
    >
      <span className={`${styles.plus} ${styles.plusA}`} aria-hidden="true" />
      <span className={`${styles.plus} ${styles.plusB}`} aria-hidden="true" />

      <div className={styles.inner}>
        <h2 id="process-title" className={styles.title} data-reveal="up">
          <span className={styles.lead}>{process.titleLead}</span>{' '}
          <span className={styles.accent}>{process.titleAccent}</span>
        </h2>
        <p className={styles.aside} data-reveal="up">
          {process.aside}
        </p>
      </div>

      <ProcessList items={process.stages} />
      <ProcessBoard stages={process.stages} rtl={rtl} />
    </section>
  );
}
