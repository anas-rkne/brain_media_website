import type { Locale, ReelsCopy } from '@/lib/i18n';
import type { ReelView } from '@/lib/reels';
import ReelsWall from './ReelsWall';
import styles from './reels.module.css';

type ReelsLibraryProps = {
  copy: ReelsCopy;
  reels: readonly ReelView[];
  locale: Locale;
};

/**
 * The reel library: a compact editorial masthead (title on the start side, the
 * play cue and lead on the end side, one hairline under both) over the shared
 * poster wall. Every reel sits in one wall, in catalogue order, with no
 * shelves or filters — the posters carry the page.
 */
export default function ReelsLibrary({ copy, reels, locale }: ReelsLibraryProps) {
  return (
    <div className={styles.library}>
      <header className={styles.hero}>
        <div className={styles.heroMain}>
          <h1 id="reels-title" className={styles.title}>
            {copy.titleLead}
            <span className={styles.titleAccent}>{copy.titleAccent}</span>
          </h1>

          <div className={styles.heroIntro}>
            <span className={styles.heroPlay} aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="currentColor" focusable="false">
                <path d="M8 5.2v13.6L19.2 12 8 5.2Z" />
              </svg>
            </span>
            <p className={styles.lead}>{copy.lead}</p>
          </div>
        </div>
      </header>

      <div className={styles.results}>
        <ReelsWall locale={locale} reels={reels} copy={copy} variant="library" />
      </div>
    </div>
  );
}
