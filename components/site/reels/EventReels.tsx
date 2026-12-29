import type { Dictionary, Locale } from '@/lib/i18n';
import { TEDX_REELS, toReelViews } from '@/lib/reels';
import { ArrowIcon } from '@/components/site/icons';
import ReelsWall from './ReelsWall';
import styles from './reels.module.css';

type EventReelsProps = {
  locale: Locale;
  dict: Dictionary;
};

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/**
 * "Reels from the event" — every TEDx talk and behind-the-scenes cut, mounted
 * on the event case page with the same poster wall and lightbox as the reel
 * library. A server wrapper: the wall itself is the one shared client piece.
 */
export default function EventReels({ locale, dict }: EventReelsProps) {
  const reels = toReelViews(TEDX_REELS, dict.reels);
  const copy = dict.workCase;

  return (
    <section className={styles.eventSection} aria-labelledby="case-reels">
      <header className={styles.eventRule}>
        <div className={styles.eventHead}>
          <h2 id="case-reels" className={styles.eventLabel}>
            {copy.reelsLabel}
          </h2>
          <span className={styles.eventCount} aria-hidden="true">
            {pad(reels.length)}
          </span>
        </div>
        <a className={styles.eventAll} href={`/${locale}/reels`}>
          <span>{copy.reelsAll}</span>
          <ArrowIcon className={styles.eventAllArrow} />
        </a>
      </header>

      <ReelsWall locale={locale} reels={reels} copy={dict.reels} variant="embedded" />
    </section>
  );
}
